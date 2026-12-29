/**
 * In-browser text extraction for TXT, PDF (PDF.js), and image OCR (Tesseract.js).
 * Uploaded files stay entirely inside the user's browser — never uploaded to a server.
 */

export type ExtractProgress = (message: string, percent?: number) => void;

export async function extractTextFromFile(
  file: File,
  onProgress?: ExtractProgress
): Promise<{ text: string; sourceType: 'txt' | 'pdf' | 'image' }> {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();

  if (type === 'text/plain' || name.endsWith('.txt') || name.endsWith('.md')) {
    onProgress?.('Reading text file...', 40);
    const text = await file.text();
    onProgress?.('Text loaded', 100);
    return { text: text.trim(), sourceType: 'txt' };
  }

  if (type === 'application/pdf' || name.endsWith('.pdf')) {
    onProgress?.('Loading PDF reader...', 15);
    const pdfjsLib = await import('pdfjs-dist');
    const workerUrl = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url
    ).toString();
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

    const buffer = await file.arrayBuffer();
    onProgress?.('Extracting PDF pages...', 35);
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    const totalPages = Math.min(pdf.numPages, 25);
    const pagesText: string[] = [];

    for (let i = 1; i <= totalPages; i++) {
      onProgress?.(`Reading page ${i} of ${totalPages}...`, 35 + Math.round((i / totalPages) * 60));
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const lines = content.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ');
      if (lines.trim()) {
        pagesText.push(lines.trim());
      }
    }

    const joined = pagesText.join('\n\n').trim();
    if (!joined) {
      throw new Error(
        'No selectable text found in this PDF. If it is a scanned document, upload it as an image (PNG/JPG) to run OCR.'
      );
    }
    onProgress?.('PDF text extracted', 100);
    return { text: joined, sourceType: 'pdf' };
  }

  if (type.startsWith('image/') || /\.(png|jpe?g|webp|bmp)$/.test(name)) {
    onProgress?.('Initializing OCR engine...', 10);
    const Tesseract = await import('tesseract.js');
    const result = await Tesseract.recognize(file, 'eng', {
      logger: (m) => {
        if (m.status === 'recognizing text' && typeof m.progress === 'number') {
          onProgress?.('Scanning image text (OCR)...', Math.round(20 + m.progress * 75));
        } else if (m.status) {
          onProgress?.(`OCR: ${m.status}...`, 15);
        }
      },
    });
    const text = result.data.text.trim();
    if (!text) {
      throw new Error('Could not detect readable text in this image. Try a clearer, higher-contrast photo.');
    }
    onProgress?.('Image text extracted', 100);
    return { text, sourceType: 'image' };
  }

  throw new Error('Unsupported file type. Upload a PDF, PNG/JPG image, or TXT file.');
}
