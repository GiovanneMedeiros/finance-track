-- Reforço apontado pelo verificador de segurança do Supabase.
-- Funções de gatilho não devem ser chamáveis pela API (/rest/v1/rpc). Revogar
-- EXECUTE não afeta os gatilhos: o Postgres só checa esse privilégio ao criar o
-- gatilho, não quando ele dispara.
revoke execute on function public.create_profile_for_new_user() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.touch_ai_conversation_updated_at() from public, anon, authenticated;

-- reserve_ai_usage é chamada pela edge function com o token do usuário logado;
-- visitantes sem login não precisam dela.
revoke execute on function public.reserve_ai_usage(text) from anon;

-- search_path fixo evita que um objeto com o mesmo nome em outro schema seja usado.
alter function public.set_updated_at() set search_path = '';
alter function public.handle_new_user() set search_path = '';
