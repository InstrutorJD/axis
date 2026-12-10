---
titulo: Simulado SAEP — Bloco 3
turma: 2º DS
---

# Simulado SAEP — Bloco 3
Questões 21 a 30 · Desenvolvimento de Sistemas

---

## Como funciona
+ São 10 questões no estilo da prova do SAEP
+ Leia o enunciado com calma antes de escolher
+ Errou? A questão não volta: siga para a próxima
+ Conclui o bloco quem acertar 80% ou mais

---

## Questão 21
Um programador desenvolve um sistema crítico para monitoramento ambiental em uma estação espacial com recursos limitados, em linguagem estruturada, para integrar sensores. Para alcançar esse objetivo deve apontar o recurso de:

- [ ] Gerenciamento automático de memória.
- [x] Manipulação direta de ponteiros.
- [ ] Sistema de tipos dinâmicos.
- [ ] Suporte a programação orientada a objetos.

> Por quê: com recursos limitados e integração direta com sensores, a manipulação direta de ponteiros dá controle fino da memória e do hardware.

---

## Questão 22
Função calcularValor(x, y): se (x>0 e y>0) retorna x+y; senao se (x<0 e y<0) retorna x*y; senao retorna x-y. Na chamada escreva(calcularValor(3, -2)), determine qual será o valor impresso ao final da execução:

- [x] 5
- [ ] -5
- [ ] 1
- [ ] -1

> Por quê: com x = 3 e y = -2 nenhum dos dois "se" é verdadeiro, então a função retorna x - y = 3 - (-2) = 5.

---

## Questão 23
Codigo 1: i=1; fim=7; enquanto i<fim faça escreva(i); i=i+1; fim; depois=i. Codigo 2: i=0; fim=6; enquanto i<fim faça i=i+1; escreva(i); fim; depois=i. Ao processar a estrutura de controle, verifica-se:

- [ ] Os códigos 1 e 2, apresentam resultados diferentes.
- [ ] O código 1, será executado, mas o 2 não, pois há erro de sintaxe.
- [ ] Os códigos 1 e 2, não serão executados, pois possuem erros de sintaxe.
- [x] Os códigos 1 e 2, apresentam o mesmo resultado.

> Por quê: o código 1 escreve 1 a 6 (para quando i chega a 7) e o código 2 soma antes de escrever, também mostrando 1 a 6. O resultado é o mesmo.

---

## Questão 24
Em um curso introdutório de sistemas operacionais comparando CLI e GUI, qual é a característica distintiva da Interface de Linha de Comando (CLI) em comparação com a Interface Gráfica do Usuário (GUI)?

- [ ] Oferece uma representação visual dos processos em execução.
- [ ] Permite a manipulação de arquivos por meio de cliques e arrastar e soltar.
- [ ] Utiliza ícones e botões para a realização de tarefas.
- [x] Facilita a interação com o sistema por meio de comandos de texto.

> Por quê: na CLI o usuário interage digitando comandos de texto; ícones, cliques e arrastar são características da GUI.

---

## Questão 25
Para traduzir o relacionamento um-para-muitos entre POSTAGEM e COMENTARIO (uma postagem tem vários comentários; cada comentário pertence a uma única postagem) para o modelo lógico, a ação na Tabela_Comentario é:

- [x] adicionar uma coluna para a chave primária da Tabela_Postagem e defini-la como chave estrangeira.
- [ ] incluir a chave primária da Tabela_Comentario como um campo na Tabela_Postagem.
- [ ] criar uma nova tabela de associação contendo as chaves primárias de Postagem e Comentario.
- [ ] criar um índice único na Tabela_Comentario para cada campo que também existe na Tabela_Postagem.

> Por quê: no 1:N, a tabela do lado "muitos" (comentário) recebe a chave primária do lado "um" (postagem) como chave estrangeira.

---

## Questão 26
O banco de um e-commerce foi altamente normalizado, mas a consulta de "Produtos Mais Vendidos por Região" está muito lenta por exigir junção de cinco tabelas. A decisão de arquitetura de dados a ser implementada é:

- [ ] abstrair as tabelas envolvidas em um diagrama de classes UML para revisar as regras de negócio.
- [ ] aumentar a normalização para a Quarta Forma Normal (4FN) para eliminar dependências multivaloradas.
- [x] criar uma tabela sumarizada e desnormalizada com os dados pré-calculados para o relatório.
- [ ] substituir as chaves primárias numéricas por chaves primárias compostas em todas as tabelas.

> Por quê: para relatório lento por muitas junções, uma tabela desnormalizada com os dados já calculados evita os JOINs na hora da consulta.

---

## Questão 27
O processo de atualização OTA (over-the-air) adota fluxo atômico: faz download do firmware, valida checksum, grava na partição secundária e, só após confirmação, atualiza o ponteiro de boot. A etapa que garante a atomicidade é:

- [ ] reinício do sistema ao término do download, antes de validar o firmware.
- [ ] atualização do ponteiro de boot imediatamente após o início do download.
- [ ] verificação de checksum antes de iniciar o download do firmware.
- [x] gravação do firmware na partição secundária antes de alterar o ponteiro de boot.

> Por quê: o sistema continua usando a partição antiga até o firmware novo estar gravado e conferido; só então o ponteiro de boot muda. Assim nunca fica "meio atualizado".

---

## Questão 28
O setor administrativo precisa organizar um grande volume de produtos por código alfanumérico, priorizando eficiência na ordenação e rapidez nas buscas. Indique a solução que representa esse uso de algoritmos:

- [ ] Utilizar hashing para busca direta e merge sort para manter os dados organizados para relatórios.
- [ ] Utilizar uma tabela hash para ordenar os dados e aplica insertion sort para otimizar buscas.
- [ ] Utilizar o algoritmo bubble sort por ser fácil de implementar e busca sequencial para precisão.
- [x] Utilizar o algoritmo merge sort para ordenar os códigos e busca binária para encontrar um produto.

> Por quê: merge sort ordena grandes volumes com eficiência e, com os dados ordenados, a busca binária encontra um código rapidamente.

---

## Questão 29
Um algoritmo deve verificar se a senha digitada pelo usuário é igual a "1234". Indique a condição lógica usada para essa verificação no pseudocódigo.

- [ ] `SE senha > 1234 ENTÃO`
- [ ] `SE senha != 1234 ENTÃO`
- [ ] `SE senha >= 1234 ENTÃO`
- [x] `SE senha = 1234 ENTÃO`

> Por quê: para verificar igualdade usa-se o operador de igual: SE senha = 1234. != significa "diferente".

---

## Questão 30
Identifique o trecho de código que monta corretamente a mensagem de boas-vindas com o nome completo (nome) e a quantidade de caracteres (tamanho):

- [ ] `tamanho = comprimento(nome); mensagem = "Bem-vindo, " + nome + "!"; imprimir "Seu nome possui..."`
- [ ] `tamanho = comprimento(nome); mensagem = "Bem-vindo, " + tamanho; imprimir mensagem`
- [ ] `mensagem = "Bem-vindo, " + nome; tamanho = nome + comprimento; imprimir mensagem + tamanho`
- [x] `tamanho=comprimento(nome); mensagem="Bem-vindo, "+nome+"! Seu nome possui "+tamanho+" caracteres."`

> Por quê: só essa opção calcula o tamanho, monta a frase com o nome e o tamanho juntos e cumpre o que foi pedido.

---

# Fim do Bloco 3!
Confira seu resultado abaixo e siga para o Bloco 4
