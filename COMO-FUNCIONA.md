# Como funciona o OrbitalFlux (versão simples)

Guia para entender — e explicar — cada parte do site. Leia na ordem: do mais geral para o mais detalhado.

---

## 1. Em uma frase

É **uma única página HTML** que mostra os oito planetas em 3D, com cards, busca, galeria, comparação, conta
de demonstração e contato. O **CSS** cuida da aparência, o **JavaScript** cuida da interação e a biblioteca
**Three.js** desenha o planeta em 3D.

Não tem React, não tem servidor, não tem instalação: basta abrir o `index.html`.

---

## 2. Como abrir

- **Dois cliques no `index.html`.** Funciona direto do computador (endereço `file://`).
  - O 3D precisa de internet só para baixar o Three.js da CDN. Sem internet, o site mostra uma imagem no lugar
    do 3D e todo o resto continua funcionando.
- **Publicar:** é um site estático. No GitHub Pages, envie a pasta inteira para um repositório e ative
  *Settings → Pages → Deploy from a branch*. No Netlify Drop, arraste a pasta.

---

## 3. Arquivos

```
orbitalflux-simples/
├── index.html          estrutura da página (todas as seções)
├── css/estilo.css      aparência: cores, temas, layout, responsividade
├── js/dados.js         dados dos planetas (NASA) e textos da galeria
├── js/texturas.js      imagens das superfícies dos planetas (para o 3D)
├── js/cena3d.js        o planeta em 3D (Three.js)
├── js/app.js           toda a interação (busca, abas, carrossel, conta...)
├── img/planetas/       imagens dos planetas (cards, destinos, modo sem 3D)
├── img/galeria/        imagens do carrossel
├── fonts/              fontes locais (funcionam sem internet)
├── capturas/           prints da página, gerados nos testes
└── COMO-FUNCIONA.md    este guia
```

Os scripts são carregados **nesta ordem** no fim do `index.html`, e a ordem importa:

```
dados.js  →  texturas.js  →  cena3d.js  →  app.js
(dados)      (imagens 3D)    (motor 3D)     (usa tudo acima)
```

Cada arquivo cria variáveis "globais" que os seguintes usam: `PLANETAS`, `TIPOS`, `SLIDES` (de `dados.js`),
`TEXTURAS` (de `texturas.js`) e `Cena3D` (de `cena3d.js`).

---

## 4. HTML — a estrutura

O `index.html` é dividido em blocos com `id`. O menu usa links como `href="#planetas"`, que fazem a página
rolar até a seção com aquele `id`.

| Bloco | O que tem |
|---|---|
| `<header>` | marca, menu, botão de tema e painel de acessibilidade |
| `#inicio` | título, cartão "Em destaque", o `<canvas>` do 3D, controles e lista de destinos |
| `#planetas` | campo de busca, abas e a grade de cards |
| `#galeria` | carrossel |
| `#comparar` | dois `<select>` e uma tabela |
| `#conta` | abas Entrar/Criar conta e a coleção de favoritos |
| `#contato` | formulário |
| `<footer>` | links, fontes científicas, créditos |
| `<dialog>` | janela de detalhes de um planeta |

Alguns recursos de HTML que vale citar:

- **Tags semânticas** (`header`, `nav`, `main`, `section`, `article`, `footer`): o leitor de tela entende a
  página.
- **`<label for="...">`** em todo campo de formulário: clicar no rótulo foca o campo, e o leitor de tela lê o nome
  dele.
- **`<dialog>`**: janela nativa do navegador. Fecha com Esc e prende o foco lá dentro.
- **`aria-*`**: atributos de acessibilidade. Exemplos: `aria-pressed` (botão ligado ou desligado),
  `aria-selected` (aba ativa), `aria-current` (item atual) e `aria-live` (avisa mudanças ao leitor de tela).
- **`hidden`**: esconde um elemento. O JavaScript liga e desliga esse atributo.

**Ponto importante:** muitas partes começam vazias no HTML (a grade de cards, os slides, as opções da
comparação). O JavaScript as preenche a partir de `dados.js`. Assim, os dados ficam **num lugar só**: para
corrigir um número, basta mudar o `dados.js`.

---

## 5. CSS — a aparência

