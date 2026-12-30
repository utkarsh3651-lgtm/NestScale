/**
 * Zero-dependency client-side WebP image compressor using HTML Canvas.
 * Stretches Firebase 1 GB free-tier storage by shrinking 3-8 MB phone photos
 * down to ~120-250 KB (full 1280px) and ~25-40 KB (thumbnail 420px).
 */

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function resizeToWebP(img, maxWidth, quality) {
  return new Promise((resolve) => {
    const ratio = img.width > maxWidth ? maxWidth / img.width : 1;
    const width = Math.round(img.width * ratio);
    const height = Math.round(img.height * ratio);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/webp', quality);
    canvas.toBlob(
      (blob) => {
        resolve({
          blob,
          dataUrl,
          width,
          height,
          sizeBytes: blob ? blob.size : Math.round((dataUrl.length * 3) / 4),
        });
      },
      'image/webp',
      quality
    );
  });
}

export async function compressListingPhoto(file) {
  const img = await loadImageFromFile(file);
  const full = await resizeToWebP(img, 1280, 0.78);
  const thumb = await resizeToWebP(img, 420, 0.7);

  return {
    fullBlob: full.blob,
    fullDataUrl: full.dataUrl,
    thumbBlob: thumb.blob,
    thumbDataUrl: thumb.dataUrl,
    originalBytes: file.size,
    compressedBytes: full.sizeBytes,
    thumbBytes: thumb.sizeBytes,
  };
}

export function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
