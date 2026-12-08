import { enviarCorreoSeguro } from "../utils/mailer.js";

export const enviarConsultaContacto = async (req, res) => {
  try {
    const { nombre, email, asunto, mensaje } = req.body;
    const correoRestaurante = process.env.RESTAURANT_EMAIL || "contacto@restometrics.com";

    // EXTRA US 001: mail de confirmación al remitente + mail con los datos al restaurante
    await Promise.all([
      enviarCorreoSeguro({
        from: '"RestoMetrics" <no-reply@restometrics.com>',
        to: email,
        subject: `Recibimos tu consulta: ${asunto}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto;">
            <h2 style="color: #C2410C;">¡Gracias por escribirnos, ${nombre}!</h2>
            <p>Tu consulta fue registrada correctamente en <b>RestoMetrics</b>. Nuestro equipo te responderá a la brevedad.</p>
            <blockquote style="background: #FAF7F2; border-left: 4px solid #C2410C; padding: 12px;">
              <b>Asunto:</b> ${asunto}<br/>
              <b>Mensaje:</b> ${mensaje}
            </blockquote>
          </div>
        `,
      }),
      enviarCorreoSeguro({
        from: '"RestoMetrics Web" <no-reply@restometrics.com>',
        to: correoRestaurante,
        replyTo: email,
        subject: `Nueva consulta web: ${asunto}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto;">
            <h2 style="color: #1C1917;">Nueva consulta desde la página de Contacto</h2>
            <p><b>Nombre:</b> ${nombre}</p>
            <p><b>Email:</b> ${email}</p>
            <p><b>Asunto:</b> ${asunto}</p>
            <p><b>Mensaje:</b><br/>${mensaje}</p>
          </div>
        `,
      }),
    ]);

    res.status(200).json({
      mensaje: "Consulta enviada con éxito. Te enviamos una confirmación a tu correo",
    });
  } catch (error) {
    console.error("Error al procesar consulta de contacto:", error);
    res.status(500).json({ mensaje: "No pudimos enviar tu consulta en este momento" });
  }
};
