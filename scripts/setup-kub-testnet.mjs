#!/usr/bin/env node
/**
 * One-command KUB Testnet (Chain ID 25925) deployment & pool funding script.
 * - Compiles MockUSDT.sol & KUBpritBountyArcade.sol with evmVersion: "paris" (no PUSH0)
 * - Deploys using legacy gasPrice (KUB Chain does not support EIP-1559)
 * - Seeds 0.90 tKUB + 50 USDT into KUBpritBountyArcade bounty pools
 * - Updates .env automatically with deployed addresses (preserving existing keys)
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import solc from "solc";
import {
  createPublicClient,
  createWalletClient,
  defineChain,
  formatEther,
  http,
  parseEther,
  parseUnits,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ENV_PATH = path.join(ROOT, ".env");

const RPC_URL = "https://rpc-testnet.bitkubchain.io";
const kubTestnet = defineChain({
  id: 25925,
  name: "KUB Testnet",
  nativeCurrency: { name: "tKUB", symbol: "tKUB", decimals: 18 },
  rpcUrls: { default: { http: [RPC_URL] } },
  blockExplorers: {
    default: { name: "KUB Scan Testnet", url: "https://testnet.kubscan.com" },
  },
  testnet: true,
});

function readEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const out = {};
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}

function upsertEnvVars(filePath, updates) {
  let content = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
  for (const [key, value] of Object.entries(updates)) {
    const regex = new RegExp(`^${key}=.*$`, "m");
    if (regex.test(content)) {
      content = content.replace(regex, `${key}=${value}`);
    } else {
      if (content.length > 0 && !content.endsWith("\n")) content += "\n";
      content += `${key}=${value}\n`;
    }
  }
  fs.writeFileSync(filePath, content, "utf8");
}

function compileContract(fileName, contractName) {
  const source = fs.readFileSync(path.join(ROOT, "contracts", fileName), "utf8");
  const input = {
    language: "Solidity",
    sources: { [fileName]: { content: source } },
    settings: {
      evmVersion: "paris",
      optimizer: { enabled: true, runs: 200 },
      outputSelection: {
        "*": { "*": ["abi", "evm.bytecode.object", "evm.bytecode.opcodes"] },
      },
    },
  };
  const output = JSON.parse(solc.compile(JSON.stringify(input)));
  const errors = (output.errors || []).filter((e) => e.severity === "error");
  if (errors.length > 0) {
    throw new Error(`Compile error in ${fileName}: ${errors[0].formattedMessage}`);
  }
  const compiled = output.contracts[fileName][contractName];
  if (/\bPUSH0\b/.test(compiled.evm.bytecode.opcodes || "")) {
    throw new Error(`PUSH0 opcode detected in ${contractName}!`);
  }
  return {
    abi: compiled.abi,
    bytecode: `0x${compiled.evm.bytecode.object}`,
  };
}

async function main() {
  const env = readEnvFile(ENV_PATH);
  const rawKey = env.GAME_MASTER_PRIVATE_KEY || process.env.GAME_MASTER_PRIVATE_KEY;
  if (!rawKey || !/^0x?[0-9a-fA-F]{64}$/.test(rawKey)) {
    console.error("ERROR: Please set a valid GAME_MASTER_PRIVATE_KEY in .env first.");
    process.exit(1);
  }

  const pk = rawKey.startsWith("0x") ? rawKey : `0x${rawKey}`;
  const account = privateKeyToAccount(pk);

  const publicClient = createPublicClient({
    chain: kubTestnet,
    transport: http(RPC_URL),
  });
  const walletClient = createWalletClient({
    account,
    chain: kubTestnet,
    transport: http(RPC_URL),
  });

  const balance = await publicClient.getBalance({ address: account.address });
  console.log("Deployer / GameMaster:", account.address);
  console.log("Current KUB Testnet balance:", formatEther(balance), "tKUB");

  if (balance < parseEther("1.1")) {
    console.error(
      `Need at least 1.1 tKUB to deploy & fund pool. Claim free tKUB at https://faucet.kubchain.com/ for ${account.address}`
    );
    process.exit(1);
  }

  const gasPrice = await publicClient.getGasPrice();
  console.log("Legacy gasPrice:", gasPrice.toString());

  // 1. Compile & Deploy MockUSDT (6 decimals)
  console.log("\n[1/4] Compiling & deploying MockUSDT.sol (Paris EVM)...");
  const mockUsdt = compileContract("MockUSDT.sol", "MockUSDT");
  const usdtDeployHash = await walletClient.deployContract({
    abi: mockUsdt.abi,
    bytecode: mockUsdt.bytecode,
    gasPrice,
    type: "legacy",
  });
  const usdtReceipt = await publicClient.waitForTransactionReceipt({
    hash: usdtDeployHash,
  });
  const usdtAddress = usdtReceipt.contractAddress;
  if (!usdtAddress) throw new Error("MockUSDT deploy failed");
  console.log("MockUSDT deployed at:", usdtAddress);
  console.log("Explorer:", `https://testnet.kubscan.com/address/${usdtAddress}`);

  // 2. Compile & Deploy KUBpritBountyArcade (seeded with 0.90 tKUB, usdtEntryFee = 0.10 USDT = 100000)
  console.log("\n[2/4] Compiling & deploying KUBpritBountyArcade.sol (0.90 tKUB pool)...");
  const arcade = compileContract("KUBpritBountyArcade.sol", "KUBpritBountyArcade");
  const usdtEntryFee = parseUnits("0.10", 6); // 100000 (6 decimals)
  const arcadeDeployHash = await walletClient.deployContract({
    abi: arcade.abi,
    bytecode: arcade.bytecode,
    args: [account.address, usdtAddress, usdtEntryFee],
    value: parseEther("0.90"),
    gasPrice,
    type: "legacy",
  });
  const arcadeReceipt = await publicClient.waitForTransactionReceipt({
    hash: arcadeDeployHash,
  });
  const arcadeAddress = arcadeReceipt.contractAddress;
  if (!arcadeAddress) throw new Error("KUBpritBountyArcade deploy failed");
  console.log("KUBpritBountyArcade deployed at:", arcadeAddress);
  console.log("Explorer:", `https://testnet.kubscan.com/address/${arcadeAddress}`);

  // 3. Approve & Fund USDT Bounty Pool with 50 USDT
  console.log("\n[3/4] Approving & funding 50 Test USDT into KUBpritBountyArcade pool...");
  const fundUsdtAmount = parseUnits("50", 6);
  const approveHash = await walletClient.writeContract({
    address: usdtAddress,
    abi: mockUsdt.abi,
    functionName: "approve",
    args: [arcadeAddress, fundUsdtAmount],
    gasPrice,
    type: "legacy",
  });
  await publicClient.waitForTransactionReceipt({ hash: approveHash });

  const fundHash = await walletClient.writeContract({
    address: arcadeAddress,
    abi: arcade.abi,
    functionName: "fundUsdtPool",
    args: [fundUsdtAmount],
    gasPrice,
    type: "legacy",
  });
  await publicClient.waitForTransactionReceipt({ hash: fundHash });

  // 4. Verify live on-chain pool balances & update .env
  const [nativePool, usdtPool, remainingBal] = await Promise.all([
    publicClient.readContract({
      address: arcadeAddress,
      abi: arcade.abi,
      functionName: "getPoolBalance",
    }),
    publicClient.readContract({
      address: arcadeAddress,
      abi: arcade.abi,
      functionName: "getUsdtPoolBalance",
    }),
    publicClient.getBalance({ address: account.address }),
  ]);

  console.log("\n[4/4] Updating .env with live KUB Testnet contract addresses...");
  upsertEnvVars(ENV_PATH, {
    NEXT_PUBLIC_KUB_RPC_URL: RPC_URL,
    NEXT_PUBLIC_CONTRACT_ADDRESS: arcadeAddress,
    NEXT_PUBLIC_KUB_TESTNET_CONTRACT_ADDRESS: arcadeAddress,
    NEXT_PUBLIC_KUB_TESTNET_USDT_ADDRESS: usdtAddress,
  });

  console.log("\n=== KUB TESTNET SETUP COMPLETE ===");
  console.log("KUBpritBountyArcade:", arcadeAddress);
  console.log("MockUSDT (6 dec):   ", usdtAddress);
  console.log("Native Pool Balance:", formatEther(nativePool), "tKUB");
  console.log("USDT Pool Balance:  ", (Number(usdtPool) / 1e6).toFixed(2), "USDT");
  console.log("GameMaster Balance: ", formatEther(remainingBal), "tKUB");
}

main().catch((err) => {
  console.error("KUB TESTNET SETUP FAILED:", err);
  process.exit(1);
});
