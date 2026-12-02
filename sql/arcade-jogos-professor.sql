-- Jogos do professor no Arcade da Turma (arcade.html).
-- Rode UMA vez no SQL Editor do Supabase (é seguro rodar de novo:
-- idempotente). O mesmo conteúdo já está em sql/supabase-setup-completo.sql.
-- Se a visita da turma Sistemas ao Arcade ainda estiver aberta, rode
-- depois sql/arcade-sistemas-temporario.sql de novo.
--
-- Além dos jogos dos alunos (student_github_links), o professor cadastra
-- jogos publicados no GitHub Pages direto no Arcade (botão "🎮 Jogos do
-- professor"). Na tela e nas curtidas/casos de teste, cada um desses jogos
-- é identificado por 'jogo:<id>' no lugar do email do aluno dono.
-- Quem vê: professor e turma de Jogos Digitais. Só o professor cadastra,
-- edita e remove. CHECKs repetem a validação da tela.
create table if not exists public.arcade_jogos_professor (
  id uuid primary key default gen_random_uuid(),
  pages_url text not null,
  repo_url text,
  titulo text,
  created_at timestamptz not null default now(),
  constraint arcade_jogos_professor_pages check (pages_url ~* '^https://[a-z0-9](-?[a-z0-9]){0,38}\.github\.io(/[^[:space:]]*)?$'),
  constraint arcade_jogos_professor_repo check (repo_url is null or repo_url ~* '^https://github\.com/[a-z0-9](-?[a-z0-9]){0,38}/[a-z0-9._-]{1,100}/?$'),
  constraint arcade_jogos_professor_titulo check (titulo is null or char_length(btrim(titulo)) between 1 and 80)
);

alter table public.arcade_jogos_professor enable row level security;

drop policy if exists "arcade_jogos_professor_select" on public.arcade_jogos_professor;
create policy "arcade_jogos_professor_select"
  on public.arcade_jogos_professor for select to authenticated
  using (public.is_professor() or public.current_turma() = 'jogos');

drop policy if exists "arcade_jogos_professor_write" on public.arcade_jogos_professor;
create policy "arcade_jogos_professor_write"
  on public.arcade_jogos_professor for all to authenticated
  using (public.is_professor())
  with check (public.is_professor());

grant select, insert, update, delete on public.arcade_jogos_professor to authenticated;

-- Curtidas e casos de teste passam a aceitar também os jogos do professor
-- (game_email = 'jogo:<id>').
drop policy if exists "arcade_likes_insert_self" on public.arcade_likes;
create policy "arcade_likes_insert_self"
  on public.arcade_likes for insert to authenticated
  with check (
    liker_email = public.current_email()
    and (public.is_professor() or public.current_turma() = 'jogos')
    and (exists (select 1 from public.profiles p where p.email = arcade_likes.game_email and p.turma = 'jogos')
         or exists (select 1 from public.arcade_jogos_professor g where 'jogo:' || g.id::text = arcade_likes.game_email))
  );

drop policy if exists "arcade_test_cases_insert_self" on public.arcade_test_cases;
create policy "arcade_test_cases_insert_self"
  on public.arcade_test_cases for insert to authenticated
  with check (
    autor_email = public.current_email()
    and (public.is_professor() or public.current_turma() = 'jogos')
    and (exists (select 1 from public.profiles p where p.email = arcade_test_cases.game_email and p.turma = 'jogos')
         or exists (select 1 from public.arcade_jogos_professor g where 'jogo:' || g.id::text = arcade_test_cases.game_email))
  );
