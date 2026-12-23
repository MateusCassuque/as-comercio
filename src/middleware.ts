import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, lerToken } from "@/lib/session";

// Páginas do painel acessíveis sem sessão (recuperação de palavra-passe).
const PUBLICAS = ["/admin/recuperar", "/admin/redefinir"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const sessao = await lerToken(req.cookies.get(COOKIE)?.value);

  if (PUBLICAS.includes(pathname)) return NextResponse.next();

  if (pathname === "/admin/login") {
    // Quem já tem sessão vai direto para o painel.
    return sessao
      ? NextResponse.redirect(new URL("/admin", req.url))
      : NextResponse.next();
  }

  if (!sessao) {
    return NextResponse.redirect(new URL("/admin/login", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
