---
titulo: Simulado SAEP — Bloco 1
turma: 2º DS
---

# Simulado SAEP — Bloco 1
Questões 1 a 10 · Desenvolvimento de Sistemas

---

## Como funciona
+ São 10 questões no estilo da prova do SAEP
+ Leia o enunciado com calma antes de escolher
+ Errou? A questão não volta: siga para a próxima
+ Conclui o bloco quem acertar 80% ou mais

---

## Questão 1
Acessos feitos a sites fazem o uso de domínios, porém é necessário transformar esses domínios no endereço IP em que estão localizados os arquivos do mesmo. Qual o nome do protocolo responsável por esta transformação/tradução de domínios em endereços IP?

- [ ] FTP
- [ ] HTTP
- [ ] DHCP
- [x] DNS

> Por quê: o DNS (Domain Name System) traduz o nome do site para o endereço IP do servidor. FTP transfere arquivos, HTTP transfere páginas e DHCP distribui endereços IP na rede.

---

## Questão 2
Em uma equipe de desenvolvimento de software, os integrantes decidiram realizar a documentação em um editor de textos online, que também possui versão desktop. Para utilizar a versão do editor de textos online, que tipo de software a equipe deverá utilizar?

- [ ] Compactador
- [ ] Antivírus
- [ ] Embarcado
- [x] Navegador

> Por quê: a versão online de um editor roda dentro do navegador, que é o software que acessa páginas e aplicações web.

---

## Questão 3
José recebeu de seu líder a tarefa de elaborar um programa para armazenar a quantidade de peças fabricadas pela linha de produção a cada mês. Qual é o tipo de dado primitivo a ser considerado para armazenar a quantidade de peças fabricadas?

- [ ] Real.
- [x] Inteiro.
- [ ] Caracter.
- [ ] Lógico.

> Por quê: quantidade de peças é um número sem casas decimais, então o tipo é inteiro. Real seria para valores com vírgula.

---

## Questão 4
No modelo (professor: cpf, nome_professor; disciplina: cod_disciplina, nome_disciplina, professor_id), qual SQL retorna nome do professor e da disciplina? (aliases: d e p)

- [x] `select d.nome_disciplina, p.nome_professor from disciplina d join professor p on professor_id=cpf;`
- [ ] `select nome_disciplina, professor_id from disciplina;`
- [ ] `select d.nome_disciplina, p.nome_professor from disciplina d, professor p on professor_id=cpf;`
- [ ] `select d.nome_disciplina, d.professor_id from disciplina d join professor p on professor_id=cpf;`

> Por quê: é preciso juntar as duas tabelas com JOIN ... ON professor_id = cpf e pegar o nome de cada uma pelo alias (d.nome_disciplina, p.nome_professor). Usar vírgula com ON é erro de sintaxe.

---

## Questão 5
No processo de criação de um banco de dados, usam-se três classificações: Modelo Conceitual, Modelo Lógico e Modelo Físico. O modelo físico de banco de dados é considerado:

- [ ] como representante do estágio inicial no desenvolvimento do design dos dados.
- [x] levando em consideração o sistema que será utilizado para gerenciar o banco e suas limitações.
- [ ] independente do banco de dados físico que detalha como os dados serão implementados.
- [ ] contendo os elementos de modelagem conceituais um passo adiante, adicionando mais informações.

> Por quê: o modelo físico já pensa no SGBD que será usado (MySQL, PostgreSQL...) e nas limitações dele: tipos de dados, índices, tamanhos.

---

## Questão 6
Existe a implementação das tabelas e colunas (esquemas), feitas conforme a modelagem lógica, definindo chaves primárias, exclusivas e estrangeiras para restrições e índices. Para essa implementação do banco de dados, qual seria a modelagem indicada?

- [ ] Modelagem entidade relacionamento
- [x] Modelagem física
- [ ] Modelagem lógica
- [ ] Modelagem de dados

> Por quê: criar tabelas, colunas, chaves e índices no SGBD a partir do modelo lógico é a modelagem física.

---

## Questão 7
Estruturas de dados primitivas são diretamente manipuladas em linguagem máquina; as não primitivas representam conjuntos logicamente relacionados. Dadas as alternativas, qual opção não representa um tipo de dados primitivo:

- [ ] Booleanas
- [ ] Caracteres alfanuméricos
- [x] Vetores
- [ ] Numéricas

> Por quê: vetor é uma estrutura não primitiva: guarda um conjunto de valores. Booleanos, caracteres e números são tipos primitivos.

---

## Questão 8
Proteger dados é o objetivo da segurança da informação, pois a informação gera valor e credibilidade às organizações diante de ameaças como acesso não autorizado, invasões e vazamentos. São pilares de segurança da informação:

- [ ] Sigilo, Integridade e Flutuabilidade
- [ ] Durabilidade, Robustez e Eficiência
- [x] Integridade, Confidencialidade e Disponibilidade
- [ ] Segurança, Diversidade, Disponibilidade

> Por quê: os três pilares da segurança da informação são Confidencialidade, Integridade e Disponibilidade (CID).

---

## Questão 9
George Simon Ohm dedicou parte de sua vida a estudar sobre a eletricidade, resultando na Primeira e Segunda Lei de Ohm. Segundo os princípios da Primeira Lei de Ohm, temos que:

- [ ] A corrente elétrica em um resistor é diretamente proporcional ao produto entre tensão e resistência.
- [ ] É através dela que calculamos a resistência em condutor homogêneo de seção transversal constante.
- [x] Ao variar a tensão em um circuito, a corrente varia, mas a razão entre elas se mantém constante.
- [ ] A potência dissipada no circuito resistivo é diretamente proporcional à tensão e à corrente.

> Por quê: a Primeira Lei de Ohm diz que V = R × I: a razão V/I (a resistência) fica constante quando a tensão varia.

---

## Questão 10
Código: para x de 1 ate 10 faca / para y de 1 ate 9 faca / se (vet_dados[y] < vet_dados[y+1]) entao aux <- vet_dados[y]; vet_dados[y] <- vet_dados[y+1]; vet_dados[y+1] <- aux. O algoritmo de ordenação apresentado pode ser classificado como:

- [ ] Selection Sort
- [x] Bubble Sort
- [ ] Quick Sort
- [ ] Insertion Sort

> Por quê: o algoritmo compara vizinhos (y e y+1) e troca de lugar quando estão fora de ordem, repetindo as passadas: isso é o Bubble Sort.

---

# Fim do Bloco 1!
Confira seu resultado abaixo e siga para o Bloco 2
