// Recursos que dependem de serviços pagos ficam desligados por padrão.
// Para religar, defina a variável na Vercel (e no .env.local) e publique de novo.

// Conexão bancária via Pluggy (Open Finance). Exige plano pago da Pluggy para
// conectar bancos reais de outras pessoas. No servidor, ligue também o secret
// PLUGGY_CONNECT_ENABLED=true.
export const OPEN_FINANCE_ENABLED = import.meta.env.VITE_ENABLE_OPEN_FINANCE === 'true'
