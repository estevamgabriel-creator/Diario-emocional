
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/authRoutes");
const registroRoutes = require("./routes/registroRoutes");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

const limiteLogin = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    message: {
        mensagem: "Muitas tentativas. Tente novamente mais tarde."
    }
});

// Rotas de autenticação
app.use("/api/auth", limiteLogin, authRoutes);

// Rotas de registros emocionais
app.use("/api/registros", registroRoutes);

// Rota inicial
app.get("/", (req, res) => {
    res.json({
        mensagem: "API do Diário Emocional funcionando!"
    });
});

module.exports = app;
