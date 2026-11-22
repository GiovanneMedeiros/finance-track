# 💸 FinanceTrack

Um dashboard financeiro moderno, intuitivo e focado em experiência, desenvolvido para oferecer controle completo de gastos com uma interface elegante no estilo fintech.

---

## 🚀 Sobre o projeto

O **FinanceTrack** é uma aplicação web que permite ao usuário gerenciar suas finanças pessoais de forma simples, visual e eficiente.

A proposta do projeto é unir:

* 📊 Visualização clara dos dados
* ⚡ Interações rápidas e fluidas
* 🎯 Foco em experiência do usuário
* 💼 Aparência de produto real (nível mercado)

---

## ✨ Funcionalidades

* 💰 **Controle de saldo disponível**

  * Edição de saldo com persistência local
  * Atualização em tempo real

* 📄 **Importação de fatura**

  * Simulação de upload de faturas
  * Extração e exibição de transações
  * Estrutura preparada para evolução com OCR/backend

* 🧾 **Gestão de transações**

  * Listagem de gastos
  * Categorias (Transporte, Lazer, Alimentação, etc.)
  * Datas e valores organizados

* 📈 **Dashboard interativo**

  * Resumo financeiro
  * Receitas vs despesas
  * Insights rápidos

* 🤖 **Finance AI**

  * Chat conectado à OpenAI Responses API por uma Supabase Edge Function
  * Contexto de receitas e despesas calculado no servidor para o usuário autenticado
  * Histórico de conversas persistido com Row Level Security
  * Limite inicial de 25 solicitações diárias por usuário

* 🎨 **Interface moderna**

  * Design dark premium (estilo fintech)
  * Microinterações e animações suaves
  * Layout responsivo

---

## 🧠 Diferenciais do projeto

Este projeto foi desenvolvido com foco em simular um produto real, indo além de um simples CRUD:

* UX refinada (inputs de moeda, feedback visual, estados)
* Estrutura pensada para escalar (componentização)
* Separação entre dados "mockados" e estrutura futura real
* Preparado para integração com backend e APIs

---

## 🛠️ Tecnologias utilizadas

* ⚛️ React (Vite)
* 🎨 Tailwind CSS
* 🎞️ Framer Motion (animações)
* 💾 LocalStorage (persistência)
* 🧩 Componentização modular

---

## 📦 Como rodar o projeto

```bash
# Clonar repositório
git clone https://github.com/GiovanneMedeiros/finance-track.git

# Entrar na pasta
cd finance-track

# Instalar dependências
npm install

# Rodar o projeto
npm run dev
```

### Configurar o Finance AI

O Finance AI exige um projeto Supabase configurado, uma chave de API da OpenAI
e um modelo habilitado na sua conta. A chave da OpenAI fica somente nos secrets
da Edge Function — nunca em variáveis `VITE_*`.

1. Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` em `.env`.
2. No diretório do projeto, vincule o CLI ao projeto Supabase:

   ```bash
   npx supabase login
   npx supabase link --project-ref "SEU_PROJECT_REF"
   npx supabase db push
   npx supabase secrets set OPENAI_API_KEY="sua-chave" OPENAI_MODEL="modelo-habilitado" APP_URL="https://seu-site"
   npx supabase functions deploy finance-ai
   ```

3. Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` nas variáveis do
   projeto Vercel e faça um novo deploy do frontend.

Para desenvolvimento local da Edge Function, copie
`supabase/.env.example` para `supabase/.env.local`, preencha os valores, inicie
o Supabase local e rode:

```bash
npx supabase start
npx supabase db reset
npx supabase functions serve finance-ai --env-file supabase/.env.local
```

O modelo OpenAI não tem valor padrão: configure um modelo disponível na sua
conta. A Function consulta somente as transações do próprio usuário autenticado,
calcula os totais no servidor e não envia descrições de compras à OpenAI. O
limite inicial é de 25 mensagens por dia, com reinício à meia-noite de
America/Sao_Paulo.

### Configurar pagamentos Cakto

Consulte [SUPABASE_CAKTO_SETUP.md](./SUPABASE_CAKTO_SETUP.md) para configurar o
checkout recorrente e o webhook de confirmação.

---

## 🌐 Deploy

O projeto está disponível online:

👉 https://finance-track-kappa.vercel.app/

---

## 📌 Próximas evoluções

* 🔐 Autenticação de usuários
* ☁️ Integração com backend (API)
* 📊 Relatórios avançados
* 🤖 Leitura real de faturas (PDF/OCR)
* 📅 Filtros por período
* 💳 Gestão completa de cartões

---

## 👨‍💻 Autor

Desenvolvido por **Giovanne Medeiros**

* 💼 Focado em front-end moderno e experiência do usuário
* 🚀 Em evolução para full stack

---

## 📣 Considerações

Esse projeto faz parte da minha evolução como desenvolvedor, buscando sempre criar interfaces com:

* qualidade visual
* lógica consistente
* experiência próxima de produtos reais

Feedbacks são sempre bem-vindos 🙌
