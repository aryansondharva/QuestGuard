import { NextRequest, NextResponse } from "next/server";
import { analyzeCertificate } from "@/lib/engines/certificate-analyzer";
import { computeTrustScore } from "@/lib/engines/trust-score";
import { randomUUID } from "crypto";

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";

    let text = "";

    if (contentType.includes("application/json")) {
      const body = await request.json();

      if (body.text) {
        // Direct text input (OCR already done, or pasted certificate text)
        text = body.text;
      } else if (body.image_base64) {
        // Base64 image — call OCR.space free API
        text = await ocrFromBase64(body.image_base64);
      } else if (body.image_url) {
        // Image URL — call OCR.space with URL
        text = await ocrFromUrl(body.image_url);
      } else {
        return NextResponse.json(
          { error: "Provide 'text', 'image_base64', or 'image_url'" },
          { status: 400 }
        );
      }
    } else {
      return NextResponse.json(
        { error: "Send JSON with 'text', 'image_base64', or 'image_url'" },
        { status: 400 }
      );
    }

    if (!text || text.trim().length < 10) {
      return NextResponse.json(
        { error: "Could not extract enough text from the certificate. Try a clearer image or paste the text directly." },
        { status: 400 }
      );
    }

    const result = analyzeCertificate(text);

    const trustResult = computeTrustScore({
      certificate: {
        score: result.overall_score,
        suggestions: result.suggestions,
      },
    });

    return NextResponse.json({
      analysis_id: randomUUID(),
      trust_score: trustResult.trust_score,
      tier: trustResult.tier,
      breakdown: {
        certificate: {
          score: result.overall_score,
          institution_score: result.institution_score,
          completeness_score: result.completeness_score,
          extracted: result.extracted,
          flags: result.flags,
          suggestions: result.suggestions,
        },
      },
      signals_provided: ["certificate"],
      top_suggestions: result.suggestions.slice(0, 5),
    });
  } catch (err) {
    console.error("Certificate analysis error:", err);
    return NextResponse.json(
      { error: "Certificate analysis failed" },
      { status: 500 }
    );
  }
}

/**
 * Call OCR.space free API to extract text from a base64 image.
 * Free tier: no API key needed for basic usage (limited rate).
 */
async function ocrFromBase64(base64: string): Promise<string> {
  try {
    // Ensure proper data URI prefix
    const dataUri = base64.startsWith("data:")
      ? base64
      : `data:image/png;base64,${base64}`;

    const formData = new FormData();
    formData.append("base64Image", dataUri);
    formData.append("language", "eng");
    formData.append("isOverlayRequired", "false");
    formData.append("OCREngine", "2"); // Engine 2 is better for documents

    const res = await fetch("https://api.ocr.space/parse/image", {
      method: "POST",
      headers: {
        apikey: "helloworld", // OCR.space free demo key
      },
      body: formData,
    });

    const data = await res.json();
    if (data.ParsedResults?.[0]?.ParsedText) {
      return data.ParsedResults[0].ParsedText;
    }
    return "";
  } catch {
    return "";
  }
}

/**
 * Call OCR.space free API with an image URL.
 */
async function ocrFromUrl(url: string): Promise<string> {
  try {
    const formData = new FormData();
    formData.append("url", url);
    formData.append("language", "eng");
    formData.append("isOverlayRequired", "false");
    formData.append("OCREngine", "2");

    const res = await fetch("https://api.ocr.space/parse/image", {
      method: "POST",
      headers: {
        apikey: "helloworld", // OCR.space free demo key
      },
      body: formData,
    });

    const data = await res.json();
    if (data.ParsedResults?.[0]?.ParsedText) {
      return data.ParsedResults[0].ParsedText;
    }
    return "";
  } catch {
    return "";
  }
}
