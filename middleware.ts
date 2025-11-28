/**
 * Middleware de Proteção de Rotas
 *
 * Verifica a autenticação do usuário antes de permitir acesso às rotas protegidas.
 * Redireciona usuários não autenticados para a página de login.
 *
 * IMPORTANTE: Este middleware verifica apenas AUTENTICAÇÃO (se o usuário está logado).
 * As PERMISSÕES (o que cada usuário pode acessar) são controladas pelo CASL.
 *
 * Para modificar permissões de roles, veja: lib/abilities/index.ts
 * Para proteger componentes/rotas específicas, use: components/auth/ProtectedRoute.tsx
 *
 * Rotas protegidas (requerem autenticação):
 * - /dashboard/*
 * - /mensagens/*
 * - /reunioes/*
 * - /leads-qualificados/*
 * - /leads-desqualificados/*
 * - /clientes/*
 * - /relatorios/*
 * - /configuracoes/*
 * - /perfil/*
 * - /admin/*
 * - /vendedor/*
 *
 * Rotas públicas (não requerem autenticação):
 * - / (home)
 * - /login
 * - /cadastro
 * - /recuperar-senha
 * - /redefinir-senha
 */

import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

/**
 * Rotas que requerem autenticação
 */
const protectedRoutes = [
  "/dashboard",
  "/mensagens",
  "/reunioes",
  "/leads-qualificados",
  "/leads-desqualificados",
  "/clientes",
  "/relatorios",
  "/configuracoes",
  "/perfil",
  "/admin",
  "/vendedor",
  "/escolher-plano",
  "/pagamento",
]

/**
 * Rotas públicas (não requerem autenticação)
 */
const publicRoutes = [
  "/",
  "/login",
  "/cadastro",
  "/recuperar-senha",
  "/redefinir-senha",
]

/**
 * Middleware function
 *
 * Executa antes de cada requisição para verificar autenticação
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Verifica se a rota atual é protegida
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  )

  // Se não for rota protegida, permite acesso
  if (!isProtectedRoute) {
    return NextResponse.next()
  }

  // Verifica se há token de autenticação nos cookies
  const token = request.cookies.get("authToken")?.value

  // Se não houver token, redireciona para login
  if (!token) {
    // Salva a URL original para redirecionar após login
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set("redirect", pathname)

    return NextResponse.redirect(loginUrl)
  }

  // Se tiver token, permite acesso
  return NextResponse.next()
}

/**
 * Configuração do matcher
 *
 * Define quais rotas o middleware deve processar
 * Exclui arquivos estáticos e recursos do Next.js
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.png|.*\\.jpg|.*\\.jpeg|.*\\.gif|.*\\.svg|.*\\.webp).*)",
  ],
}
