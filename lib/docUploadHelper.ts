const MAX_IMAGE_BYTES = 500 * 1024; // 500 KB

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

export async function compressAnyFile(file: File): Promise<{
  file: File;
  isPdf: boolean;
  wasCompressed: boolean;
}> {
  const isPdf =
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

  // PDF la block karaycha nahi; direct upload la pathvaycha
  if (isPdf) {
    return { file, isPdf: true, wasCompressed: false };
  }

  // Photo aadhich 500 KB khali asel tar tasach thev
  if (file.size <= MAX_IMAGE_BYTES) {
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

    if (blob && blob.size <= MAX_IMAGE_BYTES) break;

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
    // "(लागू असल्यास)" / "(if applicable)" / "(Optional)" asel tar optional thev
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