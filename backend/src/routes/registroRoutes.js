
const express = require("express");
const router = express.Router();

const registroController = require("../controllers/registroController");
const autenticarUsuario = require("../middlewares/authMiddleware");

// Salvar registro emocional
router.post("/", autenticarUsuario, registroController.cadastrarRegistro);

module.exports = router;
