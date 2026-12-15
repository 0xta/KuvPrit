import { NextResponse } from "next/server";
import { Keypair, PublicKey } from "@solana/web3.js";
import {
  getOrCreateAssociatedTokenAccount,
  mintTo,
} from "@solana/spl-token";
import { getSolanaUsdtMint } from "@/lib/chains";
import {
  getSolanaConnection,
  isValidSolanaAddress,
} from "@/lib/solana";

/**
 * POST /api/faucet/solana-usdt
 * Testnet-ONLY faucet: mints 20 Test SPL USDT on Solana Devnet to the player's Phantom/Solflare wallet.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      playerAddress?: string;
    };
    const playerAddress = body.playerAddress?.trim();

    if (!playerAddress || !isValidSolanaAddress(playerAddress)) {
      return NextResponse.json(
        { error: "กรุณาเชื่อมต่อกระเป๋า Phantom / Solflare บน Solana Devnet ก่อน" },
        { status: 400 }
      );
    }

    const mintStr = getSolanaUsdtMint("solana-devnet");
    const rawSecret = process.env.SOLANA_GAME_MASTER_SECRET_KEY?.trim();

    if (!isValidSolanaAddress(mintStr) || !rawSecret?.startsWith("[")) {
      return NextResponse.json(
        {
          error:
            "ยังไม่ได้ตั้งค่า Solana Devnet Test USDT Mint (รัน node scripts/setup-solana-devnet.mjs ก่อน)",
        },
        { status: 400 }
      );
    }

    const authority = Keypair.fromSecretKey(
      Uint8Array.from(JSON.parse(rawSecret) as number[])
    );
    const connection = getSolanaConnection("solana-devnet");
    const mintPk = new PublicKey(mintStr);
    const playerPk = new PublicKey(playerAddress);

    const playerAta = await getOrCreateAssociatedTokenAccount(
      connection,
      authority,
      mintPk,
      playerPk
    );

    const signature = await mintTo(
      connection,
      authority,
      mintPk,
      playerAta.address,
      authority.publicKey,
      BigInt(20_000_000) // 20.00 USDT (6 decimals)
    );

    return NextResponse.json({
      success: true,
      amount: "20.00",
      signature,
      explorerUrl: `https://solscan.io/tx/${signature}?cluster=devnet`,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "ไม่สามารถเสก Test USDT บน Solana Devnet ได้",
      },
      { status: 500 }
    );
  }
}
