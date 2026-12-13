
require("dotenv").config();

const pool = require("./config/database");

async function testarConexao() {
    try {
        const resultado = await pool.query(
            "SELECT NOW() AS horario"
        );

        console.log("Conexão realizada com sucesso!");
        console.log("Horário:", resultado.rows[0].horario);

    } catch (erro) {
        console.error("Falha na conexão:", erro.message);

    } finally {
        await pool.end();
    }
}

testarConexao();
