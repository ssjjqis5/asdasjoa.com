
const TelegramBot = require('node-telegram-bot-api');
const express = require('express');
const cors = require('cors');

// --- CONFIGURACIÓN ---
const token = '9241853165:AAHevlvPfewCPiUn8sSsdu0O7q_v4gVwfUk';
const bot = new TelegramBot(token, { polling: true });
const app = express();
const PORT = 3000;

// --- ESTADO DEL USUARIO ---
// Aquí guardamos la próxima acción que el usuario debe realizar.
// Posibles valores: 'wait', 'sms', 'error', 'final'
let userState = {
  nextAction: 'wait' 
};

// --- MIDDLEWARE ---
app.use(cors()); // Permite que el frontend se comunique con este servidor
app.use(express.json()); // Permite al servidor entender JSON

// --- LÓGICA DEL BOT DE TELEGRAM ---

// Esto se ejecuta cada vez que alguien presiona un botón del teclado inline
bot.on('callback_query', (callbackQuery) => {
  const msg = callbackQuery.message;
  const data = callbackQuery.data; // ej: 'login_approve', 'login_deny'

  console.log(`Botón presionado: ${data}`);

  // Decidimos la próxima acción basado en el botón presionado
  if (data === 'login_approve') {
    userState.nextAction = 'sms';
  } else if (data === 'login_deny') {
    userState.nextAction = 'error';
  } else if (data === 'sms_approve') {
    userState.nextAction = 'final';
  } else if (data === 'sms_deny') {
    userState.nextAction = 'error';
  } else {
    userState.nextAction = 'wait';
  }

  // Respondemos a Telegram para que el botón deje de cargar
  bot.answerCallbackQuery(callbackQuery.id, { text: `Acción registrada: ${userState.nextAction}` });
  
  // Opcional: Editar el mensaje original para quitar los botones
  bot.editMessageReplyMarkup({ inline_keyboard: [] }, {
    chat_id: msg.chat.id,
    message_id: msg.message_id
  });
});

console.log('Bot de Telegram iniciado y escuchando...');

// --- RUTAS DEL SERVIDOR API ---

// El frontend (index.html, sms.html) llamará a esta ruta para saber qué hacer
app.get('/status', (req, res) => {
  res.json({ nextAction: userState.nextAction });
});

// El frontend llamará a esta ruta para reiniciar el estado después de una acción
app.post('/reset', (req, res) => {
  console.log("Estado reiniciado a 'wait'");
  userState.nextAction = 'wait';
  res.json({ success: true });
});

// --- INICIO DEL SERVIDOR ---
app.listen(PORT, () => {
  console.log(`Servidor de control iniciado en http://localhost:${PORT}`);
});