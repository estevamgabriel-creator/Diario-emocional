const pool = require("../config/database");

// CADASTRAR REGISTRO EMOCIONAL
async function cadastrarRegistro(req, res) {
    try {
        const {
            data,
            emocao,
            intensidade,
            relato,
            observacoes
        } = req.body;

        if (!data || !emocao || !intensidade || !relato) {
            return res.status(400).json({
                mensagem: "Preencha todos os campos obrigatórios."
            });
        }

        const emocaoValida = [
            "feliz", "triste", "ansioso", "raiva",
            "calmo", "animado", "preocupado",
            "confuso", "medo"
        ];

        if (!emocaoValida.includes(emocao)) {
            return res.status(400).json({
                mensagem: "Emoção inválida."
            });
        }

        const nivel = Number(intensidade);

        if (!Number.isInteger(nivel) || nivel < 1 || nivel > 5) {
            return res.status(400).json({
                mensagem: "A intensidade deve ser entre 1 e 5."
            });
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
            return res.status(400).json({
                mensagem: "Data inválida."
            });
        }

        if (relato.length > 2000 || (observacoes && observacoes.length > 1000)) {
            return res.status(400).json({
                mensagem: "O texto ultrapassou o limite permitido."
            });
        }

        // A data escolhida pelo usuário + a hora atual do servidor
        const resultado = await pool.query(
            `INSERT INTO registros_emocionais
            (id_usuario, emocao, intensidade, "data", relato, observacoes)
            VALUES ($1, $2, $3, $4::date + localtime, $5, $6)
            RETURNING id_registros, id_usuario, emocao, intensidade,
            "data", relato, observacoes`,
            [
                req.usuario.id_usuario,
                emocao,
                nivel,
                data,
                relato.trim(),
                observacoes ? observacoes.trim() : null
            ]
        );

        return res.status(201).json({
            mensagem: "Registro emocional salvo com sucesso!",
            registro: resultado.rows[0]
        });

    } catch (erro) {
        console.error("Erro ao salvar registro:", erro.message);

        return res.status(500).json({
            mensagem: "Erro interno ao salvar o registro emocional."
        });
    }
}

// LISTAR OS REGISTROS DO USUÁRIO LOGADO
async function listarRegistros(req, res) {
    try {
        const resultado = await pool.query(
            `SELECT id_registros, emocao, intensidade, "data", relato, observacoes
             FROM registros_emocionais
             WHERE id_usuario = $1
             ORDER BY "data" DESC, id_registros DESC`,
            [req.usuario.id_usuario]
        );

        return res.status(200).json(resultado.rows);

    } catch (erro) {
        console.error("Erro ao listar registros:", erro.message);

        return res.status(500).json({
            mensagem: "Erro interno ao listar os registros."
        });
    }
}

module.exports = { cadastrarRegistro, listarRegistros };