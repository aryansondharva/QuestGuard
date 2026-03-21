import { NextRequest, NextResponse } from "next/server";
import { verifyTrustScore } from "@/lib/engines/qr-signer";

const ISSUER_ADDRESS = process.env.ISSUER_ADDRESS || process.env.NEXT_PUBLIC_ISSUER_ADDRESS || "";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { payload, signature } = body;

    if (!payload || !signature) {
      return NextResponse.json(
        { error: "Missing 'payload' or 'signature' field" },
        { status: 400 }
      );
    }

    if (!ISSUER_ADDRESS) {
      return NextResponse.json(
        { error: "Issuer address not configured" },
        { status: 500 }
      );
    }

    const result = verifyTrustScore(payload, signature, ISSUER_ADDRESS);

    return NextResponse.json({
      valid: result.valid,
      credential: result.data || null,
      recoveredAddress: result.recoveredAddress || null,
    });
  } catch (err) {
    console.error("QR verification error:", err);
    return NextResponse.json(
      { error: "Verification failed" },
      { status: 500 }
    );
  }
}
