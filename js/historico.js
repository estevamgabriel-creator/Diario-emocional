// Nome da chave onde o login salvou o token no localStorage.
// Confira em script.js: se for outro nome, troque aqui.
const CHAVE_TOKEN = "token";

const listaRegistros = document.getElementById("listaRegistros");
const filtroData = document.getElementById("filtroData");
const filtroEmocao = document.getElementById("filtroEmocao");
const filtrarBtn = document.getElementById("filtrarBtn");

let todosRegistros = [];

function obterToken() {
    return localStorage.getItem(CHAVE_TOKEN);
}

function irParaLogin() {
    window.location.href = "login.html";
}

// Converte a data do banco para o formato local (ex.: 13/12/2026 20:16)
function formatarData(dataTexto) {
    const data = new Date(dataTexto);
    return data.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

// Devolve a data no formato AAAA-MM-DD (o mesmo do input type="date")
function dataParaFiltro(dataTexto) {
    const d = new Date(dataTexto);
    const ano = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, "0");
    const dia = String(d.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
}

function criarLinha(rotulo, valor) {
    const p = document.createElement("p");
    const forte = document.createElement("strong");
    forte.textContent = rotulo + " ";
    p.appendChild(forte);
    p.appendChild(document.createTextNode(valor));
    return p;
}

function mostrarRegistros(registros) {
    listaRegistros.innerHTML = "";

    if (registros.length === 0) {
        const aviso = document.createElement("p");
        aviso.textContent = "Nenhum registro encontrado.";
        listaRegistros.appendChild(aviso);
        return;
    }

    registros.forEach((registro) => {
        const item = document.createElement("article");

        const titulo = document.createElement("h3");
        titulo.textContent = registro.emocao;
        item.appendChild(titulo);

        item.appendChild(criarLinha("Data:", formatarData(registro.data)));
        item.appendChild(criarLinha("Intensidade:", registro.intensidade + " / 5"));

        if (registro.relato) {
            item.appendChild(criarLinha("Relato:", registro.relato));
        }
        if (registro.observacoes) {
            item.appendChild(criarLinha("Observações:", registro.observacoes));
        }

        listaRegistros.appendChild(item);
    });
}

function aplicarFiltros() {
    const dataEscolhida = filtroData.value;
    const emocaoEscolhida = filtroEmocao.value.toLowerCase();

    const filtrados = todosRegistros.filter((registro) => {
        const bateData = !dataEscolhida || dataParaFiltro(registro.data) === dataEscolhida;
        const bateEmocao = !emocaoEscolhida || registro.emocao.toLowerCase() === emocaoEscolhida;
        return bateData && bateEmocao;
    });

    mostrarRegistros(filtrados);
}

async function carregarHistorico() {
    const token = obterToken();

    if (!token) {
        irParaLogin();
        return;
    }

    try {
        const resposta = await fetch("http://localhost:3000/api/registros", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        // Token inválido ou expirado
        if (resposta.status === 401 || resposta.status === 403) {
            localStorage.removeItem(CHAVE_TOKEN);
            irParaLogin();
            return;
        }

        const dados = await resposta.json();

        if (!resposta.ok) {
            listaRegistros.textContent = dados.mensagem || "Erro ao carregar o histórico.";
            return;
        }

        // Aceita tanto uma lista direta quanto { registros: [...] }
        todosRegistros = Array.isArray(dados) ? dados : (dados.registros || []);

        // Mais recentes primeiro
        todosRegistros.sort((a, b) => new Date(b.data) - new Date(a.data));

        mostrarRegistros(todosRegistros);
    } catch (erro) {
        listaRegistros.textContent = "Não foi possível conectar ao servidor.";
    }
}

filtrarBtn.addEventListener("click", aplicarFiltros);

carregarHistorico();