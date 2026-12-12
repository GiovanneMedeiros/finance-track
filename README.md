# FinanceTrack

Controle financeiro pessoal em produção: receitas, despesas, cartões e faturas em um só painel.

**Acesse:** https://financetrackbr.com.br

## Funcionalidades

- Cadastro com confirmação de e-mail, login com Google e recuperação de senha
- Transações com categorias e filtros
- Cartões de crédito, compras e faturas
- Planejamento mensal, metas e relatórios com gráficos
- Importação de extrato em CSV, com pré-visualização e validação
- Tema claro e escuro, layout para celular e computador
- Exclusão de conta pelo próprio usuário
- Plano Premium com checkout recorrente (Cakto) e webhook de confirmação

A conexão bancária (Open Finance, via Pluggy) e o assistente Finance AI já têm código no repositório, mas estão desativados no site.

## Stack

| Camada | Tecnologias |
| --- | --- |
| Front-end | React 19, Vite, Tailwind CSS, React Router, Recharts, Framer Motion |
| Back-end | Supabase (PostgreSQL, Auth, Edge Functions em TypeScript) |
| Infra | Vercel, GitHub Actions para monitorar se o site está no ar |

## Decisões e aprendizados

- **Row Level Security** no PostgreSQL, para cada usuário acessar apenas os próprios dados.
- **Content Security Policy restrita** (`vercel.json`): um script externo novo é bloqueado até ser liberado explicitamente.
- **Importação de CSV** isolada em um parser próprio, com testes.
- **Recursos que dependem de serviços pagos** ficam atrás de variáveis de ambiente e desligados por padrão.

## Como rodar

Requer Node.js 22 e um projeto Supabase.

```bash
git clone https://github.com/GiovanneMedeiros/finance-track.git
cd finance-track
npm install
cp .env.example .env.local   # preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
npm run dev
```

O banco está versionado em `supabase/migrations/`. Guias: [Supabase](./SUPABASE_SETUP.md) e [pagamentos Cakto](./SUPABASE_CAKTO_SETUP.md).

## Testes e qualidade

```bash
npm test       # testes com o runner nativo do Node
npm run lint
npm run build
```

## Autor

**Giovanne Medeiros** · [GitHub](https://github.com/GiovanneMedeiros) · [LinkedIn](https://linkedin.com/in/giovanne-medeiros)