O `estilo.css` tem cerca de 400 linhas e segue a ordem da página, de cima para baixo (o índice está no topo do
arquivo). Você **não precisa explicar linha por linha**: o arquivo inteiro se apoia em **5 ideias**. Explique as
cinco, cada uma com um exemplo do próprio arquivo, e o resto é repetição delas.

### Ideia 1 — Variáveis de cor (é assim que o tema funciona)

As cores do documento de planejamento (Parte A) viram variáveis:

```css
:root                     { --fundo: #07111f; --texto: #f5f3ed; --destaque: #d9b878; }
:root[data-tema='claro']  { --fundo: #f6f7fa; --texto: #142033; --destaque: #825a24; }
```

Nenhuma regra escreve cor direto: todas usam `var(--texto)`, `var(--fundo)` etc. Ao clicar no botão de tema, o
JavaScript só muda `data-tema="claro"` no `<html>`, as variáveis passam a valer outras cores e o site inteiro
muda. O tamanho da fonte funciona igual: `data-fonte="grande"` aumenta o texto base, e como as medidas usam
`rem` (relativas a esse texto), tudo cresce junto.

### Ideia 2 — Uma regra serve para vários elementos

Todas as "caixas" (cartão em destaque, cards, formulários, painel, janela de detalhes) compartilham **uma única
regra**:

```css
.destaque, .card, .conta-caixa, .formulario-largo, .painel-acessibilidade, .dialogo, .vazio {
  background: var(--superficie);
  border: 1px solid var(--borda);
  border-radius: 16px;
  padding: 1.5rem;
}
```

Com os botões é igual: `.botao` define o formato de pílula, e `.botao-principal`, `.botao-contorno` e
`.botao-texto` só mudam as cores. Isso é **consistência** (heurística de Nielsen), e é também o que deixa o
arquivo curto.

### Ideia 3 — Grid e Flexbox (o layout)

- **Flexbox** organiza em **uma linha**: cabeçalho, botões, controles do 3D, lista de destinos.
- **Grid** organiza em **linhas e colunas**:
  - Seção inicial: `grid-template-areas: 'texto cena' 'destinos destinos'`, ou seja, texto à esquerda, planeta
    à direita e destinos embaixo, ocupando as duas colunas.
  - Cards: `repeat(auto-fill, minmax(16rem, 1fr))`, ou seja, "coloque quantas colunas couberem, cada uma com
    pelo menos 16rem". Por isso a grade se ajusta sozinha a qualquer tela.

### Ideia 4 — Media queries (o celular)

São só **duas** regras `@media`, no fim do arquivo:

- **Até 960 px:** o menu some e aparece o botão ☰.
- **Até 760 px:** a seção inicial vira uma coluna só. As mesmas áreas do Grid são reordenadas
  (`'cena' 'destinos' 'texto'`), então o planeta vem primeiro. Formulários e rodapé também viram uma coluna.

### Ideia 5 — Estados e acessibilidade

O CSS reage ao **estado** que o JavaScript marca no HTML:

```css
.abas button[aria-selected='true']        { border-bottom: 2px solid var(--destaque); font-weight: 600; }
.destinos button[aria-current='true']     { border: 2px solid var(--destaque); font-weight: 600; }
```

Repare que o estado **nunca depende só da cor**: tem traço, borda ou negrito. Além disso:

- `:focus-visible` desenha o contorno dourado de quem navega pelo teclado.
- `.sr` esconde da tela textos que só o leitor de tela precisa ler (o nome dos botões que só têm ícone).
- `.erro::before { content: '⚠ ' }` acrescenta um símbolo às mensagens de erro, além da cor vermelha.
- `.movimento-reduzido` desliga transições para quem prefere menos animação.

### Se o professor apontar uma linha específica

Quase toda linha é uma destas propriedades básicas: `display` (flex/grid), `gap` (espaço entre itens), `padding`
(espaço dentro), `margin` (espaço fora), `border` / `border-radius` (borda e cantos arredondados), `color` /
`background` (sempre com variáveis) e `font-size` (sempre em `rem`). Cada bloco do arquivo tem um comentário
dizendo para que serve.

---

## 6. JavaScript — a interação (`app.js`)

