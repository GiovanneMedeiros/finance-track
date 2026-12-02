import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

import { analyticsEnabled, resetConsent } from '@/services/analytics'

const CONTACT_EMAIL = 'financetrack.suporte@gmail.com'
const CONTROLLER = 'Giovanne Medeiros da Silva'
const UPDATED_AT = '28 de novembro de 2026'

function LegalLayout({ title, updatedAt = UPDATED_AT, children }) {
  return (
    <div className="min-h-screen bg-[#f7faf8] text-slate-800 dark:bg-[#0b0e13] dark:text-slate-200">
      <header className="border-b border-slate-900/5 bg-white/80 dark:border-white/5 dark:bg-slate-950/60">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/finance-track-icon.png" alt="" aria-hidden="true" className="h-8 w-8" />
            <span className="font-display text-base font-bold text-slate-900 dark:text-white">FinanceTrack</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          >
            <ArrowLeft size={15} /> Voltar
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Última atualização: {updatedAt}</p>
        <div className="legal-content mt-8 space-y-8 text-[15px] leading-7">{children}</div>
      </main>

      <footer className="border-t border-slate-900/5 px-4 py-8 text-center text-xs text-slate-500 dark:border-white/5">
        <Link to="/privacidade" className="hover:underline">Política de Privacidade</Link>
        <span className="mx-2">·</span>
        <Link to="/termos" className="hover:underline">Termos de Uso</Link>
        <span className="mx-2">·</span>
        <Link to="/cancelamento" className="hover:underline">Cancelamento e reembolso</Link>
        <p className="mt-2">© {new Date().getFullYear()} FinanceTrack</p>
      </footer>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{title}</h2>
      {children}
    </section>
  )
}

function List({ items }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5 marker:text-emerald-600">
      {items.map((item) => (
        <li key={typeof item === 'string' ? item : item.key}>{typeof item === 'string' ? item : item.node}</li>
      ))}
    </ul>
  )
}

const mail = (
  <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-emerald-700 underline dark:text-emerald-400">
    {CONTACT_EMAIL}
  </a>
)

