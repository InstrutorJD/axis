// Configuração da turma Jogos Digitais, lida por plataforma.html (via
// window.TURMA_CONFIG) e pela aba "Gestão" (shared/platform-core.js).
//
// Em 08/12/2026 todo o conteúdo foi apagado (matérias, trilhas, provas),
// depois de fechar os bimestres: as notas ficaram congeladas no Supabase
// (grades.notas_congeladas). Pra criar conteúdo novo, siga
// docs/padrao-trilhas.md e preencha `materias` abaixo.
window.TURMA_CONFIG_JOGOS = {
  id: 'jogos',
  label: 'Jogos Digitais',
  // Código oficial da turma no SIAP/SENAI. É o valor da coluna `turma` em
  // professor/data/conteudos.csv (e entra no cálculo da `chave`), então
  // precisa bater letra por letra com o CSV — ver shared/lancamento.js.
  codigoTurma: '2º JD',
  // Rótulo da coluna "Nota 3" em Lançar Notas (shared/platform-core.js).
  nota3Label: 'Prova Final',
  materias: [
    {
      // MATÉRIA FICTÍCIA, só para ver o layout de Teoria + Prática no
      // portal. A capacidade NÃO é real (docs/padrao-trilhas.md: nunca
      // inventar capacidade) — apagar esta matéria e os arquivos
      // exemplo-variaveis-* antes de criar o conteúdo de verdade.
      key: 'exemplo',
      label: 'Matéria Exemplo',
      icon: '🧪',
      trilhas: [
        {
          key: 'exemplo-variaveis',
          label: 'Variáveis em JavaScript',
          desc: 'Criar variáveis com let e const, mudar o valor e juntar texto com número.',
          capacidade: 'Capacidade fictícia (exemplo de demonstração)',
          modules: [
            {
              key: 'teoria', title: 'Teoria — Variáveis em JavaScript',
              desc: 'let e const, mudar o valor de uma variável e juntar texto com número.',
              icon: '📖', src: 'atividades/exemplo-variaveis-teoria.html', telaCheia: true,
              progressKey: 'exemplo_variaveis_teoria_progress_', progressMode: 'flag',
              hasGabarito: true
            },
            {
              key: 'pratica', title: 'Prática — Variáveis no jogo',
              desc: 'Resolva três problemas do jogo escrevendo código: vidas, mensagem de boas-vindas e configuração da fase.',
              icon: '🧩', src: 'atividades/exemplo-variaveis-pratica.html', telaCheia: true,
              progressKey: 'exemplo_variaveis_pratica_progress_', progressTotal: 3,
              requires: 'teoria', hasGabarito: true
            }
          ]
        }
      ]
    }
  ],
  // Insígnias da trilha "Curso de Jogos Digitais" (ver aba Perfil, só
  // aluno). Progressivas por % geral de conclusão (student_module_progress)
  // — minPct:0 é tratada à parte em platform-core.js (exige progresso real,
  // não só "0% arredondado"). Sem tabela nova no Supabase: é só uma leitura
  // derivada do progresso que já é sincronizado.
  insignias: [
    { key: 'iniciante', label: 'Iniciante', desc: 'Deu o primeiro passo no mundo dos jogos!', icon: '🚀', minPct: 0 },
    { key: 'explorador', label: 'Explorador', desc: 'Explorou novas ferramentas e mecânicas!', icon: '💚', minPct: 20 },
    { key: 'criador', label: 'Criador', desc: 'Criou seu primeiro jogo do começo ao fim!', icon: '🎮', minPct: 40 },
    { key: 'desafiador', label: 'Desafiador', desc: 'Superou desafios e levou suas habilidades além!', icon: '🏆', minPct: 60 },
    { key: 'mestre-dos-jogos', label: 'Mestre dos Jogos', desc: 'Domina as mecânicas e pensa como um Game Designer!', icon: '⚔️', minPct: 80 },
    { key: 'lendario', label: 'Lendário', desc: 'Criatividade, técnica e paixão pelos jogos em outro nível!', icon: '🐉', minPct: 100 }
  ]
};