O arquivo é dividido em **blocos numerados** (veja o índice no topo do arquivo). A ideia geral de todos eles:

```js
const botao = document.querySelector('#btn-proximo');   // 1. pega o elemento
botao.addEventListener('click', () => passarPlaneta(1)); // 2. reage ao clique
```

### Exemplo: o que acontece ao clicar em "Saturno" nos destinos

1. O clique chega ao ouvinte da lista (`montarDestinos`). Usamos **delegação de eventos**: um único ouvinte na
   lista, em vez de um por botão.
2. É chamada a função `selecionarPlaneta('saturno')`, que:
   - procura o planeta em `PLANETAS` (de `dados.js`);
   - escreve nome, tipo, resumo e dados no cartão "Em destaque";
   - marca o botão com `aria-current="true"` (o CSS desenha a borda dourada);
   - atualiza o indicador "6 / 8";
   - chama `Cena3D.mostrar('saturno')`, e o 3D troca o planeta;
   - salva a escolha no `localStorage` e conta a visita ("Planetas explorados: 4 de 8").

### Busca e abas

`filtrarCards()` junta os dois filtros:

```js
const tipoOk = filtroTipo === 'todos' || p.tipo === filtroTipo;
const nomeOk = normalizar(p.nome).includes(termo) || normalizar(p.nomeIngles).includes(termo);
```

`normalizar()` tira acentos e deixa tudo em minúsculas, então "jupiter" encontra "Júpiter". Sem resultados,
aparece o estado vazio com o botão "Limpar busca".

As abas seguem o padrão de acessibilidade WAI-ARIA: as setas ← → trocam de aba, e só a aba ativa entra no Tab.

### Carrossel

Todos os slides ficam lado a lado num "trilho". Para mostrar o slide 3, o trilho anda para a esquerda:
`transform: translateX(-200%)`. Há setas, pontos, pausa, avanço automático a cada 6 s e parada quando o
mouse ou o foco estão em cima. Com "reduzir animações", o carrossel começa parado.

### Comparação

`compararPlanetas()` monta a tabela a partir de uma lista de medidas (`MEDIDAS`). A coluna "Relação" divide
o maior valor pelo menor ("Júpiter: 11,2× maior"). A **temperatura é diferente**: como a escala Celsius tem
valores negativos, mostramos a diferença em graus, e não "x vezes".

### Formulários e validação

Cada formulário tem um objeto de **regras**: para cada campo, uma função que devolve a mensagem de erro (ou
nada, se estiver tudo certo).

```js
'cad-senha': (c) => (c.value.length < 8 ? 'A senha precisa ter pelo menos 8 caracteres.' : ''),
```

`validar()` aplica as regras, escreve as mensagens embaixo de cada campo, marca `aria-invalid` e leva o foco
ao primeiro erro. Depois de um erro, o campo é revalidado enquanto a pessoa digita.

### Preferências salvas

Tema, tamanho da fonte, animações, modo sem 3D e o último planeta visto ficam no `localStorage` (uma pequena
memória do navegador). Um script pequeno no `<head>` aplica o tema **antes** de desenhar a página, para não
"piscar".

---

## 7. O planeta em 3D (`cena3d.js`)

Toda cena do Three.js tem os mesmos ingredientes:

| Ingrediente | No código | Para quê |
|---|---|---|
| Renderer | `new THREE.WebGLRenderer({ canvas })` | desenha no `<canvas>` |
| Cena | `new THREE.Scene()` | onde os objetos ficam |
| Câmera | `new THREE.PerspectiveCamera(35, ...)` | o ponto de vista |
| Luzes | `DirectionalLight` (o "Sol") + `AmbientLight` | sem luz, tudo fica preto |
| Objetos | estrelas (`Points`) e o planeta (`Mesh`) | o que aparece |
| Loop | `renderer.setAnimationLoop(animar)` | redesenha ~60 vezes por segundo |

**O planeta é uma esfera com uma imagem colada** (`map`), como embrulhar uma bola com um mapa-múndi. As imagens
estão em `texturas.js`, em formato Base64. Ficam dentro do JavaScript porque, abrindo a página com dois cliques,
o navegador bloqueia o WebGL de ler arquivos de imagem do disco.

Extras:

