# Estúdio de Jogos — ideias e proposta

> **Status:** ideia em discussão, nada implementado. Registrado em 04/12/2026
> a partir de uma conversa com o professor. Pensado para entrar na
> **reescrita do portal** (ver `docs/documentacao-funcional.md`), não como
> remendo no portal atual.

---

## 1. Objetivo

O aluno cria um jogo **do início ao fim dentro do portal**, sem depender de
ferramentas de terceiros (Piskel, sfxr, Audacity, BeepBox, Tiled, JSFiddle,
GitHub Pages...). Desenho, som, fases, código, teste e publicação ficam no
mesmo lugar, num **projeto de jogo** salvo na conta do aluno.

Princípios:

- **Ensinar programação, não escondê-la.** Ferramentas visuais (editor de
  fases, comportamentos prontos) geram **código legível** que o aluno vê e
  pode editar no PixelCode.
- **2D primeiro.** 3D fica para depois (seção 8).
- **Leve.** Internet da escola é fraca e os PCs também: cada ferramenta só
  carrega o que usa, efeitos em CSS, nada de biblioteca pesada sem necessidade.
- **Cada ferramenta é útil sozinha** e pode virar aula/trilha.

---

## 2. Ferramentas do Estúdio

Um projeto, várias abas:

| Ferramenta | O que faz | Substitui |
|---|---|---|
| 🎨 **Pixel Art** | Desenhar sprites, quadros de animação, paleta, camadas, prévia animada e folha de sprites (spritesheet) gerada sozinha | Piskel |
| 🔊 **Efeitos sonoros** | Gerar sons de jogo (pulo, moeda, tiro, explosão, dano) com botões "aleatório" e controles; gravar com o microfone; cortar, volume, efeitos | sfxr, Audacity |
| 🎚️ **Mixer** | Juntar vários sons em camadas numa linha do tempo (volume, atraso, fade) e salvar como um efeito só | Audacity |
| 🎵 **Música** (fase posterior) | Sequenciador em grade (notas × tempo), instrumentos sintetizados, loop | BeepBox |
| 🗺️ **Editor de fases** | Pintar o cenário com blocos, posicionar jogador, inimigos e itens, ligar comportamentos prontos | Tiled |
| 💻 **Código** | O PixelCode, enxergando tudo do projeto pelo nome (`heroi.png`, `moeda.wav`, `fase1.json`) | VS Code, JSFiddle |
| ▶ **Testar e publicar** | Rodar o jogo, gerar o link e colocar no Arcade direto do portal | GitHub Pages |

**O ponto central é o projeto compartilhado:** o som criado no editor de
áudio já aparece no código e no editor de fases, sem baixar e enviar arquivo.

### 2.1 Ferramenta de som (detalhe)

Tudo com a **Web Audio API** do navegador, sem biblioteca (mesma técnica já
usada no Punho Lendário e em `shared/portal-audio.js`):

- **Gerador de efeitos:** osciladores (quadrada, serrote, senoide, ruído),
  envelope (ataque, sustentação, decaimento), variação de tom, vibrato,
  distorção. Botões de "receita" por categoria (pulo, moeda, tiro, explosão,
  dano, power-up) e "aleatório".
- **Gravação:** microfone, para gravar a própria voz ou objetos da sala.
- **Edição:** forma de onda na tela, cortar, normalizar, inverter, mudar
  velocidade, eco, filtro.
- **Mixer:** trilhas em camadas, volume e posição de cada uma.
- **Exportação:** WAV gerado no navegador, se o aluno quiser baixar.

### 2.2 Editor de fases e comportamentos

- Grade de blocos para chão, paredes e plataformas; objetos posicionáveis.
- Comportamentos prontos ligáveis em cada objeto: "anda com as setas",
  "pula", "colide com parede", "persegue o jogador", "coletável soma ponto",
  "encostar tira vida", "chegada termina a fase".
- Cada comportamento gera **código Phaser 3** legível (o portal já usa
  Phaser nas práticas), mostrado ao lado e editável no PixelCode.

---

## 3. Armazenamento: guardar a receita, não o arquivo

O maior risco do Estúdio é o espaço. A solução é salvar **instruções
pequenas** e deixar o navegador gerar o arquivo de verdade na hora de jogar.

