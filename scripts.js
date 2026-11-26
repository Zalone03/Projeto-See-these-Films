const formBusca = document.getElementById("formBusca");
const campoBusca = document.getElementById("campoBusca");
const mensagem = document.getElementById("mensagem");
const grade = document.getElementById("grade");
const painel = document.getElementById("painel");
const painelConteudo = document.getElementById("painelConteudo");
const botaoFechar = document.getElementById("botaoFechar");


function mostrarMensagem(texto) {
    mensagem.textContent = texto;
}

function limparGrade() {
    grade.innerHTML = "";
}

function montarImagem(filme) {
    if (filme.Poster === "N/A") {
        return `<div class="capa-vazia">Sem imagem</div>`;
    }

    return `<img class="capa" src="${filme.Poster}" alt="${filme.Title}">`;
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


async function pesquisar(evento) {
    evento.preventDefault();

    const termo = campoBusca.value.trim();

    if (termo === "") {
        mostrarMensagem("Digite o nome de um filme.");
        return;
    }

    limparGrade();
    mostrarMensagem("Buscando...");

    try {
        const dados = await buscarFilmes(termo);

        if (dados.Error === "Movie not found!") {
            mostrarMensagem("Nenhum filme encontrado.");
            return;
        }

        if (dados.Response === "False") {
            mostrarMensagem(`Erro da API: ${dados.Error}`);
            return;
        }

        mostrarMensagem(`${dados.totalResults} resultados para "${termo}"`);
        mostrarFilmes(dados.Search);
    } catch (erro) {
        mostrarMensagem("Erro ao buscar. Verifique sua internet.");
    }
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
    } catch (erro) {
        painelConteudo.innerHTML = "<p>Não foi possível carregar os detalhes.</p>";
    }
}

function fecharPainel() {
    painel.classList.add("escondido");
}


formBusca.addEventListener("submit", pesquisar);

botaoFechar.addEventListener("click", fecharPainel);

painel.addEventListener("click", function (evento) {
    if (evento.target === painel) {
        fecharPainel();
    }
});
