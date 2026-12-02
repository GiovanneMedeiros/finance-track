import { motion } from 'framer-motion'
import {
  BellRing,
  Check,
  ChevronDown,
  CreditCard,
  EyeOff,
  FileLock2,
  FileUp,
  KeyRound,
  LineChart,
  Lock,
  PieChart,
  Sparkles,
  Target,
  UserCheck,
  Wallet,
} from 'lucide-react'

const MotionDiv = motion.div

const banks = [
  { name: 'Nubank', color: '#8a05be' },
  { name: 'PicPay', color: '#21c25e' },
  { name: 'C6 Bank', color: '#2a2a2a' },
  { name: 'Inter', color: '#ff7a00' },
  { name: 'Itaú', color: '#ec7000' },
  { name: 'Bradesco', color: '#cc092f' },
  { name: 'Santander', color: '#ec0000' },
  { name: 'Banco do Brasil', color: '#fcd116' },
  { name: 'Caixa', color: '#0070af' },
  { name: 'Mercado Pago', color: '#00b1ea' },
  { name: 'XP', color: '#111111' },
  { name: 'BTG', color: '#0b2a5b' },
]

export function BankMarquee() {
  const row = [...banks, ...banks]
  return (
    <div className="relative overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
      <div className="marquee flex w-max gap-3">
        {row.map((bank, index) => (
          <span
            key={`${bank.name}-${index}`}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-slate-900/8 bg-white/60 px-4 py-2 text-sm font-medium text-slate-700 backdrop-blur dark:border-white/8 dark:bg-white/[0.04] dark:text-slate-200"
          >
            <span className="h-2.5 w-2.5 rounded-full ring-2 ring-white/40" style={{ background: bank.color }} />
            {bank.name}
          </span>
        ))}
      </div>
    </div>
  )
}

const features = [
  {
    icon: FileUp,
    title: 'Importe extratos em CSV',
    text: 'Envie o CSV exportado do banco, confira a prévia e salve só os lançamentos válidos.',
    color: 'bg-emerald-600',
  },
  {
    icon: CreditCard,
    title: 'Todos os cartões juntos (Premium)',
    text: 'No plano Premium, cadastre os cartões de todos os bancos e veja limites, vencimentos e faturas lado a lado, sem abrir cinco apps.',
    color: 'bg-violet-600',
  },
  {
    icon: PieChart,
    title: 'Para onde vai seu dinheiro',
    text: 'Gráficos por categoria e por mês mostram exatamente onde dá para economizar.',
    color: 'bg-sky-600',
  },
  {
    icon: Target,
    title: 'Metas que se cumprem (Premium)',
    text: 'No plano Premium, defina objetivos, acompanhe o progresso e veja quando uma categoria passa do orçamento.',
    color: 'bg-orange-500',
  },
]

export function FeaturesSection() {
  return (
    <section className="space-y-10">
      <MotionDiv
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6 }}
        className="mx-auto max-w-2xl text-center"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600 dark:text-emerald-400">
          Recursos
        </p>
        <h2 className="mt-3 text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
          Controle financeiro sem planilha e sem dor de cabeça
        </h2>
      </MotionDiv>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature, index) => {
          const Icon = feature.icon
          return (
            <MotionDiv
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              whileHover={{ y: -6 }}
              className="group relative overflow-hidden rounded-3xl border border-slate-900/8 bg-white/60 p-6 backdrop-blur transition-shadow hover:shadow-[0_24px_60px_-20px_rgba(15,23,42,0.25)] dark:border-white/8 dark:bg-white/[0.03] dark:hover:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)]"
            >
              <div className={`relative inline-flex h-12 w-12 items-center justify-center rounded-2xl ${feature.color} text-white`}>
                <Icon size={22} />
              </div>
              <h3 className="relative mt-5 text-lg font-semibold text-slate-900 dark:text-white">{feature.title}</h3>
              <p className="relative mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{feature.text}</p>
            </MotionDiv>
          )
        })}
      </div>
    </section>
  )
}

const months = [42, 58, 49, 71, 63, 80, 68, 54, 76, 62, 88, 70]
const monthLabels = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']

