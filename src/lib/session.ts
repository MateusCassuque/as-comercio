// Seguro para o Edge (usado no middleware): só depende de "jose".
import { jwtVerify, SignJWT } from "jose";

export const COOKIE = "as_session";
export const DURACAO = 60 * 60 * 24 * 7; // 7 dias

export type SessionPayload = {
  sub: string;
  role: "ADMIN" | "AGENTE" | "VIEWER";
  nome: string;
};

function chave() {
  const segredo = process.env.AUTH_SECRET;
  if (!segredo || segredo.length < 16) {
    throw new Error("Defina AUTH_SECRET no .env (mínimo 16 caracteres).");
  }
  return new TextEncoder().encode(segredo);
}

export async function criarToken(payload: SessionPayload) {
  return new SignJWT({ role: payload.role, nome: payload.nome })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${DURACAO}s`)
    .sign(chave());
}

export async function lerToken(token?: string): Promise<SessionPayload | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, chave());
    if (!payload.sub) return null;

    return {
      sub: payload.sub,
      role: payload.role as SessionPayload["role"],
      nome: String(payload.nome ?? ""),
    };
  } catch {
    return null;
  }
}
