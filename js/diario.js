
const formEmocao = document.getElementById("formEmocao");

if (formEmocao) {

    formEmocao.addEventListener("submit", async function(event) {
        event.preventDefault();

        const token = localStorage.getItem("token");

        if (!token) {
            alert("Você precisa fazer login para salvar um registro.");

            window.location.href = "login.html";
            return;
        }

        const data = document.getElementById("data").value;
        const emocao = document.getElementById("emocao").value;
        const intensidade = document.getElementById("intensidade").value;
        const relato = document.getElementById("relato").value.trim();
        const observacoes = document.getElementById("observacoes").value.trim();

        if (!data || !emocao || !intensidade || !relato) {
            alert("Preencha todos os campos obrigatórios.");
            return;
        }

        try {
            const resposta = await fetch(
                "http://localhost:3000/api/registros",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },

                    body: JSON.stringify({
                        data,
                        emocao,
                        intensidade,
                        relato,
                        observacoes
                    })
                }
            );

            const dados = await resposta.json();

            if (resposta.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("usuario");

                alert("Sua sessão expirou. Faça login novamente.");

                window.location.href = "login.html";
                return;
            }

            if (!resposta.ok) {
                alert(dados.mensagem || "Não foi possível salvar o registro.");
                return;
            }

            alert(dados.mensagem);

            formEmocao.reset();

        } catch (erro) {
            console.error("Erro ao salvar registro:", erro);

            alert(
                "Não foi possível conectar ao servidor. Verifique se o backend está funcionando."
            );
        }
    });
}
