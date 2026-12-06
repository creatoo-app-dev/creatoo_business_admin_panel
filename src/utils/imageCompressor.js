/**
 * Compresses an image file client-side using HTML5 Canvas.
 *
 * @param {File} file - The original image file.
 * @param {Object} options - Compression options.
 * @param {number} options.maxWidth - The maximum width of the output image. Default 1200.
 * @param {number} options.maxHeight - The maximum height of the output image. Default 1200.
 * @param {number} options.quality - The quality of the JPEG compression (0.0 to 1.0). Default 0.8.
 * @returns {Promise<File>} A promise that resolves to the compressed File object.
 */
export const compressImage = (
  file,
  { maxWidth = 1200, maxHeight = 1200, quality = 0.8 } = {},
) => {
  return new Promise((resolve) => {
    // If it's not an image file or FileReader isn't supported, return the file as is
    if (!file || !file.type || !file.type.startsWith("image/")) {
      resolve(file);
      return;
    }

    // Do not compress SVG or GIF to keep vector/animation properties
    if (file.type === "image/svg+xml" || file.type === "image/gif") {
      resolve(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Apply aspect ratio resizing
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(file);
          return;
        }

        // Draw image into the canvas
        ctx.drawImage(img, 0, 0, width, height);

        // Export to compressed JPEG Blob
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }

            // Create a new File from the blob
            const newFileName = file.name.replace(/\.[^/.]+$/, "") + ".jpg";
            const compressedFile = new File([blob], newFileName, {
              type: "image/jpeg",
              lastModified: Date.now(),
            });

            // Fallback: If compressed file is larger than the original, use original
            if (compressedFile.size >= file.size) {
              resolve(file);
            } else {
              resolve(compressedFile);
            }
          },
          "image/jpeg",
          quality,
        );
      };
      img.onerror = () => resolve(file);
      img.src = event.target.result;
    };
    reader.onerror = () => resolve(file);
    reader.readAsDataURL(file);
  });
};
