
require("dotenv").config();

const app = require("./app");
const pool = require("./config/database");

const PORT = process.env.PORT || 3000;

// Verificar se o segredo JWT foi configurado
if (!process.env.JWT_SECRET) {
    console.error("Erro: JWT_SECRET não foi configurado no .env");
    process.exit(1);
}

// Iniciar o servidor
const servidor = app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});

// Encerrar o servidor corretamente
process.on("SIGINT", () => {
    console.log("\nEncerrando servidor...");

    servidor.close(async () => {
        await pool.end();
        console.log("Conexão com PostgreSQL encerrada.");
        process.exit(0);
    });
});
