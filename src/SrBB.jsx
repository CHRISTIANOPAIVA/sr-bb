import React, { useState, useRef, useEffect } from 'react';
import { Send, BookOpen, Target, ClipboardCheck, BarChart3, Play, Menu, X, Moon, Sun, Clock, Sparkles } from 'lucide-react';

const initialAssistantMessage = `# 🎓 Olá! Sou o **Sr. BB** - seu tutor especializado para o Banco do Brasil!

**Estou aqui para ajudar você a estudar de forma estratégica, personalizada e consistente.** Integro teoria, prática e feedback contínuo para acelerar sua aprovação.

## 🎯 Comandos Disponíveis:

**/disciplina** 📋 - Liste as 8 disciplinas disponíveis

**/disciplina [N]** 📖 - Veja todos os tópicos de uma disciplina específica
   - Exemplo: '/disciplina VI' (mostra tópicos de Conhecimentos Bancários)

**/inicie [N.T]** 🎯 - Inicie lição sobre tópico específico
   - Exemplo: '/inicie VI.5' (estuda "Produtos Bancários")
   - Ou apenas \`/inicie VI\` para ver a lista de tópicos

**/teste** ✅ - Gere 2 questões no padrão Cesgranrio (A-E) com foco no tópico atual

**/continue** ▶️ - Avança para a próxima etapa da lição (total de 3)

**/progresso** 📊 - Consulte estatísticas detalhadas e recomendações de estudo

---

💡 **Para começar:** Digite **/disciplina** e escolha sua primeira matéria!`;

