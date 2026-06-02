/**
 * Compress an image data URL to target max width and file size
 * @param {string} dataUrl - Input image data URL
 * @param {number} maxWidth - Max width in pixels (default 800)
 * @param {number} quality - JPEG quality 0-1 (default 0.8)
 * @returns {Promise<string>} Compressed image data URL
 */
export async function compressImage(dataUrl, maxWidth = 800, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let { width, height } = img;

      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      // Start at given quality, reduce if over 600KB
      let compressed = canvas.toDataURL('image/jpeg', quality);
      let q = quality;
      while (compressed.length > 800 * 1024 && q > 0.3) {
        q -= 0.1;
        compressed = canvas.toDataURL('image/jpeg', q);
      }

      resolve(compressed);
    };
    img.onerror = () => reject(new Error('Failed to load image for compression'));
    img.src = dataUrl;
  });
}
