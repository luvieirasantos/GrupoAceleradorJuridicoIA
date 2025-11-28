/**
 * Página de Sucesso do Pagamento
 *
 * Exibida após a conclusão bem-sucedida do pagamento.
 * Mostra uma confirmação animada e redireciona para o dashboard.
 *
 * @page
 */

"use client"

import { Suspense } from "react"
import {
  CheckCircle,
  ArrowRight,
  Loader2,
  Sparkles,
  Mail,
  Calendar,
  CreditCard
} from "lucide-react"
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui"
import Link from "next/link"

function PaymentSuccessContent() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50/30 via-background to-emerald-50/30 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-3xl">
        {/* Success Animation */}
        <div className="text-center mb-8 px-4">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 shadow-2xl mb-6 animate-bounce">
            <CheckCircle className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4 break-words">
            Pagamento Confirmado!
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto break-words leading-relaxed">
            Sua assinatura foi ativada com sucesso. Bem-vindo ao Orion Prospect AI!
          </p>
        </div>

        {/* Success Card */}
        <Card className="border-2 border-green-200 shadow-2xl">
          <CardHeader className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 text-center px-6 py-6">
            <div className="inline-flex items-center justify-center gap-2 mb-2">
              <Sparkles className="h-5 w-5 text-green-600" />
              <CardTitle className="text-2xl">Tudo Pronto!</CardTitle>
            </div>
            <CardDescription className="text-base">
              Sua jornada com IA jurídica começa agora
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 px-6 pb-6 space-y-6">
            {/* Próximos Passos */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">Próximos Passos:</h3>

              <div className="space-y-4">
                {/* Step 1 */}
                <div className="flex items-start gap-3 sm:gap-4 p-4 sm:p-5 rounded-lg border border-border bg-gradient-to-r from-violet-50/50 to-purple-50/50 dark:from-violet-950/10 dark:to-purple-950/10">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Mail className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-foreground mb-1.5 break-words">Confirme seu e-mail</h4>
                    <p className="text-sm text-muted-foreground break-words leading-relaxed">
                      Enviamos um e-mail de confirmação com todos os detalhes da sua assinatura.
                    </p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex items-start gap-3 sm:gap-4 p-4 sm:p-5 rounded-lg border border-border bg-gradient-to-r from-blue-50/50 to-cyan-50/50 dark:from-blue-950/10 dark:to-cyan-950/10">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-foreground mb-1.5 break-words">Explore o Dashboard</h4>
                    <p className="text-sm text-muted-foreground break-words leading-relaxed">
                      Acesse seu dashboard e comece a configurar sua plataforma.
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex items-start gap-3 sm:gap-4 p-4 sm:p-5 rounded-lg border border-border bg-gradient-to-r from-purple-50/50 to-pink-50/50 dark:from-purple-950/10 dark:to-pink-950/10">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                    <Calendar className="h-5 w-5 text-purple-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-foreground mb-1.5 break-words">Conecte suas ferramentas</h4>
                    <p className="text-sm text-muted-foreground break-words leading-relaxed">
                      Integre suas ferramentas favoritas e comece a automatizar processos.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Informações da Assinatura */}
            <div className="bg-muted/50 rounded-lg p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <CreditCard className="h-5 w-5 text-primary" />
                <h4 className="font-semibold text-foreground">Detalhes da Assinatura</h4>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center gap-4">
                  <span className="text-muted-foreground">Status:</span>
                  <span className="font-semibold text-green-600">Ativa</span>
                </div>
                <div className="flex justify-between items-center gap-4">
                  <span className="text-muted-foreground">Renovação:</span>
                  <span className="font-medium text-right">Mensal (automática)</span>
                </div>
                <div className="flex justify-between items-center gap-4">
                  <span className="text-muted-foreground">Período de teste:</span>
                  <span className="font-medium text-right">7 dias gratuitos</span>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="space-y-3 pt-4">
              <Link href="/dashboard" className="block">
                <Button
                  size="lg"
                  className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all group"
                >
                  Ir para o Dashboard
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>

            {/* Suporte */}
            <div className="text-center pt-6 border-t border-border">
              <p className="text-sm text-muted-foreground mb-4">
                Precisa de ajuda?
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
                <Link href="/contato" className="w-full sm:w-auto">
                  <Button variant="outline" size="sm" className="w-full sm:w-auto px-6">
                    Falar com Suporte
                  </Button>
                </Link>
                <Link href="/configuracoes" className="w-full sm:w-auto">
                  <Button variant="ghost" size="sm" className="w-full sm:w-auto px-6">
                    Ver Configurações
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Trust Message */}
        <div className="mt-8 text-center px-4">
          <p className="text-sm text-muted-foreground break-words leading-relaxed">
            Obrigado por confiar no Orion Prospect AI.
            <br />
            Estamos aqui para ajudá-lo a crescer! 🚀
          </p>
        </div>
      </div>
    </div>
  )
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    }>
      <PaymentSuccessContent />
    </Suspense>
  )
}
