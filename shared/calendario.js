// Calendário do portal: botão 📅 na barra de abas (#btnCalendario, montado
// em renderShell() de shared/platform-core.js), visível pra todo mundo.
// Abre uma caixa pequena por cima do portal com o mês, os dias com evento
// pintados pela cor do tipo, a lista de eventos e a legenda.
//
// Os eventos vêm de window.CALENDARIO_EVENTOS (shared/calendario-eventos.js),
// uma lista fixa que vale para a escola toda. Não usa o Supabase.
(function () {
  'use strict';

  // Ordem = prioridade: quando um dia tem mais de um tipo, o fundo do dia
  // fica com a cor do primeiro desta lista. Cor sempre acompanhada do ícone.
  const TIPOS = {
    feriado:  { rotulo: 'Feriado',             icone: '🎉', cor: '#e53935' },
    recesso:  { rotulo: 'Recesso',             icone: '🌴', cor: '#2e9d5b' },
    prova:    { rotulo: 'Prova',               icone: '📝', cor: '#9b59b6' },
    conselho: { rotulo: 'Conselho de classe',  icone: '🏛️', cor: '#f2c200' },
    bimestre: { rotulo: 'Início/fim de bimestre', icone: '🚩', cor: '#1e88e5' },
    trabalho: { rotulo: 'Trabalho coletivo',   icone: '👥', cor: '#f57c00' },
    evento:   { rotulo: 'Evento escolar',      icone: '⭐', cor: '#78909c' },
  };
  const ORDEM = Object.keys(TIPOS);
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  const pad = n => String(n).padStart(2, '0');
  const isoDe = (a, m, d) => `${a}-${pad(m + 1)}-${pad(d)}`;
  const brDe = iso => iso.split('-').reverse().join('/');
  // Data local (não UTC): perto da meia-noite o toISOString() erraria o dia.
  function hojeIso() {
    const d = new Date();
    return isoDe(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function eventos() {
    return (window.CALENDARIO_EVENTOS || [])
      .filter(e => e && TIPOS[e.tipo] && /^\d{4}-\d{2}-\d{2}$/.test(e.inicio))
      .slice()
      .sort((a, b) => a.inicio.localeCompare(b.inicio) || ORDEM.indexOf(a.tipo) - ORDEM.indexOf(b.tipo));
  }
  // Datas ISO comparam certo como texto.
  const fimDe = e => e.fim || e.inicio;
  const noDia = (e, iso) => e.inicio <= iso && fimDe(e) >= iso;
  const noMes = (e, a, m) => {
    const ini = isoDe(a, m, 1), fim = isoDe(a, m, new Date(a, m + 1, 0).getDate());
    return e.inicio <= fim && fimDe(e) >= ini;
  };

  function quandoTexto(e) {
    const datas = e.fim ? `${brDe(e.inicio)} a ${brDe(e.fim)}` : brDe(e.inicio);
    return `${datas} · ${e.letivo ? 'dia letivo' : 'não letivo'}`;
  }

  function eventoHtml(e) {
    const t = TIPOS[e.tipo];
    return `
      <div class="cal-evento" style="--cal-cor:${t.cor}">
        <span class="cal-evento-icone" aria-hidden="true">${t.icone}</span>
        <span class="cal-evento-texto">
          <b>${esc(e.titulo)}</b>
          <small>${esc(t.rotulo)} · ${esc(quandoTexto(e))}</small>
        </span>
      </div>`;
  }

  function abrir() {
    document.getElementById('calOverlay')?.remove();
    const hoje = hojeIso();
    const lista = eventos();
    const agora = new Date();
    let ano = agora.getFullYear(), mes = agora.getMonth();
    let selecionado = null; // dia ISO clicado; null = lista do mês

    const overlay = document.createElement('div');
    overlay.id = 'calOverlay';
    overlay.className = 'pf-alert-overlay';
    overlay.innerHTML = `
      <div class="pf-alert-box cal-box" role="dialog" aria-modal="true" aria-label="Calendário">
        <div class="cal-topo">
          <button type="button" class="cal-nav" data-passo="-1" aria-label="Mês anterior">‹</button>
          <h3 class="cal-titulo" id="calTitulo" aria-live="polite"></h3>
          <button type="button" class="cal-nav" data-passo="1" aria-label="Próximo mês">›</button>
          <button type="button" class="cal-hoje" title="Voltar para o mês de hoje">Hoje</button>
          <button type="button" class="cal-fechar" aria-label="Fechar o calendário">✕</button>
        </div>
        <div class="cal-grade" id="calGrade"></div>
        <div class="cal-lista" id="calLista" aria-live="polite"></div>
        <div class="cal-legenda">
          ${ORDEM.map(k => `<span class="cal-leg" style="--cal-cor:${TIPOS[k].cor}">${TIPOS[k].icone} ${esc(TIPOS[k].rotulo)}</span>`).join('')}
        </div>
      </div>`;
    document.body.appendChild(overlay);

    const grade = overlay.querySelector('#calGrade');
    const listaEl = overlay.querySelector('#calLista');

    function irPara(a, m) {
      ano = a; mes = m; selecionado = null; desenhar();
    }

    function desenhar() {
      const nomeMes = MESES[mes].charAt(0).toUpperCase() + MESES[mes].slice(1);
      overlay.querySelector("#calTitulo").textContent = `${nomeMes} de ${ano}`;
      const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
      const diasNoMes = new Date(ano, mes + 1, 0).getDate();
      let html = SEMANA.map(s => `<div class="cal-semana" aria-hidden="true">${s}</div>`).join('');
      for (let i = 0; i < primeiroDiaSemana; i++) html += '<div class="cal-dia cal-fora" aria-hidden="true"></div>';
      for (let d = 1; d <= diasNoMes; d++) {
        const iso = isoDe(ano, mes, d);
        const doDia = lista.filter(e => noDia(e, iso));
        const tipos = ORDEM.filter(k => doDia.some(e => e.tipo === k));
        const diaSemana = (primeiroDiaSemana + d - 1) % 7;
        const classes = ['cal-dia'];
        if (diaSemana === 0 || diaSemana === 6) classes.push('cal-fds');
        if (iso === hoje) classes.push('cal-hoje-dia');
        if (iso === selecionado) classes.push('cal-sel');
        if (tipos.length) classes.push('cal-tem');
        const rotulo = `${d} de ${MESES[mes]}${iso === hoje ? ', hoje' : ''}${doDia.length ? ': ' + doDia.map(e => `${TIPOS[e.tipo].rotulo}, ${e.titulo}`).join('; ') : ''}`;
        html += `<button type="button" class="${classes.join(' ')}" data-dia="${iso}"
          ${tipos.length ? `style="--cal-cor:${TIPOS[tipos[0]].cor}"` : ''} aria-label="${esc(rotulo)}"
          ${iso === selecionado ? 'aria-pressed="true"' : ''}>
          <span class="cal-num">${d}</span>
          ${tipos.length ? `<span class="cal-icones" aria-hidden="true">${tipos.map(k => TIPOS[k].icone).join('')}</span>` : ''}
        </button>`;
      }
      grade.innerHTML = html;
      desenharLista();
    }

    // Os eventos só aparecem ao clicar num dia; sem dia escolhido, a área
    // fica escondida. Única exceção: mês sem nenhum evento ganha um atalho
    // pro mês do próximo evento (sem mostrar o evento em si).
    function desenharLista() {
      listaEl.hidden = false;
      if (selecionado) {
        const doDia = lista.filter(e => noDia(e, selecionado));
        listaEl.innerHTML = `<p class="cal-lista-titulo">${brDe(selecionado)}</p>`
          + (doDia.length ? doDia.map(eventoHtml).join('') : '<p class="cal-vazio">Nenhum evento neste dia.</p>');
        return;
      }
      const fimMes = isoDe(ano, mes, new Date(ano, mes + 1, 0).getDate());
      const proximo = !lista.some(e => noMes(e, ano, mes)) && lista.find(e => e.inicio > fimMes);
      if (!proximo) {
        listaEl.hidden = true;
        listaEl.innerHTML = '';
        return;
      }
      const [a, m] = proximo.inicio.split('-').map(Number);
      listaEl.innerHTML = `<p class="cal-vazio">Nenhum evento neste mês.
        <button type="button" class="cal-ir" data-ir="${a}-${m}">ir para ${MESES[m - 1]} de ${a}</button></p>`;
    }

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay || e.target.closest('.cal-fechar')) return fechar();
      const nav = e.target.closest('.cal-nav');
      if (nav) {
        const m = mes + Number(nav.dataset.passo);
        return irPara(ano + Math.floor(m / 12), (m + 12) % 12);
      }
      if (e.target.closest('.cal-hoje')) {
        const d = new Date();
        return irPara(d.getFullYear(), d.getMonth());
      }
      const ir = e.target.closest('.cal-ir');
      if (ir) {
        const [a, m] = ir.dataset.ir.split('-').map(Number);
        return irPara(a, m - 1);
      }
      const dia = e.target.closest('.cal-dia[data-dia]');
      if (dia) {
        selecionado = selecionado === dia.dataset.dia ? null : dia.dataset.dia;
        desenhar();
        overlay.querySelector(`.cal-dia[data-dia="${selecionado || dia.dataset.dia}"]`)?.focus();
      }
    });

    function onKey(e) { if (e.key === 'Escape') fechar(); }
    document.addEventListener('keydown', onKey);
    function fechar() {
      overlay.remove();
      document.removeEventListener('keydown', onKey);
      document.getElementById('btnCalendario')?.focus();
    }

    desenhar();
    overlay.querySelector('.cal-fechar').focus();
  }

  window.PortalCalendario = { abrir, TIPOS };
})();
