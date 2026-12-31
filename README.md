# IC Noise Defense

Jogo 3D de defesa de torres com tema de eletrónica, feito em WebGL2 e escrito em português.

Protege o teu **circuito integrado (IC)**: solda componentes na placa e trava os sinais que correm pela pista antes que cheguem ao chip.

## Como jogar

Não precisa de instalação nem de dependências. Abre o `index.html` num browser recente (Chrome, Edge, Firefox ou Safari com suporte para WebGL2).

Também funciona em telemóvel e tablet, com controlos por toque.

## Modos de jogo

| Modo | Descrição |
|---|---|
| **Duelo** | Contra o computador, placa contra placa. Ganha quem mantiver o seu IC a funcionar até ao fim. |
| **Sobrevivência** | Sozinho, com rondas sem fim e recordes. Os sinais ficam cada vez mais fortes. |
| **Laboratório** | Sozinho e livre: carga ilimitada e não perdes. Chamas as rondas quando quiseres. |

O Duelo e a Sobrevivência têm três dificuldades: Fácil, Normal e Difícil. As vitórias e os recordes ficam guardados no browser.

## Regras básicas

- **Montar:** escolhe um componente em baixo e toca na placa verde. Toca num componente já soldado para ver os stats, melhorá-lo ou vendê-lo.
- **Carga:** é o teu dinheiro. Recebes carga a cada 6 segundos, por cada sinal travado e através das pilhas.
- **Enviar sinais:** custa carga, mas aumenta o que recebes por ciclo. No Duelo os sinais atacam o adversário. Na Sobrevivência correm na tua própria pista.
- **Blindados:** o Condensador e o Transformador vencem-nos logo. A maioria dos outros componentes só os trava depois de evoluir.

## Componentes (torres)

Cada componente tem 5 níveis de evolução.

| Tecla | Componente | Função |
|---|---|---|
| 1 | Resistência | Dissipa a energia dos sinais com pulsos de calor. Barata e rápida, ideal para começar. |
| 2 | LED | Lança luz para todos os lados. Funciona melhor no interior das curvas. |
| 3 | Condensador | Acumula carga e descarrega tudo de uma vez, numa explosão que apanha grupos. |
| 4 | Bobina | Abranda todos os sinais que passam no seu campo. |
| 5 | Díodo laser | Feixe preciso que chega a qualquer ponto da placa. Ótimo contra sobretensões. |
| 6 | Transístor | Jato de calor de curto alcance que perfura vários sinais. |
| 7 | Transformador | Arco elétrico que salta de sinal em sinal. |
| 8 | Pilha | Não ataca. Fornece carga extra a cada ciclo. |

## Sinais (inimigos)

| Sinal | Disponível a partir da ronda |
|---|---|
| Eletrões | 1 |
| Sinais AC | 1 |
| Picos | 4 |
| Blindados | 7 |
| Sobretensão | 10 |

A partir da ronda 15 começa a **morte súbita**: as sobretensões ficam cada vez maiores.

## Controlos

| Ação | Rato / teclado | Toque |
|---|---|---|
| Rodar a câmara | Arrastar | Arrastar com um dedo |
| Zoom | Roda do rato | Dois dedos |
| Deslocar a câmara | Botão direito ou Shift + arrastar | Dois dedos |
| Escolher componente | `1` a `8` | Tocar no componente |
| Enviar sinais | `Q` a `T` | Tocar no sinal |
| Pausa | `P` | Botão de pausa |
| Repor a câmara | `0` | — |
| Menu | `Esc` | — |

## Estrutura do projeto

| Ficheiro | Conteúdo |
|---|---|
| `index.html` | Interface, menus, câmara, desenho da cena, som e ciclo do jogo |
| `sim.js` | Simulação: componentes, sinais, rondas, economia e adversário |
| `gfx.js` | Mini motor 3D em WebGL2: malhas instanciadas, sombras e vidro translúcido |
| `parts.js` | Modelos 3D dos componentes |