export function DashboardPreview() {
  return (
    <MotionDiv
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-[32px] border border-slate-900/8 bg-white/70 p-5 shadow-[0_40px_100px_-30px_rgba(15,23,42,0.3)] backdrop-blur-xl dark:border-white/8 dark:bg-slate-900/60 dark:shadow-[0_40px_100px_-30px_rgba(0,0,0,0.8)] sm:p-8"
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr] lg:items-center">
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600 dark:text-emerald-400">
            Dashboard
          </p>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
            Seu ano financeiro em um olhar
          </h2>
          <p className="text-sm leading-6 text-slate-600 dark:text-slate-400">
            Receitas, despesas e saldo atualizados a cada lançamento. No orçamento, você vê quando uma
            categoria passa do limite.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2">
            {[
              { icon: Wallet, label: 'Receitas', value: 'R$ 9.850', tone: 'text-emerald-500' },
              { icon: LineChart, label: 'Despesas', value: 'R$ 6.212', tone: 'text-rose-500' },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-slate-900/8 p-3 dark:border-white/8">
                <item.icon size={16} className={item.tone} />
                <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">{item.label}</div>
                <div className="font-display text-lg font-bold text-slate-900 dark:text-white">{item.value}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-900/8 bg-slate-50/80 p-5 dark:border-white/8 dark:bg-slate-950/60">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Gastos mensais · 2026</div>
              <div className="font-display text-2xl font-bold text-slate-900 dark:text-white">R$ 74.532</div>
            </div>
            <MotionDiv
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 2.4, repeat: Infinity }}
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-600 dark:text-amber-300"
            >
              <BellRing size={12} /> Lazer +18%
            </MotionDiv>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Exemplo ilustrativo, não são dados reais.</p>
          <div className="mt-5 flex h-44 items-end gap-1.5 sm:gap-2.5">
            {months.map((value, index) => (
              <div key={index} className="flex h-full flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                <MotionDiv
                  initial={{ height: 0 }}
                  whileInView={{ height: `${value}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.2 + index * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className={`w-full rounded-t-lg ${
                    index === 10
                      ? 'bg-emerald-500'
                      : 'bg-slate-900/10 dark:bg-white/10'
                  }`}
                />
                </div>
                <span className="text-[10px] text-slate-400">{monthLabels[index]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </MotionDiv>
  )
}

function SectionHeading({ eyebrow, title, text }) {
  return (
    <MotionDiv
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6 }}
      className="mx-auto max-w-2xl text-center"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600 dark:text-emerald-400">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">{title}</h2>
      {text ? <p className="mt-4 text-slate-600 dark:text-slate-400">{text}</p> : null}
    </MotionDiv>
  )
}

const plans = [
  {
    id: 'free',
    name: 'Grátis',
    price: 'R$ 0',
    period: 'para sempre',
    description: 'Tudo o que você precisa para organizar o dia a dia.',
    cta: 'Começar grátis',
    features: [
      'Dashboard com receitas, despesas e saldo',
      'Lançamentos e categorias ilimitados',
      'Importação de extratos em CSV',
      'Modo claro e escuro',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 'R$ 29,90',
    period: 'por mês',
    description: 'Para quem quer planejar e enxergar o futuro do seu dinheiro.',
    cta: 'Assinar Premium',
    highlight: true,
    features: [
      'Tudo do plano Grátis',
      'Cartões de todos os bancos, com compras e faturas',
      'Planejamento mensal por categoria',
      'Metas com acompanhamento de progresso',
      'Relatórios avançados',
      'Insights inteligentes sobre seus gastos',
      'FinanceTrack IA (em breve)',
    ],
  },
]

export function PricingSection({ onSelectPlan }) {
  return (
    <section className="space-y-10">
      <SectionHeading
        eyebrow="Planos"
        title="Comece grátis. Evolua quando quiser."
        text="Sem fidelidade e sem cartão de crédito para começar."
      />

      <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-2">
        {plans.map((plan, index) => (
          <MotionDiv
            key={plan.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className={`relative flex flex-col overflow-hidden rounded-[28px] p-7 sm:p-8 ${
              plan.highlight
                ? 'bg-slate-900 text-white shadow-xl dark:bg-white/[0.06] dark:ring-1 dark:ring-emerald-400/40'
                : 'border border-slate-900/8 bg-white/60 backdrop-blur dark:border-white/8 dark:bg-white/[0.03]'
            }`}
          >
            {plan.highlight ? (
              <>
                <span className="absolute right-6 top-6 inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <Sparkles size={12} />
                  Mais completo
                </span>
              </>
            ) : null}

            <div className="relative">
              <h3 className={`text-lg font-semibold ${plan.highlight ? 'text-white' : 'text-slate-900 dark:text-white'}`}>{plan.name}</h3>
              <p className={`mt-1 text-sm ${plan.highlight ? 'text-slate-300' : 'text-slate-600 dark:text-slate-400'}`}>{plan.description}</p>
              <div className="mt-6 flex items-baseline gap-2">
                <span className={`font-display text-4xl font-bold ${plan.highlight ? 'text-white' : 'text-slate-900 dark:text-white'}`}>{plan.price}</span>
                <span className={`text-sm ${plan.highlight ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'}`}>{plan.period}</span>
              </div>
            </div>

            <ul className="relative mt-7 flex-1 space-y-3">
              {plan.features.map((feature) => (
                <li key={feature} className={`flex gap-3 text-sm ${plan.highlight ? 'text-slate-200' : 'text-slate-700 dark:text-slate-300'}`}>
                  <Check size={18} className="mt-px shrink-0 text-emerald-500" />
                  {feature}
                </li>
              ))}
            </ul>

            <motion.button
              type="button"
              onClick={() => onSelectPlan(plan.id)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className={`relative mt-8 inline-flex h-12 w-full items-center justify-center rounded-2xl text-sm font-semibold transition ${
                plan.highlight
                  ? 'bg-emerald-600 hover:bg-emerald-700 transition-colors text-white'
                  : 'border border-slate-900/10 bg-white text-slate-900 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]'
              }`}
            >
              {plan.cta}
            </motion.button>
          </MotionDiv>
        ))}
      </div>
    </section>
  )
}

const securityItems = [
  {
    icon: KeyRound,
    title: 'Nunca pedimos a senha do banco',
    text: 'Você registra os gastos ou importa um CSV. Não conectamos na sua conta bancária nem guardamos credenciais de banco.',
  },
  {
    icon: FileLock2,
    title: 'Você confere antes de salvar',
    text: 'Na importação de CSV, você vê a prévia dos lançamentos. Só o que você confirmar é salvo.',
  },
  {
    icon: UserCheck,
    title: 'Seus dados são só seus',
    text: 'Cada registro fica isolado por usuário no banco de dados. Ninguém além de você consegue ver seus lançamentos.',
  },
  {
    icon: Lock,
    title: 'Conexão criptografada',
    text: 'Toda a comunicação entre o app e o servidor trafega por HTTPS, e as senhas são armazenadas com hash.',
  },
]

export function SecuritySection() {
  return (
    <section className="relative overflow-hidden rounded-[32px] border border-slate-900/8 bg-white/60 p-6 backdrop-blur-xl dark:border-white/8 dark:bg-white/[0.03] sm:p-10 lg:p-12">
      <div className="relative grid gap-10 lg:grid-cols-[0.9fr_1.4fr] lg:items-center">
        <MotionDiv
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="space-y-4"
        >
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white">
            <EyeOff size={24} />
          </span>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600 dark:text-emerald-400">Segurança</p>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">Seu dinheiro é assunto seu</h2>
          <p className="text-slate-600 dark:text-slate-400">
            Construímos o FinanceTrack para que você tenha controle total das suas finanças sem precisar entregar o
            acesso ao seu banco.
          </p>
        </MotionDiv>

        <div className="grid gap-4 sm:grid-cols-2">
          {securityItems.map((item, index) => {
            const Icon = item.icon
            return (
              <MotionDiv
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                className="rounded-3xl border border-slate-900/8 bg-white/70 p-5 dark:border-white/8 dark:bg-slate-950/40"
              >
                <Icon size={20} className="text-emerald-500" />
                <h3 className="mt-3 font-semibold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-400">{item.text}</p>
              </MotionDiv>
            )
          })}
        </div>
      </div>
    </section>
  )
}

const howItWorksSteps = [
  {
    title: 'Crie sua conta grátis',
    text: 'Leva menos de um minuto e não pede cartão de crédito.',
  },
  {
    title: 'Lance seus gastos',
    text: 'Registre cada compra na hora, ou importe o extrato em CSV com até 500 linhas. No Premium, você ainda cadastra os cartões e acompanha as faturas.',
  },
  {
    title: 'Veja para onde vai o seu dinheiro',
    text: 'Os gastos são separados por categoria e você acompanha o mês em gráficos simples.',
  },
]

export function HowItWorksSection({ onStart }) {
  return (
    <section className="grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
      <MotionDiv
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6 }}
        className="relative mx-auto w-full max-w-md lg:max-w-none"
      >
        <div className="aspect-[4/3] overflow-hidden rounded-[28px] bg-slate-200 dark:bg-slate-800 sm:aspect-square lg:aspect-[4/5]">
          <img
            src="/hero-person.jpg"
            alt="Homem sorrindo enquanto confere os gastos no celular"
            width="720"
            height="900"
            loading="lazy"
            className="h-full w-full object-cover object-[50%_30%]"
          />
        </div>
        <div className="absolute bottom-6 left-6 hidden items-center gap-3 rounded-2xl border border-slate-900/5 bg-white/95 p-3.5 shadow-lg dark:border-white/10 dark:bg-slate-900/95 sm:flex sm:max-w-[300px]">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <Check size={18} />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Plano Grátis para sempre</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Premium só se você quiser, por R$ 29,90/mês</p>
          </div>
        </div>
      </MotionDiv>

      <MotionDiv
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600 dark:text-emerald-400">Como funciona</p>
        <h2 className="mt-3 text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
          Saia da planilha em três passos
        </h2>
        <p className="mt-4 max-w-xl text-slate-600 dark:text-slate-400">
          Feito para quem quer saber quanto já gastou no cartão antes da fatura chegar, sem precisar entender de finanças.
        </p>

        <ol className="mt-8 space-y-6">
          {howItWorksSteps.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-emerald-600 font-display text-base font-bold text-emerald-700 dark:border-emerald-400 dark:text-emerald-300">
                {index + 1}
              </span>
              <div className="pt-1.5">
                <h3 className="font-semibold text-slate-900 dark:text-white">{step.title}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <button
          type="button"
          onClick={onStart}
          className="mt-8 inline-flex h-12 w-full items-center justify-center rounded-2xl bg-emerald-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 sm:w-auto"
        >
          Criar conta grátis
        </button>
      </MotionDiv>
    </section>
  )
}

const faqItems = [
  {
    q: 'O FinanceTrack pede a senha do meu banco?',
    a: 'Não. Você registra os gastos manualmente ou importa o extrato em CSV. Não há conexão com a sua conta bancária e nunca guardamos credenciais do banco.',
  },
  {
    q: 'Ele se conecta sozinho ao meu banco?',
    a: 'Não. O registro é feito por você, lançando cada compra ou importando um arquivo CSV (até 500 linhas por importação, com prévia antes de salvar).',
  },
  {
    q: 'O plano Grátis é grátis mesmo?',
    a: 'Sim. R$ 0, para sempre, sem pedir cartão de crédito. Você só paga se quiser assinar o Premium.',
  },
  {
    q: 'O que o Premium inclui e quanto custa?',
    a: 'R$ 29,90 por mês, sem fidelidade, pago por Pix ou cartão de crédito. Inclui cartões e faturas, planejamento mensal por categoria, metas, relatórios avançados e insights sobre seus gastos. O FinanceTrack IA, um assistente com inteligência artificial, chega em breve.',
  },
  {
    q: 'Como cancelo a assinatura? Tem reembolso?',
    a: 'Você cancela quando quiser, pelo link de gerenciamento enviado pela Cakto ou escrevendo para o nosso e-mail. Se pedir em até 7 dias após a primeira contratação, o reembolso é integral. Veja os detalhes na página de cancelamento e reembolso.',
  },
  {
    q: 'Meus dados estão seguros?',
    a: 'Cada pessoa só enxerga os próprios dados, a conexão é protegida por HTTPS e a senha é guardada criptografada. Você pode excluir a conta quando quiser, em Configurações.',
  },
  {
    q: 'Funciona no celular?',
    a: 'Sim, pelo navegador do celular ou do computador. Ainda não temos aplicativo para baixar.',
  },
]

export function FaqSection() {
  return (
    <section className="space-y-8">
      <div className="mx-auto max-w-2xl space-y-3 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600 dark:text-emerald-400">Dúvidas</p>
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">Perguntas frequentes</h2>
      </div>
      <div className="mx-auto max-w-3xl space-y-3">
        {faqItems.map((item) => (
          <details
            key={item.q}
            className="group rounded-2xl border border-slate-900/8 bg-white/60 px-5 py-4 backdrop-blur-xl open:bg-white dark:border-white/8 dark:bg-white/[0.03] dark:open:bg-white/[0.05]"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-[15px] font-semibold text-slate-900 dark:text-white [&::-webkit-details-marker]:hidden">
              {item.q}
              <ChevronDown size={18} className="shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
