---
titulo: Simulado SAEP — Bloco 4
turma: 2º DS
---

# Simulado SAEP — Bloco 4
Questões 31 a 40 · Desenvolvimento de Sistemas

---

## Como funciona
+ São 10 questões no estilo da prova do SAEP
+ Leia o enunciado com calma antes de escolher
+ Errou? A questão não volta: siga para a próxima
+ Conclui o bloco quem acertar 80% ou mais

---

## Questão 31
Um programador desenvolve um sistema IoT para automatizar um robô industrial, que deve detectar obstáculos no trajeto e medir a distância até os objetos para evitar colisões. Qual sensor deverá utilizar?

- [ ] Sensor de umidade
- [ ] Sensor infravermelho
- [ ] Sensor de temperatura
- [x] Sensor ultrassônico

> Por quê: o sensor ultrassônico emite som e mede o tempo do eco, informando a distância até o obstáculo.

---

## Questão 32
Um programador precisa garantir que todas as alterações no código sejam registradas, para acompanhar histórico, reverter modificações e trabalhar colaborativamente sem conflitos. Qual tecnologia deve utilizar?

- [ ] Mercurial
- [ ] CVS
- [x] Git
- [ ] Subversion

> Por quê: Git é o sistema de controle de versão distribuído mais usado: guarda o histórico, permite reverter e trabalhar com branches em equipe.

---

## Questão 33
No desenvolvimento de um sistema para coletar dados de sensores industriais, o programador precisa armazenar temporariamente essas informações antes de enviá-las ao servidor. Qual estrutura de dados deve ser utilizada?

- [ ] Pilha
- [ ] Array
- [ ] Lista
- [x] Fila

> Por quê: dados que chegam e devem sair na mesma ordem (primeiro a entrar, primeiro a sair) são guardados numa fila.

---

## Questão 34
Um analista de banco de dados busca evitar informações duplicadas, reorganizando a estrutura das tabelas, dividindo dados corretamente e reduzindo redundâncias para garantir consistência. Qual método ele deve aplicar?

- [x] Normalização
- [ ] Replicação
- [ ] Indexação
- [ ] Fragmentação

> Por quê: normalização reorganiza as tabelas para eliminar redundância e garantir consistência dos dados.

---

## Questão 35
Um analista de sistemas está coletando informações para documentar funcionalidades e restrições de um novo sistema. Qual conceito representa as condições e restrições que o sistema deve seguir para atender à organização?

- [ ] Modelo de dados
- [ ] Requisitos funcionais
- [ ] Especificação técnica
- [x] Regras de negócio

> Por quê: regras de negócio são as condições e restrições da organização que o sistema precisa respeitar.

---

## Questão 36
Na imagem de diagramas de Venn de JOINs entre Tabela1 e Tabela2, a segunda linha mostra apenas a interseção central destacada. Qual consulta SQL corresponde à representação da segunda linha da imagem?

- [x] `SELECT * FROM Tabela1 t1 INNER JOIN Tabela2 t2 ON t1.id = t2.fk;`
- [ ] `SELECT * FROM Tabela1; SELECT * FROM Tabela2;`
- [ ] `SELECT * FROM Tabela1 t1 LEFT JOIN Tabela2 t2 ON t1.id = t2.fk;`
- [ ] `SELECT * FROM Tabela1 t1 RIGHT JOIN Tabela2 t2 ON t1.id = t2.fk;`

> Por quê: só a interseção destacada significa trazer apenas as linhas que existem nas duas tabelas: INNER JOIN.

---

## Questão 37
Ao projetar um aplicativo de monitoramento de saúde que coleta frequência cardíaca e pressão arterial e envia alertas para médicos em caso de emergência, qual padrão de desempenho deve ser considerado?

- [x] Confiabilidade.
- [ ] Desempenho.
- [ ] Funcionalidade.
- [ ] Usabilidade.

> Por quê: um app que envia alertas de emergência não pode falhar: o padrão crítico é a confiabilidade.

---

## Questão 38
Em um sistema de e-commerce distribuído com falhas de rede intermitentes, é essencial continuar operando com dados eventualmente consistentes. Qual padrão de projeto é adequado para replicação e sincronização?

- [ ] Reator.
- [ ] Repository.
- [x] Observer.
- [ ] Singleton.

> Por quê: o padrão Observer avisa automaticamente os interessados quando um dado muda, o que serve para propagar e sincronizar réplicas.

---

## Questão 39
Uma empresa de energia elétrica precisa garantir que seu novo sistema de controle de distribuição seja altamente confiável e resistente a falhas. Qual tipo de teste verifica se o sistema pode se recuperar de falhas e continuar operando?

- [ ] Teste de usabilidade.
- [x] Teste de resiliência.
- [ ] Teste de desempenho.
- [ ] Teste de segurança.

> Por quê: teste de resiliência provoca falhas de propósito para verificar se o sistema se recupera e continua funcionando.

---

## Questão 40
Uma pequena panificadora precisa criar um cardápio simples e visualmente agradável para seus clientes, contendo nome dos produtos, preços e breve descrição. Qual software pode ser utilizado?

- [ ] Planilhas de Eletrônica.
- [ ] Software de Apresentação.
- [ ] Software de Banco de Dados.
- [x] Processadores de Texto.

> Por quê: um cardápio simples, com texto e boa formatação, é feito num processador de textos.

---

# Fim do Bloco 4!
Confira seu resultado abaixo e siga para o Bloco 5
