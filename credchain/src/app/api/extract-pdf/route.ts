import { NextRequest, NextResponse } from 'next/server';
import pdf from 'pdf-parse';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('pdf') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No PDF file provided' },
        { status: 400 }
      );
    }

    if (file.type !== 'application/pdf') {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload a PDF file.' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const data = await pdf(buffer);
    
    const extractedText = data.text
      .replace(/\s+/g, ' ')
      .trim();

    if (!extractedText || extractedText.length < 50) {
      return NextResponse.json(
        { error: 'Could not extract sufficient text from PDF. Please ensure the PDF contains readable text.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      extractedText,
      pageCount: data.numpages,
      info: data.info
    });

  } catch (error) {
    console.error('PDF extraction error:', error);
    return NextResponse.json(
      { error: 'Failed to extract text from PDF. Please try uploading a different file.' },
      { status: 500 }
    );
  }
}
