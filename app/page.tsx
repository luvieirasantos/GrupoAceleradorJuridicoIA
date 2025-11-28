/**
 * Landing Page - Orion Prospect AI
 *
 * Design UX/UI Sênior - Versão Otimizada para Conversão
 *
 * Seções:
 * - Hero: Chamada impactante com visual
 * - Social Proof: Logos e números
 * - Features: Recursos com mais detalhes
 * - How It Works: Passo a passo visual
 * - Testimonials: Depoimentos reais
 * - Pricing: Planos
 * - FAQ: Perguntas frequentes
 * - Final CTA: Conversão
 *
 * @page
 */

"use client"

import { useState } from "react"
import { Header, Sidebar, PricingSection } from "@/components/landing"
import Link from "next/link"
import Image from "next/image"
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui"
import {
  Sparkles,
  Zap,
  Shield,
  TrendingUp,
  Clock,
  Users,
  ArrowRight,
  UserStar,
  CheckCircle2,
  MessageSquare,
  BarChart3,
  Lock,
  Smartphone,
  Calendar,
  Mail,
  Star,
} from "lucide-react"

export default function HomePage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background">
      {/* Header Fixo */}
      <Header
        onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
        isSidebarOpen={isSidebarOpen}
      />

      {/* Sidebar Responsiva */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Conteúdo Principal */}
      <main>
        {/* ========== HERO SECTION ========== */}
        <section className="relative overflow-hidden pt-20 sm:pt-24 lg:pt-32 pb-16 sm:pb-20 lg:pb-28">
          {/* Background gradiente animado */}
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-violet-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-indigo-950" />
          <div className="absolute inset-0 -z-10 overflow-hidden opacity-30">
            <div className="absolute -left-1/4 top-0 h-96 w-96 animate-blob rounded-full bg-violet-400 blur-3xl" />
            <div className="animation-delay-2000 absolute right-1/4 top-1/4 h-96 w-96 animate-blob rounded-full bg-indigo-400 blur-3xl" />
            <div className="animation-delay-4000 absolute bottom-0 left-1/3 h-96 w-96 animate-blob rounded-full bg-purple-400 blur-3xl" />
          </div>

          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              {/* Coluna Esquerda - Conteúdo */}
              <div className="text-center lg:text-left">
                {/* Badge */}
                <div className="mb-6 inline-flex items-center rounded-full border-2 border-violet-200 bg-violet-50 dark:bg-violet-950/30 dark:border-violet-800 px-4 py-2 text-sm font-semibold text-violet-700 dark:text-violet-300 shadow-sm">
                  <Sparkles className="mr-2 h-4 w-4" />
                  IA de Última Geração para Advogados
                </div>

                {/* Título */}
                <h1 className="mb-6 text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight leading-tight">
                  Transforme seu{" "}
                  <span className="relative inline-block">
                    <span className="relative z-10 bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                      Escritório
                    </span>
                    <span className="absolute bottom-2 left-0 right-0 h-3 bg-violet-200 dark:bg-violet-900/50 -z-0" />
                  </span>
                  {" "}com IA
                </h1>

                {/* Descrição */}
                <p className="mb-8 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                  Automatize processos, economize até <strong className="text-foreground">50 horas por mês</strong> e ofereça um atendimento excepcional com nossa plataforma de IA jurídica.
                </p>

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-8">
                  <Link href="/cadastro" className="group">
                    <Button
                      size="lg"
                      className="w-full sm:w-auto bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 h-14 px-8 text-base font-semibold"
                    >
                      Começar Gratuitamente
                      <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                  <Link href="#features">
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full sm:w-auto h-14 px-8 text-base font-semibold border-2"
                    >
                      Ver Como Funciona
                    </Button>
                  </Link>
                </div>

                {/* Trust Indicators */}
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <span>Cadastro gratuito</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <span>Cancele em até 7 dias</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <span>Sem taxa de cancelamento</span>
                  </div>
                </div>
              </div>

              {/* Coluna Direita - Visual/Mockup */}
              <div className="relative">
                <div className="relative rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 dark:from-violet-900/20 dark:to-indigo-900/20 p-8 shadow-2xl border border-violet-200 dark:border-violet-800">
                  {/* Imagem do Hero Section */}
                  <div className="aspect-[4/3] relative rounded-xl overflow-hidden border-2 border-violet-200 dark:border-violet-800">
                    <Image
                      src="/img_hero_section.png"
                      alt="Dashboard Inteligente - Interface intuitiva e poderosa"
                      fill
                      className="object-cover"
                    />
                  </div>

                  {/* Elementos flutuantes decorativos */}
                  <div className="absolute -top-4 -right-4 bg-white dark:bg-gray-800 rounded-xl shadow-xl p-4 border-2 border-violet-200 dark:border-violet-700">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                        <CheckCircle2 className="h-6 w-6 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">+50h economizadas</p>
                        <p className="text-xs text-muted-foreground">Este mês</p>
                      </div>
                    </div>
                  </div>

                  <div className="absolute -bottom-4 -left-4 bg-white dark:bg-gray-800 rounded-xl shadow-xl p-4 border-2 border-violet-200 dark:border-violet-700">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center">
                        <TrendingUp className="h-6 w-6 text-violet-600" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">98% satisfação</p>
                        <p className="text-xs text-muted-foreground">Dos usuários</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========== SOCIAL PROOF - STATS ========== */}
        <section className="py-12 sm:py-16 bg-muted/30 border-y border-border">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-4xl sm:text-5xl font-bold text-violet-600 mb-2">10K+</div>
                <div className="text-sm sm:text-base text-muted-foreground">Advogados Ativos</div>
              </div>
              <div>
                <div className="text-4xl sm:text-5xl font-bold text-violet-600 mb-2">98%</div>
                <div className="text-sm sm:text-base text-muted-foreground">Satisfação</div>
              </div>
              <div>
                <div className="text-4xl sm:text-5xl font-bold text-violet-600 mb-2">50h</div>
                <div className="text-sm sm:text-base text-muted-foreground">Economizadas/mês</div>
              </div>
              <div>
                <div className="text-4xl sm:text-5xl font-bold text-violet-600 mb-2">24/7</div>
                <div className="text-sm sm:text-base text-muted-foreground">Suporte Dedicado</div>
              </div>
            </div>
          </div>
        </section>

        {/* ========== HOW IT WORKS - 3 PASSOS ========== */}
        <section className="py-20 sm:py-28">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <div className="inline-flex items-center rounded-full border border-violet-200 bg-violet-50 dark:bg-violet-950/30 dark:border-violet-800 px-4 py-2 text-sm font-semibold text-violet-700 dark:text-violet-300 mb-4">
                Como Funciona
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
                Comece em 3 Passos Simples
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Configure sua IA jurídica em minutos e comece a economizar tempo hoje mesmo
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 lg:gap-12 relative">
              {/* Linha conectora (desktop) */}
              <div className="hidden md:block absolute top-1/4 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-200 via-purple-200 to-indigo-200 -z-10" />

              {/* Passo 1 */}
              <div className="relative">
                <div className="mb-6 flex justify-center">
                  <div className="relative">
                    <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg">
                      <span className="text-3xl font-bold text-white">1</span>
                    </div>
                    <div className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-green-500 flex items-center justify-center border-4 border-background">
                      <CheckCircle2 className="h-4 w-4 text-white" />
                    </div>
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-3 text-center">Crie sua Conta</h3>
                <p className="text-muted-foreground text-center">
                  Cadastre-se gratuitamente em menos de 2 minutos e escolha o melhor plano para você.
                </p>
              </div>

              {/* Passo 2 */}
              <div className="relative">
                <div className="mb-6 flex justify-center">
                  <div className="relative">
                    <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg">
                      <span className="text-3xl font-bold text-white">2</span>
                    </div>
                    <div className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-violet-500 flex items-center justify-center border-4 border-background">
                      <Sparkles className="h-4 w-4 text-white" />
                    </div>
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-3 text-center">Configure a IA</h3>
                <p className="text-muted-foreground text-center">
                  Personalize o assistente com as informações do seu escritório e áreas de atuação.
                </p>
              </div>

              {/* Passo 3 */}
              <div className="relative">
                <div className="mb-6 flex justify-center">
                  <div className="relative">
                    <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-lg">
                      <span className="text-3xl font-bold text-white">3</span>
                    </div>
                    <div className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center border-4 border-background">
                      <TrendingUp className="h-4 w-4 text-white" />
                    </div>
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-3 text-center">Comece a Economizar</h3>
                <p className="text-muted-foreground text-center">
                  Automatize tarefas e veja sua produtividade aumentar desde o primeiro dia.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ========== FEATURES DETALHADOS ========== */}
        <section id="features" className="py-20 sm:py-28 bg-muted/30">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <div className="inline-flex items-center rounded-full border border-violet-200 bg-violet-50 dark:bg-violet-950/30 dark:border-violet-800 px-4 py-2 text-sm font-semibold text-violet-700 dark:text-violet-300 mb-4">
                Recursos Poderosos
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
                Tudo que você precisa em um só lugar
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Ferramentas inteligentes que transformam a forma como você trabalha
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {/* Feature 1 */}
              <Card className="group border-2 transition-all duration-300 hover:border-violet-500 hover:shadow-xl hover:-translate-y-1">
                <CardHeader>
                  <div className="h-12 w-12 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <MessageSquare className="h-6 w-6 text-violet-600" />
                  </div>
                  <CardTitle className="text-xl">Atendimento Inteligente</CardTitle>
                  <CardDescription className="text-base">
                    Assistente de IA que responde clientes 24/7 com respostas personalizadas e contextualizadas.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      <span>Respostas humanizadas</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      <span>Integração com WhatsApp</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      <span>Disponível 24 horas por dia</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              {/* Feature 2 */}
              <Card className="group border-2 transition-all duration-300 hover:border-violet-500 hover:shadow-xl hover:-translate-y-1">
                <CardHeader>
                  <div className="h-12 w-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Zap className="h-6 w-6 text-purple-600" />
                  </div>
                  <CardTitle className="text-xl">Automação Inteligente</CardTitle>
                  <CardDescription className="text-base">
                    Automatize tarefas repetitivas e foque no que realmente importa para seu escritório.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      <span>Agendamento automático</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      <span>Lembretes inteligentes</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      <span>Fluxos de trabalho personalizados</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              {/* Feature 3 */}
              <Card className="group border-2 transition-all duration-300 hover:border-violet-500 hover:shadow-xl hover:-translate-y-1">
                <CardHeader>
                  <div className="h-12 w-12 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <BarChart3 className="h-6 w-6 text-indigo-600" />
                  </div>
                  <CardTitle className="text-xl">Análise Preditiva</CardTitle>
                  <CardDescription className="text-base">
                    Insights baseados em dados para tomar decisões mais informadas e estratégicas.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      <span>Relatórios detalhados</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      <span>Métricas em tempo real</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      <span>Previsões inteligentes</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              {/* Feature 4 */}
              <Card className="group border-2 transition-all duration-300 hover:border-violet-500 hover:shadow-xl hover:-translate-y-1">
                <CardHeader>
                  <div className="h-12 w-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Calendar className="h-6 w-6 text-green-600" />
                  </div>
                  <CardTitle className="text-xl">Gestão de Agenda</CardTitle>
                  <CardDescription className="text-base">
                    Sincronize com Google Calendar e gerencie compromissos de forma inteligente.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      <span>Integração Google Calendar</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      <span>Lembretes automáticos</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      <span>Gestão de conflitos</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              {/* Feature 5 */}
              <Card className="group border-2 transition-all duration-300 hover:border-violet-500 hover:shadow-xl hover:-translate-y-1">
                <CardHeader>
                  <div className="h-12 w-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Shield className="h-6 w-6 text-blue-600" />
                  </div>
                  <CardTitle className="text-xl">Segurança Avançada</CardTitle>
                  <CardDescription className="text-base">
                    Seus dados protegidos com criptografia de ponta e conformidade com LGPD.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      <span>Criptografia end-to-end</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      <span>Backup automático</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      <span>Conformidade LGPD</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              {/* Feature 6 */}
              <Card className="group border-2 transition-all duration-300 hover:border-violet-500 hover:shadow-xl hover:-translate-y-1">
                <CardHeader>
                  <div className="h-12 w-12 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Users className="h-6 w-6 text-orange-600" />
                  </div>
                  <CardTitle className="text-xl">Colaboração em Equipe</CardTitle>
                  <CardDescription className="text-base">
                    Trabalhe em equipe com ferramentas de colaboração e comunicação em tempo real.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      <span>Múltiplos usuários</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      <span>Permissões personalizadas</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      <span>Comunicação interna</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* ========== TESTIMONIALS ========== */}
        <section className="py-20 sm:py-28">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <div className="inline-flex items-center rounded-full border border-violet-200 bg-violet-50 dark:bg-violet-950/30 dark:border-violet-800 px-4 py-2 text-sm font-semibold text-violet-700 dark:text-violet-300 mb-4">
                Depoimentos
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
                Advogados que confiam em nós
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Veja o que nossos clientes têm a dizer sobre a transformação em seus escritórios
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
              {/* Depoimento 1 */}
              <Card className="border-2">
                <CardContent className="pt-6">
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    "Reduzi meu tempo em tarefas administrativas em 70%. A plataforma é intuitiva e realmente entrega o que promete. Minha equipe adora!"
                  </p>
                  <div className="flex items-center gap-3">
                    <Image
                      src="/Dr Carlos.png"
                      alt="Dr. Carlos Silva"
                      width={48}
                      height={48}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-semibold">Dr. Carlos Silva</p>
                      <p className="text-sm text-muted-foreground">Advogado, São Paulo</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Depoimento 2 */}
              <Card className="border-2">
                <CardContent className="pt-6">
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    "O atendimento automático via WhatsApp revolucionou meu escritório. Meus clientes recebem respostas instantâneas mesmo fora do horário comercial."
                  </p>
                  <div className="flex items-center gap-3">
                    <Image
                      src="/Dra Ana.png"
                      alt="Dra. Ana Paula Costa"
                      width={48}
                      height={48}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-semibold">Dra. Ana Paula Costa</p>
                      <p className="text-sm text-muted-foreground">Advogada, Rio de Janeiro</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Depoimento 3 */}
              <Card className="border-2">
                <CardContent className="pt-6">
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    "Excelente custo-benefício! A IA se paga sozinha economizando horas do meu tempo. Recomendo para qualquer escritório que queira crescer."
                  </p>
                  <div className="flex items-center gap-3">
                    <Image
                      src="/Dr Roberto.png"
                      alt="Dr. Roberto Almeida"
                      width={48}
                      height={48}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-semibold">Dr. Roberto Almeida</p>
                      <p className="text-sm text-muted-foreground">Advogado, Brasília</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* ========== PRICING SECTION ========== */}
        <PricingSection />

        {/* ========== FAQ ========== */}
        <section className="py-20 sm:py-28 bg-muted/30">
          <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <div className="inline-flex items-center rounded-full border border-violet-200 bg-violet-50 dark:bg-violet-950/30 dark:border-violet-800 px-4 py-2 text-sm font-semibold text-violet-700 dark:text-violet-300 mb-4">
                FAQ
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
                Perguntas Frequentes
              </h2>
              <p className="text-lg text-muted-foreground">
                Tire suas dúvidas sobre a plataforma
              </p>
            </div>

            <Accordion type="single" collapsible className="w-full space-y-4">
              <AccordionItem value="item-1" className="border-2 rounded-lg px-6 bg-background">
                <AccordionTrigger className="text-left hover:no-underline">
                  <span className="font-semibold">Como funciona o pagamento?</span>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Criar sua conta é 100% gratuito. Para utilizar os serviços da plataforma, você escolhe um plano pago que melhor se adequa às suas necessidades. Você pode cancelar sua assinatura em até 7 dias sem nenhum custo adicional.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-2" className="border-2 rounded-lg px-6 bg-background">
                <AccordionTrigger className="text-left hover:no-underline">
                  <span className="font-semibold">Posso cancelar a qualquer momento?</span>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Sim! Se cancelar em até 7 dias após a contratação, você não paga nada. Após esse período, você pode cancelar a qualquer momento sem taxas de cancelamento. Seus dados permanecerão disponíveis por 30 dias após o cancelamento.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-3" className="border-2 rounded-lg px-6 bg-background">
                <AccordionTrigger className="text-left hover:no-underline">
                  <span className="font-semibold">A plataforma é segura e está em conformidade com a LGPD?</span>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Sim, utilizamos criptografia de ponta a ponta e seguimos todas as diretrizes da LGPD. Seus dados e de seus clientes estão completamente seguros e protegidos.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-4" className="border-2 rounded-lg px-6 bg-background">
                <AccordionTrigger className="text-left hover:no-underline">
                  <span className="font-semibold">Preciso de conhecimentos técnicos para usar?</span>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Não! Nossa plataforma foi desenvolvida para ser extremamente intuitiva e fácil de usar. Oferecemos também treinamento completo e suporte dedicado para garantir que você aproveite ao máximo todas as funcionalidades.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-5" className="border-2 rounded-lg px-6 bg-background">
                <AccordionTrigger className="text-left hover:no-underline">
                  <span className="font-semibold">Como funciona a integração com WhatsApp?</span>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  A integração é simples e rápida. Você conecta seu número do WhatsApp Business e nosso assistente de IA passa a responder seus clientes automaticamente, seguindo as diretrizes e informações que você configurar. Você mantém total controle e pode intervir a qualquer momento.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-6" className="border-2 rounded-lg px-6 bg-background">
                <AccordionTrigger className="text-left hover:no-underline">
                  <span className="font-semibold">Quantos usuários podem acessar a plataforma?</span>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  O número de usuários varia de acordo com o plano escolhido. Todos os planos permitem múltiplos usuários com diferentes níveis de permissão, garantindo que sua equipe trabalhe de forma colaborativa e segura.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </section>

        {/* ========== FINAL CTA ========== */}
        <section className="relative py-20 sm:py-28 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-600 via-purple-700 to-indigo-800" />
          <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />

          <div className="container relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center text-white">
            <div className="inline-flex items-center rounded-full border-2 border-white/30 bg-white/10 backdrop-blur-sm px-4 py-2 text-sm font-semibold mb-6">
              <Sparkles className="mr-2 h-4 w-4" />
              Comece Hoje Mesmo
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
              Transforme seu escritório com IA
            </h2>

            <p className="text-lg sm:text-xl text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed">
              Junte-se a milhares de advogados que já estão economizando tempo e aumentando sua produtividade com nossa plataforma.
            </p>

            <Link href="/cadastro" className="group inline-block">
              <Button
                size="lg"
                className="bg-white text-violet-600 hover:bg-violet-50 shadow-2xl hover:shadow-3xl h-14 px-8 text-base font-bold transition-all duration-300 hover:scale-105"
              >
                Criar Conta Gratuita
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>

            <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-white/80">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5" />
                <span>Cadastro gratuito</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5" />
                <span>Configure em minutos</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5" />
                <span>Suporte dedicado</span>
              </div>
            </div>

            {/* Trust badges */}
            <div className="mt-12 flex flex-wrap justify-center items-center gap-8 opacity-70">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 border border-white/20">
                <Shield className="h-5 w-5" />
                <span className="text-sm font-semibold">LGPD Compliant</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 border border-white/20">
                <Lock className="h-5 w-5" />
                <span className="text-sm font-semibold">SSL Secured</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 border border-white/20">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-sm font-semibold">99.9% Uptime</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ========== FOOTER RICO ========== */}
      <footer className="border-t border-border bg-muted/30 py-12">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            {/* Coluna 1 - Produto */}
            <div>
              <h3 className="font-semibold mb-4 text-foreground">Produto</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#features" className="hover:text-primary transition-colors">Recursos</Link></li>
                <li><Link href="#pricing" className="hover:text-primary transition-colors">Preços</Link></li>
                <li><Link href="/cadastro" className="hover:text-primary transition-colors">Criar Conta</Link></li>
              </ul>
            </div>

            {/* Coluna 2 - Empresa */}
            <div>
              <h3 className="font-semibold mb-4 text-foreground">Empresa</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/contato" className="hover:text-primary transition-colors">Contato</Link></li>
                <li><Link href="/termos" className="hover:text-primary transition-colors">Termos de Uso</Link></li>
                <li><Link href="/privacidade" className="hover:text-primary transition-colors">Privacidade</Link></li>
              </ul>
            </div>

            {/* Coluna 3 - Suporte */}
            <div>
              <h3 className="font-semibold mb-4 text-foreground">Suporte</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/contato" className="hover:text-primary transition-colors">Central de Ajuda</Link></li>
                <li><Link href="/contato" className="hover:text-primary transition-colors">Fale Conosco</Link></li>
              </ul>
            </div>

            {/* Coluna 4 - Social */}
            <div>
              <h3 className="font-semibold mb-4 text-foreground">Social</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">LinkedIn</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Instagram</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Facebook</a></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-border text-center text-sm text-muted-foreground">
            <p>© 2025 Orion Prospect AI. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
