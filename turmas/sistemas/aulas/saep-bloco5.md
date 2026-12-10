---
titulo: Simulado SAEP — Bloco 5
turma: 2º DS
---

# Simulado SAEP — Bloco 5
Questões 41 a 50 · Desenvolvimento de Sistemas

---

## Como funciona
+ São 10 questões no estilo da prova do SAEP
+ Leia o enunciado com calma antes de escolher
+ Errou? A questão não volta: siga para a próxima
+ Conclui o bloco quem acertar 80% ou mais

---

## Questão 41
Um banco de dados foi instalado em um servidor, mas os usuários externos da rede não conseguem acessá-lo remotamente. Qual a configuração a ser aplicada?

- [x] A porta de comunicação do banco de dados e as permissões.
- [ ] O nome do banco de dados e sua estrutura de tabelas.
- [ ] O tamanho máximo permitido para cada tabela.
- [ ] A formatação e indexação dos registros no banco.

> Por quê: para acesso remoto, a porta do banco precisa estar liberada e o usuário precisa ter permissão de conexão externa.

---

## Questão 42
Uma empresa deseja instalar um banco de dados que suporte alto volume de transações e forneça alta disponibilidade. Qual configuração atende os requisitos descritos no contexto?

- [x] Implementação de replicação e failover.
- [ ] Configuração de senhas fortes para os usuários.
- [ ] Habilitação de logs de transação para auditoria.
- [ ] Definição do esquema de tabelas antes da instalação.

> Por quê: replicação mantém cópias do banco e o failover troca para outra cópia quando a principal cai: isso é alta disponibilidade.

---

## Questão 43
Em sistema de irrigação IoT, o consumo ficou 30% acima do estimado porque o deep-sleep era interrompido por timeouts aleatórios no watchdog. Determine a configuração crítica que impede a otimização energética:

- [ ] Intervalo excessivo de leituras de sensores, mantendo o microcontrolador em ativo por muito tempo.
- [ ] Utilização de bibliotecas de comunicação ineficientes que reiniciam o watchdog a cada pacote.
- [x] Watchdog timer sem modo windowed, que dispara independentemente do estado, interrompendo deep-sleep.
- [ ] Conflito entre interrupções de hardware, fazendo o watchdog não receber sinal de reset a tempo.

> Por quê: um watchdog que dispara sem considerar o estado acorda o microcontrolador no meio do deep-sleep, gastando energia.

---

## Questão 44
Na modelagem de vendas de autopeças, o cálculo do valor total ocorre em toda venda, enquanto aplicar cupom de desconto é opcional. Qual relacionamento deve ligar os casos de uso "Realizar venda" e "Aplicar cupom de desconto"?

- [x] Extensão
- [ ] Associação
- [ ] Generalização
- [ ] Inclusão

> Por quê: aplicar cupom é opcional, então "Aplicar cupom" estende "Realizar venda" (extend). Include seria para algo que sempre acontece.

---

## Questão 45
Na academia, cada ficha de treino é composta por vários exercícios e um mesmo exercício pode fazer parte das fichas de vários alunos. Qual representação das multiplicidades entre FichaTreino e Exercicio atende às regras?

- [x] `FichaTreino * ———— * Exercicio`
- [ ] `FichaTreino * ———— 1 Exercicio`
- [ ] `FichaTreino 1 ———— 1 Exercicio`
- [ ] `FichaTreino 1 ———— * Exercicio`

> Por quê: uma ficha tem vários exercícios e um exercício está em várias fichas: muitos para muitos (* —— *).

---

## Questão 46
A ficha técnica de um sensor indica tensão de alimentação de 3,0 V a 3,6 V, mas a tensão exibida no multímetro nos terminais foi de 5,00 V. Qual diagnóstico descreve a condição operacional do módulo?

- [x] A tensão de alimentação está acima da faixa de operação especificada para o módulo.
- [ ] A tensão de alimentação está abaixo da faixa de operação especificada para o módulo.
- [ ] A tensão de alimentação está dentro da faixa de operação especificada para o módulo.
- [ ] A corrente de alimentação está acima do limite máximo especificado para o módulo.

> Por quê: 5,00 V é maior que o máximo de 3,6 V da ficha técnica: a alimentação está acima da faixa especificada.

---

## Questão 47
Dois sensores iguais foram ligados a uma placa de 3,3 V com cabos de mesmo material e espessura: sensor A a 2m (3,3 V) e sensor B a 40m (2,8 V, desligando sozinho). A tensão menor no sensor B é causada:

- [x] pela resistência do cabo longo, que provoca queda de tensão.
- [ ] pela placa, que fornece menos tensão para o sensor mais distante.
- [ ] pelo ruído elétrico das máquinas, que interfere no cabo mais longo.
- [ ] pela corrente elétrica, que vai sendo gasta ao longo do cabo.

> Por quê: quanto mais longo o cabo, maior a resistência dele e maior a queda de tensão até o sensor.

---

## Questão 48
Um manual de 60 páginas exige sumário automático de dois níveis (capítulos e seções) e numeração iniciando em 1 no primeiro capítulo (sem numerar capa e sumário). Para atender às exigências, a equipe deve:

- [ ] criar tabela com títulos e páginas digitados e quebra de seção após sumário, reiniciando em 1.
- [ ] aplicar Título 1 aos capítulos e Título 2 às seções, sumário automático e quebra de página.
- [x] aplicar Título 1 aos capítulos e Título 2 às seções, sumário automático e quebra de seção, num. 1.
- [ ] aplicar Título 1 aos capítulos e às seções, sumário automático e quebra de seção, reiniciando em 1.

> Por quê: Título 1 e Título 2 geram os dois níveis do sumário automático, e a quebra de seção permite reiniciar a numeração em 1 no primeiro capítulo.

---

## Questão 49
O técnico deve elaborar no editor de texto o documento de implantação do sistema, ilustrando cada passo com a imagem exata da tela do sistema. Para produzir o documento corretamente, o técnico deve:

- [ ] inserir no editor imagens das telas obtidas no site do fornecedor do sistema.
- [ ] fotografar as telas com o celular e enviar as imagens aos técnicos por aplicativo de mensagem.
- [x] usar a captura de tela do sistema operacional em cada passo e inserir as imagens no editor.
- [ ] copiar os textos de cada tela de configuração e colá-los no editor em forma de lista.

> Por quê: a captura de tela feita no próprio sistema em cada passo mostra a imagem exata da tela, inserida direto no documento.

---

## Questão 50
Em uma planilha de manutenção com coluna Status ("Aberto" ou "Fechado"), o supervisor pediu para visualizar na tela apenas chamados "Aberto", sem apagar nenhum registro. Para atender ao pedido, o técnico deve:

- [ ] classificar a planilha em ordem alfabética pela coluna Status.
- [ ] localizar a palavra "Aberto" com o recurso de busca da planilha.
- [x] aplicar um filtro na coluna Status, selecionando a opção "Aberto".
- [ ] destacar com formatação condicional as linhas com o status "Aberto".

> Por quê: o filtro esconde as linhas que não interessam sem apagar nada; é só limpar o filtro para ver tudo de novo.

---

# Fim do Bloco 5!
Confira seu resultado abaixo e siga para o Bloco 6
