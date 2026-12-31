const ITERATIONS = 210_000;
const PREFIX = 'pbkdf2';

const toHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
const fromHex = (hex: string) => new Uint8Array((hex.match(/../g) ?? []).map((pair) => parseInt(pair, 16)));

const derive = async (password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) => {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-512', salt, iterations }, key, 256);
  return toHex(new Uint8Array(bits));
};

/** Transforma a senha num código de mão única, com sal próprio. */
export const hashPassword = async (password: string): Promise<string> => {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return [PREFIX, ITERATIONS, toHex(salt), await derive(password, salt, ITERATIONS)].join('$');
};

export const isHashed = (stored: string): boolean => stored.startsWith(`${PREFIX}$`);

/** Confere a senha. Aceita também a senha em texto das contas criadas nas primeiras versões. */
export const checkPassword = async (password: string, stored: string): Promise<boolean> => {
  if (!stored) return false;
  if (!isHashed(stored)) return password === stored;
  const [, iterations, salt, hash] = stored.split('$');
  return (await derive(password, fromHex(salt), Number(iterations))) === hash;
};
