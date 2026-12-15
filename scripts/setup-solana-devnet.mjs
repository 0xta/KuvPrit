#!/usr/bin/env node
/**
 * One-command Solana Devnet SPL Test USDT setup & minting script.
 * Usage:
 *   node scripts/setup-solana-devnet.mjs
 *   node scripts/setup-solana-devnet.mjs --mint-to <YOUR_PHANTOM_PUBKEY>
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
} from "@solana/web3.js";
import {
  createMint,
  getOrCreateAssociatedTokenAccount,
  mintTo,
} from "@solana/spl-token";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ENV_PATH = path.join(ROOT, ".env");
const RPC_URL = "https://api.devnet.solana.com";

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

function loadOrCreateKeypair(env) {
  const raw = env.SOLANA_GAME_MASTER_SECRET_KEY;
  if (raw && raw.startsWith("[")) {
    try {
      const arr = JSON.parse(raw);
      return { keypair: Keypair.fromSecretKey(Uint8Array.from(arr)), created: false };
    } catch {
      // Generate fresh keypair below
    }
  }
  return { keypair: Keypair.generate(), created: true };
}

async function main() {
  const args = process.argv.slice(2);
  const mintToIdx = args.indexOf("--mint-to");
  const playerPubkeyArg = mintToIdx >= 0 ? args[mintToIdx + 1] : null;

  const env = readEnvFile(ENV_PATH);
  const { keypair, created } = loadOrCreateKeypair(env);
  const connection = new Connection(RPC_URL, "confirmed");

  console.log("Solana Devnet Treasury Pubkey:", keypair.publicKey.toBase58());
  if (created) {
    upsertEnvVars(ENV_PATH, {
      NEXT_PUBLIC_SOLANA_DEVNET_RPC_URL: RPC_URL,
      NEXT_PUBLIC_SOLANA_DEVNET_TREASURY_ADDRESS: keypair.publicKey.toBase58(),
      SOLANA_GAME_MASTER_SECRET_KEY: JSON.stringify(Array.from(keypair.secretKey)),
    });
    console.log("Generated & saved new Devnet Treasury keypair to .env");
  }

  let solBal = await connection.getBalance(keypair.publicKey);
  console.log("Current Devnet SOL balance:", (solBal / LAMPORTS_PER_SOL).toFixed(4), "SOL");

  if (solBal < 0.05 * LAMPORTS_PER_SOL) {
    console.log("Requesting 1 SOL Devnet airdrop...");
    try {
      const sig = await connection.requestAirdrop(
        keypair.publicKey,
        1 * LAMPORTS_PER_SOL
      );
      const latest = await connection.getLatestBlockhash("confirmed");
      await connection.confirmTransaction(
        { signature: sig, ...latest },
        "confirmed"
      );
      solBal = await connection.getBalance(keypair.publicKey);
      console.log("Airdrop succeeded! New balance:", (solBal / LAMPORTS_PER_SOL).toFixed(4), "SOL");
    } catch (err) {
      console.error("\n[ACTION NEEDED] Devnet RPC airdrop is currently rate-limited.");
      console.error("Please claim 1 free Devnet SOL at https://faucet.solana.com/ for:");
      console.error("  ", keypair.publicKey.toBase58());
      console.error("Then re-run: node scripts/setup-solana-devnet.mjs");
      if (err?.message) console.error("Detail:", err.message);
      process.exit(2);
    }
  }

  // Create or reuse SPL Test USDT Mint (6 decimals)
  let mintPubkey;
  const existingMint = env.NEXT_PUBLIC_SOLANA_DEVNET_USDT_MINT;
  if (existingMint) {
    try {
      mintPubkey = new PublicKey(existingMint);
      console.log("Using existing Devnet SPL USDT Mint:", mintPubkey.toBase58());
    } catch {
      mintPubkey = null;
    }
  }

  if (!mintPubkey) {
    console.log("\nCreating new 6-decimal SPL Test USDT Mint on Solana Devnet...");
    mintPubkey = await createMint(
      connection,
      keypair,
      keypair.publicKey, // mint authority
      null,
      6 // USDT decimals
    );
    console.log("Created SPL Test USDT Mint:", mintPubkey.toBase58());
    console.log(
      "Solscan:",
      `https://solscan.io/token/${mintPubkey.toBase58()}?cluster=devnet`
    );

    // Mint 100 Test USDT into Treasury ATA for bounty payouts
    const treasuryAta = await getOrCreateAssociatedTokenAccount(
      connection,
      keypair,
      mintPubkey,
      keypair.publicKey
    );
    await mintTo(
      connection,
      keypair,
      mintPubkey,
      treasuryAta.address,
      keypair.publicKey,
      100_000_000n // 100.00 USDT
    );
    console.log("Minted 100.00 Test USDT into Treasury ATA:", treasuryAta.address.toBase58());

    upsertEnvVars(ENV_PATH, {
      NEXT_PUBLIC_SOLANA_DEVNET_RPC_URL: RPC_URL,
      NEXT_PUBLIC_SOLANA_DEVNET_USDT_MINT: mintPubkey.toBase58(),
      NEXT_PUBLIC_SOLANA_DEVNET_TREASURY_ADDRESS: keypair.publicKey.toBase58(),
      SOLANA_GAME_MASTER_SECRET_KEY: JSON.stringify(Array.from(keypair.secretKey)),
    });
  }

  if (playerPubkeyArg) {
    const playerPk = new PublicKey(playerPubkeyArg);
    console.log(`\nMinting 20.00 Test USDT to player wallet ${playerPk.toBase58()}...`);
    const playerAta = await getOrCreateAssociatedTokenAccount(
      connection,
      keypair,
      mintPubkey,
      playerPk
    );
    const sig = await mintTo(
      connection,
      keypair,
      mintPubkey,
      playerAta.address,
      keypair.publicKey,
      20_000_000n // 20.00 USDT
    );
    console.log("Minted 20.00 Test USDT! Tx:", `https://solscan.io/tx/${sig}?cluster=devnet`);
  }

  console.log("\n=== SOLANA DEVNET SETUP COMPLETE ===");
  console.log("Treasury Address:", keypair.publicKey.toBase58());
  console.log("Devnet USDT Mint:", mintPubkey.toBase58());
  console.log("To send 20 Test USDT to your Phantom wallet anytime, run:");
  console.log("  node scripts/setup-solana-devnet.mjs --mint-to <YOUR_PHANTOM_PUBKEY>");
}

main().catch((err) => {
  console.error("SOLANA DEVNET SETUP FAILED:", err);
  process.exit(1);
});
