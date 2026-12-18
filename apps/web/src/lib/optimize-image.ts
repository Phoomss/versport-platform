/** Browser-only upload optimization. Call after validating the source MIME, signature and size. */
export async function optimizeImage(file: File, maxBytes = 300_000): Promise<File> {
  const source = URL.createObjectURL(file);
  const image = new Image();
  try {
    image.src = source;
    await image.decode();
    if (
      !image.naturalWidth ||
      !image.naturalHeight ||
      image.naturalWidth * image.naturalHeight > 40_000_000
    )
      throw new Error('ภาพมีความละเอียดสูงเกินไป กรุณาเลือกภาพไม่เกิน 40 ล้านพิกเซล');
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('เบราว์เซอร์ไม่สามารถย่อภาพได้');
    let scale = Math.min(1, 1920 / Math.max(image.naturalWidth, image.naturalHeight));
    // Reduce quality first, then dimensions. Every attempt is rendered from the source.
    for (let pass = 0; pass < 5; pass++) {
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.84, 0.72, 0.6]) {
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, 'image/webp', quality),
        );
        if (!blob || blob.type !== 'image/webp') {
          if (file.size <= maxBytes) return file;
          throw new Error('เบราว์เซอร์ไม่รองรับการบีบอัด WebP กรุณาใช้ภาพขนาดไม่เกิน 300 KB');
        }
        if (blob.size <= maxBytes) {
          // Small originals stay intact when encoding would increase their size.
          if (file.size <= blob.size && scale === 1) return file;
          return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.webp`, {
            type: 'image/webp',
            lastModified: file.lastModified,
          });
        }
      }
      scale *= 0.75;
    }
    throw new Error('ไม่สามารถลดขนาดภาพเหลือ 300 KB ได้ กรุณาเลือกภาพอื่น');
  } catch (error) {
    if (!image.naturalWidth) throw new Error('เปิดภาพไม่ได้ กรุณาเลือกไฟล์ภาพที่สมบูรณ์');
    throw error;
  } finally {
    URL.revokeObjectURL(source);
  }
}

export function imageSizeLabel(before: number, after: number) {
  const kb = (bytes: number) => `${(bytes / 1000).toFixed(1)} KB`;
  return after < before
    ? `${kb(before)} → ${kb(after)} · ลดลง ${Math.round((1 - after / before) * 100)}%`
    : kb(after);
}
