# See these Films

Projeto da atividade de Ajax. A ideia é ter uma barra de pesquisa, digitar o nome de um filme e aparecer uma grade com os filmes encontrados (capa, nome, ano e tipo). Clicando em "Ver detalhes" abre um painel com mais coisas do filme. Embaixo da grade tem os botões Anterior e Próxima pra passar as páginas.

Pra rodar é só abrir o `index.html` no navegador ou pelo link [Projeto See these Films](https://zalone03.github.io/Projeto-See-these-Films/). Não precisa instalar nada.

Arquivos:

```
index.html   estrutura da página
styles.css   visual
api.js       só as chamadas pra API
scripts.js   o resto (pegar o que foi digitado, montar os cards, paginação, abrir o painel)
```

---

## Diário

### Antes de tudo - de onde veio a base

A base eu fiz seguindo um tutorial no YouTube de busca de filmes com a API do OMDb: campo de pesquisa, `fetch` e a lista aparecendo na tela. Depois fui mudando pro que eu queria e precisava pra atividade: separei as chamadas da API num arquivo só delas, troquei a lista por uma grade de cards, coloquei o painel de detalhes, tratei filme sem capa e as mensagens de erro, e deixei os nomes em português pra ficar mais fácil de eu entender. O resto do diário são essas mudanças e o porquê de cada uma.

### Parte 1 - entendendo a API

Comecei lendo a página do OMDb (omdbapi.com). O link que veio na atividade usa `?i=tt3896198`, que busca UM filme pelo código do IMDb. Só que pra uma barra de pesquisa eu não tenho o código, tenho o nome. Lendo a parte "By Search" da documentação vi que existe o parâmetro `s=`, que devolve uma lista. Então fiquei com os dois:

- `s=` pra pesquisa (volta uma lista com Title, Year, imdbID, Type e Poster)
- `i=` pra quando clicar no card e eu quiser os detalhes (Genre, Director, Actors, Plot, imdbRating...)

Testei os links direto no navegador antes de escrever código, pra ver o formato do JSON. Foi aí que percebi duas coisas:

1. Quando não acha nada, a API não dá erro de verdade, ela responde `"Response": "False"` junto com um campo `Error` explicando o motivo. E o `"False"` é uma string, não booleano, por isso no código comparo com `"False"` entre aspas. Separei dois casos: se o `Error` for "Movie not found!" aparece "Nenhum filme encontrado.", qualquer outro (chave inválida, muitos resultados) aparece "Erro da API:" com o texto que a API mandou. Fiz isso porque a chave da atividade voltou "Invalid API key!" e a tela dizia "nenhum filme", o que enganava.
2. Alguns filmes vêm com `"Poster": "N/A"`. Se eu jogar isso direto no `src` da imagem fica um ícone quebrado. Resolvi colocar uma caixa cinza escrita "Sem imagem".

Troquei o `http://` por `https://` no endereço. Funciona igual e evita o navegador reclamar em alguns casos.

### Parte 2 - HTML

Fiz o básico: um `header` com o título e o formulário de busca, um `main` com a mensagem e a grade, e uma `div` do painel que começa escondida.

Usei `form` com botão `type="submit"` em vez de só um botão solto porque assim o Enter já funciona sozinho. Vi isso no MDN na página do elemento form.

Coloquei os `script` no final do body. Assim quando o JS roda, os elementos já existem na página. O `api.js` vem antes do `scripts.js` porque o segundo usa as funções do primeiro.

Nomes: as classes estão em português e com hífen (`card-titulo`, `painel-caixa`), e os ids em camelCase (`campoBusca`) porque são os que eu uso no JS, aí fica parecido com nome de variável.

### Parte 3 - CSS

Organizei de cima pra baixo na mesma ordem que aparece na tela: primeiro o reset e as tags (`*`, `body`, `input`, `button`), depois topo, busca, conteúdo, grade, card, capa, info do card, paginação, painel e por último a classe `escondido`.

A grade usa `grid-template-columns: repeat(auto-fill, minmax(200px, 1fr))`. Peguei isso de um artigo do CSS-Tricks sobre grid. Ela coloca quantos cards couberem na linha, cada um com no mínimo 200px, e sem precisar de media query.

Na capa usei `object-fit: cover` porque os pôsteres não têm todos o mesmo tamanho. Com isso todos ficam com 300px de altura e a imagem corta um pouco em vez de esticar.

O botão "Ver detalhes" ficava em alturas diferentes quando o título tinha duas linhas. Resolvi colocando o card como flex em coluna e `margin-top: auto` no botão, que empurra ele pro fundo.

A classe `.escondido` ficou no final do arquivo de propósito. O `.painel` tem `display: flex` e o `.escondido` tem `display: none`. Como as duas têm o mesmo peso, vale a que vem por último. Se ficasse antes, o painel nunca sumiria.

Visual simples mesmo, cinza com amarelo, fonte Arial.

### Parte 4 - JavaScript

Separei em dois arquivos. No `api.js` ficam só as duas funções que vão na internet. Se um dia trocar de API, mexo só nele.

Usei `fetch` com `async/await`. Ajax é basicamente pedir dados pro servidor sem recarregar a página. Dá pra fazer com `XMLHttpRequest` (o jeito antigo), mas o `fetch` é o que o MDN recomenda hoje e o código fica bem menor. O `await` faz esperar a resposta antes de seguir pra próxima linha, fica mais fácil de ler do que um monte de `.then()`.

`encodeURIComponent` no termo da busca: sem ele, se a pessoa digita "senhor dos anéis" o espaço e o acento podem quebrar o link. Ele converte pra um formato que pode ir na URL.

No `scripts.js` a ordem é:

1. pegar os elementos da página com `getElementById`
2. os valores fixos (`CAPA_VAZIA`, quantos filmes por página, limite de páginas) e as variáveis que mudam (`termoAtual`, `paginaAtual`, `totalPaginas`)
3. funções pequenas de ajuda (mostrar mensagem, limpar a grade, montar a imagem, trocar imagem quebrada)
4. criar card e mostrar a lista
5. paginação
6. a pesquisa
7. o painel de detalhes
8. os eventos (submit, Anterior, Próxima, clique no X, clique fora)

Os cards são montados com template string (as crases) e `innerHTML`, porque dá pra ver o HTML do card do jeito que ele vai ficar. O `article` em si eu crio com `createElement` pra conseguir pegar o botão dele e colocar o evento de clique com o `imdbID` certo.

`evento.preventDefault()` na pesquisa: sem isso o form recarrega a página e some tudo.

`try/catch` em volta das chamadas pra, se a internet cair, aparecer uma mensagem em vez de ficar travado em "Buscando...".

Fechar o painel clicando fora: comparo `evento.target === painel`. Se clicou na parte escura é o próprio painel, se clicou dentro da caixa branca o target é outra coisa e não fecha.

### Parte 5 - paginação e capa quebrada

Testando com "batman" apareceu "651 resultados" mas só 10 cards. Fui ver e a API manda de 10 em 10: o `totalResults` é o total, mas o `Search` só tem a página atual. Pra pegar as outras tem que mandar `page=2`, `page=3`... Na documentação diz que vai de 1 até 100.

Fiz do jeito mais simples que pensei: botão Anterior, o texto "Página 1 de 66" e botão Próxima, embaixo da grade. Pra isso:

- `buscarFilmes` agora recebe a página e coloca `&page=` no link.
- No `scripts.js` criei três variáveis com `let` (porque mudam): o termo pesquisado, a página atual e o total de páginas. Guardo o termo porque quando clica em Próxima o campo pode ter sido mudado, e a página tem que ser da mesma busca.
- Separei a busca em duas funções: `pesquisar` (quando envia o form, volta pra página 1) e `carregarPagina` (que vai na API com o termo e a página que estiverem guardados). Os botões Anterior e Próxima só mudam o número e chamam `carregarPagina` de novo.
- Total de páginas = total de resultados dividido por 10, arredondado pra cima com `Math.ceil` (651 / 10 = 65,1, então 66 páginas). E com `Math.min` não passa de 100, que é o limite da API.
- Na primeira página o Anterior fica desativado (`disabled`) e na última o Próxima. No CSS usei `:disabled` pra deixar cinza.
- `window.scrollTo(0, 0)` volta pro topo quando troca de página, senão a pessoa continua lá embaixo vendo a página nova pelo fim.

A paginação começa com a classe `escondido` e só aparece depois que uma busca dá certo.

A capa quebrada: o filme "Batman v Superman: Dawn of Justice (Ultimate Edition)" tem um link no `Poster`, então não cai no caso do "N/A", mas o link não abre e ficava o ícone quebrado com o nome do filme por cima, bem feio. Toda imagem dispara um evento `error` quando não carrega, então fiz a função `trocarImagemQuebrada`: ela acha a `.capa` dentro do card (ou do painel) e, se der erro, troca a imagem inteira pela mesma caixa cinza "Sem imagem" usando `outerHTML`. Como agora o HTML da caixa cinza é usado em dois lugares, coloquei ele numa constante `CAPA_VAZIA`. Também coloquei fundo cinza na `.capa`, pra enquanto a imagem carrega não ficar um buraco branco.

### Coisas que ficaram de fora

- A API só deixa ir até a página 100, então em buscas com mais de 1000 resultados não dá pra ver todos.
- Busca com 1 ou 2 letras a API responde "Too many results". Aparece em inglês mesmo ("Erro da API: Too many results."), não traduzi cada erro.
- Se a chave parar de funcionar, dá pra pegar outra grátis em omdbapi.com/apikey.aspx (chega por e-mail e precisa clicar no link de ativação). É só trocar o `API_KEY` no `api.js`.

### Onde consultei

- omdbapi.com (parâmetros `s`, `i`, `plot`, `page` e formato da resposta)
- MDN: fetch, async function, try...catch, encodeURIComponent, addEventListener, classList, form
- CSS-Tricks: guia de grid e o `auto-fill` com `minmax`
- MDN: object-fit, Math.ceil, Math.min, evento error da imagem, outerHTML, atributo disabled e :disabled
