// Configuração da turma Sistemas, lida por plataforma.html (via
// window.TURMA_CONFIG) e pela aba "Gestão" (shared/platform-core.js).
//
// Em 08/12/2026 todo o conteúdo foi apagado (matérias, trilhas, provas),
// depois de fechar os bimestres: as notas ficaram congeladas no Supabase
// (grades.notas_congeladas). Pra criar conteúdo novo, siga
// docs/padrao-trilhas.md e preencha `materias` abaixo.
window.TURMA_CONFIG_SISTEMAS = {
  id: 'sistemas',
  label: 'Sistemas',
  // TEMPORÁRIO: mostra o botão 🕹️ Arcade (os jogos da turma de Jogos) no
  // portal de Sistemas, só pra jogar e curtir. Pra encerrar, apague esta
  // linha, tire 'sistemas' de TURMAS_CONVIDADAS em arcade.html e rode o
  // trecho "FECHAR" de sql/arcade-sistemas-temporario.sql.
  arcadeConvidada: true,
  // Código oficial da turma no SIAP/SENAI. É o valor da coluna `turma` em
  // professor/data/conteudos.csv (e entra no cálculo da `chave`), então
  // precisa bater letra por letra com o CSV — ver shared/lancamento.js.
  codigoTurma: '2º DS',
  // Rótulo da coluna "Nota 3" em Lançar Notas (shared/platform-core.js).
  nota3Label: 'Prova Final',
  materias: [
    {
      // Simulado do SAEP: 60 questões (importadas de um quiz do Blooket)
      // em 6 blocos de 10. Cada bloco usa o motor da teoria
      // (shared/aula-md.js): conclui com 80% de acerto.
      // Sem capacidade: o simulado cobre o curso inteiro, não uma capacidade.
      key: 'saep',
      label: 'SAEP',
      icon: '📝',
      trilhas: [
        {
          key: 'saep-simulado',
          label: 'Simulado SAEP',
          desc: 'Questões no estilo da prova do SAEP: redes, lógica, banco de dados, eletrônica, IoT, documentação e engenharia de software.',
          modules: [
            {
              key: 'bloco1', title: 'Simulado SAEP — Bloco 1',
              desc: 'Questões 1 a 10 do simulado.',
              icon: '📝', src: 'atividades/saep-bloco1.html', telaCheia: true,
              progressKey: 'saep_bloco1_progress_', progressMode: 'flag',
              hasGabarito: true
            },
            {
              key: 'bloco2', title: 'Simulado SAEP — Bloco 2',
              desc: 'Questões 11 a 20 do simulado.',
              icon: '📝', src: 'atividades/saep-bloco2.html', telaCheia: true,
              progressKey: 'saep_bloco2_progress_', progressMode: 'flag',
              hasGabarito: true
            },
            {
              key: 'bloco3', title: 'Simulado SAEP — Bloco 3',
              desc: 'Questões 21 a 30 do simulado.',
              icon: '📝', src: 'atividades/saep-bloco3.html', telaCheia: true,
              progressKey: 'saep_bloco3_progress_', progressMode: 'flag',
              hasGabarito: true
            },
            {
              key: 'bloco4', title: 'Simulado SAEP — Bloco 4',
              desc: 'Questões 31 a 40 do simulado.',
              icon: '📝', src: 'atividades/saep-bloco4.html', telaCheia: true,
              progressKey: 'saep_bloco4_progress_', progressMode: 'flag',
              hasGabarito: true
            },
            {
              key: 'bloco5', title: 'Simulado SAEP — Bloco 5',
              desc: 'Questões 41 a 50 do simulado.',
              icon: '📝', src: 'atividades/saep-bloco5.html', telaCheia: true,
              progressKey: 'saep_bloco5_progress_', progressMode: 'flag',
              hasGabarito: true
            },
            {
              key: 'bloco6', title: 'Simulado SAEP — Bloco 6',
              desc: 'Questões 51 a 60 do simulado.',
              icon: '📝', src: 'atividades/saep-bloco6.html', telaCheia: true,
              progressKey: 'saep_bloco6_progress_', progressMode: 'flag',
              hasGabarito: true
            }
          ]
        }
      ]
    }
  ],
  // Insígnias da trilha "Curso de Desenvolvimento de Sistemas" (ver aba
  // Perfil, só aluno). Progressivas por % geral de conclusão
  // (student_module_progress) — minPct:0 é tratada à parte em platform-
  // core.js (exige progresso real, não só "0% arredondado"). Sem tabela
  // nova no Supabase: é só uma leitura derivada do progresso já sincronizado.
  insignias: [
    { key: 'iniciante', label: 'Iniciante', desc: 'Começou sua jornada no universo da programação!', icon: '💻', minPct: 0 },
    { key: 'logico', label: 'Lógico', desc: 'Entendeu a lógica e escreveu seus primeiros códigos!', icon: '🧩', minPct: 20 },
    { key: 'desenvolvedor', label: 'Desenvolvedor', desc: 'Construiu soluções e deu vida às suas ideias!', icon: '🗄️', minPct: 40 },
    { key: 'arquiteto', label: 'Arquiteto', desc: 'Organizou ideias e criou sistemas estruturados!', icon: '🖥️', minPct: 60 },
    { key: 'inovador', label: 'Inovador', desc: 'Aplicou boas práticas e levou seu código para outro nível!', icon: '☁️', minPct: 80 },
    { key: 'guardiao-do-codigo', label: 'Guardião do Código', desc: 'Escreve com excelência, pensa no futuro e faz a diferença!', icon: '🛡️', minPct: 100 }
  ]
};
