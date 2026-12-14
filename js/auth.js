// Proteção das páginas internas + logout

function limparSessao() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
}

function irParaLogin() {
    window.location.href = "login.html";
}

// Lê a data de validade (exp) que está dentro do token.
// Serve só para evitar abrir a página com sessão vencida;
// quem realmente valida o token é o servidor.
function tokenExpirado(token) {
    try {
        const parteDados = token.split(".")[1]
            .replace(/-/g, "+")
            .replace(/_/g, "/");
        const dados = JSON.parse(atob(parteDados));

        if (!dados.exp) return false;

        return dados.exp * 1000 < Date.now();
    } catch (erro) {
        return true;
    }
}

function sair() {
    limparSessao();
    irParaLogin();
}

// Verificação ao abrir a página
(function () {
    const token = localStorage.getItem("token");

    if (!token || tokenExpirado(token)) {
        limparSessao();
        irParaLogin();
    }
})();

// Botão de sair (existe só no perfil)
const botaoSair = document.getElementById("SairBtn");

if (botaoSair) {
    botaoSair.addEventListener("click", sair);
}