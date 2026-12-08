---
titulo: Variáveis em JavaScript
turma: 2º JD
---

# Variáveis em JavaScript
Caixas com etiqueta para guardar os valores do jogo

---

## Nesta aula você vai
+ Criar variáveis com `let` e `const`
+ Mudar o valor de uma variável
+ Juntar texto e número numa mensagem

---

## Variável é uma caixa com etiqueta
```js
let vidas = 3;
let nome = "Ana";
```

+ `let` cria a caixa
+ `vidas` é a etiqueta (o nome)
+ `3` é o que vai dentro (o valor)

---

## Pergunta
No seu jogo, o jogador começa com 100 moedas. Qual linha cria essa variável?

- [x] `let moedas = 100;`
- [ ] `moedas let = 100;`
- [ ] `let 100 = moedas;`
- [ ] `let moedas == 100;`

> Por quê: primeiro vem `let`, depois o nome, o `=` e o valor. O `==` compara dois valores, não guarda nada.

---

## Mudando o valor
```js
let vidas = 3;
vidas = vidas - 1;
console.log(vidas); // 2
```

+ O `let` aparece só quando a caixa é criada
+ Depois, é só usar o nome e o `=`

---

## Pergunta
A variável `pontos` começa com `10`. Depois rodam `pontos = pontos + 5;` e `pontos = pontos * 2;`. Quanto vale `pontos` no final?

- [x] 30
- [ ] 25
- [ ] 20
- [ ] 15

> Por quê: 10 + 5 = 15, e 15 × 2 = 30. Cada linha usa o valor que a caixa tem naquele momento.

---

## `const`: valor que não muda
```js
const GRAVIDADE = 9.8;
GRAVIDADE = 5; // erro: TypeError
```

+ Use `const` para o que nunca muda no jogo
+ Use `let` para o que muda: vidas, pontos, posição

---

## Pergunta
Qual destes valores do seu jogo deve ser guardado com `const`?

- [x] A largura da tela, que é fixa no jogo todo
- [ ] As vidas, que caem quando o jogador bate
- [ ] Os pontos, que sobem a cada moeda pega
- [ ] A posição x do jogador, que muda ao andar

> Por quê: `const` é para valor que não muda durante o jogo. Vidas, pontos e posição mudam o tempo todo.

---

## Juntando texto e número
```js
let nome = "Ana";
let pontos = 30;
console.log("Jogador " + nome + " fez " + pontos);
// Jogador Ana fez 30
```

+ O `+` gruda os pedaços
+ O espaço precisa estar dentro das aspas

---

## Pergunta
A variável `nivel` vale `2`. O que aparece com `console.log("Fase" + nivel);`?

- [x] `Fase2`
- [ ] `Fase 2`
- [ ] `Fase + 2`
- [ ] `Fasenivel`

> Por quê: o `+` gruda exatamente o que existe. Sem espaço dentro das aspas, sai `Fase2`.

---

## O que vimos
+ `let` cria uma variável que pode mudar
+ `const` guarda um valor fixo
+ `=` guarda, e `+` soma números ou gruda textos

---

# Hora da prática!
Abra o módulo **Prática — Variáveis no jogo** desta trilha
