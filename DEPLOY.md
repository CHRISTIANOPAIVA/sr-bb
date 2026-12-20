# Guia de Deploy na Vercel

Este guia explica como fazer o deploy da aplicação Sr. BB Tutor na Vercel.

## Pré-requisitos

1. Conta na [Vercel](https://vercel.com)
2. Git instalado
3. Repositório GitHub/GitLab/Bitbucket (opcional, mas recomendado)

## Método 1: Deploy via CLI (Recomendado)

### Passo 1: Instalar Vercel CLI

```bash
npm install -g vercel
```

### Passo 2: Login na Vercel

```bash
vercel login
```

### Passo 3: Deploy

No diretório do projeto, execute:

```bash
vercel
```

Na primeira vez, será solicitado:
- Nome do projeto (sugestão: sr-bb-tutor)
- Confirmar configurações

### Passo 4: Configurar Variável de Ambiente

A aplicação precisa da chave da API OpenAI:

```bash
vercel env add OPENAI_API_KEY
```

Cole sua chave da OpenAI quando solicitado.

Selecione os ambientes: Production, Preview, Development (todos)

### Passo 5: Deploy em Produção

```bash
vercel --prod
```

## Método 2: Deploy via Dashboard Vercel

### Passo 1: Conectar Repositório Git

1. Acesse [vercel.com](https://vercel.com)
2. Clique em "New Project"
3. Importe seu repositório Git
4. Configure o projeto:
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

### Passo 2: Configurar Variável de Ambiente

1. Vá em Settings > Environment Variables
2. Adicione:
   - Key: `OPENAI_API_KEY`
   - Value: (sua chave da OpenAI)
   - Environments: Production, Preview, Development

### Passo 3: Deploy

Clique em "Deploy". A Vercel fará o build e deploy automaticamente.

## Atualizando a URL da API

Após o deploy, você receberá uma URL como: `https://sr-bb-tutor.vercel.app`

Atualize o arquivo `api/openai.js` linha 33 com sua URL real:

```javascript
const allowedOrigins = [
  'https://sr-bb-tutor.vercel.app', // Substitua com sua URL real
  // ...
];
```

Faça commit e push para atualizar.

## Deploy Automático

Após a configuração inicial:
- Cada push para a branch principal fará deploy em produção
- Cada push para outras branches criará um preview deployment

## Verificação Pós-Deploy

1. Acesse a URL fornecida pela Vercel
2. Teste a funcionalidade de chat
3. Verifique o console do navegador para erros
4. Teste as APIs através do chat

## Troubleshooting

### Erro 500 nas requisições da API

- Verifique se a variável `OPENAI_API_KEY` está configurada
- Vá em Settings > Environment Variables na Vercel

### CORS Error

- Verifique se a URL do seu domínio está em `allowedOrigins` no arquivo `api/openai.js`
- Faça redeploy após alterar

### Build Failed

- Verifique os logs de build na Vercel
- Certifique-se de que `npm run build` funciona localmente
- Verifique se todas as dependências estão em `package.json`

## Monitoramento

A Vercel fornece:
- Analytics (tráfego, performance)
- Logs em tempo real
- Alertas de erro

Acesse: Dashboard do Projeto > Analytics/Logs

## Domínio Customizado (Opcional)

1. Vá em Settings > Domains
2. Adicione seu domínio customizado
3. Configure o DNS conforme instruções da Vercel

## Suporte

- [Documentação Vercel](https://vercel.com/docs)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