- **Relevo (Mercúrio e Marte):** um *normal map* é uma imagem que guarda a inclinação do terreno em cada
  ponto. A luz usa essa informação para desenhar as sombras das crateras.
- **Nuvens (Terra):** uma segunda esfera, 1% maior, transparente. A imagem das nuvens controla onde ela é
  visível (`alphaMap`).
- **Atmosfera:** uma esfera um pouco maior com um *shader*, um mini programa que roda na placa de vídeo. Ela
  brilha mais na borda (efeito Fresnel) e só do lado iluminado.
- **Anéis de Saturno:** um disco com furo (`RingGeometry`). Recebe a **sombra do planeta**
  (`castShadow`/`receiveShadow`).
- **Inclinação real do eixo:** o grupo do planeta é girado com o valor de `inclinacaoEixo` de `dados.js`
  (Urano aparece quase deitado, a 97,8°).

**Controles:** os `OrbitControls` do Three.js deixam arrastar para girar e rolar para aproximar, com
**limites** de distância e de inclinação (para ninguém se perder). Os botões e o teclado fazem o mesmo com
`Cena3D.zoom()`, `girar()` e `centralizar()`.

**Desempenho:** o desenho pausa quando a seção inicial sai da tela (`IntersectionObserver`). Ao trocar de
planeta, a memória do anterior é liberada (`dispose()`).

**Quando o 3D não funciona:** o código confere se há WebGL e se o Three.js foi baixado. Se algo falhar, ou se a
pessoa ligar "Desativar o 3D", aparece a imagem do planeta no lugar, com uma mensagem explicando. Nenhuma
informação se perde: tudo está também nos cards.

---

## 8. A conta de demonstração

- **Não há servidor.** As contas ficam no `localStorage` do navegador (chave `of-usuarios`).
- **A senha nunca é guardada.** Guardamos um **hash SHA-256** de *sal + senha*, calculado com a Web Crypto API do
  navegador (`crypto.subtle.digest`). O **sal** é um valor aleatório diferente para cada conta. No login, o hash
  é recalculado e comparado.
- **A coleção** é a lista `favoritos` de cada usuário. O botão "Salvar" pede login, que é justamente a função
  da conta descrita no planejamento.
- **Limitação, dita no próprio site:** é uma demonstração. Quem tem acesso ao navegador pode apagar ou ver os
  dados, e não existe recuperação de senha. Um sistema real precisaria de um servidor.

O contato também é honesto: valida tudo, mas avisa que **nada é enviado**, porque não há servidor.

---

## 9. Acessibilidade (WCAG 2.2) e heurísticas de Nielsen

| Princípio | Como aparece no site |
|---|---|
| **Perceptível** | contraste AA nas duas paletas (ver Parte A do documento), `alt` em todas as imagens, legendas no carrossel, texto além da cor nos estados |
| **Operável** | tudo funciona por teclado (Tab, Enter, Esc, setas), link "Pular para o conteúdo", botões equivalentes ao arrasto do 3D, áreas de toque de 40 a 44 px, carrossel com pausa |
| **Compreensível** | rótulos visíveis, dicas ("pelo menos 8 caracteres"), erros específicos ("As senhas não são iguais"), comportamento igual em todo o site |
| **Robusto** | HTML semântico, atributos ARIA só onde o HTML não basta, alternativa sem WebGL |

| Heurística | Exemplo |
|---|---|
| Visibilidade do estado | "Em destaque", indicador "3 / 8", seção atual marcada no menu, "Carregando a cena 3D…" |
| Correspondência com o mundo real | unidades conhecidas (km, dias, °C), "Terra: 9,8" ao lado da gravidade |
| Controle e liberdade | voltar à posição inicial, pausar o carrossel, desligar o 3D, sair da conta |
| Consistência | mesmos botões, cores e comportamentos em todas as seções |
| Prevenção de erros | limites de zoom, aviso ao comparar o planeta com ele mesmo |
| Reconhecer em vez de lembrar | destinos com nome e imagem, dica dos controles embaixo do 3D |
| Flexibilidade | busca direta, atalhos de teclado, abas |
| Estética minimalista | poucos comandos por tela, muito espaço para o planeta |
| Recuperar-se de erros | mensagens que dizem o que fazer ("crie uma conta na aba ao lado") |
| Ajuda | dicas junto aos controles do 3D ("Arraste para girar…") e nos campos ("pelo menos 8 caracteres") |

