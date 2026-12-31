const MAX_SIDE = 1000;

/** Reduz a foto antes de guardar: as fotos do celular não caberiam no armazenamento do navegador. */
export const shrinkPhoto = async (file: File): Promise<string> => {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas indisponível');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.75);
  } finally {
    URL.revokeObjectURL(url);
  }
};

/** Confere se ainda há espaço no aparelho para guardar o texto informado. */
export const fitsInStorage = (data: string): boolean => {
  const key = 'refugio_familiar_teste_espaco';
  try {
    // A lista inteira é regravada, então o conteúdo novo precisa caber além do que já existe.
    localStorage.setItem(key, data);
    return true;
  } catch {
    return false;
  } finally {
    localStorage.removeItem(key);
  }
};
