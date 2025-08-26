// const path = require("path");
// const redis = require("redis");
// Express
// const express = require("express");
// require("dotenv").config({ path: path.resolve(__dirname, "../configs/.env") });

// Controllers
// const {
//   postTgSendMessageController,
// } = require("./controllers/tg-send-message.controller");

const { TELEGRAM_API_TOKEN, PORT } = process.env;
console.log(TELEGRAM_API_TOKEN, PORT);
// const TelegramBot = require("node-telegram-bot-api");
// const bot = new TelegramBot(TELEGRAM_API_TOKEN, { polling: true });

// const app = express();
// app.use(express.json({ limit: "1mb" }));
// app.use(express.urlencoded({ extended: true }));

// const chatIds = [];

// bot.on("message", (msg) => {
//   const chatId = msg.chat.id;
//   console.log(chatId, chatIds);
//   if (!chatIds.includes(chatId)) {
//     chatIds.push(chatId);
//   }
// });

// app.post("/tg-send-message", postTgSendMessageController(bot, chatIds));

// app.listen(PORT, () => {
//   console.log(`Server started on port ${PORT}`);
// });