| Conteúdo | Como arquivo pronto | Como receita | Tamanho da receita |
|---|---|---|---|
| Efeito sonoro gerado | WAV de 1 s ≈ 90 KB | parâmetros (onda, tom, duração, efeitos) | ~0,2 KB |
| Som mixado | WAV ≈ 200 KB | lista de camadas e ajustes, referenciando receitas | ~1 KB |
| Música | MP3 de 1 min ≈ 1 MB | grade de notas + instrumento | 2–5 KB |
| Sprite 32×32 | PNG ≈ 1–3 KB | já é pequeno; com paleta fica menor | ~1 KB |
| Fase | — | JSON com blocos e objetos | 2–10 KB |
| Código | — | texto | 5–30 KB |

Um jogo inteiro assim fica entre **50 e 300 KB**. Com ~60 alunos, menos de
20 MB no total.

**Único conteúdo pesado: som gravado no microfone.** Regras:
- poucos segundos por gravação;
- mono, comprimido pelo navegador (`MediaRecorder`, formato Opus/WebM,
  ~3 KB por segundo, em vez de ~90 KB/s em WAV);
- limite de gravações por projeto.

**O formato de receita precisa ser definido antes de qualquer ferramenta**,
porque é ele que decide o armazenamento e como as ferramentas se falam.

### 3.1 Outras proteções

1. **Rascunho no navegador, versão salva na nuvem.** Enquanto o aluno
   trabalha, tudo fica no navegador (IndexedDB, comporta centenas de MB).
   Para a nuvem só vai o que ele **salvar** ou **publicar**.
2. **Cota por projeto** (ex.: 5 MB) com barra de uso na tela.
3. **Fim de ano:** o aluno baixa o projeto em `.zip`; o professor arquiva ou
   apaga os projetos antigos.
4. **Transferência de dados:** no plano gratuito do Supabase, o que costuma
   acabar primeiro é o limite mensal de dados baixados, não o espaço — cada
   jogo aberto no Arcade é baixado. Jogos de 300 KB: tranquilo. Jogos de
   5 MB: pesa.

> Os limites do plano gratuito mudam com o tempo. **Conferir no painel do
> Supabase** (espaço do banco, do Storage e transferência mensal) antes de
> decidir.

### 3.2 Se um dia não couber

- **Cloudflare R2:** espaço gratuito maior e sem cobrança por download.
  Próximo passo natural.
- **GitHub:** ver seção 4.

---

## 4. Publicar no GitHub: precisa de autenticação

Um site estático não grava no GitHub sozinho. Três caminhos:

### 4.1 Cada aluno entra com a própria conta do GitHub
O Supabase Auth tem login com GitHub: o aluno liga a conta uma vez e o
portal recebe um token para criar o repositório e salvar em nome dele.
- ✅ O jogo fica no GitHub do aluno (portfólio).
- ❌ Todo aluno precisa de conta no GitHub e autorizar o portal.
- ❌ O portal ganha permissão nos repositórios do aluno; token vazado
  afeta a conta dele.

### 4.2 Aluno cola um token pessoal do GitHub
- ❌ Não recomendado: trabalhoso, fácil de errar, token acaba anotado ou
  compartilhado.

### 4.3 Uma conta só (a do professor), gravando por uma Edge Function
Uma **Edge Function** do Supabase (roda no servidor, não no navegador)
guarda o token do professor em segredo. O aluno clica em **Publicar**; a
função confere a sessão do portal e grava os arquivos numa pasta dele num
repositório da turma (ex.: `jogos-2026/joao.silva/`). O GitHub Pages publica.
- ✅ Aluno não precisa de conta no GitHub nem de autenticação extra.
- ✅ O token nunca chega ao navegador.
- ❌ O GitHub tem limites de tamanho de repositório e de uso do Pages.
- ❌ Gravar só no **Publicar** (cada gravação é um commit; há limite de
  pedidos por hora).

### 4.4 Recomendação
Com o formato de receita, **o próprio Supabase dá conta**, sem GitHub:

- **Rascunho:** navegador.
- **Versão salva:** Supabase.
- **Publicação:** o Arcade abre o jogo direto do Supabase.

