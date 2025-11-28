/**
 * Página de Termos de Uso
 *
 * Exibe os termos e condições de uso da plataforma.
 * Acessível tanto para usuários autenticados quanto não autenticados.
 *
 * @page
 */

"use client"

import { useRouter } from "next/navigation"
import { ArrowLeft, FileText } from "lucide-react"
import { Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui"
import { authService } from "@/lib/services"

export default function TermosPage() {
  const router = useRouter()
  const isAuthenticated = authService.isAuthenticated()

  const handleBack = () => {
    if (isAuthenticated) {
      router.push("/dashboard")
    } else {
      router.push("/")
    }
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Botão Voltar */}
        <Button
          variant="ghost"
          onClick={handleBack}
          className="mb-6 hover:bg-muted"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para {isAuthenticated ? "Dashboard" : "Home"}
        </Button>

        {/* Cabeçalho */}
        <div className="mb-8 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
            <FileText className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Termos de Uso
            </h1>
            <p className="text-muted-foreground mt-1">
              Última atualização: {new Date().toLocaleDateString("pt-BR", {
                day: "2-digit",
                month: "long",
                year: "numeric"
              })}
            </p>
          </div>
        </div>

        {/* Conteúdo dos Termos */}
        <Card>
          <CardHeader>
            <CardTitle>Bem-vindo aos nossos Termos de Uso</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-sm sm:prose max-w-none">
            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">1. Aceitação dos Termos</h2>
              <p className="text-muted-foreground mb-4">
                Ao acessar e utilizar esta plataforma, você concorda em cumprir e estar vinculado
                aos seguintes termos e condições de uso. Se você não concordar com qualquer parte
                destes termos, não deve utilizar nossos serviços.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">2. Descrição do Serviço</h2>
              <p className="text-muted-foreground mb-4">
                Nossa plataforma oferece serviços de automação e gestão de atendimento via WhatsApp
                para escritórios de advocacia, incluindo:
              </p>
              <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-2">
                <li>Agente de IA para atendimento automatizado de clientes</li>
                <li>Gestão de leads e conversas</li>
                <li>Integração com WhatsApp Business</li>
                <li>Análises e relatórios de atendimento</li>
                <li>Personalização de configurações do agente virtual</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">3. Cadastro e Conta de Usuário</h2>
              <p className="text-muted-foreground mb-4">
                Para utilizar nossos serviços, você deve:
              </p>
              <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-2">
                <li>Fornecer informações verdadeiras, precisas e completas durante o cadastro</li>
                <li>Manter suas credenciais de acesso seguras e confidenciais</li>
                <li>Notificar-nos imediatamente sobre qualquer uso não autorizado de sua conta</li>
                <li>Ser responsável por todas as atividades realizadas em sua conta</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">4. Planos e Pagamentos</h2>
              <p className="text-muted-foreground mb-4">
                Os serviços são oferecidos mediante assinatura de planos mensais. Você concorda que:
              </p>
              <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-2">
                <li>Os valores dos planos estão sujeitos a alterações mediante aviso prévio</li>
                <li>O pagamento é processado automaticamente no início de cada período de cobrança</li>
                <li>O cancelamento pode ser feito a qualquer momento através do painel de controle</li>
                <li>Não há reembolso proporcional em caso de cancelamento durante o período pago</li>
                <li>O limite de mensagens é renovado mensalmente de acordo com seu plano</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">5. Uso Aceitável</h2>
              <p className="text-muted-foreground mb-4">
                Você concorda em NÃO utilizar nossos serviços para:
              </p>
              <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-2">
                <li>Enviar spam ou mensagens não solicitadas em massa</li>
                <li>Violar leis ou regulamentos aplicáveis</li>
                <li>Infringir direitos de propriedade intelectual de terceiros</li>
                <li>Transmitir conteúdo ofensivo, difamatório ou ilegal</li>
                <li>Interferir ou comprometer a segurança da plataforma</li>
                <li>Utilizar a plataforma para fins fraudulentos</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">6. Integração com WhatsApp</h2>
              <p className="text-muted-foreground mb-4">
                A integração com WhatsApp está sujeita aos termos de serviço do WhatsApp. Você é
                responsável por garantir que o uso do WhatsApp Business esteja em conformidade com
                as políticas da Meta/WhatsApp.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">7. Propriedade Intelectual</h2>
              <p className="text-muted-foreground mb-4">
                Todo o conteúdo, software, design e funcionalidades da plataforma são propriedade
                exclusiva da empresa e estão protegidos por leis de propriedade intelectual. Você
                recebe apenas uma licença limitada de uso, que não confere direitos de propriedade.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">8. Privacidade e Proteção de Dados</h2>
              <p className="text-muted-foreground mb-4">
                O tratamento de dados pessoais está regido pela nossa Política de Privacidade,
                que está em conformidade com a Lei Geral de Proteção de Dados (LGPD). Ao utilizar
                nossos serviços, você concorda com nossa Política de Privacidade.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">9. Limitação de Responsabilidade</h2>
              <p className="text-muted-foreground mb-4">
                Nossos serviços são fornecidos "como estão". Não garantimos que:
              </p>
              <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-2">
                <li>Os serviços estarão sempre disponíveis, ininterruptos ou livres de erros</li>
                <li>As informações fornecidas pela IA sejam precisas ou completas</li>
                <li>Os resultados específicos serão alcançados</li>
              </ul>
              <p className="text-muted-foreground mb-4">
                Não nos responsabilizamos por danos indiretos, incidentais ou consequenciais
                decorrentes do uso ou impossibilidade de uso dos serviços.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">10. Suspensão e Cancelamento</h2>
              <p className="text-muted-foreground mb-4">
                Reservamo-nos o direito de suspender ou cancelar sua conta, a qualquer momento,
                se houver violação destes termos ou se identificarmos uso inadequado da plataforma.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">11. Modificações nos Termos</h2>
              <p className="text-muted-foreground mb-4">
                Podemos atualizar estes Termos de Uso periodicamente. As alterações entrarão em
                vigor imediatamente após a publicação. O uso continuado dos serviços após as
                alterações constitui aceitação dos novos termos.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">12. Lei Aplicável e Foro</h2>
              <p className="text-muted-foreground mb-4">
                Estes Termos de Uso são regidos pelas leis da República Federativa do Brasil.
                Qualquer disputa será submetida ao foro da comarca de [Sua Cidade], com exclusão
                de qualquer outro, por mais privilegiado que seja.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">13. Contato</h2>
              <p className="text-muted-foreground mb-4">
                Para dúvidas sobre estes Termos de Uso, entre em contato através da página de
                contato da plataforma ou pelo e-mail: suporte@exemplo.com
              </p>
            </section>
          </CardContent>
        </Card>

        {/* Botão Voltar no Final */}
        <div className="mt-8 flex justify-center">
          <Button onClick={handleBack} size="lg">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para {isAuthenticated ? "Dashboard" : "Home"}
          </Button>
        </div>
      </div>
    </div>
  )
}
