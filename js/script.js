const formLogin = document.getElementById("formLogin");

if (formLogin) {
    formLogin.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const senha = document.getElementById("senha").value;

        if (!email || !senha) {
            alert("Preencha todos os campos.");
            return;
        }

        try {
            const resposta = await fetch(
                "http://localhost:3000/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email,
                        senha: senha
                    })
                }
            );

            const dados = await resposta.json();

            if (!resposta.ok) {
                alert(dados.mensagem || "Erro ao realizar login.");
                return;
            }

            // Salvar token e dados do usuário
            localStorage.setItem("token", dados.token);
            localStorage.setItem(
                "usuario",
                JSON.stringify(dados.usuario)
            );

            alert("Login realizado com sucesso!");

            // Ir para o diário
            window.location.href = "diario.html";

        } catch (erro) {
            console.error("Erro no login:", erro);

            alert(
                "Não foi possível conectar ao servidor. Verifique se o backend está funcionando."
            );
        }
    });
}