const SrBB = () => {
  const createAssistantMessage = (content) => ({
    role: 'assistant',
    content,
    timestamp: new Date().toISOString()
  });

  const createUserMessage = (content) => ({
    role: 'user',
    content,
    timestamp: new Date().toISOString()
  });

  const [messages, setMessages] = useState(() => [
    createAssistantMessage(initialAssistantMessage)
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [userProgress, setUserProgress] = useState({
    topicosEstudados: [],
    disciplinaAtual: null,
    disciplinaAtualTitulo: null,
    topicoAtual: null,
    etapaAtual: 0,
    historicoTestes: [],
    pontuacao: {}
  });

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [disciplinas, setDisciplinas] = useState([]);
  const [curriculumLoading, setCurriculumLoading] = useState(true);
  const [curriculumError, setCurriculumError] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const parseCurriculumText = (rawText) => {
    const lines = rawText.split(/\r?\n/);
    const areaMatch = /^([IVXLCDM]+)\s*-\s*(.+)$/;
    const topicMatch = /^(\d+)\.\s*(.+)$/;
    const resultado = [];
    let atual = null;

    lines.forEach((originalLine) => {
      const semRetorno = originalLine.replace(/\r$/, '');
      const linha = semRetorno.trim();
      if (!linha.length) {
        return;
      }

      const linhaOriginal = semRetorno.trimEnd();

      const area = linha.match(areaMatch);
      if (area) {
        const [, numero, nome] = area;
        atual = {
          numero,
          nome,
          tituloCompleto: linhaOriginal,
          topicos: []
        };
        resultado.push(atual);
        return;
      }

      if (!atual) {
        return;
      }

      const topico = linha.match(topicMatch);
      if (topico) {
        const [, numero, titulo] = topico;
        atual.topicos.push({
          numero,
          titulo: titulo.trim(),
          tituloSemNumero: titulo.trim(),
          linha: linhaOriginal
        });
        return;
      }

      if (atual.topicos.length > 0) {
        const ultimo = atual.topicos[atual.topicos.length - 1];
        const complemento = linha;
        ultimo.titulo = `${ultimo.titulo} ${complemento}`;
        ultimo.tituloSemNumero = `${ultimo.tituloSemNumero} ${complemento}`;
        ultimo.linha = `${ultimo.linha} ${complemento}`;
      }
    });

    return resultado;
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const carregarCurriculo = async () => {
      setCurriculumLoading(true);
      setCurriculumError(null);

      try {
        const recursoUrl = new URL('../curriculum.txt', import.meta.url);
        const response = await fetch(recursoUrl);

        if (!response.ok) {
          throw new Error(`Falha ao carregar curriculum.txt (HTTP ${response.status})`);
        }

        const buffer = await response.arrayBuffer();
        let textoCru;

        try {
          const decoder = new TextDecoder('windows-1252');
          textoCru = decoder.decode(buffer);
        } catch (decoderError) {
          console.warn('Decoder windows-1252 indisponível, tentando latin1.', decoderError);
          const fallbackDecoder = new TextDecoder('latin1');
          textoCru = fallbackDecoder.decode(buffer);
        }

        const parsed = parseCurriculumText(textoCru);
        if (!parsed.length) {
          throw new Error('curriculum.txt está vazio ou em formato inesperado.');
        }

        setDisciplinas(parsed);
      } catch (error) {
        console.error('Erro ao processar curriculum.txt:', error);
        setCurriculumError(error.message || 'Erro desconhecido ao carregar curriculum.txt.');
        setDisciplinas([]);
      } finally {
        setCurriculumLoading(false);
      }
    };

    carregarCurriculo();
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    document.body.classList.toggle('dark-mode', darkMode);
    return () => {
      document.body.classList.remove('dark-mode');
    };
  }, [darkMode]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const syncSidebarVisibility = (event) => setSidebarOpen(event.matches);

    syncSidebarVisibility(mediaQuery);
    mediaQuery.addEventListener('change', syncSidebarVisibility);

    return () => mediaQuery.removeEventListener('change', syncSidebarVisibility);
  }, []);

  const totalTopicos = disciplinas.reduce((acc, disc) => acc + disc.topicos.length, 0);
  const topicosEstudadosCount = userProgress.topicosEstudados.length;
  const overallProgress = totalTopicos > 0 ? Math.min(100, Math.round((topicosEstudadosCount / totalTopicos) * 100)) : 0;
  const etapaPercentual = userProgress.etapaAtual > 0
    ? Math.min(100, Math.round((Math.min(userProgress.etapaAtual, 3) / 3) * 100))
    : 0;
  const latestTests = [...userProgress.historicoTestes].slice(-3).reverse();
  const curriculoDisponivel = !curriculumLoading && !curriculumError && disciplinas.length > 0;
  const disciplinaAtivaLabel = userProgress.disciplinaAtualTitulo || userProgress.disciplinaAtual || 'Nenhuma';
  const topicoAtualLabel = userProgress.topicoAtual || 'Selecione um tópico';
  const topicosResumoLabel = curriculoDisponivel
    ? `${topicosEstudadosCount}/${totalTopicos}`
    : (curriculumLoading ? 'Carregando...' : 'Indisponível');
  const progressoBadgeLabel = curriculoDisponivel
    ? `${overallProgress}% do currículo estudado`
    : (curriculumLoading ? 'Carregando currículo...' : 'Currículo indisponível');
  const openaiKey = import.meta.env.VITE_OPENAI_API_KEY;
  const OPENAI_DIRECT_ENDPOINT = 'https://api.openai.com/v1/chat/completions';
  const OPENAI_PROXY_ENDPOINT = import.meta.env.VITE_OPENAI_PROXY_URL || '/api/openai';
  const OPENAI_MODEL = import.meta.env.VITE_OPENAI_MODEL || 'gpt-4o-mini';
  const useOpenAIProxy = import.meta.env.PROD || import.meta.env.VITE_USE_OPENAI_PROXY === 'true';

  const callOpenAI = async ({ messages, maxTokens = 2000, temperature = 0.75 }) => {
    if (!useOpenAIProxy && !openaiKey) {
      const error = new Error('OpenAI API key is missing');
      error.code = 'API_KEY_MISSING';
      throw error;
    }

    const endpoint = useOpenAIProxy ? OPENAI_PROXY_ENDPOINT : OPENAI_DIRECT_ENDPOINT;
    const headers = {
      'Content-Type': 'application/json'
    };

    if (!useOpenAIProxy) {
      headers.Authorization = `Bearer ${openaiKey}`;
    }

    const body = useOpenAIProxy
      ? {
          model: OPENAI_MODEL,
          temperature,
          maxTokens,
          messages
        }
      : {
          model: OPENAI_MODEL,
          temperature,
          max_tokens: maxTokens,
          messages
        };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      let detail = `HTTP ${response.status}`;
      try {
        const errorBody = await response.json();
        detail = errorBody?.error?.message || JSON.stringify(errorBody);
      } catch {
        detail = await response.text();
      }
      const error = new Error(detail);
      error.code = 'OPENAI_REQUEST_FAILED';
      throw error;
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content?.trim();
    if (!content) {
      throw new Error('Resposta vazia da API');
    }
    return content;
  };

  const handleOpenAIError = (error, fallbackMessage) => {
    if (error?.code === 'API_KEY_MISSING') {
      return createAssistantMessage('🔐 **Configuração necessária:** defina `OPENAI_API_KEY` nas variáveis de ambiente do servidor (Vercel) ou `VITE_OPENAI_API_KEY` no `.env` local para ativar as respostas inteligentes do Sr. BB.');
    }

    console.error('OpenAI error:', error);
    const details = error?.message ? `\n\n*Detalhes técnicos: ${error.message}*` : '';
    return createAssistantMessage(fallbackMessage + details);
  };

  const systemPersona = 'Você é o Sr. BB, tutor especializado em concursos públicos bancários. Mantenha tom formal e acolhedor, use Markdown limpo com emojis moderados, destaque conceitos importantes em negrito e incentive a autonomia do aluno.';

  const handleCommandInsert = (command) => {
    setInput(command);
    if (typeof window !== 'undefined') {
      const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
      if (!isDesktop) {
        setSidebarOpen(false);
      }
    }
    inputRef.current?.focus();
  };

  const formatTime = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDateTime = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderMarkdown = (markdown) => {
    if (!markdown) {
      return '';
    }

    const escapeHtml = (value) => value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

    const formatInline = (value) => {
      let text = escapeHtml(value);
      text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
      text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      text = text.replace(/\*(.+?)\*/g, '<em>$1</em>');
      text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
      return text;
    };

    const lines = markdown.split(/\r?\n/);
    let html = '';
    let inUnorderedList = false;
    let inOrderedList = false;

    const closeLists = () => {
      if (inUnorderedList) {
        html += '</ul>';
        inUnorderedList = false;
      }
      if (inOrderedList) {
        html += '</ol>';
        inOrderedList = false;
      }
    };

    lines.forEach((rawLine) => {
      const line = rawLine.trim();

      if (!line.length) {
        closeLists();
        return;
      }

      if (/^---+$/.test(line)) {
        closeLists();
        html += '<hr />';
        return;
      }

      const headingMatch = line.match(/^(#{1,3})\s+(.*)$/);
      if (headingMatch) {
        closeLists();
        const level = headingMatch[1].length;
        const content = formatInline(headingMatch[2]);
        html += `<h${level}>${content}</h${level}>`;
        return;
      }

      const unorderedMatch = line.match(/^[-*]\s+(.*)$/);
      if (unorderedMatch) {
        if (!inUnorderedList) {
          closeLists();
          html += '<ul>';
          inUnorderedList = true;
        }
        html += `<li>${formatInline(unorderedMatch[1])}</li>`;
        return;
      }

      const orderedMatch = line.match(/^\d+\.\s+(.*)$/);
      if (orderedMatch) {
        if (!inOrderedList) {
          closeLists();
          html += '<ol>';
          inOrderedList = true;
        }
        html += `<li>${formatInline(orderedMatch[1])}</li>`;
        return;
      }

      closeLists();
      html += `<p>${formatInline(line)}</p>`;
    });

    closeLists();
    return html;
  };

  const processCommand = async (userInput) => {
    const command = userInput.trim();
    const comandoMinusculo = command.toLowerCase();

    if (curriculumLoading) {
      return createAssistantMessage('⏳ **Currículo em carregamento.**\n\nPor favor, aguarde alguns instantes e tente novamente.');
    }

    if (curriculumError) {
      return createAssistantMessage(`❌ **Não foi possível acessar o curriculum.txt.**\n\nDetalhes: ${curriculumError}`);
    }

    if (!disciplinas.length) {
      return createAssistantMessage('❌ **Currículo indisponível.**\n\nNão há disciplinas carregadas no momento.');
    }
    
    // Comando /disciplina
    if (comandoMinusculo === '/disciplina') {
      const disciplinasList = disciplinas.map(d => d.tituloCompleto).join('\n');
      return createAssistantMessage(`# 📚 Disciplinas do Currículo Oficial\n\n${disciplinasList}\n\n---\n\n*Escolha uma disciplina digitando o número correspondente.*\n\n**Exemplo:** /inicie I (para ver os tópicos de Língua Portuguesa)`);
    }
    
    // Comando /disciplina seguido de número (mostra tópicos)
    if (comandoMinusculo.startsWith('/disciplina ')) {
      const parts = command.split(' ');
      const disciplinaNum = parts[1].toUpperCase();
      const disciplina = disciplinas.find(d => d.numero === disciplinaNum);
      
      if (!disciplina) {
        return createAssistantMessage('❌ **Disciplina não encontrada!**\n\nDigite **/disciplina** para ver as opções disponíveis.');
      }
      
      const topicosList = disciplina.topicos.map(t => t.linha).join('\n');
      return createAssistantMessage(`# 📖 ${disciplina.tituloCompleto}\n\n## Tópicos do Currículo Oficial:\n\n${topicosList}\n\n---\n\n💡 **Para estudar:** Use **/inicie ${disciplina.numero}** para uma visão geral\n\nOu especifique um tópico: **/inicie ${disciplina.numero}.1** (para o primeiro tópico)`);
    }
    
    // Comando /inicie
    if (comandoMinusculo.startsWith('/inicie')) {
      const parts = command.split(' ');
      if (parts.length < 2) {
        return createAssistantMessage('⚠️ **Formato incorreto!**\n\nUse: **/inicie [número da disciplina]** ou **/inicie [disciplina.tópico]**\n\n**Exemplos:**\n- /inicie I (toda a disciplina)\n- /inicie I.1 (tópico específico)\n- /inicie VI.5 (Produtos Bancários)');
      }
      
      const target = parts[1].toUpperCase();
      let disciplina, topicoIndex, topicoSelecionado;
      
      // Verifica se é formato "I.1" (com tópico) ou apenas "I" (disciplina inteira)
      if (target.includes('.')) {
        const [discNum, topNum] = target.split('.');
        disciplina = disciplinas.find(d => d.numero === discNum);
        
        if (!disciplina) {
          return createAssistantMessage('❌ **Disciplina não encontrada!**\n\nDigite **/disciplina** para ver as opções disponíveis.');
        }
        
        topicoIndex = parseInt(topNum) - 1;
        if (topicoIndex < 0 || topicoIndex >= disciplina.topicos.length) {
          return createAssistantMessage(`❌ **Tópico inválido!**\n\nA disciplina **${disciplina.nome}** tem ${disciplina.topicos.length} tópicos.\n\nDigite **/disciplina ${disciplina.numero}** para ver todos os tópicos.`);
        }
        
        topicoSelecionado = disciplina.topicos[topicoIndex];
      } else {
        // Formato sem tópico - mostra tópicos disponíveis
        disciplina = disciplinas.find(d => d.numero === target);
        
        if (!disciplina) {
          return createAssistantMessage('❌ **Disciplina não encontrada!**\n\nDigite **/disciplina** para ver as opções disponíveis.');
        }
        
        // Mostra lista de tópicos
        const topicosList = disciplina.topicos.map(t => t.linha).join('\n');
        return createAssistantMessage(`# 📖 ${disciplina.tituloCompleto}\n\n## Escolha um tópico para estudar:\n\n${topicosList}\n\n---\n\n💡 **Para iniciar:** Use **/inicie ${disciplina.numero}.[número do tópico]**\n\n**Exemplo:** /inicie ${disciplina.numero}.1`);
      }
      
      // Atualiza progresso
      setUserProgress(prev => ({
        ...prev,
        disciplinaAtual: disciplina.nome,
        disciplinaAtualTitulo: disciplina.tituloCompleto,
        topicoAtual: topicoSelecionado?.linha || disciplina.tituloCompleto,
        etapaAtual: 1
      }));
      
      // Chama OpenAI para gerar conteúdo do tópico específico
      return await generateLessonContent(disciplina.nome, topicoSelecionado ? topicoSelecionado.tituloSemNumero : null);
    }
    
    // Comando /teste
    if (comandoMinusculo === '/teste') {
      if (!userProgress.disciplinaAtual) {
        return createAssistantMessage('⚠️ **Atenção!**\n\nVocê precisa iniciar uma disciplina antes de fazer um teste.\n\nUse **/disciplina** para escolher uma matéria e depois **/inicie [disciplina.tópico]**.');
      }
      
      return await generateTest(userProgress.disciplinaAtual);
    }
    
    // Comando /continue
    if (comandoMinusculo === '/continue') {
      if (!userProgress.topicoAtual) {
        return createAssistantMessage('📚 **Não há lição em andamento.**\n\nUse **/inicie [disciplina.tópico]** para começar uma nova lição!');
      }
      
      const novaEtapa = userProgress.etapaAtual + 1;
      
      // Se completou todas as 3 etapas, marca tópico como estudado
      if (novaEtapa > 3) {
        setUserProgress(prev => {
          const jaEstudado = prev.topicosEstudados.some(
            t => t.disciplina === prev.disciplinaAtual && t.topico === prev.topicoAtual
          );
          
          if (!jaEstudado) {
            return {
              ...prev,
              topicosEstudados: [
                ...prev.topicosEstudados,
                {
                  disciplina: prev.disciplinaAtual,
                  disciplinaTitulo: prev.disciplinaAtualTitulo,
                  topico: prev.topicoAtual,
                  dataCompletado: new Date().toISOString()
                }
              ]
            };
          }
          return prev;
        });
        
        return createAssistantMessage(`# 🎉 Parabéns! Tópico Concluído!

Você completou com sucesso o estudo de:

**${userProgress.topicoAtual}**

Da disciplina: **${userProgress.disciplinaAtualTitulo || userProgress.disciplinaAtual}**

---

## 📚 Próximos Passos:

✅ **Pratique:** Use **/teste** para consolidar o conhecimento

🎯 **Continue:** Escolha outro tópico com **/disciplina [N]** e depois **/inicie [N.T]**

📊 **Acompanhe:** Veja seu progresso com **/progresso**

---

💡 **Dica do Sr. BB:** A prática leva à perfeição! Faça alguns testes antes de partir para o próximo tópico.`);
      }
      
      setUserProgress(prev => ({
        ...prev,
        etapaAtual: novaEtapa
      }));
      
      return await continueLessonContent(userProgress.disciplinaAtual, novaEtapa);
    }
    
    // Comando /progresso
    if (comandoMinusculo === '/progresso') {
      return generateProgressReport(userProgress);
    }
    
    // Se não for comando, processar como pergunta normal
    return await processNaturalQuestion(userInput);
  };

  const generateLessonContent = async (disciplina, topico = null) => {
    setLoading(true);
    
    try {
      const topicoText = topico ? `\n\n**TÓPICO ESPECÍFICO A SER ENSINADO:**\n${topico}` : '\n\n**Crie uma visão geral introdutória da disciplina.**';
      
      const prompt = `Você é o Sr. BB, um tutor especializado em concursos públicos bancários.

Crie uma lição detalhada para a disciplina: **${disciplina}**${topicoText}

INSTRUÇÕES OBRIGATÓRIAS:
1. **Estrutura da Lição:**
   - Comece com "**Etapa 1 de 3** 🧑‍🎓"
   - Defina objetivos claros da lição
   - Inclua uma pergunta reflexiva inicial (em itálico com 🤔)

2. **Abordagem Pedagógica:**
   - Use raciocínio causal explícito: explique o "porquê" e "como" de cada conceito
   - Explique conexões e relações de causa e efeito
   - Análise aprofundada (nível pós-graduação)
   - Relate com exemplos práticos do mundo bancário brasileiro

3. **Formatação:**
   - Use **negrito** para conceitos-chave
   - Use emojis estrategicamente (sem exagero)
   - Linguagem formal mas acolhedora
   - Divida em seções claras

4. **Conteúdo:**
   - Explique antes de concluir (ordem: fundamentação → conclusão)
   - Incentive conexão com conhecimentos prévios
   - Inclua ao menos 1 exemplo prático do Banco do Brasil

5. **Encerramento:**
   - Termine com: "*Continue para a Etapa 2 enviando "/continue"*"

IMPORTANTE: Responda APENAS com o conteúdo da lição em Markdown limpo. SEM tags JSON, code blocks ou formatação adicional.`;

      const content = await callOpenAI({
        maxTokens: 2200,
        messages: [
          { role: 'system', content: systemPersona },
          { role: 'user', content: prompt }
        ]
      });

      return createAssistantMessage(content);
    } catch (error) {
      return handleOpenAIError(error, '❌ **Erro ao gerar conteúdo.**\n\nOcorreu um problema ao processar sua solicitação. Por favor, tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const generateTest = async (disciplinaNome) => {
    setLoading(true);
    
    try {
      const disciplina = disciplinas.find(d => d.nome === disciplinaNome);
      const topicosTexto = disciplina ? disciplina.topicos.map(t => t.linha).join('\n- ') : '';
      const topicoAtualTexto = userProgress.topicoAtual ? `\n\nTÓPICO ATUAL DO ALUNO: ${userProgress.topicoAtual}\n\nDê prioridade a questões sobre este tópico.` : '';
      
      const prompt = `Você é o Sr. BB, tutor para concursos públicos bancários.

Crie um mini-teste com **2 questões** de múltipla escolha no formato Cesgranrio para: **${disciplinaNome}**

TÓPICOS DO CURRÍCULO OFICIAL:
- ${topicosTexto}${topicoAtualTexto}

FORMATO OBRIGATÓRIO:
- 2 questões objetivas numeradas (1, 2)
- Cada questão com 5 alternativas **(A), (B), (C), (D), (E)**
- Apenas UMA alternativa correta por questão
- Estilo Cesgranrio (contexto bancário brasileiro, linguagem formal)
- Ao final de cada questão, inclua uma linha em itálico iniciando com "🎯 Competência avaliada:" explicando o foco cobrado (sem revelar a alternativa correta)

IMPORTANTE:
- **NÃO revele as respostas corretas**
- Oriente o aluno a responder no formato **1-A, 2-B**
- Use formatação Markdown limpa (sem JSON ou blocos de código)
- Finalize com uma frase motivacional convidando o aluno a enviar as respostas

Responda SOMENTE com o conteúdo do teste em Markdown.`;

      const content = await callOpenAI({
        maxTokens: 2200,
        messages: [
          { role: 'system', content: systemPersona },
          { role: 'user', content: prompt }
        ]
      });

      return createAssistantMessage(`# ✅ Teste Cesgranrio - ${disciplinaNome}\n\n${content}\n\n---\n\n📝 **Como responder:**\nEnvie suas respostas no formato **1-A, 2-B** para receber correção comentada.\n\n🔥 *Quando terminar, é só mandar que eu corrijo com explicações completas!*`);
    } catch (error) {
      return handleOpenAIError(error, '❌ **Erro ao gerar teste.**\n\nPor favor, tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const continueLessonContent = async (disciplina, etapa) => {
    setLoading(true);
    
    try {
      const topicoAtual = userProgress.topicoAtual || 'conteúdo introdutório';
      
      const prompt = `Você é o Sr. BB. Continue a lição sobre **${topicoAtual}** da disciplina **${disciplina}**, agora na Etapa ${etapa} de 3.

CONTEXTO: 
- O aluno já estudou conteúdo introdutório sobre este tópico
- Agora é hora de aprofundar e expandir

INSTRUÇÕES:
1. Inicie com "**Etapa ${etapa} de 3** 🧑‍🎓"
2. Retome brevemente: "Retomando de onde paramos 📘..."
3. Aprofunde conceitos já apresentados
4. Use exemplos práticos e casos reais do setor bancário
5. Inclua perguntas reflexivas para consolidação
6. Mantenha tom encorajador e motivador
7. Use **negrito** para conceitos-chave
8. Inclua emojis estrategicamente

${etapa < 3 ? '9. Termine com: "*Continue para a Etapa ' + (etapa + 1) + ' enviando "/continue"*"' : '9. Termine com: "*Parabéns! Você concluiu este tópico! 🎉 Use /teste para praticar ou /inicie para novo tópico.*"'}

Responda SOMENTE com conteúdo Markdown válido.`;

      const content = await callOpenAI({
        maxTokens: 2200,
        messages: [
          { role: 'system', content: systemPersona },
          { role: 'user', content: prompt }
        ]
      });

      return createAssistantMessage(content);
    } catch (error) {
      return handleOpenAIError(error, '❌ Erro ao continuar lição. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const generateProgressReport = (progress) => {
    const topicosCount = progress.topicosEstudados.length;
    const disciplinaNome = progress.disciplinaAtual || 'Nenhuma';
    const disciplinaTitulo = progress.disciplinaAtualTitulo || disciplinaNome;
    const topico = progress.topicoAtual || 'Nenhum';
    const etapa = progress.etapaAtual || 0;
    
    let topicosPendentes = '';
    if (disciplinaNome !== 'Nenhuma') {
      const disc = disciplinas.find(d => d.nome === disciplinaNome);
      if (disc) {
        const totalTopicos = disc.topicos.length;
        topicosPendentes = `\n\n**Total de tópicos na disciplina:** ${totalTopicos}`;
      }
    }
    
    const sugestoes = topicosCount === 0 
      ? `### 💡 Comece sua jornada!

**Passo 1:** Digite **/disciplina** para ver todas as matérias

**Passo 2:** Escolha uma disciplina (ex: /inicie VI)

**Passo 3:** Selecione um tópico específico para estudar

**Dica:** Comece pela disciplina que você tem mais dificuldade!`
      : `### ✨ Continue progredindo!

**Sugestões:**

📚 **Pratique:** Use **/teste** para consolidar o conhecimento

🎯 **Aprofunde:** Use **/continue** para avançar na lição atual

🔄 **Revise:** Refaça tópicos já estudados em dias alternados

📈 **Varie:** Estude diferentes disciplinas para manter o interesse

**Lembre-se:** Consistência é mais importante que quantidade!`;
    
    return createAssistantMessage(`# 📊 Relatório de Progresso

## 🎯 Estudo Atual

**Disciplina:** ${disciplinaTitulo}

**Tópico em estudo:** ${topico}

**Etapa atual:** ${etapa > 0 ? `${etapa} de 3` : 'Nenhuma lição iniciada'}${topicosPendentes}

---

## ✅ Estatísticas

**Tópicos completados:** ${topicosCount}

**Disciplinas diferentes:** ${progress.topicosEstudados.length > 0 ? new Set(progress.topicosEstudados.map(t => t.disciplina)).size : 0}

---

${topicosCount > 0 ? `## 🏁 Tópicos concluídos recentemente

${progress.topicosEstudados.slice(-5).map(item => {
  const rotuloDisciplina = item.disciplinaTitulo || item.disciplina || 'Disciplina';
  return `- ${rotuloDisciplina}: ${item.topico}`;
}).join('\n')}

---

${sugestoes}` : sugestoes}

---

🎓 **Dica do Sr. BB:** A revisão espaçada é fundamental! Revise conteúdos antigos a cada 3-7 dias para melhor fixação.`);
  };

  const processNaturalQuestion = async (question) => {
    setLoading(true);
    
    try {
      // Detecta se é resposta de teste (formato: 1-A, 2-B, etc)
      const testeRegex = /^\s*1-[A-E]\s*,\s*2-[A-E]\s*$/i;
      if (testeRegex.test(question.trim())) {
        return await corrigirTeste(question);
      }
      
      // Monta histórico de conversa
      const conversationHistory = messages
        .slice(-10)
        .map(msg => ({
          role: msg.role === 'assistant' ? 'assistant' : 'user',
          content: msg.content
        }));

      const prompt = `Você é o Sr. BB, tutor para concursos bancários.

CONTEXTO DO ALUNO:
- Disciplina atual: ${userProgress.disciplinaAtualTitulo || userProgress.disciplinaAtual || 'Nenhuma'}
- Tópico atual: ${userProgress.topicoAtual || 'Nenhum'}

PERGUNTA DO ALUNO:
${question}

INSTRUÇÕES:
1. Responda de forma educativa e motivadora
2. Use exemplos práticos do setor bancário brasileiro
3. Inclua emojis estrategicamente (sem exagero)
4. Se a pergunta for sobre um comando, explique como usar
5. Se for dúvida sobre conteúdo, explique com profundidade nível pós-graduação
6. Mantenha tom formal mas acolhedor
7. Use **negrito** para conceitos importantes
8. Se apropriado, relacione com o tópico atual em estudo

Responda em Markdown limpo.`;

      const content = await callOpenAI({
        maxTokens: 1800,
        messages: [
          { role: 'system', content: systemPersona },
          ...conversationHistory,
          { role: 'user', content: prompt }
        ]
      });

      return createAssistantMessage(content);
    } catch (error) {
      return handleOpenAIError(error, '❌ Desculpe, ocorreu um erro ao processar sua mensagem. Por favor, tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const corrigirTeste = async (respostas) => {
    setLoading(true);
    
    try {
      // Pega as últimas mensagens para encontrar o teste
      const testeMessage = messages.slice().reverse().find(msg => 
        msg.role === 'assistant' && msg.content.includes('# ✅ Teste Cesgranrio')
      );
      
      if (!testeMessage) {
        return createAssistantMessage('⚠️ **Não encontrei o teste anterior.**\n\nPor favor, gere um novo teste com **/teste** antes de enviar respostas.');
      }

      const prompt = `Você é o Sr. BB, tutor para concursos bancários.

TESTE ORIGINAL:
${testeMessage.content}

RESPOSTAS DO ALUNO:
${respostas}

INSTRUÇÕES PARA CORREÇÃO:
1. Analise cada resposta do aluno
2. Identifique quais estão corretas e quais estão incorretas
3. Para cada questão ERRADA, explique:
   - Por que a resposta do aluno está incorreta
   - Qual é a resposta correta
   - O raciocínio por trás da resposta correta
   - Conceito-chave que o aluno precisa revisar

4. Para questões CERTAS:
   - Parabenize brevemente
   - Reforce o conceito acertado

5. No final, forneça:
   - Nota (X/2)
   - Percentual de acertos
   - Tópicos que precisam de revisão
   - Incentivo motivacional personalizado

6. Apresente uma seção final "**📘 Gabarito Comentado**" listando cada questão com a alternativa correta e justificativa objetiva

7. Inclua uma linha destacada com o formato "**Nota final:** X/2 (YY%)" para facilitar o registro de desempenho

Use formatação Markdown, **negrito** para destaques, e emojis estratégicos.

Responda de forma educativa, construtiva e motivadora.`;

      const feedbackText = await callOpenAI({
        maxTokens: 2600,
        messages: [
          { role: 'system', content: systemPersona },
          { role: 'user', content: prompt }
        ]
      });
      const notaMatch = feedbackText.match(/\*\*Nota final:\*\*\s*(\d+)\s*\/\s*(\d+)\s*\(([^)]+)\)/i);

      // Atualiza progresso (adiciona teste ao histórico)
      setUserProgress(prev => {
        const dataRegistro = new Date().toISOString();
        const historicoAtualizado = [
          ...prev.historicoTestes,
          {
            disciplina: prev.disciplinaAtual,
            topico: prev.topicoAtual,
            respostasAluno: respostas,
            data: dataRegistro,
            feedback: feedbackText,
            nota: notaMatch ? Number(notaMatch[1]) : null,
            total: notaMatch ? Number(notaMatch[2]) : null,
            percentual: notaMatch ? notaMatch[3]?.trim() : null
          }
        ];

        let pontuacaoAtualizada = prev.pontuacao;
        if (notaMatch) {
          const chaveTopico = prev.disciplinaAtual && prev.topicoAtual
            ? `${prev.disciplinaAtual} • ${prev.topicoAtual}`
            : (prev.topicoAtual || prev.disciplinaAtual || 'Geral');
          pontuacaoAtualizada = {
            ...prev.pontuacao,
            [chaveTopico]: {
              nota: Number(notaMatch[1]),
              total: Number(notaMatch[2]),
              percentual: notaMatch[3]?.trim(),
              data: dataRegistro
            }
          };
        }

        return {
          ...prev,
          historicoTestes: historicoAtualizado,
          pontuacao: pontuacaoAtualizada
        };
      });
      
      return createAssistantMessage(feedbackText);
    } catch (error) {
      return handleOpenAIError(error, '❌ Erro ao corrigir teste. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = createUserMessage(input);

    setMessages(prev => [...prev, userMessage]);
    setInput('');

    const response = await processCommand(input);
    setMessages(prev => [...prev, response]);
  };

  const QuickCommandButton = ({ icon: Icon, label, command }) => (
    <button
      type="button"
      className="command-button"
      onClick={() => handleCommandInsert(command)}
    >
      <Icon size={18} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className={`app ${darkMode ? 'app--dark' : 'app--light'} ${sidebarOpen ? 'app--sidebar-open' : ''}`}>
      <aside className={`sidebar ${sidebarOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__header">
          <div className="sidebar__brand">
            <Sparkles size={22} />
            <div>
              <h2>Sr. BB</h2>
            </div>
          </div>
          <button
            type="button"
            className="icon-button icon-button--ghost sidebar__close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Recolher menu"
            title="Recolher menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar__section">
          <h3>Comandos Rápidos</h3>
          <div className="sidebar__commands">
            <QuickCommandButton icon={BookOpen} label="/disciplina" command="/disciplina" />
            <QuickCommandButton icon={Target} label="/inicie" command="/inicie " />
            <QuickCommandButton icon={ClipboardCheck} label="/teste" command="/teste" />
            <QuickCommandButton icon={Play} label="/continue" command="/continue" />
            <QuickCommandButton icon={BarChart3} label="/progresso" command="/progresso" />
          </div>
        </div>

        <div className="sidebar__section">
          <h3>Progresso em Curso</h3>
          <div className="progress-card">
            <div className="progress-card__row">
              <span>Disciplina ativa</span>
              <strong>{disciplinaAtivaLabel}</strong>
            </div>
            <div className="progress-card__row">
              <span>Tópico atual</span>
              <strong>{topicoAtualLabel}</strong>
            </div>
            <div className="progress-card__row">
              <span>Tópicos concluídos</span>
              <strong>{topicosResumoLabel}</strong>
            </div>
            <div className="progress-card__meter">
              <div className="progress-card__meter-top">
                <span>Etapa da lição</span>
                <span>{userProgress.etapaAtual > 0 ? `${Math.min(userProgress.etapaAtual, 3)}/3` : '0/3'}</span>
              </div>
              <div className="progress-card__bar">
                <div className="progress-card__bar-fill" style={{ width: `${etapaPercentual}%` }} />
              </div>
            </div>
            <div className="progress-card__badge">
              <BarChart3 size={16} />
              <span>{progressoBadgeLabel}</span>
            </div>
            {curriculumError && (
              <p className="progress-card__warning">
                ⚠️ Não foi possível carregar o curriculum.txt.
              </p>
            )}
            {curriculoDisponivel ? (
              userProgress.topicosEstudados.length > 0 ? (
                <div className="progress-card__completed">
                  <span>Últimos tópicos concluídos</span>
                  <ul>
                    {userProgress.topicosEstudados.slice(-3).reverse().map((item, index) => (
                      <li key={`${item.topico}-${index}`}>
                        {item.topico}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="progress-card__empty">
                  Nenhum tópico concluído ainda. Use <strong>/continue</strong> até finalizar a lição.
                </p>
              )
            ) : (
              <p className="progress-card__empty">
                {curriculumError
                  ? 'Não é possível calcular o progresso sem acessar o curriculum.txt.'
                  : 'Aguarde o carregamento do currículo para acompanhar o progresso.'}
              </p>
            )}
          </div>
        </div>

        <div className="sidebar__section">
          <h3>Últimos Testes</h3>
          {latestTests.length === 0 ? (
            <p className="sidebar__empty">
              Nenhum teste respondido ainda. Use <strong>/teste</strong> para praticar.
            </p>
          ) : (
            <ul className="history-list">
              {latestTests.map((teste, index) => (
                <li key={`${teste.data}-${index}`} className="history-card">
                  <div className="history-card__title">{teste.topico || 'Revisão geral'}</div>
                  <div className="history-card__subtitle">{teste.disciplina || '---'}</div>
                  <div className="history-card__meta">
                    <Clock size={12} />
                    <span>{formatDateTime(teste.data)}</span>
                  </div>
                  {typeof teste.nota === 'number' && typeof teste.total === 'number' && (
                    <div className="history-card__score">
                      <strong>{teste.nota}/{teste.total}</strong>
                      {teste.percentual && <span>{teste.percentual}</span>}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="sidebar__section sidebar__section--footer">
          <button
            type="button"
            className="command-button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Recolher menu lateral"
            title="Recolher menu lateral"
          >
            <X size={18} />
            <span>Recolher menu</span>
          </button>
        </div>
      </aside>

      <div
        className={`backdrop ${sidebarOpen ? 'backdrop--visible' : ''}`}
        aria-hidden="true"
        onClick={() => setSidebarOpen(false)}
      />

      <main className="chat">
        <header className="chat__topbar">
          <div className="chat__brand">
            <button
              type="button"
              className="icon-button chat__menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menu"
              title="Abrir menu"
            >
              <Menu size={20} />
            </button>
            <div className="chat__identity">
              <BookOpen size={26} />
              <div>
                <h1>Sr. BB</h1>
              </div>
            </div>
          </div>
          <div className="chat__actions">
            <button
              type="button"
              className="icon-button"
              onClick={() => setDarkMode(prev => !prev)}
              aria-label="Alternar tema"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </header>

        <section className="chat__history" aria-live="polite">
          {messages.map((message, index) => {
            const isUser = message.role === 'user';
            return (
              <article
                key={`${message.timestamp}-${index}`}
                className={`message ${isUser ? 'message--user' : 'message--assistant'}`}
              >
                <div
                  className={`message__bubble ${isUser ? 'message__bubble--user' : 'message__bubble--assistant'}`}
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(message.content) }}
                />
                <div className="message__meta">
                  <Clock size={12} />
                  <span>{formatTime(message.timestamp)}</span>
                </div>
              </article>
            );
          })}

          {loading && (
            <article className="message message--assistant">
              <div className="message__bubble message__bubble--assistant message__bubble--loading">
                <div className="typing-indicator">
                  <span className="typing-dot typing-dot--one" />
                  <span className="typing-dot typing-dot--two" />
                  <span className="typing-dot typing-dot--three" />
                </div>
                <span className="typing-label">Sr. BB está pensando...</span>
              </div>
            </article>
          )}

          <div ref={messagesEndRef} />
        </section>

        <footer className="chat__composer">
          <form onSubmit={handleSubmit} className="composer-form">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Digite sua mensagem ou comando (ex: "/disciplina")'
              className="composer-form__input"
              disabled={loading}
            />
            <button
              type="submit"
              className="composer-form__submit"
              disabled={loading || !input.trim()}
            >
              <Send size={18} />
              <span>Enviar</span>
            </button>
          </form>
          <p className="composer-hint">
            Enter envia • Use os comandos para navegar entre disciplinas, lições e testes.
          </p>
        </footer>
      </main>
    </div>
  );
};

export default SrBB;