Se o espaço apertar, o caminho 4.3 é a saída sem autenticação extra para
o aluno. O caminho 4.1 só como botão **opcional** "Exportar para o meu
GitHub", para quem quiser portfólio — nunca como armazenamento principal.

---

## 5. Modelo de dados (rascunho)

A definir na reescrita. Ideia inicial:

| Tabela | Conteúdo |
|---|---|
| `jogo_projetos` | id, dono (aluno), turma, nome, criado/atualizado em, publicado (sim/não), versão publicada, tamanho total |
| `jogo_arquivos` | projeto, nome (`heroi.png`, `pulo.som`, `fase1.fase`, `main.js`), tipo, conteúdo (texto/JSON da receita) ou caminho no Storage (só gravações e imagens maiores), tamanho |
| Storage `jogos/` | Só o que não cabe como receita (gravações de microfone) |

RLS: o aluno lê/grava só os próprios projetos; a turma lê os **publicados**
(Arcade); o professor lê todos.

---

## 6. Como o jogo roda

- O jogo publicado é montado no navegador a partir das receitas: o motor do
  Estúdio gera as imagens, os sons (Web Audio) e as fases antes de iniciar
  o Phaser.
- Roda num `<iframe sandbox>` sem acesso à sessão do portal (como o
  PixelCode e o Arcade já fazem hoje).
- O Arcade passa a listar os jogos publicados no Estúdio, mantendo curtidas
  e casos de teste.
- **Exportar `.zip`:** gera uma pasta com HTML, JS, PNGs e WAVs prontos, que
  roda em qualquer lugar, para o aluno levar o jogo consigo.

---

## 7. Ordem de construção sugerida

1. **Formato do projeto e das receitas** + PixelCode lendo os arquivos do
   projeto (base de tudo).
2. **Pixel Art** (tira o Piskel).
3. **Efeitos sonoros + mixer.**
4. **Editor de fases** com comportamentos que geram código Phaser.
5. **Publicar no portal e no Arcade** (tira o GitHub Pages).
6. **Música** (sequenciador).
7. **3D** (seção 8).

Alternativa para validar a ideia cedo: começar pelo **gerador de efeitos
sonoros**, a parte mais independente e mais rápida de testar.

---

## 8. 3D (fase posterior)

Possível, mas com cuidados:

- **Desempenho:** usa WebGL; testar nos PCs do laboratório **antes** de
  qualquer coisa (página de teste com uma cena simples).
- **Peso:** biblioteca 3D de ~0,5 a 2 MB, mais modelos e texturas.
- **Conteúdo:** modelo 3D é difícil de criar; usar formas prontas (cubo,
  esfera, cápsula) ou modelos gratuitos `.glb`.
- **Conceitos novos:** eixos X/Y/Z, câmera, luz, rotação, física 3D.

Bibliotecas:

| Biblioteca | Ponto forte | Ponto fraco |
|---|---|---|
| **Babylon.js** | Física, colisão, câmeras e carregamento de modelos inclusos | Mais pesada |
| **Three.js** | A mais usada, muitos exemplos | Física/colisão à parte |
| **A-Frame** | Cena com tags HTML, a mais fácil para iniciantes | Limitada para jogos complexos |

Recomendação: **Babylon.js**, com um "mundo de blocos" (chão, paredes,
rampas, plataformas com formas prontas), jogador cápsula com câmera em
terceira pessoa, WASD e pulo, moedas, obstáculo que reinicia, bandeira de
chegada, visual com cores chapadas e sem sombras pesadas. Mesmo princípio:
o código gerado é visível e editável.

---

## 9. Perguntas em aberto

1. **Quem usa:** só Jogos Digitais ou as duas turmas?
2. **Avaliação:** o Estúdio vira trilha com nota (capacidade MSEP) ou fica
   como ferramenta livre, como o PixelCode?
3. **Portfólio no GitHub:** oferecer o botão opcional "Exportar para o meu
   GitHub" (seção 4.1)?
4. **Limites:** cota por projeto, duração máxima de gravação, número de
   projetos por aluno.
5. **Plano do Supabase:** confirmar os limites atuais de espaço e
   transferência.
