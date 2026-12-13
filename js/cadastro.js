
const formCadastro = document.getElementById("formCadastro");

if (formCadastro) {
    formCadastro.addEventListener("submit", async function(event) {
        event.preventDefault();

        // Capturar os valores dos campos
        const nome = document.getElementById("nome").value.trim();
        const email = document.getElementById("email").value.trim();
        const senha = document.getElementById("senha").value;
        const confirmarSenha = document.getElementById("confirmarSenha").value;

        // Validar campos vazios
        if (!nome || !email || !senha || !confirmarSenha) {
            alert("Por favor, preencha todos os campos.");
            return;
        }

        // Validar se as senhas são iguais
        if (senha !== confirmarSenha) {
            alert("As senhas não coincidem.");
            return;
        }

        // Validar tamanho da senha
        if (senha.length < 8) {
            alert("A senha deve ter pelo menos 8 caracteres.");
            return;
        }

        try {
            // Enviar os dados para o backend
            const resposta = await fetch(
                "http://localhost:3000/api/auth/cadastro",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        nome: nome,
                        email: email,
                        senha: senha
                    })
                }
            );

            const dados = await resposta.json();

            // Verificar se ocorreu algum erro
            if (!resposta.ok) {
                alert(dados.mensagem || "Não foi possível realizar o cadastro.");
                return;
            }

            // Cadastro realizado
            alert(dados.mensagem || "Cadastro realizado com sucesso!");

            // Limpar os campos
            formCadastro.reset();

            // Redirecionar para a página de login
            window.location.href = "login.html";

        } catch (erro) {
            console.error("Erro ao realizar cadastro:", erro);

            alert(
                "Não foi possível conectar ao servidor. Verifique se o backend está funcionando."
            );
        }
    });
}
