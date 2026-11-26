const formBusca = document.getElementById("formBusca");
const campoBusca = document.getElementById("campoBusca");
const mensagem = document.getElementById("mensagem");
const grade = document.getElementById("grade");
const paginacao = document.getElementById("paginacao");
const botaoAnterior = document.getElementById("botaoAnterior");
const textoPagina = document.getElementById("textoPagina");
const botaoProxima = document.getElementById("botaoProxima");
const painel = document.getElementById("painel");
const painelConteudo = document.getElementById("painelConteudo");
const botaoFechar = document.getElementById("botaoFechar");

const CAPA_VAZIA = `<div class="capa-vazia">Sem imagem</div>`;
const FILMES_POR_PAGINA = 10;
const LIMITE_DE_PAGINAS = 100;

let termoAtual = "";
let paginaAtual = 1;
let totalPaginas = 1;


function mostrarMensagem(texto) {
    mensagem.textContent = texto;
}

function limparGrade() {
    grade.innerHTML = "";
}

function montarImagem(filme) {
    if (filme.Poster === "N/A") {
        return CAPA_VAZIA;
    }

    return `<img class="capa" src="${filme.Poster}" alt="${filme.Title}">`;
}

function trocarImagemQuebrada(area) {
    const imagem = area.querySelector(".capa");

    if (imagem === null) {
        return;
    }

    imagem.addEventListener("error", function () {
        imagem.outerHTML = CAPA_VAZIA;
    });
}


function criarCard(filme) {
    const card = document.createElement("article");
    card.classList.add("card");

    card.innerHTML = `
        ${montarImagem(filme)}
        <div class="card-info">
            <h2 class="card-titulo">${filme.Title}</h2>
            <p class="card-texto">Ano: ${filme.Year}</p>
            <p class="card-texto">Tipo: ${filme.Type}</p>
            <button class="card-botao" type="button">Ver detalhes</button>
        </div>
    `;

    trocarImagemQuebrada(card);

    const botaoDetalhes = card.querySelector(".card-botao");

    botaoDetalhes.addEventListener("click", function () {
        abrirDetalhes(filme.imdbID);
    });

    return card;
}

function mostrarFilmes(lista) {
    limparGrade();

    lista.forEach(function (filme) {
        const card = criarCard(filme);
        grade.appendChild(card);
    });
}


function esconderPaginacao() {
    paginacao.classList.add("escondido");
}

function atualizarPaginacao() {
    textoPagina.textContent = `Página ${paginaAtual} de ${totalPaginas}`;
    botaoAnterior.disabled = paginaAtual === 1;
    botaoProxima.disabled = paginaAtual === totalPaginas;
    paginacao.classList.remove("escondido");
}

function irParaAnterior() {
    paginaAtual = paginaAtual - 1;
    carregarPagina();
}

function irParaProxima() {
    paginaAtual = paginaAtual + 1;
    carregarPagina();
}


async function carregarPagina() {
    limparGrade();
    esconderPaginacao();
    mostrarMensagem("Buscando...");
    window.scrollTo(0, 0);

    try {
        const dados = await buscarFilmes(termoAtual, paginaAtual);

        if (dados.Error === "Movie not found!") {
            mostrarMensagem("Nenhum filme encontrado.");
            return;
        }

        if (dados.Response === "False") {
            mostrarMensagem(`Erro da API: ${dados.Error}`);
            return;
        }

        const total = Number(dados.totalResults);
        totalPaginas = Math.min(Math.ceil(total / FILMES_POR_PAGINA), LIMITE_DE_PAGINAS);

        mostrarMensagem(`${total} resultados para "${termoAtual}"`);
        mostrarFilmes(dados.Search);
        atualizarPaginacao();
    } catch (erro) {
        mostrarMensagem("Erro ao buscar. Verifique sua internet.");
    }
}

function pesquisar(evento) {
    evento.preventDefault();

    const termo = campoBusca.value.trim();

    if (termo === "") {
        mostrarMensagem("Digite o nome de um filme.");
        return;
    }

    termoAtual = termo;
    paginaAtual = 1;
    carregarPagina();
}


async function abrirDetalhes(id) {
    painelConteudo.innerHTML = "<p>Carregando...</p>";
    painel.classList.remove("escondido");

    try {
        const filme = await buscarDetalhes(id);

        painelConteudo.innerHTML = `
            <div class="painel-capa">${montarImagem(filme)}</div>
            <div class="painel-info">
                <h2 class="painel-titulo">${filme.Title} (${filme.Year})</h2>
                <p class="painel-texto"><strong>Gênero:</strong> ${filme.Genre}</p>
                <p class="painel-texto"><strong>Diretor:</strong> ${filme.Director}</p>
                <p class="painel-texto"><strong>Atores:</strong> ${filme.Actors}</p>
                <p class="painel-texto"><strong>Duração:</strong> ${filme.Runtime}</p>
                <p class="painel-texto"><strong>Nota IMDb:</strong> ${filme.imdbRating}</p>
                <p class="painel-texto"><strong>Sinopse:</strong> ${filme.Plot}</p>
            </div>
        `;

        trocarImagemQuebrada(painelConteudo);
    } catch (erro) {
        painelConteudo.innerHTML = "<p>Não foi possível carregar os detalhes.</p>";
    }
}

function fecharPainel() {
    painel.classList.add("escondido");
}


formBusca.addEventListener("submit", pesquisar);

botaoAnterior.addEventListener("click", irParaAnterior);

botaoProxima.addEventListener("click", irParaProxima);

botaoFechar.addEventListener("click", fecharPainel);

painel.addEventListener("click", function (evento) {
    if (evento.target === painel) {
        fecharPainel();
    }
});
