# Sr. BB

Assistente de estudos (chat) para o concurso do Banco do Brasil.

## Estrutura
- `src/SrBB.jsx`: componente principal (chat, comandos rápidos, histórico de simulados, progresso). O estado fica em Zustand.
- `src/components/`: ChatMessage, ProgressCard, TestHistoryList, QuickCommandButton, ErrorBoundary, LoadingIndicator.
- `api/openai.js`: função serverless (Vercel) que faz proxy para a OpenAI, com rate limit em memória (20 req/min).
- Material de estudo: `curriculum.txt`, `*.docx`.

## Comandos
`npm run dev` (Vite), `npm run build`, `npm run preview`. Não há testes.

## Ambiente
`OPENAI_API_KEY` e `OPENAI_MODEL` no servidor (Vercel). O endpoint padrão é `/api/openai` (`VITE_OPENAI_PROXY_URL` troca). O modelo padrão é `gpt-4o-mini`.

## Segurança: leia `SECURITY-NOTICE.md`
- A chave da OpenAI fica **só no servidor**. Toda chamada passa por `/api/openai`. No `npm run dev`, o `vite.config.js` serve `api/openai.js` localmente. Nunca crie uma variável `VITE_` com chave, porque tudo que começa com `VITE_` vai para o navegador.
- Nunca commitar `.env`.

## Docs existentes
README-TECHNICAL.md, DEPLOY.md, CHANGELOG.md, GUIA-SR-BB.md. Atualize o CHANGELOG ao mudar comportamento.
