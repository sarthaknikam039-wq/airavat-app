export const MAX_IMAGE_TARGET_BYTES = 500 * 1024; // 500 KB target for images
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB upload cap for images
export const MAX_PDF_BYTES = 20 * 1024 * 1024; // 20 MB upload cap for PDFs

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

export function isPdfFile(file: File | { name?: string; type?: string }): boolean {
  const type = String(file?.type || '').toLowerCase();
  const name = String(file?.name || '').toLowerCase();
  return type === 'application/pdf' || name.endsWith('.pdf');
}

export function validateDocSize(file: File): { ok: boolean; reason?: string } {
  if (isPdfFile(file)) {
    if (file.size > MAX_PDF_BYTES) {
      return { ok: false, reason: `"${file.name}" 20 MB peksa motthi PDF aahe.` };
    }
    return { ok: true };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return { ok: false, reason: `"${file.name}" 10 MB peksa motthi file aahe.` };
  }
  return { ok: true };
}

export function getPdfSlideUrls(pdfUrl: string, pages = 6): string[] {
  if (!pdfUrl) return [];
  const clean = pdfUrl.split('?')[0];
  if (!clean.toLowerCase().endsWith('.pdf') || !clean.includes('/upload/')) {
    return [];
  }
  const base = clean.replace(/\.pdf$/i, '');
  return Array.from({ length: pages }, (_, i) =>
    base.replace('/upload/', `/upload/pg_${i + 1},f_jpg,q_auto,w_1200/`)
  );
}

export async function compressAnyFile(file: File): Promise<{
  file: File;
  isPdf: boolean;
  wasCompressed: boolean;
}> {
  const isPdf = isPdfFile(file);

  // PDF la block karaycha nahi; direct upload la pathvaycha
  if (isPdf) {
    return { file, isPdf: true, wasCompressed: false };
  }

  // Photo aadhich 500 KB khali asel tar tasach thev
  if (file.size <= MAX_IMAGE_TARGET_BYTES) {
    return { file, isPdf: false, wasCompressed: false };
  }

  const img = await loadImage(file);
  let w = img.naturalWidth || img.width;
  let h = img.naturalHeight || img.height;

  const maxDim = 1600;
  if (w > maxDim || h > maxDim) {
    const scale = Math.min(maxDim / w, maxDim / h);
    w = Math.round(w * scale);
    h = Math.round(h * scale);
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return { file, isPdf: false, wasCompressed: false };

  let quality = 0.85;
  let blob: Blob | null = null;

  for (let i = 0; i < 8; i++) {
    canvas.width = w;
    canvas.height = h;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    blob = await new Promise<Blob | null>((res) =>
      canvas.toBlob(res, 'image/jpeg', quality)
    );

    if (blob && blob.size <= MAX_IMAGE_TARGET_BYTES) break;

    if (quality > 0.45) {
      quality -= 0.1;
    } else {
      w = Math.round(w * 0.8);
      h = Math.round(h * 0.8);
    }
  }

  if (!blob) return { file, isPdf: false, wasCompressed: false };

  const baseName = file.name.replace(/\.[^/.]+$/, '');
  const compressedFile = new File([blob], `${baseName}-compressed.jpg`, {
    type: 'image/jpeg',
    lastModified: Date.now(),
  });

  return {
    file: compressedFile,
    isPdf: false,
    wasCompressed: compressedFile.size < file.size,
  };
}

// Konatyahi form che missing documents shodhnyasathi
export function getMissingFormDocs(
  requiredDocs: string[],
  uploadedMap: Record<string, any>
): string[] {
  return requiredDocs.filter((docName) => {
    const lower = docName.toLowerCase();
    const isOptional =
      lower.includes('if applicable') ||
      lower.includes('optional') ||
      lower.includes('लागू असल्यास') ||
      lower.includes('यदि लागू हो') ||
      lower.includes('ऐच्छिक');

    if (isOptional) return false;
    return !uploadedMap[docName];
  });
}