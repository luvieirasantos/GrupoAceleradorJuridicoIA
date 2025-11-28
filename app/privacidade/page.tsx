/**
 * Página de Política de Privacidade
 *
 * Exibe a política de privacidade e proteção de dados da plataforma.
 * Em conformidade com a LGPD (Lei Geral de Proteção de Dados).
 * Acessível tanto para usuários autenticados quanto não autenticados.
 *
 * @page
 */

"use client"

import { useRouter } from "next/navigation"
import { ArrowLeft, Shield } from "lucide-react"
import { Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui"
import { authService } from "@/lib/services"

export default function PrivacidadePage() {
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
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Política de Privacidade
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

        {/* Conteúdo da Política */}
        <Card>
          <CardHeader>
            <CardTitle>Compromisso com sua Privacidade</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-sm sm:prose max-w-none">
            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">1. Introdução</h2>
              <p className="text-muted-foreground mb-4">
                Esta Política de Privacidade descreve como coletamos, usamos, armazenamos e
                protegemos suas informações pessoais quando você utiliza nossa plataforma de
                automação de atendimento via WhatsApp para escritórios de advocacia.
              </p>
              <p className="text-muted-foreground mb-4">
                Estamos comprometidos com a privacidade e segurança dos seus dados, em conformidade
                com a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018) e demais
                legislações aplicáveis.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">2. Responsável pelo Tratamento de Dados</h2>
              <p className="text-muted-foreground mb-4">
                [Nome da Empresa]<br />
                CNPJ: [Número do CNPJ]<br />
                Endereço: [Endereço Completo]<br />
                E-mail: privacidade@exemplo.com
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">3. Dados Coletados</h2>

              <h3 className="text-lg font-semibold mb-3 mt-6">3.1. Dados Fornecidos por Você</h3>
              <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-2">
                <li><strong>Dados de Cadastro:</strong> nome, e-mail, telefone, CPF/CNPJ</li>
                <li><strong>Dados do Escritório:</strong> nome do escritório, nome do advogado responsável, áreas de atuação</li>
                <li><strong>Dados de Pagamento:</strong> informações de cartão de crédito (processadas por gateway seguro)</li>
                <li><strong>Configurações da IA:</strong> personalizações do agente virtual</li>
              </ul>

              <h3 className="text-lg font-semibold mb-3 mt-6">3.2. Dados Coletados Automaticamente</h3>
              <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-2">
                <li><strong>Dados de Uso:</strong> páginas visitadas, tempo de sessão, funcionalidades utilizadas</li>
                <li><strong>Dados Técnicos:</strong> endereço IP, tipo de navegador, sistema operacional</li>
                <li><strong>Conversas do WhatsApp:</strong> mensagens trocadas através da integração com WhatsApp</li>
                <li><strong>Dados de Performance:</strong> quantidade de mensagens enviadas, taxa de resposta</li>
              </ul>

              <h3 className="text-lg font-semibold mb-3 mt-6">3.3. Dados de Terceiros</h3>
              <p className="text-muted-foreground mb-4">
                Recebemos dados dos seus clientes quando eles interagem com o agente de IA via
                WhatsApp, incluindo nome, telefone e conteúdo das mensagens.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">4. Finalidade do Tratamento de Dados</h2>
              <p className="text-muted-foreground mb-4">
                Utilizamos seus dados pessoais para:
              </p>
              <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-2">
                <li>Criar e gerenciar sua conta na plataforma</li>
                <li>Processar pagamentos e emitir cobranças</li>
                <li>Fornecer os serviços de automação de atendimento</li>
                <li>Personalizar o agente de IA conforme suas configurações</li>
                <li>Enviar notificações importantes sobre o serviço</li>
                <li>Melhorar a experiência do usuário e desenvolver novos recursos</li>
                <li>Gerar relatórios e análises de uso</li>
                <li>Cumprir obrigações legais e regulatórias</li>
                <li>Prevenir fraudes e garantir a segurança da plataforma</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">5. Base Legal para o Tratamento</h2>
              <p className="text-muted-foreground mb-4">
                O tratamento dos seus dados pessoais está fundamentado nas seguintes bases legais:
              </p>
              <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-2">
                <li><strong>Execução de Contrato:</strong> para fornecer os serviços contratados</li>
                <li><strong>Consentimento:</strong> para envio de comunicações de marketing (quando aplicável)</li>
                <li><strong>Legítimo Interesse:</strong> para melhorias da plataforma e prevenção de fraudes</li>
                <li><strong>Obrigação Legal:</strong> para cumprimento de obrigações fiscais e regulatórias</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">6. Compartilhamento de Dados</h2>
              <p className="text-muted-foreground mb-4">
                Seus dados podem ser compartilhados com:
              </p>
              <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-2">
                <li><strong>Processadores de Pagamento:</strong> para processar transações financeiras</li>
                <li><strong>Provedores de Infraestrutura:</strong> serviços de hospedagem e armazenamento de dados</li>
                <li><strong>WhatsApp/Meta:</strong> para integração e funcionamento do serviço de mensagens</li>
                <li><strong>Autoridades Competentes:</strong> quando exigido por lei ou ordem judicial</li>
              </ul>
              <p className="text-muted-foreground mb-4">
                <strong>Não vendemos ou alugamos seus dados pessoais a terceiros.</strong>
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">7. Armazenamento e Segurança</h2>

              <h3 className="text-lg font-semibold mb-3 mt-6">7.1. Localização dos Dados</h3>
              <p className="text-muted-foreground mb-4">
                Seus dados são armazenados em servidores localizados no Brasil e/ou em datacenters
                internacionais que atendem aos padrões de segurança e privacidade exigidos pela LGPD.
              </p>

              <h3 className="text-lg font-semibold mb-3 mt-6">7.2. Medidas de Segurança</h3>
              <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-2">
                <li>Criptografia de dados em trânsito (HTTPS/TLS)</li>
                <li>Criptografia de dados sensíveis em repouso</li>
                <li>Controles de acesso baseados em funções</li>
                <li>Monitoramento contínuo de segurança</li>
                <li>Backups regulares e plano de recuperação de desastres</li>
                <li>Auditorias periódicas de segurança</li>
              </ul>

              <h3 className="text-lg font-semibold mb-3 mt-6">7.3. Prazo de Retenção</h3>
              <p className="text-muted-foreground mb-4">
                Mantemos seus dados pessoais pelo tempo necessário para cumprir as finalidades
                descritas nesta política ou conforme exigido por lei. Após o cancelamento da conta,
                seus dados serão excluídos ou anonimizados em até 90 dias, exceto quando houver
                obrigação legal de retenção.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">8. Seus Direitos como Titular dos Dados</h2>
              <p className="text-muted-foreground mb-4">
                De acordo com a LGPD, você tem os seguintes direitos:
              </p>
              <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-2">
                <li><strong>Confirmação e Acesso:</strong> confirmar se tratamos seus dados e acessá-los</li>
                <li><strong>Correção:</strong> solicitar a correção de dados incompletos ou desatualizados</li>
                <li><strong>Anonimização ou Exclusão:</strong> solicitar anonimização ou exclusão de dados desnecessários</li>
                <li><strong>Portabilidade:</strong> solicitar a portabilidade dos dados a outro fornecedor</li>
                <li><strong>Revogação do Consentimento:</strong> revogar o consentimento a qualquer momento</li>
                <li><strong>Informação sobre Compartilhamento:</strong> saber com quem compartilhamos seus dados</li>
                <li><strong>Oposição:</strong> opor-se ao tratamento realizado com base em legítimo interesse</li>
              </ul>
              <p className="text-muted-foreground mb-4">
                Para exercer seus direitos, entre em contato através do e-mail: privacidade@exemplo.com
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">9. Cookies e Tecnologias Similares</h2>
              <p className="text-muted-foreground mb-4">
                Utilizamos cookies e tecnologias similares para:
              </p>
              <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-2">
                <li>Manter você autenticado na plataforma</li>
                <li>Lembrar suas preferências e configurações</li>
                <li>Analisar o uso da plataforma e melhorar a experiência</li>
                <li>Personalizar conteúdo e funcionalidades</li>
              </ul>
              <p className="text-muted-foreground mb-4">
                Você pode gerenciar cookies através das configurações do seu navegador.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">10. Dados de Menores de Idade</h2>
              <p className="text-muted-foreground mb-4">
                Nossa plataforma não é direcionada a menores de 18 anos. Não coletamos
                intencionalmente dados de menores. Se você é pai/mãe ou responsável e acredita
                que seu filho forneceu dados pessoais, entre em contato conosco para exclusão.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">11. Transferência Internacional de Dados</h2>
              <p className="text-muted-foreground mb-4">
                Alguns de nossos fornecedores de serviços podem estar localizados fora do Brasil.
                Nestes casos, garantimos que a transferência seja realizada em conformidade com a
                LGPD e que os dados recebam nível de proteção adequado.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">12. Alterações nesta Política</h2>
              <p className="text-muted-foreground mb-4">
                Podemos atualizar esta Política de Privacidade periodicamente. Notificaremos você
                sobre alterações significativas através de e-mail ou aviso na plataforma. A data
                da última atualização estará sempre indicada no topo desta página.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">13. Encarregado de Proteção de Dados (DPO)</h2>
              <p className="text-muted-foreground mb-4">
                Para questões relacionadas à proteção de dados, você pode entrar em contato com
                nosso Encarregado de Proteção de Dados:
              </p>
              <p className="text-muted-foreground mb-4">
                E-mail: dpo@exemplo.com<br />
                Telefone: (XX) XXXX-XXXX
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">14. Autoridade Nacional de Proteção de Dados (ANPD)</h2>
              <p className="text-muted-foreground mb-4">
                Você também tem o direito de apresentar reclamações à Autoridade Nacional de
                Proteção de Dados (ANPD) se considerar que o tratamento dos seus dados pessoais
                não está em conformidade com a LGPD.
              </p>
              <p className="text-muted-foreground mb-4">
                Website: <a href="https://www.gov.br/anpd" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">www.gov.br/anpd</a>
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4">15. Contato</h2>
              <p className="text-muted-foreground mb-4">
                Para dúvidas, solicitações ou exercício dos seus direitos relativos a esta
                Política de Privacidade, entre em contato:
              </p>
              <p className="text-muted-foreground mb-4">
                E-mail: privacidade@exemplo.com<br />
                Endereço: [Endereço Completo]<br />
                Telefone: (XX) XXXX-XXXX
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
