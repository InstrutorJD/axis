---
titulo: Simulado SAEP — Bloco 6
turma: 2º DS
---

# Simulado SAEP — Bloco 6
Questões 51 a 60 · Desenvolvimento de Sistemas

---

## Como funciona
+ São 10 questões no estilo da prova do SAEP
+ Leia o enunciado com calma antes de escolher
+ Errou? A questão não volta: siga para a próxima
+ Conclui o bloco quem acertar 80% ou mais

---

## Questão 51
Uma fila de pedidos estava vazia: chegaram P1, P2 e P3 nessa ordem; a cozinha preparou um pedido; chegou P4; a cozinha preparou mais um pedido. Quais pedidos permanecem na fila, do primeiro ao último a ser preparado?

- [ ] P2 e P4
- [ ] P4 e P3
- [ ] P1 e P2
- [x] P3 e P4

> Por quê: a fila atende o primeiro que chegou: sai P1, chega P4, sai P2. Ficam P3 e depois P4.

---

## Questão 52
Regra: freteGratis <- (valor >= 200 E cadastrado) OU cupomAtivo. Dados (valor, cadastrado, cupom): P1(250, Sim, Não), P2(180, Sim, Sim), P3(200, Não, Não), P4(150, Não, Não). Com base na expressão, quais pedidos recebem frete grátis?

- [x] P1 e P2
- [ ] P1 e P3
- [ ] P1
- [ ] P1, P2 e P3

> Por quê: P1 tem valor ≥ 200 e cadastro; P2 tem cupom ativo. P3 não é cadastrado e P4 não atende nada.

---

## Questão 53
Pseudocódigo: soma<-0; cont<-0; para i de 1 ate 5 leia nota; se nota > 7 entao soma<-soma+nota; cont<-cont+1; fimse; escreva soma/cont. Em um teste foram informadas as notas 8, 5, 7, 4 e 9. Qual valor é exibido?

- [ ] 6,6
- [x] 8,5
- [ ] 3,4
- [ ] 8

> Por quê: só 8 e 9 são maiores que 7 (o 7 não entra). Soma 17 dividido por 2 notas = 8,5.

---

## Questão 54
Um robô móvel que transporta caixas em um armazém precisa parar a 20 cm dos obstáculos, em um ambiente onde há portas de vidro, paletes pintados de preto e forte luz solar. Qual sensor deve ser instalado para detectar obstáculos?

- [x] Sensor ultrassônico
- [ ] Sensor de fim de curso
- [ ] Sensor infravermelho reflexivo
- [ ] Sensor de cor

> Por quê: o ultrassônico detecta vidro e objetos pretos e não sofre com luz solar, que atrapalha o infravermelho.

---

## Questão 55
Para listar todos os clientes e o total gasto em 2026 (inclusive quem não comprou, com total vazio): Consulta I (INNER JOIN + WHERE ano=2026), II (LEFT JOIN + WHERE ano=2026), III (LEFT JOIN + AND ano=2026), IV (RIGHT JOIN). Qual atende?

- [x] Consulta III
- [ ] Consulta II
- [ ] Consulta IV
- [ ] Consulta I

> Por quê: o LEFT JOIN mantém todos os clientes; colocar o filtro do ano no ON (AND ano = 2026) não descarta quem não comprou, como o WHERE faria.

---

## Questão 56
Um microcontrolador monitora vacinas com limite de 8 °C usado em quatro comparações, podendo ser alterado em execução e devendo ser atualizado em um único ponto. A solução adequada é:

- [ ] declarar uma constante de valor 8 e usá-la nas quatro comparações.
- [x] declarar uma variável global de valor 8, acessível em todo o programa.
- [ ] escrever o valor 8 diretamente em cada uma das quatro comparações.
- [ ] solicitar ao operador que informe o valor limite a cada início do programa.

> Por quê: o limite pode mudar em execução, então não pode ser constante; uma variável global é alterada num único ponto e vale para as quatro comparações.

---

## Questão 57
O sistema web fica fora do ar na madrugada e volta sozinho. O procedimento exige registrar a data e hora exatas de cada falha e a mensagem de erro no servidor. Para registrar as informações, o técnico deve:

- [ ] capturar a tela do navegador de um usuário no início do expediente seguinte.
- [ ] reiniciar o servidor e anotar se a mensagem de erro aparece novamente.
- [x] consultar os registros de eventos do sistema operacional do servidor.
- [ ] pedir ao cliente que informe por e-mail o horário aproximado da falha.

> Por quê: os registros de eventos (logs) do servidor guardam data, hora exata e mensagem de cada erro, mesmo de madrugada.

---

## Questão 58
Regras de pedido: começa Aberto; enviado só após Pago; cancelado enquanto não enviado; entregue só após Enviado. Qual conjunto de transições estrutura corretamente o modelo de estados do pedido?

- [ ] `Aberto -> Pago; Pago -> Enviado; Enviado -> Entregue; Aberto -> Cancelado.`
- [ ] `Pago; Pago->Enviado; Enviado->Entregue; Aberto->Cancelado; Pago->Cancelado; Enviado->Cancelado.`
- [x] `Aberto -> Pago; Pago -> Enviado; Enviado -> Entregue; Aberto -> Cancelado; Pago -> Cancelado.`
- [ ] `Aberto -> Pago; Aberto -> Enviado; Enviado -> Entregue; Aberto -> Cancelado; Pago -> Cancelado.`

> Por quê: pedido pode ser cancelado enquanto não foi enviado (Aberto ou Pago) e só é enviado depois de pago. Essa opção tem todas as transições e nenhuma proibida.

---

## Questão 59
Regra de senha: mínimo 8 caracteres e 1 número. Já existem testes para "abc12345" (aceita) e "ab1" (recusada). Qual caso de teste valida exclusivamente a exigência de conter pelo menos um número?

- [ ] Senha "abc", com resultado esperado de senha recusada.
- [x] Senha "abcdefgh", com resultado esperado de senha recusada.
- [ ] Senha "abcdefgh", com resultado esperado de senha aceita.
- [ ] Senha "abcd1234", com resultado esperado de senha aceita.

> Por quê: "abcdefgh" tem 8 caracteres e nenhum número: se for recusada, o teste confirma só a regra do número.

---

## Questão 60
No 4º dia de um sprint de duas semanas (Scrum), o cliente pede uma funcionalidade urgente para avisar quando o pedido estiver pronto. Qual decisão a equipe deve tomar segundo a metodologia Scrum?

- [x] Registrar a solicitação no backlog do produto, para priorização no próximo sprint.
- [ ] Incluir a funcionalidade no sprint atual, deixando de lado a tarefa de teste.
- [ ] Interromper a classe Pedido e programar a nova funcionalidade agora mesmo.
- [ ] Pedir ao cliente que aguarde o fim do aplicativo e registre a solicitação por escrito.

> Por quê: no Scrum, o sprint em andamento não muda; o pedido novo entra no backlog do produto e é priorizado para o próximo sprint.

---

# Fim do Bloco 6!
Você chegou ao fim do simulado SAEP
