const path = require("path");

// Express
const express = require("express");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

// Controllers
const {
  postTgSendMessageController,
} = require("./controllers/tg-send-message.controller");

const zustand = require("zustand/vanilla");
const chats = zustand.createStore((set) => ({
  chatIds: [],
  setChatIds: (chatIds) => set({ chatIds }),
}));

const { TELEGRAM_BOT_TOKEN, PORT } = process.env;

const TelegramBot = require("node-telegram-bot-api");
const bot = new TelegramBot(TELEGRAM_BOT_TOKEN, { polling: true });

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

bot.on("message", (msg) => {
  const chatId = msg.chat.id;
  const chatIds = chats.getState().chatIds;
  if (!chatIds.includes(chatId)) {
    chats.getState().setChatIds([...chatIds, chatId]);
  }

  app.post(
    "/tg-send-message",
    postTgSendMessageController(bot, chats.getState().chatIds)
  );
});

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
