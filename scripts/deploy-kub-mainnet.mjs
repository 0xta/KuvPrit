#!/usr/bin/env node
/**
 * KUB Mainnet (Chain ID 96) deployment script for KUBpritBountyArcade.sol.
 * - Compiles with evmVersion: "paris" (no PUSH0 opcode)
 * - Configures official Bitkub-Peg USDT (KUSDT, 18 decimals): 0x7d984C24d2499D840eB3b7016077164e15E5faA6
 * - Deploys with legacy gasPrice and seeds 0.60 KUB into the native bounty pool
 * - Updates .env automatically with NEXT_PUBLIC_KUB_MAINNET_CONTRACT_ADDRESS & USDT address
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

const RPC_URL = "https://rpc.kubchain.io";
const OFFICIAL_KUSDT_MAINNET = "0x7d984C24d2499D840eB3b7016077164e15E5faA6";
const SEED_KUB_AMOUNT = "0.60";

const kubMainnet = defineChain({
  id: 96,
  name: "KUB Mainnet",
  nativeCurrency: { name: "KUB", symbol: "KUB", decimals: 18 },
  rpcUrls: { default: { http: [RPC_URL] } },
  blockExplorers: {
    default: { name: "KUB Scan", url: "https://kubscan.com" },
  },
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

function compileArcade() {
  const source = fs.readFileSync(
    path.join(ROOT, "contracts", "KUBpritBountyArcade.sol"),
    "utf8"
  );
  const input = {
    language: "Solidity",
    sources: { "KUBpritBountyArcade.sol": { content: source } },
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
    throw new Error(`Compile error: ${errors[0].formattedMessage}`);
  }
  const compiled =
    output.contracts["KUBpritBountyArcade.sol"]["KUBpritBountyArcade"];
  if (/\bPUSH0\b/.test(compiled.evm.bytecode.opcodes || "")) {
    throw new Error("PUSH0 opcode detected! Aborting KUB Mainnet deploy.");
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
    console.error("ERROR: Missing valid GAME_MASTER_PRIVATE_KEY in .env");
    process.exit(1);
  }

  const pk = rawKey.startsWith("0x") ? rawKey : `0x${rawKey}`;
  const account = privateKeyToAccount(pk);

  const publicClient = createPublicClient({
    chain: kubMainnet,
    transport: http(RPC_URL),
  });
  const walletClient = createWalletClient({
    account,
    chain: kubMainnet,
    transport: http(RPC_URL),
  });

  const [chainId, balance, gasPrice] = await Promise.all([
    publicClient.getChainId(),
    publicClient.getBalance({ address: account.address }),
    publicClient.getGasPrice(),
  ]);

  if (chainId !== 96) {
    throw new Error(`Unexpected Chain ID ${chainId} (expected 96 for KUB Mainnet)`);
  }

  console.log("Network: KUB Mainnet (Chain ID 96)");
  console.log("Deployer / GameMaster:", account.address);
  console.log("Current Balance:", formatEther(balance), "KUB");
  console.log("Legacy gasPrice:", gasPrice.toString(), "wei");

  const seedWei = parseEther(SEED_KUB_AMOUNT);
  if (balance < seedWei + parseEther("0.10")) {
    throw new Error(
      `Insufficient KUB balance (${formatEther(balance)} KUB). Need at least 0.70 KUB to seed 0.60 KUB + gas.`
    );
  }

  console.log("\n[1/3] Compiling KUBpritBountyArcade.sol (evmVersion = paris)...");
  const arcade = compileArcade();

  // Official Bitkub-Peg USDT (KUSDT) has 18 decimals -> 0.10 KUSDT = 1e17 wei
  const usdtEntryFee = parseUnits("0.10", 18);

  console.log(
    `[2/3] Deploying KUBpritBountyArcade to KUB Mainnet (seed ${SEED_KUB_AMOUNT} KUB + KUSDT ${OFFICIAL_KUSDT_MAINNET})...`
  );
  const deployHash = await walletClient.deployContract({
    abi: arcade.abi,
    bytecode: arcade.bytecode,
    args: [account.address, OFFICIAL_KUSDT_MAINNET, usdtEntryFee],
    value: seedWei,
    gasPrice,
    type: "legacy",
  });

  console.log("Deploy Tx Hash:", deployHash);
  console.log("Tx Explorer:", `https://kubscan.com/tx/${deployHash}`);

  const receipt = await publicClient.waitForTransactionReceipt({
    hash: deployHash,
    timeout: 90_000,
  });

  if (receipt.status !== "success" || !receipt.contractAddress) {
    throw new Error("KUB Mainnet contract deployment reverted!");
  }

  const contractAddress = receipt.contractAddress;

  const [poolBal, usdtPoolBal, remainingBal] = await Promise.all([
    publicClient.readContract({
      address: contractAddress,
      abi: arcade.abi,
      functionName: "getPoolBalance",
    }),
    publicClient.readContract({
      address: contractAddress,
      abi: arcade.abi,
      functionName: "getUsdtPoolBalance",
    }),
    publicClient.getBalance({ address: account.address }),
  ]);

  console.log("\n[3/3] Updating .env with live KUB Mainnet contract & KUSDT addresses...");
  upsertEnvVars(ENV_PATH, {
    NEXT_PUBLIC_KUB_MAINNET_RPC_URL: RPC_URL,
    NEXT_PUBLIC_KUB_MAINNET_CONTRACT_ADDRESS: contractAddress,
    NEXT_PUBLIC_KUB_MAINNET_USDT_ADDRESS: OFFICIAL_KUSDT_MAINNET,
  });

  console.log("\n=== KUB MAINNET DEPLOYMENT COMPLETE ===");
  console.log("Contract Address:   ", contractAddress);
  console.log("Contract Explorer:  ", `https://kubscan.com/address/${contractAddress}`);
  console.log("Deploy Tx Hash:     ", deployHash);
  console.log("Official KUSDT:     ", OFFICIAL_KUSDT_MAINNET, "(18 decimals, entry=0.10 KUSDT)");
  console.log("Native Pool Balance:", formatEther(poolBal), "KUB");
  console.log("KUSDT Pool Balance: ", formatEther(usdtPoolBal), "KUSDT");
  console.log("GameMaster Balance: ", formatEther(remainingBal), "KUB");
}

main().catch((err) => {
  console.error("KUB MAINNET DEPLOY FAILED:", err);
  process.exit(1);
});
