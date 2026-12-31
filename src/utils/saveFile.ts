import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

const toBase64 = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

const isCancel = (error: unknown) => /cancel|abort/i.test(String(error));

/**
 * Entrega um arquivo à pessoa. No navegador, baixa. No aplicativo, abre o menu de compartilhar
 * do Android, onde dá para salvar no aparelho, no Drive ou mandar por WhatsApp.
 */
export const saveFile = async (blob: Blob, filename: string): Promise<void> => {
  if (Capacitor.isNativePlatform()) {
    const { uri } = await Filesystem.writeFile({
      path: filename,
      data: await toBase64(blob),
      directory: Directory.Cache,
    });
    try {
      await Share.share({ title: filename, files: [uri] });
    } catch (error) {
      if (!isCancel(error)) throw error;
    }
    return;
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/** Compartilha um texto; onde não há menu de compartilhar, copia. Diz se foi copiado. */
export const shareText = async (title: string, text: string): Promise<boolean> => {
  if ((await Share.canShare()).value) {
    try {
      await Share.share({ title, text });
    } catch (error) {
      if (!isCancel(error)) throw error;
    }
    return false;
  }
  await navigator.clipboard.writeText(text);
  return true;
};

/** Grava um texto na pasta Documentos do celular e mantém só os arquivos mais recentes da pasta. */
export const keepInDocuments = async (folder: string, filename: string, text: string, keep: number) => {
  await Filesystem.writeFile({
    path: `${folder}/${filename}`,
    data: text,
    directory: Directory.Documents,
    encoding: Encoding.UTF8,
    recursive: true,
  });
  const { files } = await Filesystem.readdir({ path: folder, directory: Directory.Documents });
  const old = files.map((f) => f.name).filter((name) => name.startsWith('backup-')).sort().reverse().slice(keep);
  for (const name of old) {
    await Filesystem.deleteFile({ path: `${folder}/${name}`, directory: Directory.Documents });
  }
};
