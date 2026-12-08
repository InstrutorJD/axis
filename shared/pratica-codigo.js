// Motor das PRÁTICAS DE CÓDIGO do padrão novo de trilhas
// (docs/padrao-trilhas.md, seção 8). Nada de pergunta de múltipla escolha:
// cada etapa é um PROBLEMA que o aluno resolve escrevendo JavaScript num
// editor (e/ou fazendo uma escolha técnica no código, como let × const).
//
// Mesmo visual da teoria (aula-md.css: cartões, uma fonte, uma escala de
// tamanhos), mas em ABAS: Início · Problema 1 · 2 · ... · Fim, um cartão por
// vez, com "← Voltar" e "Próximo →" embaixo. A aba seguinte só abre quando o
// problema atual é resolvido (professor navega livre).
//
// Uso (página turmas/<turma>/atividades/<trilha>-pratica.html):
//   PraticaCodigo.iniciar({
//     activityLocation: '<trilha>_pratica',
//     titulo: 'Variáveis no jogo',
//     subtitulo: 'Prática · Trilha ... · Turma ...',   // vai no gabarito
//     abertura: { titulo, html },     // aba "Início"
//     fechamento: { titulo, html },   // aba "Fim" (abre quando resolve tudo)
//     problemas: [{
//       id: 'vidas', titulo: 'Perdendo vidas',
//       contexto: '<p>...</p>',       // a situação do jogo
//       tarefa: '<ol><li>...</li></ol>', // o que o código precisa fazer
//       inicial: '// escreva aqui\n', // texto inicial do editor
//       testes: [{ dados: { nome: 'Leo' } }, ...], // variáveis que "já existem"
//                                     // (opcional; o 1º teste é o mostrado ao aluno)
//       ler: ['vidas'],               // variáveis lidas no fim da execução
//       verificar({ resultados, codigo }) { // null = resolvido; texto = dica
//         // resultados[i] = { saida: [linhas do console], vars: { vidas: 1 } }
//       },
//       dica: 'norte sem dar a resposta',
//       solution: 'código de referência', // obrigatório (gabarito da Gestão)
//     }],
//   });
//
// O código roda no próprio navegador (new Function), com console.log
// capturado. Erro de JavaScript aparece traduzido antes de qualquer
// conferência. Progresso: lista de ids resolvidos em
// `${activityLocation}_progress_${user}` (progressTotal no config.js =
// número de problemas), espelhada no Supabase por progress-sync.js. O
// código digitado e a aba aberta ficam salvos no navegador.
window.PraticaCodigo = (function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NOME_JS = /^[A-Za-z_$][\w$]*$/;

  function formatar(v) {
    if (typeof v === 'string') return v;
    try { return typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v); } catch (e) { return String(v); }
  }

  function executar(codigo, dados, ler) {
    const saida = [];
    const cons = { log: (...a) => saida.push(a.map(formatar).join(' ')) };
    cons.info = cons.warn = cons.error = cons.log;
    const nomes = Object.keys(dados || {}).filter(n => NOME_JS.test(n));
    const leitura = (ler || []).filter(n => NOME_JS.test(n))
      .map(n => `${JSON.stringify(n)}: (typeof ${n} !== 'undefined' ? ${n} : undefined)`).join(', ');
    try {
      // Modo estrito: nome digitado errado (vida = ... em vez de vidas) vira
      // erro "não existe", em vez de criar uma variável nova escondida.
      const f = new Function('console', ...nomes, `"use strict";\n${codigo}\n;return { ${leitura} };`);
      const vars = f(cons, ...nomes.map(n => dados[n])) || {};
      return { saida, vars, erro: null };
    } catch (e) {
      return { saida, vars: {}, erro: e };
    }
  }

  // Erros mais comuns de quem está começando, em português.
  function traduzirErro(e) {
    const m = String((e && e.message) || e);
    let r;
    if (/Assignment to constant variable/i.test(m)) return 'Você tentou mudar o valor de uma variável criada com const. const não deixa trocar o valor.';
    if ((r = m.match(/Identifier '([^']+)' has already been declared/i))) return `A variável ${r[1]} já existe: não use let ou const de novo para ela, só o nome e o =.`;
    if ((r = m.match(/^(\S+) is not defined/i))) return `A variável ${r[1]} não existe. Confira se ela foi criada e se o nome está igual (maiúsculas e minúsculas contam).`;
    if ((r = m.match(/Cannot access '([^']+)' before initialization/i))) return `A variável ${r[1]} foi usada antes da linha que cria ela. Crie primeiro, use depois.`;
    if (e && e.name === 'SyntaxError') return `Tem um erro de escrita no código (${m}). Confira aspas, parênteses e ponto e vírgula.`;
    return `O código deu erro: ${m}`;
  }

  function iniciar(opts) {
    const LOC = opts.activityLocation;
    const problemas = opts.problemas || [];
    const user = new URLSearchParams(location.search).get('user') || 'anon';
    const PROGRESS_KEY = `${LOC}_progress_${user}`;
    const STEP_KEY = `${LOC}_step_${user}`;
    const codigoKey = id => `${LOC}_codigo_${user}_${id}`;

    document.title = `${opts.titulo} — Prática`;
    document.body.innerHTML = `
      <div class="ab-app am-app pc-app">
        <header class="ab-topo">
          <div class="ab-topo-titulo">${esc(opts.titulo)} — Prática</div>
          <div class="ab-topo-etapa" id="pcContagem"></div>
        </header>
        <div class="ab-progresso"><div class="ab-progresso-fill" id="progressFill"></div></div>
        <nav class="pc-abas" id="pcAbas" aria-label="Etapas da prática"></nav>
        <main class="ab-palco" id="palco"><div class="ab-coluna am-leitura" id="stepWrap"></div></main>
      </div>`;
    const wrap = document.getElementById('stepWrap');
    const palco = document.getElementById('palco');
    const abasEl = document.getElementById('pcAbas');

    function lerResolvidos() {
      try { const a = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
    }
    function salvarResolvidos(a) { try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(a)); } catch (e) {} }
    function lerCodigo(p) { try { const c = localStorage.getItem(codigoKey(p.id)); return c == null ? (p.inicial || '') : c; } catch (e) { return p.inicial || ''; } }
    function salvarCodigo(p, c) { try { localStorage.setItem(codigoKey(p.id), c); } catch (e) {} }
    function reportar(rotulo) {
      if (typeof window.reportActivity === 'function') {
        window.reportActivity(LOC, rotulo, { step: lerResolvidos().length, total: problemas.length });
      }
    }

    let isProfessor = false;
    const resolvido = p => lerResolvidos().includes(p.id);

    // ---------- Abas: 0 = Início, 1..N = problemas, N+1 = Fim ----------
    const ULTIMA = problemas.length + 1;
    const abaLiberada = k => isProfessor || k === 0 ||
      (k <= problemas.length ? problemas.slice(0, k - 1).every(resolvido) : problemas.every(resolvido));
    let atual = (() => { try { const n = parseInt(localStorage.getItem(STEP_KEY), 10); return n >= 0 && n <= ULTIMA ? n : 0; } catch (e) { return 0; } })();
    let direcao = 1;

    function atualizarTopo() {
      const n = problemas.filter(resolvido).length;
      document.getElementById('pcContagem').textContent = `✔ ${n} de ${problemas.length} resolvidos`;
      document.getElementById('progressFill').style.width = Math.round((n / (problemas.length || 1)) * 100) + '%';
    }

    function desenharAbas() {
      const nome = k => (k === 0 ? 'Início' : k === ULTIMA ? 'Fim' : `Problema ${k}`);
      const sinal = k => (k === 0 ? '🚀' : k === ULTIMA ? '🏆' : resolvido(problemas[k - 1]) ? '✔' : abaLiberada(k) ? String(k) : '🔒');
      abasEl.innerHTML = Array.from({ length: ULTIMA + 1 }, (_, k) => {
        const feita = k > 0 && k < ULTIMA && resolvido(problemas[k - 1]);
        return `<button type="button" class="pc-aba${k === atual ? ' pc-aba-atual' : ''}${feita ? ' pc-aba-feita' : ''}"
          data-aba="${k}" ${abaLiberada(k) ? '' : 'disabled'} title="${nome(k)}"${k === atual ? ' aria-current="step"' : ''}>
          <span class="pc-aba-sinal">${sinal(k)}</span><span class="pc-aba-nome">${nome(k)}</span></button>`;
      }).join('');
      const a = abasEl.querySelector('.pc-aba-atual');
      if (a) abasEl.scrollLeft = a.offsetLeft - (abasEl.clientWidth - a.offsetWidth) / 2;
    }

    function nav() {
      const podeIr = atual < ULTIMA && abaLiberada(atual + 1);
      return `
        <div class="ab-nav">
          ${atual > 0 ? '<button type="button" class="btn btn-secondary" id="btnBack">← Voltar</button>' : '<span></span>'}
          <span class="ab-nav-dica">${atual > 0 && atual < ULTIMA && !podeIr ? 'resolva o problema para avançar' : ''}</span>
          ${atual < ULTIMA ? `<button type="button" class="btn" id="btnNext" ${podeIr ? '' : 'disabled'}>Próximo →</button>` : '<span></span>'}
        </div>`;
    }

    function dadosHtml(p) {
      const d = p.testes && p.testes[0] && p.testes[0].dados;
      if (!d || !Object.keys(d).length) return '';
      return `<div class="pc-dados"><span>Já existem no jogo</span>${Object.entries(d)
        .map(([k, v]) => `<code>${esc(k)} = ${esc(typeof v === 'string' ? JSON.stringify(v) : formatar(v))}</code>`).join(' ')}</div>`;
    }

    function cartaoProblema(p, i) {
      const ok = resolvido(p);
      return `
        <article class="ab-cartao pc-problema${ok ? ' pc-resolvido' : ''}" data-id="${esc(p.id)}">
          <h2>🧩 ${esc(p.titulo)} <span class="am-num">Problema ${i + 1} de ${problemas.length}</span></h2>
          <div class="ab-conteudo">${p.contexto || ''}</div>
          <div class="pc-tarefa"><span>Sua tarefa</span><div class="ab-conteudo">${p.tarefa || ''}</div></div>
          ${dadosHtml(p)}
          <div class="pc-editor">
            <div class="pc-editor-barra"><span class="sm-dots"><i></i><i></i><i></i></span><span class="pc-editor-nome">script.js</span></div>
            <textarea class="pc-codigo" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Editor de código do problema ${i + 1}">${esc(lerCodigo(p))}</textarea>
          </div>
          <div class="pc-acoes">
            <button type="button" class="btn pc-executar">▶ Executar</button>
            <button type="button" class="btn btn-secondary pc-dica-btn">💡 Dica</button>
            <button type="button" class="btn btn-secondary pc-recomecar">↺ Recomeçar</button>
            <span class="pc-atalho">Ctrl + Enter executa</span>
          </div>
          <div class="pc-dica" hidden>💡 ${esc(p.dica || '')}</div>
          <div class="pc-console" aria-live="polite"><div class="pc-console-barra">Console</div><pre class="pc-saida">(clique em Executar para ver o resultado)</pre></div>
          <div class="pc-msg${ok ? ' pc-ok' : ''}" ${ok ? '' : 'hidden'}>${ok ? '✅ Problema resolvido!' : ''}</div>
        </article>`;
    }

    function irPara(k) {
      if (k < 0 || k > ULTIMA || !abaLiberada(k)) return;
      direcao = k < atual ? -1 : 1;
      atual = k;
      try { localStorage.setItem(STEP_KEY, String(k)); } catch (e) {}
      render();
    }

    function render() {
      atualizarTopo();
      desenharAbas();
      let cartao;
      if (atual === 0) {
        reportar(`${opts.titulo} — Início`);
        const a = opts.abertura || { titulo: opts.titulo, html: '' };
        cartao = `<header class="ab-cartao am-capa"><h1>${esc(a.titulo)}</h1><div class="ab-conteudo">${a.html || ''}</div></header>`;
      } else if (atual === ULTIMA) {
        reportar(`${opts.titulo} — Fim`);
        const f = opts.fechamento || { titulo: 'Prática concluída!', html: '' };
        cartao = `<div class="ab-cartao am-fim ab-concluida"><div class="am-trofeu">🏆</div><h2>${esc(f.titulo)}</h2><div class="ab-conteudo">${f.html || ''}</div></div>`;
      } else {
        const p = problemas[atual - 1];
        reportar(`${opts.titulo} — ${p.titulo}${resolvido(p) ? ' (resolvido)' : ''}`);
        cartao = cartaoProblema(p, atual - 1);
      }
      wrap.innerHTML = cartao + nav();
      wrap.querySelectorAll(':scope > *').forEach(el => el.classList.add('am-visivel'));
      palco.scrollTop = 0;
      if (window.AulaBase) window.AulaBase.transicao(wrap.querySelector('.ab-cartao'), direcao);
    }

    function rodarProblema(card) {
      const p = problemas.find(x => x.id === card.dataset.id);
      const codigo = card.querySelector('.pc-codigo').value;
      salvarCodigo(p, codigo);
      const testes = p.testes && p.testes.length ? p.testes : [{ dados: {} }];
      const resultados = testes.map(t => executar(codigo, t.dados || {}, p.ler));
      const primeiro = resultados[0];
      const saidaEl = card.querySelector('.pc-saida');
      const msg = card.querySelector('.pc-msg');
      saidaEl.classList.remove('pc-saida-erro');
      saidaEl.textContent = primeiro.saida.length ? primeiro.saida.join('\n') : '(nada apareceu no console)';
      msg.hidden = false;
      msg.className = 'pc-msg';

      const comErro = resultados.find(r => r.erro);
      let falha = null;
      if (comErro) {
        falha = traduzirErro(comErro.erro);
        saidaEl.classList.add('pc-saida-erro');
        saidaEl.textContent = (primeiro.saida.length ? primeiro.saida.join('\n') + '\n' : '') + `✖ ${comErro.erro.name}: ${comErro.erro.message}`;
      } else {
        try { falha = p.verificar({ resultados, codigo }); } catch (e) { falha = 'Não deu para conferir: ' + e.message; }
      }
      if (falha) {
        msg.classList.add('pc-erro');
        msg.textContent = '❌ ' + falha;
        reportar(`${opts.titulo} — ${p.titulo} (tentativa)`);
        return;
      }
      msg.classList.add('pc-ok');
      msg.textContent = '✅ Problema resolvido!' + (atual < problemas.length ? ' Clique em Próximo para o próximo problema.' : ' Clique em Próximo para terminar.');
      if (!resolvido(p)) {
        const r = lerResolvidos(); r.push(p.id); salvarResolvidos(r);
        card.classList.add('pc-resolvido');
        reportar(`${opts.titulo} — ${p.titulo} (resolvido)`);
        atualizarTopo();
        desenharAbas();
        const navEl = wrap.querySelector('.ab-nav');
        if (navEl) navEl.outerHTML = nav();
      }
    }

    abasEl.addEventListener('click', ev => {
      const b = ev.target.closest('.pc-aba');
      if (b && !b.disabled) irPara(parseInt(b.dataset.aba, 10));
    });

    wrap.addEventListener('click', ev => {
      if (ev.target.closest('#btnBack')) { irPara(atual - 1); return; }
      if (ev.target.closest('#btnNext')) { irPara(atual + 1); return; }
      const card = ev.target.closest('.pc-problema');
      if (!card) return;
      const p = problemas.find(x => x.id === card.dataset.id);
      if (ev.target.closest('.pc-executar')) rodarProblema(card);
      else if (ev.target.closest('.pc-dica-btn')) {
        const d = card.querySelector('.pc-dica');
        d.hidden = !d.hidden;
        if (!d.hidden) reportar(`${opts.titulo} — ${p.titulo} (pediu dica)`);
      } else if (ev.target.closest('.pc-recomecar')) {
        card.querySelector('.pc-codigo').value = p.inicial || '';
        salvarCodigo(p, p.inicial || '');
      }
    });
    // Editor: Tab põe 2 espaços; Ctrl+Enter executa; salva enquanto digita.
    wrap.addEventListener('keydown', ev => {
      const ta = ev.target.closest('.pc-codigo');
      if (!ta) return;
      if (ev.key === 'Tab' && !ev.shiftKey) {
        ev.preventDefault();
        const ini = ta.selectionStart, fim = ta.selectionEnd;
        ta.value = ta.value.slice(0, ini) + '  ' + ta.value.slice(fim);
        ta.selectionStart = ta.selectionEnd = ini + 2;
      } else if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) {
        ev.preventDefault();
        rodarProblema(ta.closest('.pc-problema'));
      }
    });
    wrap.addEventListener('input', ev => {
      const ta = ev.target.closest('.pc-codigo');
      if (!ta) return;
      salvarCodigo(problemas.find(x => x.id === ta.closest('.pc-problema').dataset.id), ta.value);
    });

    window.generateGabaritoForGestao = function () {
      return window.PortalGabarito.generate({
        title: `${opts.titulo} — Prática`,
        subtitle: opts.subtitulo || 'Prática de código',
        items: problemas.map((p, i) => ({
          number: i + 1,
          title: p.titulo,
          prompt: window.PortalGabarito.stripHtml(`${p.contexto || ''} ${p.tarefa || ''}`),
          answer: p.solution || '(sem solução de referência)',
        })),
        fileName: `${LOC.replace(/_/g, '-')}-gabarito.txt`,
      });
    };

    (async function () {
      const u = window.PortalSession ? await window.PortalSession.getUser().catch(() => null) : null;
      if (!u || u.role !== 'professor') return;
      isProfessor = true;
      render();
    })();

    if (!abaLiberada(atual)) atual = 0;
    render();
  }

  return { iniciar, executar };
})();
