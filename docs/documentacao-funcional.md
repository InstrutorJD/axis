# Axis — Documentação funcional completa

> Documento de referência para **refazer o projeto do zero**. Descreve *o que*
> o sistema faz, para quem, com quais regras e com quais dados. Os detalhes de
> implementação atuais (nomes de função, arquivos) aparecem só como pista de
> onde olhar no código de hoje. O `README.md` continua sendo a documentação
> técnica detalhada de cada parte.
>
> Levantado em 04/12/2026 a partir do `README.md`, `docs/`, `PENDENCIAS.md`,
> dos `config.js` das turmas, do `sql/supabase-setup-completo.sql` e do código.

---

## Sumário

1. [Visão geral](#1-visão-geral)
2. [Perfis de usuário e permissões](#2-perfis-de-usuário-e-permissões)
3. [Arquitetura e tecnologia](#3-arquitetura-e-tecnologia)
4. [Mapa de páginas](#4-mapa-de-páginas)
5. [Login, sessão e app instalável](#5-login-sessão-e-app-instalável)
6. [Portal da turma (aluno)](#6-portal-da-turma-aluno)
7. [Currículo: Matéria → Trilha → Módulo](#7-currículo-matéria--trilha--módulo)
8. [Formatos de atividade e motores](#8-formatos-de-atividade-e-motores)
9. [Provas e avaliação protegida](#9-provas-e-avaliação-protegida)
10. [Notas, bimestres e cálculo](#10-notas-bimestres-e-cálculo)
11. [Aba Gestão (professor)](#11-aba-gestão-professor)
12. [Recuperação](#12-recuperação)
13. [Jogos da aba Jogos](#13-jogos-da-aba-jogos)
14. [Jogos de sala sem login (QR Code)](#14-jogos-de-sala-sem-login-qr-code)
15. [Arcade da Turma](#15-arcade-da-turma)
16. [Ferramentas na barra do portal (GitHub, Canva, PixelCode)](#16-ferramentas-na-barra-do-portal)
17. [Painel do Professor e ferramentas próprias](#17-painel-do-professor-e-ferramentas-próprias)
18. [Criar Material (slides a partir de Markdown)](#18-criar-material-slides-a-partir-de-markdown)
19. [Personalização e acessibilidade](#19-personalização-e-acessibilidade)
20. [Conteúdo adaptado (aluno com deficiência)](#20-conteúdo-adaptado)
21. [Modelo de dados (Supabase)](#21-modelo-de-dados-supabase)
22. [Canais em tempo real](#22-canais-em-tempo-real)
23. [Regras de produção de conteúdo](#23-regras-de-produção-de-conteúdo)
24. [Testes, deploy e operação](#24-testes-deploy-e-operação)
25. [Catálogo de conteúdo atual](#25-catálogo-de-conteúdo-atual)
26. [Pendências e ideias não implementadas](#26-pendências-e-ideias-não-implementadas)
27. [Lições aprendidas — pontos de atenção para a reescrita](#27-lições-aprendidas)

---

## 1. Visão geral

**Axis** (antes "Portal de Aulas — PixelForge Studios") é uma plataforma web de
ensino usada por um professor do SENAI com duas turmas do ensino técnico:

| Turma | `id` | Código oficial |
|---|---|---|
| Jogos Digitais | `jogos` | `2º JD` |
| Desenvolvimento de Sistemas | `sistemas` | `2º DS` |

Cada turma tem o **seu próprio portal** (mesma estrutura, conteúdo diferente).
O aluno entra com usuário e senha, estuda pelas trilhas (teoria + prática com
correção automática), acompanha o próprio progresso e nota, e joga minigames
educativos. O professor tem, dentro do portal de cada turma, uma aba de
**Gestão** (chamada, notas, liberações, relatórios) e, fora dela, um **Painel**
com ferramentas próprias (criar slides, lançamento em sistemas oficiais, base
de conhecimento, caderno de projetos, telão da sala, jogo de luta).

Princípios que guiaram o projeto:

- **Correção automática** em quiz e código: o tempo de aula vira tempo de dúvida.
- **Progressão travada**: prática só abre depois da teoria; desafio só abre o próximo após resolvido.
- **Calendário automático**: trilhas aparecem/somem por bimestre sem ação manual.
- **Tudo em português**, interface leve (internet da escola é fraca), sem framework.
- **Nada de dado misturado entre turmas** numa mesma tela.
- **Ferramentas externas: online, gratuitas e sem login** (exceção: GitHub, Google, Canva).
- Metodologia **MSEP do SENAI**: cada trilha corresponde a uma **capacidade** real do plano de curso.

---

## 2. Perfis de usuário e permissões

| Papel (`profiles.role`) | Quem é | O que pode |
|---|---|---|
| `aluno` | Estudante de uma turma (`profiles.turma`) | Ver e fazer as atividades da própria turma, ver o próprio progresso/nota (quando liberada), jogar, cadastrar GitHub/Canva, testar jogos no Arcade |
| `professor` | O professor (único dono) | Tudo: Gestão completa, Painel, Criar Material, Conhecimentos, Projetos, todo conteúdo destravado, gabaritos, apresentação em slides |
| `substituto` | Quem dá a aula na ausência do professor | Na tela se comporta como professor (tudo destravado, gabarito, anfitrião de quiz). Na Gestão: chamada, chaves de Copiar/Colar e Jogos, notas **só leitura**, relatórios (sem perfil individual), alertas e token de visto. **Não**: arquivar alunos, editar notas, bimestres, liberação por trilha, Conhecimentos, Projetos |

Regras gerais:

- Professor **sempre vê tudo destravado** (pré-requisitos, trilhas futuras) para poder revisar.
- Professor/substituto **nunca** sofre bloqueio de copiar/colar, horário de acesso ou trava de tela.
- Professor **não é contado** como aluno (rastreamento, ranking, relatórios).
- A segurança de verdade está no banco (RLS). No banco o substituto **não** é professor (`is_professor()` falso, `is_substituto()` verdadeiro, com policies adicionais limitadas).
- Contas de aluno podem ser **arquivadas** (soft-delete): login bloqueado, some das listas, histórico preservado.

---

## 3. Arquitetura e tecnologia

| Camada | Como é hoje |
|---|---|
| Front-end | HTML + CSS + JavaScript puro, **sem framework e sem build**. Site estático no **GitHub Pages** (subpasta `/axis/`). |
| Back-end | **Supabase**: Auth, Postgres com RLS, funções `security definer`, Realtime (mudanças de tabela e canais de broadcast). Não há servidor próprio. |
| Lógica compartilhada | `shared/*.js` — núcleo do portal (`platform-core.js`, arquivo enorme), motores de atividade, sessão, guardas. |
| Configuração de turma | `turmas/<turma>/config.js` → `window.TURMA_CONFIG_<TURMA>` (matérias, trilhas, módulos, insígnias). |
| Atividades | Cada módulo é uma página HTML aberta num `<iframe>` dentro do portal. |
| Bibliotecas | Supabase JS (cópia local), Monaco (CDN), PptxGenJS (local), sql.js/SQLite WASM, highlight.js e qrcode-generator (CDN), Phaser 3 (CDN, só no jogo de luta e nas práticas Phaser), VLibras (gov.br). |
| Testes | Playwright (e2e) rodando no GitHub Actions; o deploy só publica se todos passarem. |
| Progresso | Gravado no `localStorage` do aluno e **espelhado** para o Supabase (`student_activity_state`, `student_module_progress`). |

**Identidade**: cada usuário é uma conta real do Supabase Auth com e-mail interno
`<username>@aluno.portal.local` (o aluno só digita o username). A tabela
`profiles` diz quem é quem; o "e-mail" usado em todas as tabelas é o username puro.

---

## 4. Mapa de páginas

| Página | Para quem | Função |
|---|---|---|
| `index.html` | todos | Login |
| `turmas/jogos/plataforma.html`, `turmas/sistemas/plataforma.html` | aluno, professor | Portal da turma (abas Aulas, Jogos, Perfil, Gestão) |
| `turmas/<turma>/atividades/*.html` | aluno | Módulos (teoria, prática, prova, trabalho) |
| `turmas/<turma>/aulas/*.md` | — | Conteúdo das teorias do padrão novo |
| `turmas/recuperacao/atividades/*.html` | aluno em recuperação | Atividades da matéria Recuperação |
| `pixelcode.html` | todos | Editor de código do portal (multi-arquivo) |
| `arcade.html` | turma Jogos (+ convidados) | Vitrine dos jogos dos alunos no GitHub Pages |
| `games/*.html` | aluno | Minigames (aba Jogos) e jogos de sala por QR Code |
| `professor/painel.html` | professor, substituto | Painel/launcher do professor |
| `professor/materiais.html` | professor, substituto | Criar Material (slides a partir de `.md`) |
| `professor/controle.html` | professor (celular) | Passador de slides remoto |
| `professor/telao.html` | professor (TV) | Telão da sala: relógio, banheiro, pausas, objetivos |
| `professor/revisao.html` | professor (TV) | Telão do quiz "Responde Aí!" |
| `professor/luta.html` + `joystick.html` | professor; celular sem login | Jogo de luta "Punho Lendário" com celular como controle |
| `professor/conhecimentos.html` | só professor | Notas conectadas estilo Obsidian |
| `professor/projetos.html` | só professor | Caderno de projetos |
| `materiais/*` | — | Aulas em `.md` do Criar Material e páginas de apoio (checklist, prompts, agente de requisitos) |

---

## 5. Login, sessão e app instalável

**Login** (`index.html`)
- Pede **usuário** e **senha**. Por baixo, completa o e-mail interno do Supabase Auth.
- Redireciona: aluno → portal da própria turma; professor/substituto → Painel.
- Caixa **"Permanecer logado"** (escolha lembrada no navegador):
  - marcada: sessão vale até clicar em Sair; abrir o site entra direto.
  - desmarcada: sessão só enquanto o navegador estiver aberto (cookie de sessão). Padrão seguro para laboratório.
- Aluno arquivado: login recusado com mensagem específica (`?arquivado=1`); se já estava com aba aberta, a próxima navegação derruba a sessão.

**Sessão** (`shared/session.js`, `PortalSession`)
- Ponto único de identidade: `getUser()` (sessão + profile), `requireUser()` (redireciona para o login).
- Substituto aparece como `role: 'professor'` + `substituto: true` para as telas.
- Como a sessão está no `localStorage` do domínio, os `<iframe>` de atividade já enxergam quem está logado.

**App instalável (PWA sem service worker)**
- `manifest.json` com ícone "A" da marca (SVG + PNGs), abre no login, atalho "Painel do Professor".
- Dentro do app instalado, links que seriam "nova aba" abrem na mesma janela (`PortalSession.abrirPagina`); o portal mostra **← Painel** para o professor voltar.
- Precisa de internet (não funciona offline).

**Horário de acesso** (por turma, configurado na Gestão)
- Fora do horário permitido, a página do aluno é coberta por "🔒 Portal fechado agora" (com Sair). Hora vem do servidor (fuso de Brasília), confere a cada 20 s e reage na hora a mudança do professor. Suporta intervalo que vira a noite.

---

## 6. Portal da turma (aluno)

Barra de abas: **Aulas**, **Jogos**, **Perfil** (ícone circular com avatar) e, para professor, **Gestão 🛠️**. À direita: botões **GitHub**, **🎨 Canva**, **💻 PixelCode**, **🕹️ Arcade** (só Jogos), barra de acessibilidade, e para o professor o atalho **🔑 Token**.

### 6.1 Aba Aulas
- **Grade de matérias** (cards com ícone). Matéria sem trilha visível ganha selo **"Em breve"**.
- Dentro da matéria: capacidade da trilha no topo, cards dos módulos, cadeado 🔒 nos que têm pré-requisito pendente.
- Com 2+ trilhas, um `<select>` agrupado em **⚠️ Em atraso / 🟢 Em aberto / ✅ Concluídas**.
- Trilha do plano de ensino mostra "📅 Aula 32 · 05/10/2026".
- Botões **📚 Matérias** e **📋 Pendentes (N)**: a lista de pendentes mostra todo módulo não concluído, agrupado por "Matéria › Trilha", com "Não iniciada" / "Em andamento · 3/10"; módulo bloqueado aparece com 🔒 e o nome do que falta.
- Abrir módulo: modal com `<iframe>`; módulos `telaCheia: true` ocupam a tela toda com faixa fina "← Voltar".
- Ao fechar um módulo, o progresso é sincronizado.

### 6.2 Aba Perfil
- **Meu Progresso**: progresso geral, por matéria e por trilha (crédito parcial por módulo).
- **Nota por matéria** com selo 🟢 Aprovado (≥ 6,0) ou 🟡 Recuperação — **só depois que o professor liga "Mostrar Notas"** para o bimestre atual; antes disso, "o professor ainda não liberou as notas". Atualiza ao vivo.
- Bimestre atual em card de resumo.
- **Insígnias** por % de conclusão geral (Jogos: Iniciante 0%, Explorador 20%, Criador 40%, Desafiador 60%, Mestre dos Jogos 80%, Lendário 100%; Sistemas tem a sua lista).
- **Ranking da turma**: o aluno vê só a **própria posição** (badge 🏆).
- **🎨 Personalizar** (ver seção 19).
- Para o professor, o Perfil mostra só a personalização (o próprio) ou o perfil de um aluno aberto pela Gestão.

### 6.3 Aba Jogos
- **Bloqueada** até o aluno concluir todos os módulos das trilhas do bimestre atual, ou até o professor liberar a turma (chave na Gestão). Entre bimestres, fica aberta.
- Se o professor revogar em tempo real, o jogo aberto fecha e o aluno volta para Aulas com aviso.
- Lista de jogos: ver seção 13.

### 6.4 Rastreamento de atividade
- Cada aluno manda um **heartbeat a cada 15 s** (`student_activity`): onde está, se a aba está visível, se mexeu mouse/teclado nos últimos 2 min.
- Um gatilho no banco acumula **tempo ativo por dia e por atividade** (`student_time_log`).

---

## 7. Currículo: Matéria → Trilha → Módulo

### 7.1 Hierarquia
- **Matéria** = unidade curricular real (UC) da turma. Campos: `key`, `label`, `icon`, `uc` (nome oficial para lançamento), `notaSoManual`, `trilhas[]`.
- **Trilha** = uma **capacidade MSEP**. Campos: `key` (única na turma), `label`, `desc`, `capacidade` (texto oficial, obrigatório, nunca inventado), `aula`/`dataAula` (do plano de ensino), `exigeLiberacao`, `visibleFor` (lista de alunos — trilha individual), `semEntrega`, `modules[]`.
- **Módulo** = página que o aluno abre. Campos: `key`, `title`, `desc`, `src`, `progressMode` (`'flag'` ou contagem), `progressTotal`, `requires` (key do pré-requisito), `telaCheia`, `hasSlides`, `semEntrega`.
- Trilhas podem ser **compartilhadas entre turmas** (o `config.js` de Jogos aponta para arquivos de Sistemas). Progresso é por aluno, então não mistura.

### 7.2 Visibilidade por bimestre
- Professor cadastra o **calendário de bimestres** (1 a 4, início/fim) e atribui cada trilha a um bimestre (**Liberação por Trilha**), opcionalmente com **"Liberar em"** (dia dentro do bimestre).
- Antes do início/“Liberar em”: trilha **futura** — escondida do aluno, visível ao professor, fora de %, ranking, QuizRush e desbloqueio de jogos.
- Depois do fim do bimestre: some da aba Aulas **para todos**, inclusive o professor.
- "Sem bimestre": sempre visível.
- Trilha do plano de ensino (`dataAula` ou `exigeLiberacao: true`) **não nasce visível**: fica "⏸ Aguardando data de liberação" até ter "Liberar em". Botão "Usar 05/10" preenche a data da aula.
- **Virada de bimestre**: só as trilhas do bimestre atual contam em Aulas, % do Perfil, insígnias, ranking, desbloqueio de jogos, QuizRush. Placar dos minigames também zera por bimestre.
- Status da trilha: ✅ Concluída, ⚠️ Em atraso (passou do prazo), 🟢 Em aberto, oculta.

### 7.3 Progresso
- Cada atividade guarda o estado no `localStorage` (`<activityLocation>_progress_<user>`) e um script (`progress-sync.js`) espelha para `student_activity_state`; ao abrir em outro computador, o estado mais avançado do servidor vence.
- O portal calcula a fração de cada módulo e grava em `student_module_progress` (uma gravação só, só dos módulos que mudaram).
- % de matéria = média das frações de todos os módulos das trilhas daquela matéria no bimestre atual.
- Trilhas/módulos `semEntrega` ficam fora de toda conta.
- Aluno com trilhas individuais (`visibleFor`) numa matéria é cobrado **só** por elas, não pelas padrão.

---

## 8. Formatos de atividade e motores

### 8.1 Padrão novo (obrigatório para trilha nova — `docs/padrao-trilhas.md`)
**Teoria em `.md`** (`shared/aula-md.js`): arquivo `turmas/<turma>/aulas/<trilha>-teoria.md` no mesmo formato do Criar Material + casca HTML mínima.
- Aluno: um slide por etapa, perguntas de 4 alternativas embaralhadas por aluno; errou → não revela a certa e segue; pergunta respondida não volta; **≥ 80% conclui**; abaixo disso pode reiniciar.
- Professor: avança sem responder, **▶ Apresentação** (o mesmo `.md` vira slides em tela cheia, com "Por quê:" escondido até revelar) e gabarito.
- Letra cresce com a tela.

**Prática com visual base** (`shared/aula-base.css/.js`): roteiro em etapas, cartões, navegação ← →, blocos de código com Copiar (some com o bloqueio de copiar), checklist clicável que lembra o que foi marcado, botão 📱 de passador remoto para o professor.

Motores do padrão novo:
| Motor | Uso |
|---|---|
| `roteiro-slides.js` | Prática em etapas sem correção automática, fechando com **visto do professor** (`semVisto` para leituras) |
| `enigma-logica.js` | Enigmas de dedução: `grade` (tabela ✖/✔ com pista contrariada), `caso`, `escrita`, `copiar` (no caderno), `visto` |
| `caixas-visuais.js` | Prática visual para quem lê com dificuldade: variável = caixa com imagem; etapas `ver`, `montar`, `escolher`, `digitar`, `livre`; nada depende de som |
| `apresentacao-etapas.js` | Transforma qualquer página de etapas em slides para o professor projetar |

### 8.2 Padrão antigo (trilhas já construídas — não usar como modelo)
- **Teoria "história + quiz"** (`quiz-teoria-engine.js`): mascote conta um conceito e faz uma pergunta; mesmas regras de 80% e sem revelar resposta. Gera **.pptx** (template SENAI, resposta nas notas do apresentador) e **gabarito .txt**.
- **Prática "Central de Suporte"/pareceres**: cenários de múltipla escolha com explicação, dica e feedback.
- **Desafios de código** (`js-challenge-engine.js`): barra lateral com progressão trancada, editor + Executar, console, dica, gabarito. Tipos de checagem: `variable` (variável pelo nome), `console` (lista de `console.log`/`alert` na ordem), `function` (chama com argumentos e compara retorno, inclusive array/objeto por conteúdo). Todo desafio tem `solution` (verificada por teste automático).
- **C# e GDScript** (`csharp-/gdscript-challenge-engine.js`): **transpila** um subconjunto da linguagem para JS e roda contra casos de teste; sintaxe fora do subconjunto vira erro (para JS não "passar" como C#).
- **SQL**: consulta roda em SQLite no navegador (sql.js) e compara com `solutionSql`.
- **Trabalho / questionário**: entrega com **visto do professor** e questionário com % mínimo.
- **Relatório escrito no portal** (ex.: `teste-meu-jogo`, `redes-relatorio-armazenamento`): o aluno escreve, **Entregar** só libera com mínimos preenchidos; o professor abre a mesma prática e vê a lista da turma (entregue / rascunho / não começou) com Ver e Imprimir/PDF.
- **Laboratórios simulados** no navegador (broker MQTT em JS, validação de script SQL, etc.) — nada de instalar ou abrir porta.

### 8.3 Visto do professor e token
- Em atividades que o portal não corrige sozinho, o aluno chama o professor, que digita um **token de 6 dígitos** (válido 30 min) gerado na sessão dele (🔑 Token na barra). Serve para **Dar visto**, **Pular etapa** e **Liberar** atividade bloqueada.
- "🔄 Renovar token" invalida o anterior na hora. A verificação é por RPC, sem expor credenciais (antes pedia senha do professor na tela do aluno e ela vazou).
- O visto registra o nome de quem deu (professor ou substituto).

### 8.4 Gabarito e slides
- Toda teoria expõe uma função de gabarito; o professor baixa um `.txt` (botão flutuante "📋 Gerar Gabarito" ou pela Gestão). O QuizRush reaproveita isso.
- Teorias antigas com `hasSlides: true` geram `.pptx` pela Gestão (card "Apresentações (Slides)") sem abrir o módulo — roda 100% offline.

---

## 9. Provas e avaliação protegida

### 9.1 Provas (matéria "Prova")
- **Prova Diagnóstica** (nota "Prova"): banco de 80 questões de 5 alternativas cobrindo todas as matérias; 20 sorteadas por aluno; posição das alternativas embaralhada a cada exibição; **100 pontos** (5 por questão).
- **Prova Final** (nota "Nota 3"): 30 questões por aluno, **10 práticas** (escreve código de verdade) + 20 teóricas, sorteadas de bancos separados; 100 pontos.
- Versões adaptadas (Engel) gravam em chave própria; a nota dele é lançada à mão.
- Sistemas tem ainda o "Projeto Empreendedor: Crie seu App" dentro da matéria Prova.

### 9.2 Trava de "não sair da tela" (`exam-proctor.js`)
- Começa quando o aluno clica **Iniciar/Começar** (tela de regras antes).
- Trocar de aba, minimizar ou clicar em outra janela (inclusive tela dividida) = **1ª advertência**; **2ª saída bloqueia** a atividade até o professor liberar (token ou botão Liberar no sino de alertas). Copiar/colar também bloqueados.
- Cada saída grava `exam_guard_events` e o professor recebe toast em tempo real. Advertência e bloqueio da mesma atividade viram um card só: **Liberar**, **Manter bloqueado** ou **Ciente**. Liberar destrava e recarrega a tela do aluno; se ele estava offline, vale quando abrir.
- Usada em: provas, questionários avaliativos, Recuperação e, opcionalmente, **todas as práticas** da turma (chave "Sair da tela nas práticas", com lista de exceções que precisam de outra aba).

### 9.3 Bloqueio de copiar e colar (`clipboard-guard.js`)
- Por turma, chave na Gestão. Bloqueia Ctrl+C/V/X, menu de contexto e o menu próprio do editor Monaco. Botões "Copiar" dos blocos de código somem.
- Entra **na hora** com o último estado conhecido no navegador (sem esperar login); reage em tempo real.
- É **desincentivo**, não segurança absoluta (o aluno ainda pode fotografar a tela).

---

## 10. Notas, bimestres e cálculo

### 10.1 Campos por aluno e bimestre (`grades`)
- `nota1` = % geral de atividades convertido (só alimenta a média B1–B4 do Relatório de Notas; não aparece como coluna), `nota2` = **Prova** (diagnóstica, automática), `nota3` = **Nota 3 / Prova Final** (automática ou digitada), `nota4` = **Recuperação** (digitada, uma por bimestre, vale para todas as matérias), `media` (gerada pelo Postgres, média simples dos 4), `notas_materia` (notas manuais por matéria), `notas_congeladas` (fechamento).

### 10.2 Nota de cada matéria
```
base = (peso × atividades + Prova + Nota3) / (peso + 2)        (tudo 0–10)
atividades = % de conclusão das trilhas daquela matéria no bimestre, escalada a 10
peso = definido pelo professor por matéria (padrão 1), vale para todos os bimestres
se base < 6,0 e houver Recuperação: final = (base + Recuperação) / 2
```
- O peso existe porque as provas são as mesmas para todas as matérias.
- Matéria sem trilha no bimestre: "—".
- **Nota manual por matéria** (chave "Editar Notas Manuais", não persiste ao recarregar): substitui a calculada (sem fórmula, sem recuperação), marcada "✎ manual".
- **Matéria `notaSoManual`** (card Projetos): sem nota calculada; mostra ✅ Fez tudo / ◐ Fez parte / ✗ Não fez e um campo sempre aberto; sem nota digitada não entra em média nem recuperação.
- **Aluno com conteúdo adaptado** (`notasManuaisFor`): Prova e Nota 3 viram campos digitáveis.

### 10.3 Fechar bimestre
- "🔒 Fechar bimestre" calcula todas as notas como estão e **congela** em `grades`; marca o bimestre como fechado. Depois disso, apagar trilhas/progresso não muda nota. "Reabrir" volta a recalcular.

### 10.4 Liberação ao aluno
- "Mostrar Notas" é por bimestre atual e nasce desligado a cada bimestre.

---

## 11. Aba Gestão (professor)

Seções, na ordem da tela:

### 11.1 Alunos
- Lista da turma; **Arquivar** exige digitar o nome do aluno para confirmar. Arquivar marca `archived_at`, bane a conta no Auth e derruba sessões. **Alunos arquivados** com **Reativar**. Nunca arquiva quem não é aluno.

### 11.2 Bloqueios e Liberações (chaves verde = liberado / vermelho = bloqueado)
| Chave | Efeito |
|---|---|
| Copiar e Colar | Bloqueio por turma (seção 9.3) |
| Horário de Acesso | Restringe a entrada ao intervalo das HH:MM às HH:MM |
| Sair da tela nas práticas | Liga a trava de prova em todas as práticas |
| Jogos | Libera a aba Jogos para todos os alunos da turma ("Parcial — N de M" se algum aluno novo não recebeu) |
| Mostrar Notas | Libera ao aluno as notas do bimestre atual |
| Editar Notas Manuais | Destrava a edição das notas por matéria (só nesta sessão) |

Também aqui:
- **Bimestres — Início e Fim**: calendário (1 a 4), com Fechar/Reabrir bimestre.
- **Liberação por Trilha**: cada trilha → bimestre e "Liberar em".

### 11.3 Chamada e Notas
- **Chamada**: data (padrão hoje, data local), checkbox "Faltou" por aluno, **✅ Finalizar chamada** (upsert por turma+data+aluno; reabrir a data recarrega). Gera resumo para copiar: Turma, Data, presentes, ausentes.
- **Lançar Notas**: abre no bimestre atual; colunas por matéria (com campo **Peso**), Prova, Nota 3, Recuperação; destaque vermelho < 6,0 e verde > 8,0 (preferência local); Salvar grava notas e pesos. Bimestre fechado = só leitura.

### 11.4 Relatórios
- **Atividade e Inatividade** (tempo real): o que cada aluno está fazendo e quem está parado; clicar no nome abre o **Perfil do aluno** (mesma tela que ele vê). Recarga limitada (no máximo 1 a cada 5 s, nunca com aba escondida).
- **Relatório de Atividade do Dia**.
- **Relatório de Presença**: dias com chamada, faltas, % por aluno; **🖨️ PDF do mês** (tabela aluno × dia, P/F/–, via impressão do navegador).
- **Relatório de Notas / Relatório Completo**: nota por matéria do bimestre escolhido, nota da prova (0–100), média geral; pior desempenho destacado.
- **Ranking da Turma**.
- **Relatório por Aluno**: tempo ativo nos últimos 15 dias (total, dias, média e mediana da turma, barra por dia) + atividades liberadas não concluídas; imprimir/PDF.
- **Apresentações (Slides)**: gera `.pptx` das teorias antigas.
- **Alertas de saída de tela**: selo no ícone do professor, lista com Liberar/Manter/Ciente.

### 11.5 Arcade da Turma (só Jogos)
- Cadastrar link do GitHub Pages do jogo feito pela turma (repositório e nome opcionais), listar e remover.

### 11.6 Visual
- Com professor logado, o portal troca para o visual "professor" (fonte Inter, claro/escuro do sistema, sem neon).

---

## 12. Recuperação

- Card 🛟 **Recuperação** no fim da grade de matérias, igual para as duas turmas. Aparece ao aluno **só** quando ele tem 1+ matéria com nota < 6,0 no bimestre atual **e** o professor ligou "Mostrar Notas". Professor sempre vê.
- Fica **fora** do currículo (não entra em nota, ranking, % ou desbloqueio de jogos); progresso só em `student_activity_state`.
- Atividades com trava de não sair da tela:
  - **Programação do Zero** (teoria, 16 etapas; Sistemas 22): programa, variável, tipos, `if/else`, funções, `return`, parâmetros, objetos (+ listas, `for`, `for...of`, acumulador em Sistemas).
  - **O Herói do Código** (jogo de plataforma, 17 etapas; Sistemas 25): cada terminal pede código que vira item/ação do herói (variáveis → funções `pular/atacar/defender` → `if/else` → `criarInimigo` → chefão Rei Bug; Sistemas ganha capítulos de Listas/Repetição e Objetos). O herói começa só andando; cada ação só funciona depois que o aluno cria a função. Validação roda de novo com outros valores; loops infinitos são interrompidos. Código salvo para reconstruir o jogo; "Reiniciar trilha"; professor tem "⏭ Pular".
  - **Pesquisa Escrita à Mão** (só Sistemas): três temas, resposta em folha, só visto do professor.
- Dicas nunca entregam o código; gabarito `.txt` para o professor.

---

## 13. Jogos da aba Jogos

Todos ficam no portal, liberados conforme a seção 6.3.

| Jogo | O que é | Pontuação/placar |
|---|---|---|
| **GitHack OS** (`games/jogo.html`) | Simulação de terminal de cibersegurança: cada aluno é um nó com IP de sessão rotativo, carteira de moeda fictícia (JDCoin), pastas, blindagem; pode "hackear" colegas da mesma turma, criptografar a carteira por 2 min, força bruta limitada | Ranking "hacker com mais ataques"; transferências validadas no banco, isolamento por turma |
| **Digitação** | Teste de 30 s; combo "em chamas" a cada 5 palavras certas | PPM |
| **Campo Minado — Lógica com JS** | O aluno programa um robô com sensores: `mover(dir)` devolve resultado, `perigo(dir)`, `posicao()`, `distanciaAteBandeira()`; o código roda numa simulação e depois a tela reproduz. Níveis infinitos com mais minas | Nível alcançado |
| **Torre do Código** | 15 andares, cada um com um terminal (variáveis, funções, `if/else`, `switch`, listas, `for...of`, `filter`, objetos) que libera poderes; chefão Rei Bug | 100 + bônus por andar, bônus de tempo ao vencer |
| **Fuga do Bug** | Plataforma de armadilhas, 10 fases com checkpoints | — |
| **QuizRush da Turma** | Quiz ao vivo síncrono (detalhe abaixo) | 500–1000 por acerto rápido |
| **Corrida do Bug** | Fuga do Bug + QuizRush: todos correm a mesma fase; cada checkpoint é uma pergunta; errou volta ao checkpoint anterior; errar 2× seguidas no mesmo checkpoint perde 200 | Placar ao vivo + recorde |
| **Punho Lendário** (só professor) | Jogo de luta (seção 17.4) | Recorde local |

**Placar competitivo dos minigames** (`game_scores`): guarda o **melhor** resultado de cada aluno por jogo **no bimestre atual**; botão "🏆 Ranking da Turma" com top 10 ao vivo (aqui os nomes aparecem de propósito). Sem Supabase, recorde só local.

### 13.1 QuizRush
- Professor escolhe uma teoria (as perguntas vêm do **gabarito** dela — nada a cadastrar) e hospeda; todos os alunos da turma entram na mesma sala automaticamente (uma sessão corrente por turma).
- Estados: lobby → pergunta (cronômetro com hora do servidor) → revelação → … → pódio com confete. Visual colorido de propósito.
- Avança sozinho: revela quando todos responderam; 10 s depois da revelação passa para a próxima.
- **Quizz Prático**: problemas de código (completar `____` ou escrever do zero) em JavaScript (roda num Web Worker) ou SQL (SQLite WASM, compara resultado), sorteados de um banco por assunto e dificuldade; várias tentativas (−100 por erro, mínimo 200); dica após 2 erros.
- **Revisão das provas**: mistura perguntas dos bancos das provas.
- **"Pegar pontos"** (opcional): quem acertou escolhe bônus de 300 ou pegar 300 de um colega; o alvo recebe aviso privado; sem placar ao vivo na revelação (só no pódio).
- **Sair da tela perde 1000 pontos** por pergunta (sempre ativo), com aviso privado.

---

## 14. Jogos de sala sem login (QR Code)

Usados no meio da aula, abertos pelo QR Code de um slide, **sem login, sem banco**:

| Jogo | Mecânica |
|---|---|
| **Invasão Hacker** (`games/invasao-hacker.html?p=<aula>`) | Alerta de invasão de 5 s, depois 6 perguntas contra o relógio (70 s; erro soma 5 s e a pergunta volta); "ACESSO NEGADO" ou "SISTEMA COMPROMETIDO" |
| **Rodada Relâmpago** (`games/rodada-relampago.html?p=<aula>`) | 6 cenários, 10 s cada para tocar na opção certa; 100 + bônus de rapidez + sequência 🔥 |
| **Responde Aí!** (telão `professor/revisao.html` + celular `games/revisao.html`) | Quiz de revisão ao vivo: telão com QR e código de sala, conta conectados, pergunta → respostas ao vivo → revela com barras por opção → resumo com % de acerto por pergunta. Celular: A/B/C/D, vale a 1ª resposta. Canal broadcast, sem tabela; F5 no telão não perde a partida |

Conteúdo de cada um fica num arquivo `*-perguntas.js` com uma chave por aula (`?p=`).

---

## 15. Arcade da Turma

Página estilo site de joguinhos com os jogos que os alunos de **Jogos Digitais** publicaram no GitHub Pages.
- Card por aluno com link do Pages; busca; ordem A–Z ou Mais curtidos.
- Título e capa lidos da própria página do jogo (`og:title`/`<title>`; `og:image`, `capa.png` da pasta, `<img>`, imagens citadas no JS), com fallback em degradê + emoji.
- **Jogos do professor** (cadastrados pelo professor, aparecem primeiro).
- **Jogar** num `<iframe sandbox>`: Voltar, Casos de teste, Recomeçar, Tela cheia, Nova aba. Botão **Código** abre o repositório.
- **Curtir** ❤️ (1 por pessoa por jogo, não curte o próprio).
- **🧪 Casos de teste**: título, passos, esperado, obtido, passou/falhou; se falhou, bug encontrado e se é 🔥 crítico. Lista de casos da turma por jogo, com autor; cada um apaga os seus (professor apaga qualquer um).
- **🧪 Testes por aluno** (professor): tabela com casos, bugs, críticos e jogos testados por aluno; filtro por aluno.
- **Turma convidada** (temporário): Sistemas pode visitar, jogar e curtir, mas não registra testes.

---

## 16. Ferramentas na barra do portal

### 16.1 GitHub dos alunos
- Aluno cadastra link do **repositório** e do **GitHub Pages** (validação de formato, correção de `http`/sem protocolo).
- Professor/substituto vê a lista "GitHub da turma" com "N de M cadastraram".

### 16.2 Apresentações (🎨 Canva)
- Aluno envia link de apresentação (Canva, Google Slides, PowerPoint Online, Gamma — outros recusados) + título; um link por aluno; **some em 72 h**.
- Professor vê os enviados nas últimas 72 h, abre e marca ✓ "já apresentou" (salvo no banco; cai se o aluno trocar o link).

### 16.3 PixelCode (`pixelcode.html`)
Editor de código do portal (Monaco), em aba nova:
- **Projeto com vários arquivos**: explorador (novo, importar/arrastar, renomear, baixar, apagar), abas, imagens até 300 KB (viram data URL e funcionam por nome no HTML/CSS/JS, inclusive `this.load.image` do Phaser).
- Modos **Página web** (navegador embutido + console, auto-atualizar, nova aba, baixar página com tudo embutido) e **Só JavaScript** (console).
- Resolve `<link>`/`<script src>`/`fetch("dados.json")`/links entre páginas do projeto.
- Roda em `<iframe sandbox>` **sem** acesso à sessão; erros com arquivo e linha clicáveis; laços de mais de 2 s são interrompidos.
- **Autocomplete do projeto inteiro** (ids, classes, arquivos, eventos), atalhos em português, Emmet; pode ser desligado. Explicação em português ao passar o mouse (~85 comandos JS, ~40 HTML, ~30 CSS).
- Tudo salvo no `localStorage` do navegador.

---

## 17. Painel do Professor e ferramentas próprias

### 17.1 Painel (`professor/painel.html`)
- Launcher sem dados de aluno: cards das 2 turmas, Lançamento, Criar Material, Conhecimentos, Projetos (os dois últimos somem para o substituto).
- Relógio com saudação e **frases estoicas** que se alternam.
- **Painel personalizável**: grade de 12 colunas, arrastar/esticar/ocultar cartões, restaurar padrão, atalhos de teclado; layout separado para celular (4 colunas); tudo cabe na tela sem rolagem (escala automática, mínimo 40%). Salvo no navegador e na conta.
- **Música do painel**: player do YouTube (playlist ou vídeo, link e volume lembrados).
- Visual próprio (Inter, claro/escuro, efeito 3D nos cartões, logo "Axis" em rabisco).

### 17.2 Telão da sala (`professor/telao.html`)
- Janela para TV: relógio grande, link do portal, **banheiro liberado/não** (intervalos fixos: 08:35–08:55, 09:50–11:00, 13:10–13:30), contagem para **intervalo e almoço**, **objetivos do dia** (lista editável, marcar concluído, fogos quando todos concluídos, zera no dia seguinte). Tela cheia, cursor some, Wake Lock. Sem login.

### 17.3 Arquivo de lançamento (SIAP/SEDUC-GO e Portal do Docente SENAI)
- Modal: escolhe **semana** e **turmas**; gera um **CSV** com uma linha por (data, UC) com conteúdo previsto na base, a situação da chamada (`feita`/`pendente`) e os faltosos.
- Base de conteúdos: `professor/data/conteudos.csv` (gerada dos planos de ensino/FOs), com **chave SHA-256** por linha; validação forte (cabeçalho, vazios, datas, duplicadas, chave).
- Integridade: o arquivo gerado é relido e as chaves recalculadas antes de liberar o download.
- Resumo com avisos (chamada pendente, dia com chamada sem conteúdo, datas futuras).
- Opcional: **arquivo de notas** do bimestre (nota salva no banco: manual ou congelada), também com chave.
- O CSV é lido por agentes (skills) que lançam nos sistemas oficiais.

### 17.4 Punho Lendário (`professor/luta.html`)
- Jogo de luta 2D (Phaser 3 + canvas), só aberto pelo professor (aparece na aba Jogos só para ele).
- **1 jogador**: 3 fases com ondas de inimigos variados, caixas/barris com itens, chefão com fúria; golpes, combos e comandos especiais (bola de energia, punho do dragão, furacão, super), agarrão, provocações.
- **X1**: dois alunos, melhor de 3 rounds de 99 s.
- **Celular como joystick** (`joystick.html`, sem login): QR Code; analógico + botões; vibra ao apanhar. Canal broadcast; J1/J2 pelo primeiro a falar.
- Som 100% sintetizado (Web Audio); teclado como alternativa.

### 17.5 Conhecimentos (`professor/conhecimentos.html`) — só professor
- Notas em Markdown (editar/visualizar, salva sozinho), `[[links]]` entre notas com autocompletar, renomear atualiza links, `#tags`, callouts, tarefas.
- **Grafo** de todas as notas (física em canvas, zoom/pinça, cores por tag, tamanho por conexões, animações) e grafo local; "Mencionada em" (backlinks); busca Ctrl+K.
- Pacotes de notas prontos via SQL (IA: 17 notas; TI: 38 notas a partir de um "Mapa de TI").

### 17.6 Projetos (`professor/projetos.html`) — só professor
- Projetos com cor, descrição, arquivar/apagar.
- Anotações rápidas tipo 💡 Ideia, 🔎 Pesquisa, 🔗 Link (detecção automática de link), fixar, editar, arquivar; filtros. Texto puro.

---

## 18. Criar Material (slides a partir de Markdown)

Ferramenta do professor para montar e **projetar** aulas.
- **Fontes das aulas**: arquivos `.md` em `materiais/` (listados em `lista.js`) e aulas **salvas no portal** (tabela `professor_materiais`, upload de `.md` até 2 MB). Aula do repositório pode ser **editada pelo portal** (vira versão "editada" no banco; "Voltar ao original").
- **Cards "Minhas aulas"** ordenados por número, com situação: ✔ Concluída (clicou "Finalizar aula" no último slide), Hoje, Próxima, Agendada, Pendente, Sem data. Seção **Referência** (sem número). **Excluir** (com Desfazer) → seção Excluídas (Restaurar / Apagar de vez).
- **Pedir uma aula para a IA**: `materiais/instrucoes-para-ia.md` com a especificação completa do formato (Copiar/Baixar).

**Formato do `.md`**
- Cabeçalho `---` com `aula`, `data`, `titulo`, `turma`, `descricao`, e opcionais `fonte: grande`, `marca_ia: sim` (marca d'água anti-IA), `tipo: workshop`, `tela: tv`.
- `---` separa slides; `#` abertura; `##` título; listas; `+` lista revelada em etapas; `- [ ]/- [x]` pergunta para a turma (errada treme, certa solta confete); `>` destaque; bloco de código com cores e Copiar; imagens; tabelas; `[cronômetro N]`; `[qrcode link Legenda]`; bloco ```` ```grade ```` (desenho de pixels 0/1 que se revela). HTML cru nunca entra.

**Apresentação**
- Palco 1280×720 que se adapta à proporção da tela; código diminui a letra até caber; transições leves (PC de projetor fraco).
- Teclas: avançar/voltar (esgota etapas primeiro), O visão geral, T tema, F tela cheia, P imprimir/PDF (cada slide uma página; respostas opcionais), R revelar, Q ampliar QR. `#5` abre no slide 5.
- **Passador no celular** (📱): QR + código de sala; celular mostra Próximo/Voltar/Revelar, título, número, **miniatura do próximo slide** (renderizada num iframe sem scripts) e controle do cronômetro. Login de professor no celular. Também funciona nas práticas do padrão novo (troca de etapa).

**Páginas de apoio de aulas** (estáticas, sem login): site de exemplo "Checklist Digital de Inspeção" com bastidores HTTP, instruções do "agente de requisitos", prompts do checklist.

---

## 19. Personalização e acessibilidade

**Personalizar** (perfil → 🎨), salvo em `user_preferences` e aplicado ao portal **e** dentro dos iframes de atividade:
- Fonte (4 opções), cor de destaque (inclusive neon e animadas Arco-íris/Aurora), tema claro/escuro, avatar (emoji), fundo decorativo, cursor do mouse (SVG, alguns com rastro de partículas), som de clique sintetizado.
- Respeita "reduzir movimento" do sistema.

**Acessibilidade**
- Barra `a11y`: ciclo de fonte 🔤, escala de fonte (local), 🤟 Libras.
- **VLibras** em todas as telas (carrega o tradutor só ao clicar); abre o tradutor de dentro do iframe da atividade; mensagens claras quando bloqueado.
- Conteúdo adaptado para aluno surdo e com dificuldade de leitura (seção 20).

---

## 20. Conteúdo adaptado

- Trilhas individuais com `visibleFor: ['<aluno>']` aparecem só para aquele aluno e substituem as trilhas padrão na conta dele.
- Hoje há um aluno (surdo, lê com dificuldade) com: JavaScript/C#/Lógica adaptados, **Caixas e Imagens** (motor visual), **Formar Frases** (4 níveis), **Corrida do Bug solo** com frases nos checkpoints, Ponto de Virada, Projeto de Vida & Mundo do Trabalho, Roteiros de Teste e provas adaptadas (nota manual).
- Regra para esse conteúdo: **só visual, sem áudio, pouquíssimas palavras**; sem placar competitivo.

---

## 21. Modelo de dados (Supabase)

Script único e idempotente: `sql/supabase-setup-completo.sql` (fonte da verdade).

### 21.1 Tabelas
| Tabela | Conteúdo |
|---|---|
| `profiles` | id (auth), email (=username), nome, role, turma, archived_at |
| `classroom_settings` | Por turma: clipboard_blocked, trava_praticas, acesso_restrito/inicio/fim |
| `student_activity` | Heartbeat: onde o aluno está agora, ativo/inativo |
| `student_time_log` | Tempo ativo por aluno × dia × local (gatilho no banco) |
| `student_activity_state` | Estado bruto de cada atividade (JSON), inclui `__guard` das travas e relatórios escritos |
| `student_module_progress` | Fração de conclusão por aluno × trilha × módulo, `completed_at` |
| `student_overrides` | games_unlocked por aluno |
| `attendance` | Chamada: turma + data + aluno, presente/falta |
| `grades` | Notas por aluno × bimestre (nota1–4, media gerada, notas_materia, notas_congeladas) |
| `materia_pesos` | Peso por turma × matéria |
| `bimestre_dates` | Calendário por turma: início, fim, notas_liberadas, fechado |
| `trilha_bimestre` | Trilha → bimestre, liberar_em |
| `professor_tokens` | Tokens de 6 dígitos (visto/pular/liberar) |
| `exam_guard_events` | Saídas de tela (advertência/bloqueio) e resolução |
| `game_scores` | Melhor score por aluno × jogo (texto livre) com data |
| `quizrush_sessions/players/answers/powers/penalties` | Partidas do QuizRush |
| `corridadobug_sessions/players/progress` | Partidas da Corrida do Bug |
| `node_wallet_locks` (+ `network_nodes`, `node_permissions`, `node_shields` criadas fora do script) | Jogo GitHack OS |
| `user_preferences` | Personalização, layout do painel, aulas excluídas do Criar Material |
| `student_github_links` | Repositório e Pages do aluno |
| `student_canva_links` | Link de apresentação (72 h), apresentado_em |
| `arcade_jogos_professor`, `arcade_likes`, `arcade_test_cases` | Arcade |
| `professor_materiais` | Aulas `.md` salvas/editadas no portal |
| `professor_notas` | Conhecimentos |
| `professor_projetos`, `professor_projeto_itens` | Projetos |

### 21.2 Funções principais
`current_email()`, `current_turma()`, `is_professor()`, `is_substituto()` (base de todas as policies); `arquivar_aluno`, `reativar_aluno`; `gerar_professor_token`, `professor_token_atual`, `verificar_professor_token`; `resolver_exam_guard_event`; `log_student_time` (gatilho), `track_daily_active_seconds`, `set_module_completed_at`; `quizrush_server_now`, `quizrush_start_session`, `quizrush_next_question`; `marcar_canva_apresentado`, `limpar_canva_expirados`; GitHack: `assign_session_ip`, `release_session_ip`, `set_wallet_password`, `attempt_wallet_bruteforce`, `wallet_lock_status`, `execute_hack_transfer`.

### 21.3 Regras de acesso (RLS) — resumo
- Aluno lê/grava só as próprias linhas (`email = current_email()`); em alguns casos lê colegas da mesma turma (links do GitHub e Arcade na turma Jogos).
- Professor lê/grava tudo; substituto lê quase tudo e grava só em configurações da sala, liberação de jogos, chamada e sessões de quiz.
- Dados exclusivos do professor (notas pessoais, projetos) exigem `is_professor()`.

### 21.4 Scripts operacionais
- `scripts/migrate-users-to-auth.mjs` — cria as contas no Auth (rodar local com service_role, nunca commitar a chave).
- `scripts/check-quiz-answer-length-bias.mjs` — aponta perguntas cuja resposta certa é a mais longa.
- `sql/supabase-reset-progresso-*.sql`, `sql/diagnostico-*.sql`, `sql/conhecimentos-*.sql`, `sql/arcade-*.sql`.

---

## 22. Canais em tempo real

| Uso | Tipo |
|---|---|
| Chaves da Gestão (clipboard, horário, trava, jogos) | mudanças em `classroom_settings` / `student_overrides` |
| Notas e "Mostrar Notas" no Perfil | mudanças em `grades` / `bimestre_dates` |
| Atividade dos alunos | mudanças em `student_activity` |
| Alertas de saída de tela | mudanças em `exam_guard_events` |
| Placar dos minigames | mudanças em `game_scores` |
| QuizRush / Corrida do Bug | mudanças nas tabelas das partidas (cliente sempre reconsulta a linha) |
| Passador de slides | broadcast `slides_remoto_<sala>` |
| Punho Lendário | broadcast `luta_<sala>` |
| Responde Aí! | broadcast `revisao_<sala>` |

---

## 23. Regras de produção de conteúdo

- **Capacidade real** da MSEP, fornecida pelo professor; conteúdo embasado nela.
- 1 teoria + 1 ou mais práticas; prática com `requires` da teoria.
- **Dicas dão o norte, não a resposta** (nada de código-solução pronto).
- **Perguntas**: 4 alternativas de comprimento parecido; distratores plausíveis; a história não entrega a resposta; ordem embaralhada.
- **Ferramenta externa**: online, gratuita, sem login, sem instalar, sem porta (alternativas: Mongo Playground, JSFiddle, SQL Fiddle/sql.js…). Sem alternativa → perguntar ao professor.
- **Desempenho**: efeitos só em CSS, nada de fonte nova nas páginas do aluno, imagens leves.
- **Aula só fica pronta depois de testada**: executar todo código que o aluno digita, abrir ferramentas externas sem login, resolver a prática até o fim.
- Pasta `Atividades/` guarda descrições de atividades a construir; ao construir, renomear com `[CONSTRUÍDA]`.
- Jogos de sala (`?p=`) só com o que a turma já viu.

---

## 24. Testes, deploy e operação

- Suite Playwright em `tests/` (~70 specs: login, turmas, cada trilha importante, provas, QuizRush, Corrida do Bug, ranking, Gestão, personalização, soluções dos desafios, checagem de caminhos).
- `.github/workflows/deploy.yml`: a cada push na `main`, roda `npm test` e só publica no GitHub Pages se passar.
- `npm run dev` sobe um servidor estático local (`python3 -m http.server`).
- Mudou um comportamento de propósito → atualizar os testes que esperavam o antigo.
- Não usar cache-busting (`?v=`); orientar Ctrl+F5.

---

## 25. Catálogo de conteúdo atual

`*` = módulo em tela cheia (padrão novo). (Engel) = trilha individual adaptada.

### Jogos Digitais (`2º JD`)
- **Projeto de Vida**: Autoconhecimento e Valores; Cidadania e Convivência; Inteligência Emocional; Colaboração em Equipe; Metas de Carreira; Autocontrole e Foco*; Urbanidade e Cidadania Digital*; Aulão Missão 2: A equipe em crise*; Ponto de Virada (Engel); Projeto de Vida & Mundo do Trabalho (Engel).
- **Mundo do Trabalho**: Revoluções Industriais e Indústria 4.0; Inovação e Resolução de Problemas; Trabalho em Equipe; Comprometimento e Autocontrole; Características das Profissões*; Aulão Missão 1: Quem faz o quê?*.
- **Introdução ao Desenvolvimento de Projetos**: Métodos e Estratégias; Fases de um Projeto; Estrutura da Base de Dados*; Elementos Pré-textuais*; Aulão Missão 3: O documento embaralhado*.
- **Codificação de Jogos**: IDE; Linguagens, Dados e GDD; Segurança e Debugging; POO, Componentes e Multimídia; Ágil e Clean Code; Segurança no Código e IA com Grafos; Motor Godot: Pacman; Motor Phaser: Pacman*; Projeto: Construa seu Jogo; Phaser: Reta Final do Pacman*.
- **Fundamentos de Programação de Jogos**: Ambiente e Ferramentas; Lógica e Algoritmos 2D; Programação 2D; Multimídia e Versionamento; JavaScript (básico, intermediário); C# (teoria, comparação, prática simples, desafios); GDScript (+ cenários); Lógica de Jogo 2D em JS*; Movimento e Limites no Phaser*; Movimentação Animada no Phaser*; adaptadas (Engel): JS, C#, Lógica, Caixas e Imagens*.
- **Testes de Jogos Digitais**: Fundamentos e Níveis; Planejamento; Execução por Versão; Roteiros Avançados (trabalho + questionário); Caçando Bugs*; Testando o Meu Próprio Jogo* (relatório); Roteiros (Engel).
- **Comunicação (Engel)**: Formar Frases (4 níveis); Corrida do Bug (Engel).
- **Projetos** (nota manual): Cibersegurança (4 grupos); Simulações e material do professor (sem entrega; inclui gerador de 40 fichas fictícias para imprimir); Culminância — jogo da escola em Phaser.
- **Prova**: Diagnóstica; Final; versões (Engel).

### Desenvolvimento de Sistemas (`2º DS`)
- **Banco de Dados**: SQL (teoria, básico, JOIN, agregação); Documentação de Código; Conexão com Supabase; NoSQL* (teoria, consultoria, modelagem); MongoDB na Prática*.
- **Desenvolvimento de Sistemas 1**: APIs, Bibliotecas e Frameworks; Tecnologias e Requisitos; Linguagem e Plataforma; JavaScript (básico, intermediário); Impasse Técnico na Equipe*; Pitch de Inovação*.
- **Redes de Computadores**: Conexão e IP; Resolução de Problemas; Serviços e Modelos; Armazenamento e Ativos; Workshop Modelos de Referência*; Relatório Técnico: Local, Rede e Nuvem*.
- **Internet das Coisas**: Conectividade de Hardware; OPC UA*; MQTT* (laboratório com broker simulado).
- **Introdução ao Desenvolvimento de Projetos**: Estrutura da Base de Dados*; Elementos Pré-textuais* (compartilhadas).
- **Modelagem de Sistemas 1**: Modelagem de Dados e Requisitos (trabalho + questionário protegido); Roteiro de Trabalho* e Revisão de Regras de Negócio* (estudo de caso VetAgenda).
- **Projeto de Vida**: as 4 primeiras de Jogos + Autocontrole e Foco*, Cidadania Digital*.
- **Mundo do Trabalho**: Revoluções; Inovação; Equipe; Profissões*; Aulão (6 blocos)*.
- **Programação de Aplicativos**: Compilação e Depuração; Projetos com PixelCode; Projeto: Construa seu App (ClipZone); Conexão Segura com Banco; Comentários e Documentação*.
- **Projetos** (nota manual): FinancApp — App de Controle Financeiro* (kickoff, modelagem, banco de dados, redes, app); Culminância — Irrigação automatizada com ESP32 e Portal Atlas + Simulador do ENEM.
- **Prova**: Diagnóstica; Final; Projeto Empreendedor: Crie seu App.

### Recuperação (as duas turmas)
Programação do Zero; O Herói do Código; Pesquisa Escrita à Mão (só Sistemas).

---

## 26. Pendências e ideias não implementadas

Do `PENDENCIAS.md`:
1. **Efeito visual + sonoro ao concluir atividade** (confete/fogos, palmas, com opção de desligar).
2. **Timer mínimo antes de liberar resposta** (10–15 s) contra resposta por print + IA.
3. **Relatório de capacidade trabalhada por matéria/dia**.
4. **Documentação das linguagens dentro do portal**.
5. **Atividade "Projetos"** (problema proposto pelo professor, construído com a turma).
6. **Correção mais flexível** nos desafios de código (aceitar soluções equivalentes).
7. **Proteção contra força bruta** do token do professor.

Também adiado: FPS multiplayer de paintball (Supabase Realtime não aguenta; avaliar Cloudflare Durable Objects).

---

## 27. Lições aprendidas

Pontos que o projeto atual ensinou e que valem para a reescrita:

1. **Dois padrões de atividade convivendo** (antigo com HTML/CSS por arquivo; novo com `.md` + motores). Na reescrita, ter **um único formato declarativo** (teoria em `.md`, prática como dados + motor) desde o início.
2. **`platform-core.js` gigante** concentra navegação, Gestão, notas, relatórios, personalização. Separar em módulos (sessão, currículo, progresso, notas, gestão, relatórios, UI).
3. **Progresso em `localStorage` espelhado** para o banco gera conflitos e um formato diferente por atividade. Preferir um formato único de estado por módulo, com o servidor como fonte da verdade.
4. **Currículo em `config.js`** exige deploy para cada mudança; datas/liberação já migraram para o banco. Avaliar o currículo inteiro no banco ou em arquivos de dados validados.
5. **Regras de segurança só no navegador** (bloqueio de copiar, trava de tela, gabarito dentro da sessão do QuizRush) são desincentivos. O que precisa ser seguro (notas, tokens, transferências do jogo) deve estar em RLS/funções no banco.
6. **Desempenho**: internet fraca e PCs de projetor fracos. Evitar CDN no caminho crítico, recargas em cascata via Realtime (usar debounce/limite) e animações pesadas.
7. **Papel substituto**: modelar desde o início como permissões finas, não como "professor com exceções".
8. **Tabelas criadas fora do script** (GitHack OS) quebraram a reprodutibilidade. Todo schema em migrações versionadas.
9. **Acessibilidade e conteúdo adaptado** foram encaixados depois; prever trilhas individuais e notas manuais no modelo desde o começo.
10. **Testes automatizados que digitam a solução** de cada desafio pegaram erros reais de gabarito — manter essa ideia.
