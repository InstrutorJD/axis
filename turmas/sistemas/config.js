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
  materias: [],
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