export function PrivacyPage() {
  const handleResetConsent = () => {
    resetConsent()
    window.location.reload()
  }

  return (
    <LegalLayout title="Política de Privacidade">
      <p>
        Esta política explica quais dados o FinanceTrack coleta, para que usa, com quem compartilha e como você exerce
        os seus direitos previstos na Lei Geral de Proteção de Dados (Lei nº 13.709/2018, a LGPD).
      </p>

      <Section title="1. Quem é o responsável pelos seus dados">
        <p>
          O controlador dos dados é {CONTROLLER}, responsável pelo FinanceTrack. Para qualquer assunto sobre privacidade,
          inclusive falar com o encarregado de dados, escreva para {mail}.
        </p>
      </Section>

      <Section title="2. Dados que coletamos">
        <List
          items={[
            'Dados da conta: nome, e-mail e senha. A senha é guardada de forma criptografada pelo nosso provedor de autenticação e ninguém da equipe tem acesso a ela.',
            'Dados financeiros que você cadastra: transações, valores, datas, categorias, orçamentos, metas, saldo informado e cartões (apelido, banco, bandeira, limite, datas de fechamento e vencimento e, se você informar, os 4 últimos dígitos). Nunca pedimos o número completo do cartão nem a senha do banco.',
            'Arquivos CSV que você importa: o conteúdo é lido para criar as transações que você confirmar.',
            'Assinatura Premium: identificadores do pedido e da assinatura gerados pela Cakto, a plataforma de pagamento. Os dados do cartão ou do Pix ficam com a Cakto e não passam pelo FinanceTrack.',
            'Finance AI (apenas Premium): as mensagens que você envia, as respostas e um resumo das suas transações usado para responder.',
            'Origem do cadastro: parâmetros de campanha do link pelo qual você chegou (por exemplo, utm_source e utm_campaign).',
            'Medição de anúncios: dados de navegação coletados pelo Meta Pixel, somente se você aceitar no aviso de cookies.',
            'Dados técnicos: registros de acesso e de erro necessários para manter o serviço seguro e funcionando.',
          ]}
        />
      </Section>

      <Section title="3. Para que usamos os dados e com qual base legal">
        <List
          items={[
            'Prestar o serviço, ou seja, guardar e organizar as suas finanças, gerar gráficos, alertas e relatórios (execução de contrato, art. 7º, V, da LGPD).',
            'Processar a assinatura Premium e liberar os recursos pagos (execução de contrato).',
            'Responder às suas perguntas no Finance AI (execução de contrato).',
            'Proteger a conta, prevenir fraudes e corrigir erros (legítimo interesse, art. 7º, IX).',
            'Medir o resultado dos nossos anúncios (consentimento, art. 7º, I). Você pode recusar sem perder nenhum recurso.',
            'Cumprir obrigações legais e fiscais (art. 7º, II).',
          ]}
        />
        <p>Não vendemos os seus dados e não os usamos para oferecer produtos de terceiros.</p>
      </Section>

      <Section title="4. Com quem compartilhamos">
        <p>Usamos fornecedores que tratam dados em nosso nome, apenas para as finalidades acima:</p>
        <List
          items={[
            'Supabase: banco de dados e autenticação.',
            'Vercel: hospedagem do site.',
            'Cakto: processamento dos pagamentos do plano Premium.',
            'OpenAI: gera as respostas do Finance AI. As conversas são enviadas com armazenamento desativado e, segundo a política da OpenAI, dados enviados pela API não são usados para treinar modelos.',
            'Meta (Facebook e Instagram): somente se você aceitar a medição de anúncios.',
            'Pluggy: conexão automática com bancos. O recurso está desativado no momento e, se for ativado, só será usado com a sua autorização expressa.',
          ]}
        />
        <p>
          Esses fornecedores podem tratar dados fora do Brasil, principalmente nos Estados Unidos. Essa transferência
          segue o art. 33 da LGPD, com fornecedores que adotam medidas de segurança adequadas.
        </p>
      </Section>

      <Section title="5. Por quanto tempo guardamos">
        <p>
          Guardamos os dados enquanto a sua conta existir. Quando você exclui a conta, os seus dados financeiros, cartões,
          conversas do Finance AI e o seu perfil são apagados. Registros de pagamento podem ser mantidos pela Cakto e por
          nós pelo prazo exigido pela legislação fiscal.
        </p>
      </Section>

      <Section title="6. Como protegemos">
        <p>
          Toda a comunicação usa conexão criptografada (HTTPS). No banco de dados, cada registro fica isolado por usuário,
          e uma pessoa não consegue ler os dados de outra. O acesso administrativo é restrito.
        </p>
      </Section>

      <Section title="7. Seus direitos">
        <p>Pela LGPD (art. 18), você pode a qualquer momento:</p>
        <List
          items={[
            'confirmar se tratamos os seus dados e ter acesso a eles;',
            'corrigir dados incompletos ou desatualizados;',
            'pedir a portabilidade ou uma cópia dos seus dados;',
            'pedir a exclusão dos dados;',
            'saber com quem compartilhamos os seus dados;',
            'revogar o consentimento dado para a medição de anúncios.',
          ]}
        />
        <p>
          Você pode excluir a conta e todos os dados em <strong>Configurações → Excluir conta</strong>. Para os demais
          pedidos, escreva para {mail}. Respondemos em até 15 dias.
        </p>
      </Section>

      <Section title="8. Cookies e armazenamento no navegador">
        <p>
          Usamos o armazenamento do navegador para manter você conectado e lembrar preferências, como o tema claro ou
          escuro. Esses itens são necessários para o app funcionar. Os cookies de medição do Meta Pixel só são ativados se
          você aceitar no aviso exibido na primeira visita.
        </p>
        {analyticsEnabled ? (
          <button
            type="button"
            onClick={handleResetConsent}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800"
          >
            Rever minha escolha sobre cookies de medição
          </button>
        ) : null}
      </Section>

      <Section title="9. Menores de idade">
        <p>O FinanceTrack é destinado a maiores de 18 anos e não coleta dados de crianças e adolescentes de forma intencional.</p>
      </Section>

      <Section title="10. Mudanças nesta política">
        <p>
          Podemos atualizar esta política. Quando a mudança for relevante, avisaremos pelo app ou por e-mail. A data da
          última atualização fica no topo desta página.
        </p>
      </Section>
    </LegalLayout>
  )
}

