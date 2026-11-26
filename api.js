const API_KEY = "ede52ba8";
const API_URL = "https://www.omdbapi.com/";


async function buscarFilmes(termo, pagina) {
    const endereco = `${API_URL}?apikey=${API_KEY}&s=${encodeURIComponent(termo)}&page=${pagina}`;
    const resposta = await fetch(endereco);
    const dados = await resposta.json();

    return dados;
}

async function buscarDetalhes(id) {
    const endereco = `${API_URL}?apikey=${API_KEY}&i=${id}&plot=short`;
    const resposta = await fetch(endereco);
    const dados = await resposta.json();

    return dados;
}
