/**
 * Sessão do painel: cookie assinado com HMAC-SHA256 (Web Crypto, funciona no
 * middleware e nas rotas). Uma única senha, definida em ADMIN_PASSWORD.
 */

export const SESSION_COOKIE = "josy_admin";
const MAX_AGE_S = 60 * 60 * 24 * 30; // 30 dias

function secret(): string {
  return process.env.SESSION_SECRET || `${process.env.ADMIN_PASSWORD ?? ""}:dev-secret-troque`;
}

/** Em produção, sem ADMIN_PASSWORD configurada ninguém entra (nada de senha padrão). */
export function adminPassword(): string | null {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  return process.env.NODE_ENV === "production" ? null : "admin";
}

async function hmac(data: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function createSessionToken(): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE_S;
  return `${exp}.${await hmac(`admin.${exp}`)}`;
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const [expStr, sig] = token.split(".");
  const exp = Number(expStr);
  if (!exp || !sig || exp < Date.now() / 1000) return false;
  const expected = await hmac(`admin.${exp}`);
  if (expected.length !== sig.length) return false;
  let diff = 0;
  for (let i = 0; i < sig.length; i++) diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0;
}

export const SESSION_MAX_AGE = MAX_AGE_S;