export function TermsPage() {
  return (
    <LegalLayout title="Termos de Uso">
      <p>
        Estes termos regem o uso do FinanceTrack. Ao criar uma conta, você declara que leu e concorda com eles e com a{' '}
        <Link to="/privacidade" className="font-medium text-emerald-700 underline dark:text-emerald-400">
          Política de Privacidade
        </Link>
        .
      </p>

      <Section title="1. O que é o FinanceTrack">
        <p>
          O FinanceTrack é uma ferramenta para organizar as suas finanças pessoais: registrar gastos e receitas, controlar
          cartões e faturas, definir orçamentos e metas. O FinanceTrack não é banco nem instituição financeira, não
          movimenta dinheiro e não oferece consultoria de investimentos. As análises do Finance AI são informativas e não
          substituem a orientação de um profissional.
        </p>
      </Section>

      <Section title="2. Sua conta">
        <List
          items={[
            'Você precisa ter 18 anos ou mais.',
            'As informações do cadastro devem ser verdadeiras.',
            'Você é responsável por manter a sua senha em segredo e pelo que for feito na sua conta.',
            'Os dados financeiros são informados por você, que é responsável por conferi-los.',
          ]}
        />
      </Section>

      <Section title="3. Planos e pagamento">
        <List
          items={[
            'Plano Grátis: gratuito, sem prazo e sem cartão de crédito.',
            'Plano Premium: R$ 29,90 por mês, pago por Pix ou cartão de crédito pela Cakto. A assinatura renova automaticamente a cada mês até ser cancelada.',
            {
              key: 'cancel',
              node: (
                <>
                  Você pode cancelar a qualquer momento pelo link de gerenciamento da assinatura enviado pela Cakto ou
                  escrevendo para {mail}. Os recursos Premium continuam liberados até o fim do período já pago.
                </>
              ),
            },
            'Direito de arrependimento: se pedir o cancelamento em até 7 dias após a primeira contratação, você recebe o reembolso integral, conforme o art. 49 do Código de Defesa do Consumidor.',
            'Se o preço mudar, avisaremos com antecedência, e o novo valor só vale para as cobranças seguintes.',
          ]}
        />
      </Section>

      <Section title="4. Uso permitido">
        <p>Não é permitido usar o FinanceTrack para atividades ilegais, tentar acessar dados de outras pessoas, sobrecarregar ou atacar o serviço, nem copiar ou revender o software.</p>
      </Section>

      <Section title="5. Disponibilidade e responsabilidade">
        <p>
          Trabalhamos para manter o serviço disponível e os seus dados seguros, mas podem ocorrer interrupções para
          manutenção ou por falhas de fornecedores. O FinanceTrack não se responsabiliza por decisões financeiras tomadas
          com base nas informações do app nem por dados cadastrados de forma incorreta.
        </p>
      </Section>

      <Section title="6. Encerramento">
        <p>
          Você pode excluir a sua conta a qualquer momento em Configurações → Excluir conta. Podemos suspender contas que
          violem estes termos, com aviso prévio quando possível.
        </p>
      </Section>

      <Section title="7. Mudanças nos termos">
        <p>Podemos atualizar estes termos. Mudanças relevantes serão avisadas pelo app ou por e-mail antes de valerem.</p>
      </Section>

      <Section title="8. Contato e foro">
        <p>
          Dúvidas: {mail}. Estes termos seguem as leis brasileiras. Fica eleito o foro do domicílio do consumidor para
          resolver qualquer questão.
        </p>
      </Section>
    </LegalLayout>
  )
}

export function RefundPage() {
  return (
    <LegalLayout title="Cancelamento e reembolso" updatedAt="2 de dezembro de 2026">
      <p>
        Esta página resume como cancelar o plano Premium do FinanceTrack e como funciona o reembolso. Ela segue os{' '}
        <Link to="/termos" className="font-medium text-emerald-700 underline dark:text-emerald-400">
          Termos de Uso
        </Link>
        .
      </p>

      <Section title="Como cancelar">
        <List
          items={[
            'Pelo link de gerenciamento da assinatura que a Cakto (a plataforma de pagamento) envia por e-mail.',
            { key: 'mail-cancel', node: <>Ou escrevendo para {mail}, com o e-mail da sua conta no FinanceTrack.</> },
            'Os recursos Premium continuam liberados até o fim do período já pago.',
            'O cancelamento vale para as próximas cobranças: depois dele, a assinatura não renova.',
          ]}
        />
      </Section>

      <Section title="Reembolso">
        <List
          items={[
            'Se você pedir o cancelamento em até 7 dias após a primeira contratação, o reembolso é integral, conforme o art. 49 do Código de Defesa do Consumidor (direito de arrependimento).',
            { key: 'mail-refund', node: <>Para pedir, escreva para {mail} informando o e-mail da conta e que deseja o reembolso.</> },
            'Quem já tinha o Premium e renovou o plano segue os Termos de Uso: o cancelamento evita as próximas cobranças.',
          ]}
        />
      </Section>

      <Section title="Plano Grátis e exclusão da conta">
        <List
          items={[
            'O plano Grátis não tem cobrança e não precisa ser cancelado.',
            'Se você tem Premium, cancele a assinatura antes de excluir a conta (Configurações → Excluir conta).',
          ]}
        />
      </Section>

      <Section title="Dúvidas">
        <p>Fale com a gente em {mail}. Estamos aqui para ajudar.</p>
      </Section>
    </LegalLayout>
  )
}
