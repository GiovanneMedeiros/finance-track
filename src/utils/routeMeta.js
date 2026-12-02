// Título, descrição e regras de indexação de cada rota. Páginas públicas ganham o próprio
// título; telas do app (que exigem login) ficam fora do Google; endereços que não existem
// viram "404" com noindex.

export const SITE_URL = 'https://www.financetrackbr.com.br'

export const DEFAULT_META = {
  title: 'FinanceTrack: controle dos gastos de todos os seus cartões',
  description:
    'Organize os gastos dos seus cartões de crédito em um só painel e veja para onde vai o seu dinheiro, por categoria. Grátis para começar, sem cartão de crédito.',
}

const PUBLIC_PAGES = {
  '/privacidade': {
    title: 'Política de Privacidade | FinanceTrack',
    description: 'Saiba quais dados o FinanceTrack coleta, para que usa, com quem compartilha e como exercer seus direitos pela LGPD.',
  },
  '/termos': {
    title: 'Termos de Uso | FinanceTrack',
    description: 'Regras de uso do FinanceTrack: planos Grátis e Premium, pagamento, cancelamento e responsabilidades.',
  },
  '/cancelamento': {
    title: 'Cancelamento e reembolso | FinanceTrack',
    description: 'Como cancelar o plano Premium do FinanceTrack e como funciona o reembolso integral em até 7 dias.',
  },
}

export const APP_PAGES = {
  '/': 'Dashboard',
  '/transactions': 'Transações',
  '/cards': 'Cartões',
  '/invoices': 'Faturas',
  '/planning': 'Planejamento',
  '/goals': 'Metas',
  '/categories': 'Categorias',
  '/reports': 'Relatórios',
  '/imports': 'Importações',
  '/finance-ai': 'FinanceTrack IA',
  '/settings': 'Configurações',
}

export function normalizePath(pathname = '/') {
  const trimmed = pathname.replace(/\/+$/, '')
  return trimmed === '' ? '/' : trimmed
}

export function isKnownPath(pathname) {
  const path = normalizePath(pathname)
  return path in APP_PAGES || path in PUBLIC_PAGES
}

export function getRouteMeta(pathname, { loggedIn = false } = {}) {
  const path = normalizePath(pathname)

  if (path in PUBLIC_PAGES) {
    return { ...PUBLIC_PAGES[path], canonical: `${SITE_URL}${path}`, robots: 'index,follow' }
  }

  if (path in APP_PAGES) {
    if (!loggedIn) {
      return { ...DEFAULT_META, canonical: path === '/' ? `${SITE_URL}/` : null, robots: path === '/' ? 'index,follow' : 'noindex,nofollow' }
    }
    return {
      title: `${APP_PAGES[path]} | FinanceTrack`,
      description: DEFAULT_META.description,
      canonical: null,
      robots: 'noindex,nofollow',
    }
  }

  return {
    title: 'Página não encontrada | FinanceTrack',
    description: 'A página que você procurou não existe.',
    canonical: null,
    robots: 'noindex,nofollow',
  }
}
