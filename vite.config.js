import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// No `npm run dev`, serve /api/openai com a mesma funcao usada na Vercel
// (api/openai.js), para que a chave da OpenAI nunca va para o navegador.
function openaiDevProxy(env) {
  return {
    name: 'openai-dev-proxy',
    apply: 'serve',
    configureServer(server) {
      for (const key of ['OPENAI_API_KEY', 'OPENAI_MODEL']) {
        if (env[key] && !process.env[key]) process.env[key] = env[key];
      }
      process.env.NODE_ENV ??= 'development';

      server.middlewares.use('/api/openai', async (req, res) => {
        try {
          let body = '';
          for await (const chunk of req) body += chunk;
          req.body = body;

          // Adapta o res do Node para a API estilo Vercel/Express usada pelo handler.
          res.status = (code) => { res.statusCode = code; return res; };
          res.json = (data) => {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(data));
            return res;
          };

          const { default: handler } = await server.ssrLoadModule('/api/openai.js');
          await handler(req, res);
        } catch (error) {
          console.error('openai-dev-proxy:', error);
          if (!res.headersSent) res.statusCode = 500;
          res.end(JSON.stringify({ error: 'Falha no proxy local da OpenAI' }));
        }
      });
    }
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), openaiDevProxy(env)],
    server: {
      port: 5173,
      open: true
    }
  };
});
