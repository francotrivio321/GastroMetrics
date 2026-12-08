import nodemailer from "nodemailer";

const tieneCredencialesSMTP =
  Boolean(process.env.SMTP_HOST) &&
  Boolean(process.env.SMTP_USER) &&
  Boolean(process.env.SMTP_PASS);

const transporter = tieneCredencialesSMTP
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 2525,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  : null;

if (transporter) {
  transporter
    .verify()
    .then(() => console.info("Servidor SMTP conectado correctamente"))
    .catch((error) => console.error("Error verificando SMTP:", error.message));
}

export const enviarCorreoSeguro = async (opciones) => {
  if (!transporter) {
    console.warn("SMTP no configurado; se omitió el envío del correo:", opciones.subject);
    return false;
  }
  await transporter.sendMail(opciones);
  return true;
};

export default transporter;
