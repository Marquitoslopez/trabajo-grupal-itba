const nodemailer = require("nodemailer");

const ASUNTOS_PERMITIDOS = {
  catalogo: "Consulta sobre catálogo",
  pedido: "Consulta sobre un pedido",
  medida: "Consulta sobre medidas",
  showroom: "Consulta sobre showroom",
  otro: "Otra consulta",
};

const esEmailValido = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const escaparTexto = (valor) => {
  return String(valor || "")
    .replace(/[\r\n]+/g, " ")
    .trim();
};

const enviarMensajeContacto = async (req, res) => {
  try {
    const { name, email, phone, subject, message, privacy } = req.body || {};

    const nombre = escaparTexto(name);
    const correo = escaparTexto(email).toLowerCase();
    const telefono = escaparTexto(phone);
    const asunto = escaparTexto(subject);
    const mensaje = String(message || "").trim();

    // Validaciones del lado del servidor.
    if (!nombre || nombre.length < 3 || nombre.length > 100) {
      return res.status(400).json({
        error: "Ingresá un nombre válido.",
      });
    }

    if (!esEmailValido(correo) || correo.length > 254) {
      return res.status(400).json({
        error: "Ingresá una dirección de correo válida.",
      });
    }

    if (telefono.length > 30) {
      return res.status(400).json({
        error: "El teléfono ingresado es demasiado largo.",
      });
    }

    if (!Object.prototype.hasOwnProperty.call(ASUNTOS_PERMITIDOS, asunto)) {
      return res.status(400).json({
        error: "Seleccioná un asunto válido.",
      });
    }

    if (mensaje.length < 10 || mensaje.length > 3000) {
      return res.status(400).json({
        error: "El mensaje debe tener entre 10 y 3000 caracteres.",
      });
    }

    if (privacy !== true) {
      return res.status(400).json({
        error: "Debés aceptar la política de privacidad.",
      });
    }

    // Verificar configuración del servicio de correo.
    const { EMAIL_USER, EMAIL_APP_PASSWORD, CONTACT_TO } = process.env;

    if (!EMAIL_USER || !EMAIL_APP_PASSWORD || !CONTACT_TO) {
      console.error("Falta configurar el servicio de correo de contacto.");

      return res.status(503).json({
        error: "El servicio de contacto no está disponible en este momento.",
      });
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: EMAIL_USER,
        pass: EMAIL_APP_PASSWORD,
      },
    });

    const contenido = [
      "Nuevo mensaje desde el formulario de contacto de Hermanos Jota",
      "",
      `Nombre: ${nombre}`,
      `Correo electrónico: ${correo}`,
      `Teléfono: ${telefono || "No informado"}`,
      `Asunto: ${ASUNTOS_PERMITIDOS[asunto]}`,
      "",
      "Mensaje:",
      mensaje,
    ].join("\n");

    await transporter.sendMail({
      from: `"Hermanos Jota" <${EMAIL_USER}>`,
      to: CONTACT_TO,
      replyTo: correo,
      subject: `Formulario de contacto: ${ASUNTOS_PERMITIDOS[asunto]}`,
      text: contenido,
    });

    return res.status(200).json({
      message: "Tu mensaje fue enviado correctamente.",
    });
  } catch (error) {
    console.error("Error al enviar mensaje de contacto:", {
      message: error.message,
      code: error.code,
      command: error.command,
      responseCode: error.responseCode,
    });

    return res.status(500).json({
      error: "No se pudo enviar el mensaje. Intentá nuevamente más tarde.",
    });
  }
};

module.exports = {
  enviarMensajeContacto,
};
