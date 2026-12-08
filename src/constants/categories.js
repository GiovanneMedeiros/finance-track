export const CATEGORIES = [
  'Alimentacao',
  'Transporte',
  'Lazer',
  'Moradia',
  'Outros',
]

export const CATEGORY_FILTERS = ['Todas', ...CATEGORIES]

// O valor salvo no banco fica sem acento; só o texto exibido muda.
export function categoryLabel(category) {
  return category === 'Alimentacao' ? 'Alimentação' : category
}
