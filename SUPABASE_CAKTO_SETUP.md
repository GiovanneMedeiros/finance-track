# Configuração de pagamentos Cakto

O checkout do Premium é uma assinatura recorrente mensal de R$ 29,90. O cliente
paga na página hospedada pela Cakto; a conta só recebe o Premium depois que um
webhook autenticado confirma o pagamento.

## 1. Aplicar a migração

Publique `supabase/migrations/20261120193000_cakto_payments.sql` no projeto
Supabase. Ela cria a tabela privada que associa cada checkout à conta autenticada
e as funções de banco usadas pelo webhook para ativar ou revogar o Premium.

O projeto precisa já ter a tabela `profiles` conforme
[SUPABASE_SETUP.md](./SUPABASE_SETUP.md).

## 2. Configurar os secrets Supabase

No terminal, a partir da raiz do projeto:

```sh
supabase secrets set \
  CAKTO_CHECKOUT_URL="https://pay.cakto.com.br/jamdk7n_1351864" \
  CAKTO_PRODUCT_ID="d1e80665-e36b-43ae-8c7b-deb315aa9c69" \
  CAKTO_WEBHOOK_SECRET="<segredo gerado ao criar o webhook>" \
  APP_URL="<URL pública do FinanceTrack>"
```

O segredo do webhook é uma credencial: não coloque em variáveis `VITE_*`, no
front-end, no Git ou em mensagens. A URL do checkout é pública, mas também fica
configurada apenas no servidor.

Para localizar `CAKTO_PRODUCT_ID`, abra **Produtos** no painel Cakto e entre no
produto Premium. Use o campo/UUID do produto, não o link `pay.cakto.com.br`,
que aponta para o checkout/oferta. Se o painel não mostrar o UUID, consulte
`GET https://api.cakto.com.br/public_api/products/` com as credenciais da API
Cakto; localize o Premium em `results` e copie o campo `id`. Não compartilhe
`client_secret`, tokens ou o segredo do webhook.

## 3. Publicar as Edge Functions

```sh
supabase functions deploy cakto-checkout
supabase functions deploy cakto-webhook --no-verify-jwt
```

A função `cakto-checkout` exige uma sessão autenticada e cria um callback opaco
por tentativa de compra. A `cakto-webhook` confere a assinatura HMAC do corpo,
com tolerância de cinco minutos, antes de processar qualquer evento.

## 4. Cadastrar o webhook na Cakto

No painel da Cakto, em **Integrações → Webhooks**, crie um webhook com:

- **URL:** `https://<project-ref>.supabase.co/functions/v1/cakto-webhook`
- **Produto:** selecione o produto de assinatura Premium desse checkout
- **Eventos:** `purchase_approved`, `subscription_created`,
  `subscription_renewed`, `subscription_late_recovered`, `refund` e `chargeback`

Copie o segredo gerado pelo webhook para `CAKTO_WEBHOOK_SECRET` nos secrets do
Supabase. Configure também em `CAKTO_PRODUCT_ID` o UUID do mesmo produto
selecionado no webhook. A função confere esse UUID nos eventos recebidos.
Restringir o webhook ao produto Premium evita entregar eventos de outros
produtos para esta integração.

Os meios Pix e cartão de crédito devem estar habilitados nas configurações do
produto/checkout no painel da Cakto.

## 5. Verificar

1. Abra o app com uma conta autenticada e clique em **Assinar agora**.
2. Confirme que o checkout Cakto abre e que um callback é incluído na URL.
3. Use o evento de teste da Cakto para validar a conectividade do webhook. Um
   evento de teste não deve ativar o Premium se não corresponder a uma sessão de
   checkout real.
4. Faça uma compra real em modo apropriado e confirme no Supabase que `profiles`
   recebeu `plan = 'premium'`, status `active` e uma data de expiração.
5. Teste os eventos de reembolso e chargeback antes de liberar o fluxo em
   produção.

Eventos de cancelamento, pausa ou atraso mantêm o acesso somente até a expiração
do último período já pago. Reembolso ou chargeback do último pedido pago revoga
o Premium.
