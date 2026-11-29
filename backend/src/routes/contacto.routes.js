const express = require("express");
const { enviarMensajeContacto } = require("../controllers/contacto.controller");

const router = express.Router();

router.post("/", enviarMensajeContacto);

module.exports = router;
