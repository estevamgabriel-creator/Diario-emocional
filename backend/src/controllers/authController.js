
const pool = require("../config/database");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// CADASTRAR USUÁRIO
async function cadastrar(req, res) {
    try {
        const { nome, email, senha } = req.body;

        // Verificar se os campos foram preenchidos
        if (!nome || !email || !senha) {
            return res.status(400).json({
                mensagem: "Preencha todos os campos."
            });
        }

        // Verificar se o e-mail já existe
        const usuarioExistente = await pool.query(
            "SELECT id_usuario FROM usuarios WHERE email = $1",
            [email.trim().toLowerCase()]
        );

        if (usuarioExistente.rows.length > 0) {
            return res.status(409).json({
                mensagem: "Este e-mail já está cadastrado."
            });
        }

        // Proteger a senha usando bcrypt
        const senhaHash = await bcrypt.hash(senha, 10);

        // Salvar o usuário no banco
        const resultado = await pool.query(
            `INSERT INTO usuarios (nome, email, senha_hash)
             VALUES ($1, $2, $3)
             RETURNING id_usuario, nome, email`,
            [nome.trim(), email.trim().toLowerCase(), senhaHash]
        );

        return res.status(201).json({
            mensagem: "Usuário cadastrado com sucesso!",
            usuario: resultado.rows[0]
        });

    } catch (erro) {
        console.error("Erro ao cadastrar:", erro.message);

        return res.status(500).json({
            mensagem: "Erro interno ao cadastrar usuário."
        });
    }
}

// REALIZAR LOGIN
async function login(req, res) {
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).json({
                mensagem: "Informe o e-mail e a senha."
            });
        }

        // Procurar usuário pelo e-mail
        const resultado = await pool.query(
            "SELECT * FROM usuarios WHERE email = $1",
            [email.trim().toLowerCase()]
        );

        if (resultado.rows.length === 0) {
            return res.status(401).json({
                mensagem: "E-mail ou senha incorretos."
            });
        }

        const usuario = resultado.rows[0];

        // Comparar senha digitada com a senha protegida
        const senhaCorreta = await bcrypt.compare(
            senha,
            usuario.senha_hash
        );

        if (!senhaCorreta) {
            return res.status(401).json({
                mensagem: "E-mail ou senha incorretos."
            });
        }

        // Criar token de autenticação
        const token = jwt.sign(
            {
                id_usuario: usuario.id_usuario
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        return res.status(200).json({
            mensagem: "Login realizado com sucesso!",
            token,
            usuario: {
                id_usuario: usuario.id_usuario,
                nome: usuario.nome,
                email: usuario.email
            }
        });

    } catch (erro) {
        console.error("Erro no login:", erro.message);

        return res.status(500).json({
            mensagem: "Erro interno ao realizar login."
        });
    }
}

module.exports = {
    cadastrar,
    login
};
