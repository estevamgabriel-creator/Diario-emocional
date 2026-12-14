const express = require("express");
const router = express.Router();

const registroController = require("../controllers/registroController");
const autenticarUsuario = require("../middlewares/authMiddleware");

// Salvar registro emocional
router.post("/", autenticarUsuario, registroController.cadastrarRegistro);

// Listar registros do usuário logado
router.get("/", autenticarUsuario, registroController.listarRegistros);

module.exports = router;