---

## 10. Onde está cada requisito do documento (Parte B.2)

| Requisito | Onde está no site |
|---|---|
| 01 Página inicial | `#inicio`: planeta em 3D, título, introdução, botão "Explorar", atalhos (destinos), menu e troca de tema |
| 02 Explorador 3D | canvas com girar/aproximar limitados, anterior/próximo, indicador do selecionado, botões e teclado |
| 03 Cards | `#planetas`: dados, curiosidade, ícones com texto, "Detalhes" (janela) e "Ver em 3D" |
| 04 Busca e abas | busca em português e inglês; abas Todos, Rochosos, Gigantes gasosos e Gigantes de gelo; estado vazio |
| 05 Carrossel | `#galeria`: anterior/próximo, pontos, legenda, pausa; o conteúdo também está nos cards |
| 06 Comparação | `#comparar`: dois planetas, unidades padronizadas, relação e observações |
| 07 Login e coleção | `#conta`: cadastro, login, erros específicos, coleção de favoritos |
| 08 Acessibilidade | painel com tema, fonte, animações e modo sem 3D; teclado; foco; `alt` |
| 09 Contato | `#contato`: validação clara e retorno de sucesso honesto |
| 10 Rodapé | navegação, fontes NASA, créditos e projeto |
| Estados (B.3) | carregando, erro/sem WebGL, sucesso dos formulários, busca vazia |

---

## 11. Testes feitos

Testei o site abrindo o `index.html` direto do disco, no Microsoft Edge, de forma automatizada: **35 verificações,
todas passando, sem erros no console**. Foram conferidos:

- o 3D carregando sem servidor e a navegação entre planetas (botões, lista e teclado);
- a busca (inclusive em inglês), as abas (inclusive pelas setas) e o estado vazio;
- a janela de detalhes (abre e fecha com Esc), o carrossel e a comparação;
- cadastro com erros e válido, login certo e errado, coleção, e senha que não é salva em texto puro;
- contato com erros e válido;
- fonte maior, redução de animações, modo sem 3D, tema claro que se mantém ao recarregar;
- celular (390 × 844): menu e ausência de rolagem horizontal;
- navegador sem WebGL: imagem e mensagem no lugar do 3D.

Os prints estão em `capturas/` e servem para a seção B.5 do relatório.

---

## 12. Perguntas que o professor pode fazer

**Por que não usou React?**
Para esta versão, o objetivo era clareza. HTML, CSS e JavaScript puros mostram diretamente os conceitos da
disciplina, sem build nem dependências. A versão completa do OrbitalFlux usa React.

**De onde vêm as imagens dos planetas?**
São ilustrações procedurais, geradas por código a partir das características reais de cada planeta, pelo motor
gráfico da versão completa do projeto. Não são fotografias, e por isso não há problema de direitos de imagem.

**O que é o `texturas.js` tão grande?**
São as imagens das superfícies em texto Base64. Elas ficam ali para o 3D funcionar mesmo abrindo o arquivo com
dois cliques: nesse caso, o navegador não deixa o WebGL ler imagens soltas do disco.

**A conta é segura?**
É uma demonstração. A senha não é guardada; guardamos só um hash com sal. Mas, sem servidor, os dados ficam no
navegador. Isso está escrito na própria página.

**Como garantiu o contraste?**
As cores vêm das paletas calculadas na Parte A do documento (todas acima de 4,5:1). Os textos sobre imagens têm
fundo opaco, e a "janela" do 3D é escura nos dois temas.

**O que acontece se o computador não tiver 3D?**
O site detecta isso e mostra a imagem do planeta com uma mensagem. Todo o conteúdo continua disponível.

---

## 13. Diferenças em relação à versão completa

A versão completa tem uma jornada narrativa, oito minigames, o Sistema Solar inteiro em 3D com luas, texturas
geradas na hora pela placa de vídeo e pós-processamento. Esta versão mantém a mesma identidade visual e os
mesmos dados, mas foca na **apresentação dos planetas** e em atender aos requisitos com código curto e
comentado.
