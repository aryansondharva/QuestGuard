import { NextRequest, NextResponse } from 'next/server';
import pdf from 'pdf-parse';
import { convert } from 'pdf-poppler';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  let tempDir = '';
  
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

    // Extract text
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

    // Extract images
    const images: string[] = [];
    
    try {
      // Create temporary directory
      tempDir = path.join(process.cwd(), 'temp', uuidv4());
      fs.mkdirSync(tempDir, { recursive: true });

      // Convert PDF pages to images
      const options = {
        format: 'png',
        out_dir: tempDir,
        out_prefix: 'page',
        page: null // Convert all pages
      };

      const imagePaths = await convert(buffer, options);
      
      // Process images to find potential profile photos
      for (const imagePath of imagePaths) {
        try {
          const imageBuffer = fs.readFileSync(imagePath);
          const base64Image = `data:image/png;base64,${imageBuffer.toString('base64')}`;
          images.push(base64Image);
        } catch (error) {
          console.error('Error processing image:', error);
        }
      }

      // Clean up temporary files
      fs.rmSync(tempDir, { recursive: true, force: true });
      tempDir = '';

    } catch (imageError) {
      console.error('Image extraction failed:', imageError);
      // Continue without images if extraction fails
    }

    return NextResponse.json({
      extractedText,
      images: images.slice(0, 3), // Limit to first 3 images
      pageCount: data.numpages,
      info: data.info,
      hasImages: images.length > 0
    });

  } catch (error) {
    console.error('PDF extraction error:', error);
    
    // Clean up temporary directory if it exists
    if (tempDir && fs.existsSync(tempDir)) {
      try {
        fs.rmSync(tempDir, { recursive: true, force: true });
      } catch (cleanupError) {
        console.error('Cleanup error:', cleanupError);
      }
    }
    
    return NextResponse.json(
      { error: 'Failed to extract content from PDF. Please try uploading a different file.' },
      { status: 500 }
    );
  }
}
