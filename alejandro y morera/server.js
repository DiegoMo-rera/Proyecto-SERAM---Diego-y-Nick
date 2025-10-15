import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import OpenAI from "openai";

// Configuración inicial
dotenv.config();
const app = express();
app.use(cors());
app.use(bodyParser.json());

// Clave API (se toma desde el archivo .env)
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "1234";

// Inicializar cliente de OpenAI
const client = new OpenAI({
  apiKey: OPENAI_API_KEY,
});

// Ruta base de prueba
app.get("/", (req, res) => {
  res.send("✅ SERAM Backend funcionando correctamente");
});

// Ruta principal para procesar los mensajes del chatbot
app.post("/api/chat", async (req, res) => {
  try {
    const { message, profile } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Falta el mensaje del usuario" });
    }

    // Prompt base para el asistente SERAM
    const systemPrompt = `
Eres SERAM, un asistente virtual empático para el bienestar emocional.
Tu misión es acompañar, escuchar y ofrecer orientación emocional de forma tranquila y comprensiva.
Si el usuario es un adulto mayor o tiene modo "calm", usa un tono pausado y amable.
Si detectas palabras de peligro (como suicidio, depresión o desesperación),
recomienda contactar a un familiar o servicios de emergencia, sin alarmar.
    `;

    // Crear la conversación
    const messages = [
      { role: "system", content: systemPrompt },
      { role: "user", content: message },
    ];

    // Llamar a la API de OpenAI
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini", // También puedes usar "gpt-4o" o "gpt-3.5-turbo"
      messages,
      temperature: 0.8,
      max_tokens: 300,
    });

    const reply =
      response.choices?.[0]?.message?.content?.trim() ||
      "Lo siento, no pude generar una respuesta en este momento.";

    // Enviar respuesta al frontend
    res.json({ reply });
  } catch (error) {
    console.error("❌ Error en /api/chat:", error.message);
    res
      .status(500)
      .json({ error: "Error al conectar con el servicio de IA. Intenta más tarde." });
  }
});

// Iniciar el servidor
const PORT = process.env.PORT || 5174;
app.listen(PORT, () => {
  console.log(`🚀 SERAM backend corriendo en http://localhost:${PORT}`);
});
