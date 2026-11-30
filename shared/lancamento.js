// "Gerar arquivo de lançamento" (professor/painel.html): cruza a base de
// conteúdos do ano (professor/data/conteudos.csv, gerada fora do Axis a
// partir dos FOs) com a chamada registrada no Axis (tabela attendance) e
// gera UM CSV por período, lido pelo agente que lança no SIAP/SEDUC-GO e no
// Portal do Docente SENAI. Especificação completa no README, seção
// "Arquivo de lançamento".
//
// Regra de ouro: a capacidade de uma data/UC NUNCA pode ir parar em outra
// data/UC. Por isso:
// - cada linha da base vira um objeto congelado (Object.freeze) e a linha
//   de saída copia data/curso/uc/turma/capacidade/chave do MESMO objeto;
// - a busca é só pela chave composta exata data + uc + turma — nada de
//   índice, posição, "linha anterior/próxima", data aproximada ou fallback;
//   achou 0 ou mais de 1 → erro, não gera;
// - a `chave` (16 primeiros hex do SHA-256 de "data|uc|turma|capacidade")
//   é recalculada ao ler a base E de novo no arquivo gerado, antes de
//   liberar o download. Qualquer divergência bloqueia.
//
// Opcional, marcando "Gerar também o arquivo de notas finais": um segundo
// CSV (notas_<turmas>_<bimestre>.csv) com a nota final de cada aluno em
// cada UC, no mesmo padrão (todos os campos entre aspas, chave SHA-256,
// arquivo relido e conferido antes do download). Lê a nota SALVA no banco
// (manual da matéria ou congelada no fechamento), com o bimestre aberto ou
// fechado — o painel não recalcula nota (ver gerarNotas).
//
// Depende de: PortalSession (shared/session.js) pro cliente do Supabase e
// das turmas passadas por quem chama (id do Axis + codigoTurma do config.js
// + matérias com o campo `uc`, que liga a matéria à UC da base).
window.Lancamento = (function () {
  const CABECALHO_BASE = ['data', 'curso', 'uc', 'turma', 'capacidade', 'chave'];
  const CABECALHO_SAIDA = [...CABECALHO_BASE, 'chamada', 'faltosos'];
  const CABECALHO_NOTAS = ['bimestre', 'curso', 'uc', 'turma', 'aluno', 'nota', 'chave'];
  const MAX_ERROS_NA_TELA = 40;

  // ---------- CSV ----------

  // Leitor de CSV que respeita aspas ("" dentro de campo entre aspas,
  // vírgula e quebra de linha dentro das aspas). NÃO aplica trim: a chave
  // foi calculada sobre o texto exato. Devolve cada registro com o número
  // da linha do arquivo onde ele começa (cabeçalho = linha 1), pra mostrar
  // ao professor. Linhas totalmente em branco são ignoradas.
  function lerCsv(texto) {
    const registros = [];
    let campos = [];
    let campo = '';
    let entreAspas = false;
    let campoTeveAspas = false;
    let registroTeveAspas = false;
    let linhaAtual = 1;
    let linhaInicio = 1;
    let i = 0;

    function fecharCampo() {
      campos.push(campo);
      campo = '';
      campoTeveAspas = false;
    }
    function fecharRegistro() {
      fecharCampo();
      const emBranco = campos.length === 1 && campos[0] === '' && !registroTeveAspas;
      if (!emBranco) registros.push({ linha: linhaInicio, campos });
      campos = [];
      registroTeveAspas = false;
    }

    while (i < texto.length) {
      const c = texto[i];
      if (entreAspas) {
        if (c === '"') {
          if (texto[i + 1] === '"') { campo += '"'; i += 2; continue; }
          entreAspas = false;
          i++;
          const prox = texto[i];
          if (prox !== undefined && prox !== ',' && prox !== '\n' && prox !== '\r') {
            throw new Error(`Linha ${linhaAtual}: texto depois de fechar as aspas de um campo.`);
          }
          continue;
        }
        if (c === '\n') linhaAtual++;
        campo += c;
        i++;
        continue;
      }
      if (c === '"') {
        if (campo !== '' || campoTeveAspas) {
          throw new Error(`Linha ${linhaAtual}: aspas no meio de um campo sem aspas.`);
        }
        entreAspas = true;
        campoTeveAspas = true;
        registroTeveAspas = true;
        i++;
        continue;
      }
      if (c === ',') { fecharCampo(); i++; continue; }
      if (c === '\r' || c === '\n') {
        fecharRegistro();
        if (c === '\r' && texto[i + 1] === '\n') i++;
        i++;
        linhaAtual++;
        linhaInicio = linhaAtual;
        continue;
      }
      campo += c;
      i++;
    }
    if (entreAspas) throw new Error(`Linha ${linhaInicio}: aspas abertas e nunca fechadas.`);
    if (campo !== '' || campos.length > 0 || registroTeveAspas) fecharRegistro();
    return registros;
  }

  function campoCsv(valor) {
    return '"' + String(valor).replace(/"/g, '""') + '"';
  }

  function montarCsv(cabecalho, linhas) {
    const corpo = linhas.map(l => cabecalho.map(col => campoCsv(l[col])).join(','));
    return [cabecalho.map(campoCsv).join(','), ...corpo].join('\n') + '\n';
  }

  // ---------- Datas (sempre no fuso do computador, igual todayStr() em platform-core.js) ----------

  function ymd(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function dataDeYmd(s) {
    const [a, m, d] = s.split('-').map(Number);
    return new Date(a, m - 1, d);
  }

  function dataValida(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    return ymd(dataDeYmd(s)) === s;
  }

  function somarDias(d, n) {
    const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    r.setDate(r.getDate() + n);
    return r;
  }

  // Segunda-feira da semana (segunda a domingo) que contém `d`.
  function segundaDaSemana(d) {
    const diaSemana = (d.getDay() + 6) % 7; // segunda = 0 ... domingo = 6
    return somarDias(d, -diaSemana);
  }

  function dataBr(s) {
    const [a, m, d] = s.split('-');
    return `${d}/${m}/${a}`;
  }

  // ---------- Chave ----------

  async function hash16(texto) {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
  }

  function calcularChave(data, uc, turma, capacidade) {
    return hash16(`${data}|${uc}|${turma}|${capacidade}`);
  }

  // Chave do arquivo de notas: bimestre|uc|turma|aluno|nota, com a nota já
  // no texto do arquivo ("6,7").
  function calcularChaveNota(bimestre, uc, turma, aluno, nota) {
    return hash16(`${bimestre}|${uc}|${turma}|${aluno}|${nota}`);
  }

  function chaveComposta(data, uc, turma) {
    return JSON.stringify([data, uc, turma]);
  }

  // ---------- Base de conteúdos ----------

  // Valida o texto do conteudos.csv. Devolve { erros, linhas, indice }:
  // com qualquer erro, `linhas`/`indice` vêm vazios e a geração fica
  // bloqueada — nunca se gera arquivo a partir de base inválida.
  async function validarBase(texto) {
    const vazio = { linhas: [], indice: new Map() };
    let registros;
    try {
      registros = lerCsv(texto);
    } catch (e) {
      return { erros: [e.message], ...vazio };
    }
    if (registros.length === 0) return { erros: ['O arquivo está vazio.'], ...vazio };

    const cab = registros[0].campos;
    if (cab.length !== CABECALHO_BASE.length || cab.some((c, i) => c !== CABECALHO_BASE[i])) {
      return {
        erros: [`Cabeçalho diferente do esperado. Esperado: ${CABECALHO_BASE.join(',')} — encontrado: ${cab.join(',')}`],
        ...vazio,
      };
    }

    const erros = [];
    const candidatas = [];
    for (const reg of registros.slice(1)) {
      if (reg.campos.length !== CABECALHO_BASE.length) {
        erros.push(`Linha ${reg.linha}: tem ${reg.campos.length} colunas, o esperado é ${CABECALHO_BASE.length}.`);
        continue;
      }
      const obj = { linha: reg.linha };
      CABECALHO_BASE.forEach((col, i) => { obj[col] = reg.campos[i]; });
      const vazios = CABECALHO_BASE.filter(col => obj[col].trim() === '');
      if (vazios.length > 0) {
        erros.push(`Linha ${reg.linha}: campo vazio (${vazios.join(', ')}).`);
        continue;
      }
      if (!dataValida(obj.data)) {
        erros.push(`Linha ${reg.linha}: data inválida "${obj.data}" (formato AAAA-MM-DD, data real).`);
        continue;
      }
      candidatas.push(obj);
    }

    const recalculadas = await Promise.all(
      candidatas.map(o => calcularChave(o.data, o.uc, o.turma, o.capacidade))
    );
    candidatas.forEach((o, i) => {
      if (recalculadas[i] !== o.chave) {
        erros.push(`Linha ${o.linha}: a chave não confere com data + uc + turma + capacidade (algum desses campos foi alterado depois da conversão).`);
      }
    });

    const porChave = new Map();
    for (const o of candidatas) {
      const k = chaveComposta(o.data, o.uc, o.turma);
      if (!porChave.has(k)) porChave.set(k, []);
      porChave.get(k).push(o);
    }
    for (const grupo of porChave.values()) {
      if (grupo.length > 1) {
        const o = grupo[0];
        erros.push(`Linhas ${grupo.map(g => g.linha).join(', ')}: duplicadas (${o.data}, ${o.uc}, ${o.turma}).`);
      }
    }

    if (erros.length > 0) return { erros, ...vazio };

    const linhas = candidatas.map(o => Object.freeze(o));
    const indice = new Map();
    for (const o of linhas) indice.set(chaveComposta(o.data, o.uc, o.turma), Object.freeze([o]));
    return { erros: [], linhas: Object.freeze(linhas), indice };
  }

  async function carregarBase(url) {
    let resp;
    try {
      resp = await fetch(url, { cache: 'no-store' });
    } catch (e) {
      return { erros: [`Não foi possível baixar a base de conteúdos (${url}).`], linhas: [], indice: new Map() };
    }
    if (!resp.ok) {
      return { erros: [`Base de conteúdos não encontrada (${url}, HTTP ${resp.status}).`], linhas: [], indice: new Map() };
    }
    return validarBase(await resp.text());
  }

  // Busca exata por data + uc + turma. Sempre devolve um array (0, 1 ou
  // mais) — quem chama trata qualquer coisa diferente de 1 como erro.
  function buscarExata(base, data, uc, turma) {
    return base.indice.get(chaveComposta(data, uc, turma)) || [];
  }

  // ---------- Geração ----------

  function compararSaida(a, b) {
    return a.turma.localeCompare(b.turma, 'pt-BR')
      || (a.data < b.data ? -1 : a.data > b.data ? 1 : 0)
      || a.uc.localeCompare(b.uc, 'pt-BR');
  }

  // turmas: [{ id: 'jogos', codigo: '2º JD', label }] — `id` é o da tabela
  // attendance/profiles no Axis; `codigo` é a coluna turma da base.
  async function gerar({ base, turmas, segunda, hoje, sb }) {
    const datas = Array.from({ length: 7 }, (_, i) => ymd(somarDias(segunda, i)));
    const erros = [];
    const saida = [];
    const avisos = { semConteudo: [], pendentes: [], futuras: [] };

    for (const t of turmas) {
      const [chamadaRes, alunosRes] = await Promise.all([
        sb.from('attendance').select('data, student_email, presente')
          .eq('turma', t.id).gte('data', datas[0]).lte('data', datas[6]),
        sb.from('profiles').select('email, nome')
          .eq('turma', t.id).eq('role', 'aluno').is('archived_at', null),
      ]);
      if (chamadaRes.error) throw new Error(`Erro ao ler a chamada de ${t.codigo}: ${chamadaRes.error.message}`);
      if (alunosRes.error) throw new Error(`Erro ao ler os alunos de ${t.codigo}: ${alunosRes.error.message}`);

      // Só alunos ativos: arquivado/transferido nunca entra em faltosos.
      const nomeAtivo = new Map((alunosRes.data || []).map(a => [a.email, a.nome]));
      const chamadaPorData = new Map();
      for (const r of chamadaRes.data || []) {
        if (!chamadaPorData.has(r.data)) chamadaPorData.set(r.data, []);
        chamadaPorData.get(r.data).push(r);
      }

      for (const data of datas) {
        // UCs com conteúdo nesse dia pra essa turma: filtro exato por data +
        // turma; cada UC depois é buscada de novo pela chave composta.
        const ucs = [...new Set(base.linhas.filter(l => l.data === data && l.turma === t.codigo).map(l => l.uc))];

        if (data > hoje) {
          if (ucs.length > 0) avisos.futuras.push(`${dataBr(data)} — ${t.codigo}`);
          continue;
        }
        const registros = chamadaPorData.get(data) || [];
        if (ucs.length === 0) {
          if (registros.length > 0) avisos.semConteudo.push(`${dataBr(data)} — ${t.codigo}`);
          continue;
        }

        // Sem registro de chamada NÃO é "todos presentes": é pendente.
        const chamada = registros.length > 0 ? 'feita' : 'pendente';
        let faltosos = '';
        if (chamada === 'feita') {
          const nomes = registros
            .filter(r => r.presente === false && nomeAtivo.has(r.student_email))
            .map(r => nomeAtivo.get(r.student_email));
          const invalido = nomes.find(n => !n || n.includes(';'));
          if (invalido !== undefined) {
            erros.push(`${t.codigo} ${dataBr(data)}: nome de aluno vazio ou com ";" ("${invalido || ''}").`);
            continue;
          }
          faltosos = nomes.sort((a, b) => a.localeCompare(b, 'pt-BR')).join(';');
        }

        for (const uc of ucs) {
          const achados = buscarExata(base, data, uc, t.codigo);
          if (achados.length !== 1) {
            erros.push(`${t.codigo} ${dataBr(data)} ${uc}: a busca exata achou ${achados.length} linhas na base (esperado 1).`);
            continue;
          }
          const o = achados[0];
          saida.push(Object.freeze({
            data: o.data, curso: o.curso, uc: o.uc, turma: o.turma,
            capacidade: o.capacidade, chave: o.chave,
            chamada, faltosos,
          }));
          if (chamada === 'pendente') avisos.pendentes.push(`${dataBr(o.data)} — ${o.turma} — ${o.uc}`);
        }
      }
    }

    saida.sort(compararSaida);
    const csv = montarCsv(CABECALHO_SAIDA, saida);
    if (erros.length === 0) erros.push(...await conferirArquivo(csv, base, saida));

    const codigos = [...turmas].map(t => t.codigo).sort((a, b) => a.localeCompare(b, 'pt-BR'));
    const nomeArquivo = `lancamento_${codigos.map(c => c.replace(/\s+/g, '')).join('+')}_${datas[0]}_a_${datas[6]}.csv`;
    return { linhas: saida, csv, avisos, erros, nomeArquivo };
  }

  // Relê o arquivo JÁ GERADO (o texto que vai ser baixado), recalcula a
  // chave de cada linha e confere com a coluna chave e com a base pela
  // busca exata. Qualquer divergência → lista de erros e o download fica
  // bloqueado.
  async function conferirArquivo(csv, base, esperado) {
    const erros = [];
    let registros;
    try {
      registros = lerCsv(csv);
    } catch (e) {
      return [`Arquivo gerado ilegível: ${e.message}`];
    }
    const cab = registros[0] ? registros[0].campos : [];
    if (cab.join(',') !== CABECALHO_SAIDA.join(',')) return ['Arquivo gerado com cabeçalho errado.'];
    const corpo = registros.slice(1);
    if (corpo.length !== esperado.length) {
      return [`Arquivo gerado com ${corpo.length} linhas, o esperado era ${esperado.length}.`];
    }

    for (let i = 0; i < corpo.length; i++) {
      const reg = corpo[i];
      const rotulo = `Arquivo gerado, linha ${reg.linha}`;
      if (reg.campos.length !== CABECALHO_SAIDA.length) { erros.push(`${rotulo}: número de colunas errado.`); continue; }
      const l = {};
      CABECALHO_SAIDA.forEach((col, j) => { l[col] = reg.campos[j]; });

      const recalculada = await calcularChave(l.data, l.uc, l.turma, l.capacidade);
      if (recalculada !== l.chave) { erros.push(`${rotulo}: chave recalculada não bate com a coluna chave.`); continue; }

      const achados = buscarExata(base, l.data, l.uc, l.turma);
      if (achados.length !== 1) { erros.push(`${rotulo}: não existe exatamente 1 linha na base para ${l.data} + ${l.uc} + ${l.turma}.`); continue; }
      const o = achados[0];
      if (o.chave !== l.chave || o.curso !== l.curso || o.capacidade !== l.capacidade) {
        erros.push(`${rotulo}: diverge da base (${l.data}, ${l.uc}, ${l.turma}).`);
        continue;
      }
      if (l.chamada !== 'feita' && l.chamada !== 'pendente') { erros.push(`${rotulo}: chamada inválida "${l.chamada}".`); continue; }
      if (l.chamada === 'pendente' && l.faltosos !== '') { erros.push(`${rotulo}: chamada pendente com faltosos preenchido.`); continue; }
      // Confere a serialização: o que foi relido é idêntico ao que foi montado.
      if (CABECALHO_SAIDA.some(col => esperado[i][col] !== l[col])) {
        erros.push(`${rotulo}: conteúdo relido diferente do gerado.`);
      }
    }
    return erros;
  }

  // ---------- Notas finais ----------

  // 0 a 10, uma casa decimal, vírgula ("6,7", "10,0"). Fora disso → null.
  // O +1e-9 corrige o float (6.65 * 10 = 66.4999…, que arredondaria pra baixo).
  function formatarNota(v) {
    const n = (v === '' || v === null || v === undefined) ? NaN : Number(v);
    if (!Number.isFinite(n) || n < 0 || n > 10) return null;
    return (Math.round(n * 10 + 1e-9) / 10).toFixed(1).replace('.', ',');
  }

  function compararNotas(a, b) {
    return a.turma.localeCompare(b.turma, 'pt-BR')
      || a.uc.localeCompare(b.uc, 'pt-BR')
      || a.aluno.localeCompare(b.aluno, 'pt-BR');
  }

  // turmas: [{ id, codigo, materias: [{ key, uc }] }] — só matérias com
  // `uc` no config.js. Usa a nota que estiver SALVA no banco (tabela
  // grades), com o bimestre aberto ou fechado: primeiro a nota manual da
  // matéria (notas_materia, a mesma que substitui a calculada em Lançar
  // Notas), senão a congelada no fechamento (notas_congeladas). O painel
  // não recalcula nota: aluno sem nota salva fica fora do arquivo, com aviso.
  async function gerarNotas({ base, turmas, bimestre, sb }) {
    const erros = [];
    const avisos = { ucSemNota: [], alunosSemNota: [], ucSemMateria: [] };
    const saida = [];
    const bim = String(bimestre);

    for (const t of turmas) {
      const materias = t.materias || [];
      if (materias.length === 0) {
        erros.push(`${t.codigo}: nenhuma matéria com o campo "uc" no config.js da turma.`);
        continue;
      }
      const [gradesRes, alunosRes] = await Promise.all([
        sb.from('grades').select('student_email, notas_materia, notas_congeladas').eq('turma', t.id).eq('bimestre', bimestre),
        sb.from('profiles').select('email, nome').eq('turma', t.id).eq('role', 'aluno').is('archived_at', null),
      ]);
      if (gradesRes.error) throw new Error(`Erro ao ler as notas de ${t.codigo}: ${gradesRes.error.message}`);
      if (alunosRes.error) throw new Error(`Erro ao ler os alunos de ${t.codigo}: ${alunosRes.error.message}`);

      // Alunos ativos, sem nome vazio nem repetido (o agente casa pelo nome).
      const alunos = (alunosRes.data || []).map(a => ({ email: a.email, nome: a.nome || '' }));
      if (alunos.length === 0) { erros.push(`${t.codigo}: nenhum aluno ativo.`); continue; }
      const nomes = new Set();
      let nomesOk = true;
      for (const a of alunos) {
        if (a.nome.trim() === '') { erros.push(`${t.codigo}: aluno sem nome cadastrado (${a.email}).`); nomesOk = false; continue; }
        if (nomes.has(a.nome)) { erros.push(`${t.codigo}: dois alunos com o mesmo nome "${a.nome}".`); nomesOk = false; }
        nomes.add(a.nome);
      }
      if (!nomesOk) continue;

      const vazia = v => v === null || v === undefined || v === '';
      const gradePorAluno = new Map((gradesRes.data || []).map(g => [g.student_email, g]));
      function notaSalva(email, key) {
        const g = gradePorAluno.get(email);
        if (!g) return null;
        const manual = (g.notas_materia || {})[key];
        if (!vazia(manual)) return manual;
        const congelada = (g.notas_congeladas || {})[key];
        return vazia(congelada) ? null : congelada;
      }

      const ucsMapeadas = new Set();
      for (const m of materias) {
        if (ucsMapeadas.has(m.uc)) { erros.push(`${t.codigo}: a UC "${m.uc}" está em mais de uma matéria no config.js.`); continue; }
        ucsMapeadas.add(m.uc);
        // Busca exata uc + turma na base: dela vem o curso (tem que ser único).
        const cursos = [...new Set(base.linhas.filter(l => l.uc === m.uc && l.turma === t.codigo).map(l => l.curso))];
        if (cursos.length !== 1) {
          erros.push(`${t.codigo} ${m.uc}: a base de conteúdos tem ${cursos.length} cursos para essa UC (esperado 1).`);
          continue;
        }
        const semNota = [];
        const linhasUc = [];
        for (const a of alunos) {
          const bruto = notaSalva(a.email, m.key);
          if (bruto === null) { semNota.push(a.nome); continue; }
          const nota = formatarNota(bruto);
          if (nota === null) { erros.push(`${t.codigo} ${m.uc}: nota inválida para ${a.nome} ("${bruto}").`); continue; }
          linhasUc.push({ bimestre: bim, curso: cursos[0], uc: m.uc, turma: t.codigo, aluno: a.nome, nota });
        }
        // Sem nota salva → fica fora do arquivo, com aviso (não bloqueia).
        if (semNota.length === alunos.length) {
          avisos.ucSemNota.push(`${t.codigo} — ${m.uc}`);
          continue;
        }
        if (semNota.length > 0) {
          avisos.alunosSemNota.push(`${t.codigo} — ${m.uc}: ${semNota.sort((x, y) => x.localeCompare(y, 'pt-BR')).join(', ')}`);
        }
        saida.push(...linhasUc);
      }

      const ucsBase = [...new Set(base.linhas.filter(l => l.turma === t.codigo).map(l => l.uc))];
      ucsBase.filter(uc => !ucsMapeadas.has(uc)).forEach(uc => avisos.ucSemMateria.push(`${t.codigo} — ${uc}`));
    }

    const chaves = await Promise.all(saida.map(l => calcularChaveNota(l.bimestre, l.uc, l.turma, l.aluno, l.nota)));
    const linhas = saida.map((l, i) => Object.freeze({ ...l, chave: chaves[i] })).sort(compararNotas);
    const csv = montarCsv(CABECALHO_NOTAS, linhas);
    if (erros.length === 0) erros.push(...await conferirArquivoNotas(csv, linhas));

    const codigos = [...turmas].map(t => t.codigo).sort((a, b) => a.localeCompare(b, 'pt-BR'));
    const nomeArquivo = `notas_${codigos.map(c => c.replace(/\s+/g, '')).join('+')}_${bim}.csv`;
    return { linhas, csv, avisos, erros, nomeArquivo };
  }

  // Relê o arquivo de notas JÁ GERADO, confere o formato da nota e
  // recalcula a chave de cada linha. Divergência → download bloqueado.
  async function conferirArquivoNotas(csv, esperado) {
    const erros = [];
    let registros;
    try {
      registros = lerCsv(csv);
    } catch (e) {
      return [`Arquivo de notas ilegível: ${e.message}`];
    }
    const cab = registros[0] ? registros[0].campos : [];
    if (cab.join(',') !== CABECALHO_NOTAS.join(',')) return ['Arquivo de notas com cabeçalho errado.'];
    const corpo = registros.slice(1);
    if (corpo.length !== esperado.length) {
      return [`Arquivo de notas com ${corpo.length} linhas, o esperado era ${esperado.length}.`];
    }
    for (let i = 0; i < corpo.length; i++) {
      const reg = corpo[i];
      const rotulo = `Arquivo de notas, linha ${reg.linha}`;
      if (reg.campos.length !== CABECALHO_NOTAS.length) { erros.push(`${rotulo}: número de colunas errado.`); continue; }
      const l = {};
      CABECALHO_NOTAS.forEach((col, j) => { l[col] = reg.campos[j]; });
      if (!/^\d{1,2},\d$/.test(l.nota) || Number(l.nota.replace(',', '.')) > 10) {
        erros.push(`${rotulo}: nota fora do formato "6,7" ou acima de 10.`);
        continue;
      }
      const recalculada = await calcularChaveNota(l.bimestre, l.uc, l.turma, l.aluno, l.nota);
      if (recalculada !== l.chave) { erros.push(`${rotulo}: chave recalculada não bate com a coluna chave.`); continue; }
      if (CABECALHO_NOTAS.some(col => esperado[i][col] !== l[col])) {
        erros.push(`${rotulo}: conteúdo relido diferente do gerado.`);
      }
    }
    return erros;
  }

  // ---------- Tela (modal) ----------

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function listaHtml(itens) {
    const visiveis = itens.slice(0, MAX_ERROS_NA_TELA).map(i => `<li>${esc(i)}</li>`).join('');
    const resto = itens.length > MAX_ERROS_NA_TELA ? `<li>… e mais ${itens.length - MAX_ERROS_NA_TELA}.</li>` : '';
    return `<ul class="lanc-lista">${visiveis}${resto}</ul>`;
  }

  // opcoes: { urlBase, turmas: [{ id, codigo, label }] }
  function abrir({ urlBase, turmas }) {
    document.getElementById('lancOverlay')?.remove();
    const sb = window.PortalSession && window.PortalSession.client();
    let base = null;
    let resultado = null;
    let segunda = segundaDaSemana(new Date());

    const overlay = document.createElement('div');
    overlay.id = 'lancOverlay';
    overlay.className = 'pf-alert-overlay';
    overlay.innerHTML = `
      <div class="pf-alert-box pf-perso-box lanc-box" role="dialog" aria-modal="true" aria-labelledby="lancTitulo">
        <h3 id="lancTitulo" class="lanc-titulo">Arquivo de lançamento</h3>
        <div id="lancBase" class="status-msg">Carregando a base de conteúdos…</div>

        <div class="pf-perso-section">
          <div class="pf-perso-label">Semana</div>
          <div class="lanc-semana">
            <button type="button" class="btn btn-secondary" id="lancSemanaAnt" aria-label="Semana anterior">‹</button>
            <input type="date" id="lancSemanaData" aria-label="Escolher semana">
            <button type="button" class="btn btn-secondary" id="lancSemanaProx" aria-label="Semana seguinte">›</button>
          </div>
          <div id="lancIntervalo" class="lanc-intervalo"></div>
        </div>

        <div class="pf-perso-section">
          <div class="pf-perso-label">Turmas</div>
          <div class="lanc-turmas">
            ${turmas.map(t => `
              <label class="lanc-turma"><input type="checkbox" value="${esc(t.id)}"> ${esc(t.codigo)} <span class="status-msg">${esc(t.label)}</span></label>
            `).join('')}
          </div>
        </div>

        <div class="pf-perso-section">
          <div class="pf-perso-label">Notas finais</div>
          <label class="lanc-turma"><input type="checkbox" id="lancNotas"> Gerar também o arquivo de notas</label>
          <div id="lancNotasOpcoes" class="lanc-notas-opcoes" hidden>
            <label>Bimestre
              <select id="lancBimestre">${[1, 2, 3, 4].map(n => `<option value="${n}">${n}º bimestre</option>`).join('')}</select>
            </label>
            <span class="status-msg">Usa as notas salvas no banco: a manual da matéria ou, se não houver, a congelada ao fechar o bimestre.</span>
          </div>
        </div>

        <div class="lanc-acoes">
          <button type="button" class="btn btn-secondary" id="lancFechar">Fechar</button>
          <button type="button" class="btn" id="lancGerar" disabled>Gerar</button>
        </div>
        <div id="lancResultado"></div>
      </div>
    `;
    document.body.appendChild(overlay);

    const el = id => overlay.querySelector('#' + id);
    const checkboxes = [...overlay.querySelectorAll('.lanc-turmas input')];

    // Bimestre padrão do arquivo de notas = o que contém a semana escolhida
    // (bimestre_dates de qualquer turma). Depois que o professor mexe no
    // select, a escolha dele vale e não é mais trocada.
    let datasBimestres = [];
    let bimestreTocado = false;
    function sugerirBimestre() {
      if (bimestreTocado) return;
      const ini = ymd(segunda);
      const achado = datasBimestres.find(b => b.inicio && b.fim && b.inicio <= ini && ini <= b.fim);
      if (achado) el('lancBimestre').value = String(achado.bimestre);
    }

    function turmasMarcadas() {
      const ids = new Set(checkboxes.filter(c => c.checked).map(c => c.value));
      return turmas.filter(t => ids.has(t.id));
    }

    function atualizarBotao() {
      el('lancGerar').disabled = !(base && base.erros.length === 0 && sb && turmasMarcadas().length > 0);
    }

    function limparResultado() {
      resultado = null;
      el('lancResultado').innerHTML = '';
      atualizarBotao();
    }

    function mostrarSemana() {
      const ini = ymd(segunda);
      const fim = ymd(somarDias(segunda, 6));
      el('lancSemanaData').value = ini;
      el('lancIntervalo').textContent = `${dataBr(ini)} a ${dataBr(fim)}`;
      sugerirBimestre();
      limparResultado();
    }

    function fechar() {
      overlay.remove();
      document.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') fechar(); }
    document.addEventListener('keydown', onKey);

    el('lancFechar').addEventListener('click', fechar);
    el('lancSemanaAnt').addEventListener('click', () => { segunda = somarDias(segunda, -7); mostrarSemana(); });
    el('lancSemanaProx').addEventListener('click', () => { segunda = somarDias(segunda, 7); mostrarSemana(); });
    el('lancSemanaData').addEventListener('change', e => {
      if (dataValida(e.target.value)) segunda = segundaDaSemana(dataDeYmd(e.target.value));
      mostrarSemana();
    });
    checkboxes.forEach(c => c.addEventListener('change', limparResultado));
    el('lancNotas').addEventListener('change', e => {
      el('lancNotasOpcoes').hidden = !e.target.checked;
      limparResultado();
    });
    el('lancBimestre').addEventListener('change', () => { bimestreTocado = true; limparResultado(); });

    // Frequência e notas são geradas e conferidas separadamente: erro num
    // arquivo bloqueia só o download dele.
    el('lancGerar').addEventListener('click', async () => {
      const marcadas = turmasMarcadas();
      if (!base || base.erros.length > 0 || marcadas.length === 0) return;
      const comNotas = el('lancNotas').checked;
      const bimestre = parseInt(el('lancBimestre').value, 10);
      el('lancGerar').disabled = true;
      el('lancResultado').innerHTML = '<p class="status-msg">Gerando e conferindo…</p>';
      const tentar = async fn => {
        try { return { r: await fn() }; } catch (e) { return { falha: e.message }; }
      };
      const [freq, notas] = await Promise.all([
        tentar(() => gerar({ base, turmas: marcadas, segunda, hoje: ymd(new Date()), sb })),
        comNotas ? tentar(() => gerarNotas({ base, turmas: marcadas, bimestre, sb })) : Promise.resolve(null),
      ]);
      if (!overlay.isConnected) return;
      resultado = { freq, notas };
      el('lancResultado').innerHTML = `
        <div class="lanc-resumo">
          ${comNotas ? '<h4 class="lanc-subtitulo">Conteúdo e frequência</h4>' : ''}
          ${htmlFrequencia(freq)}
        </div>
        ${notas ? `<div class="lanc-resumo"><h4 class="lanc-subtitulo">Notas finais — ${bimestre}º bimestre</h4>${htmlNotas(notas)}</div>` : ''}
      `;
      if (freq.r) el('lancBaixar')?.addEventListener('click', () => baixar(freq.r.csv, freq.r.nomeArquivo));
      if (notas && notas.r) el('lancBaixarNotas')?.addEventListener('click', () => baixar(notas.r.csv, notas.r.nomeArquivo));
      atualizarBotao();
    });

    function baixar(csv, nome) {
      // UTF-8 sem BOM: o Blob grava a string como está, sem acrescentar nada.
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = nome;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }

    function htmlBloqueio(res) {
      if (res.falha) return `<div class="lanc-erro"><b>Não foi possível gerar.</b>${listaHtml([res.falha])}</div>`;
      return `<div class="lanc-erro"><b>Arquivo bloqueado: o download não foi liberado.</b>${listaHtml(res.r.erros)}</div>`;
    }

    function htmlNotas(res) {
      if (res.falha || res.r.erros.length > 0) return htmlBloqueio(res);
      const r = res.r;
      const avisos = [];
      if (r.avisos.ucSemNota.length) avisos.push(`<p><b>⚠️ UC sem nota salva de nenhum aluno nesse bimestre</b> (fica fora do arquivo):</p>${listaHtml(r.avisos.ucSemNota)}`);
      if (r.avisos.alunosSemNota.length) avisos.push(`<p><b>⚠️ Alunos sem nota salva</b> (ficam fora do arquivo):</p>${listaHtml(r.avisos.alunosSemNota)}`);
      if (r.avisos.ucSemMateria.length) avisos.push(`<p><b>⚠️ UC da base sem matéria ligada no Axis</b> (campo "uc" no config.js; fica fora do arquivo):</p>${listaHtml(r.avisos.ucSemMateria)}`);

      // Resumo por UC/turma: nº de alunos, menor e maior nota.
      const grupos = new Map();
      for (const l of r.linhas) {
        const k = `${l.turma}|${l.uc}`;
        if (!grupos.has(k)) grupos.set(k, { turma: l.turma, uc: l.uc, notas: [] });
        grupos.get(k).notas.push(Number(l.nota.replace(',', '.')));
      }
      const fmt = n => n.toFixed(1).replace('.', ',');
      const tabela = r.linhas.length === 0 ? '' : `
        <table class="audit-table">
          <thead><tr><th>Turma</th><th>UC</th><th>Alunos</th><th>Menor</th><th>Maior</th></tr></thead>
          <tbody>${[...grupos.values()].map(g => `
            <tr><td>${esc(g.turma)}</td><td>${esc(g.uc)}</td><td>${g.notas.length}</td><td>${fmt(Math.min(...g.notas))}</td><td>${fmt(Math.max(...g.notas))}</td></tr>
          `).join('')}</tbody>
        </table>`;

      return `
        <p><b>${r.linhas.length}</b> ${r.linhas.length === 1 ? 'nota gerada' : 'notas geradas'} · chaves conferidas ✔</p>
        ${tabela}
        ${avisos.join('')}
        <div class="lanc-acoes">
          <span class="status-msg">${esc(r.nomeArquivo)}</span>
          <button type="button" class="btn" id="lancBaixarNotas" ${r.linhas.length === 0 ? 'disabled' : ''}>Baixar notas</button>
        </div>
      `;
    }

    function htmlFrequencia(res) {
      if (res.falha || res.r.erros.length > 0) return htmlBloqueio(res);
      const r = res.r;
      const avisos = [];
      if (r.avisos.pendentes.length) avisos.push(`<p><b>⚠️ Chamada pendente</b> (sai com chamada = "pendente"):</p>${listaHtml(r.avisos.pendentes)}`);
      if (r.avisos.semConteudo.length) avisos.push(`<p><b>⚠️ Chamada registrada, mas sem conteúdo na base</b> (não gera linha):</p>${listaHtml(r.avisos.semConteudo)}`);
      if (r.avisos.futuras.length) avisos.push(`<p><b>⚠️ Datas futuras</b> (não geram linha):</p>${listaHtml(r.avisos.futuras)}`);

      const tabela = r.linhas.length === 0 ? '' : `
        <table class="audit-table">
          <thead><tr><th>Turma</th><th>Data</th><th>UC</th><th>Chamada</th><th>Faltas</th></tr></thead>
          <tbody>${r.linhas.map(l => `
            <tr><td>${esc(l.turma)}</td><td>${esc(dataBr(l.data))}</td><td>${esc(l.uc)}</td><td>${esc(l.chamada)}</td><td>${l.faltosos ? l.faltosos.split(';').length : 0}</td></tr>
          `).join('')}</tbody>
        </table>`;

      return `
        <p><b>${r.linhas.length}</b> ${r.linhas.length === 1 ? 'linha gerada' : 'linhas geradas'} · chaves conferidas ✔</p>
        ${tabela}
        ${avisos.join('')}
        <div class="lanc-acoes">
          <span class="status-msg">${esc(r.nomeArquivo)}</span>
          <button type="button" class="btn" id="lancBaixar" ${r.linhas.length === 0 ? 'disabled' : ''}>Baixar</button>
        </div>
      `;
    }

    mostrarSemana();

    if (!sb) {
      el('lancBase').innerHTML = '<span class="lanc-erro-texto">Configure o Supabase (shared/supabase-config.js) para usar esta tela.</span>';
      return;
    }
    sb.from('bimestre_dates').select('bimestre, inicio, fim').in('turma', turmas.map(t => t.id)).then(({ data }) => {
      if (!overlay.isConnected) return;
      datasBimestres = data || [];
      sugerirBimestre();
    });
    carregarBase(urlBase).then(b => {
      if (!overlay.isConnected) return;
      base = b;
      if (b.erros.length > 0) {
        el('lancBase').innerHTML = `<div class="lanc-erro"><b>Base de conteúdos inválida: a geração está bloqueada.</b>${listaHtml(b.erros)}</div>`;
      } else {
        el('lancBase').textContent = `Base de conteúdos OK: ${b.linhas.length} linhas válidas.`;
      }
      atualizarBotao();
    });
  }

  return {
    abrir,
    // Expostos pra teste/depuração no console.
    lerCsv, validarBase, calcularChave, gerar, conferirArquivo, segundaDaSemana, ymd,
    calcularChaveNota, formatarNota, gerarNotas, conferirArquivoNotas,
  };
})();
