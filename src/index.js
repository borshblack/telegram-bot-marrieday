const { createClient } = require("redis");
const { TELEGRAM_API_TOKEN, REDIS_USER_PASSWORD, PORT } = process.env;

console.log(REDIS_USER_PASSWORD);

// Express
const express = require("express");

// Controllers
const {
  postTgSendMessageController,
} = require("./controllers/tg-send-message.controller");

const TelegramBot = require("node-telegram-bot-api");
const bot = new TelegramBot(TELEGRAM_API_TOKEN, { polling: true });

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

const chatIds = [];

bot.on("message", (msg) => {
  const chatId = msg.chat.id;
  createClient({
    url: `redis://root:${REDIS_USER_PASSWORD}@redis:6380`,
  })
    .on("error", (err) => console.log("Redis Client Error", err))
    .connect()
    .then((cacheService) => {
      cacheService.set("chatsIds", [
        ...(cacheService.get("chatsId") ?? []),
        chatId,
      ]);
      console.log("chatIds from redis = ", cacheService.get("chatsId"));
      if (!chatIds.includes(chatId)) {
        chatIds.push(chatId);
      }
    });
});

app.post("/tg-send-message", postTgSendMessageController(bot, chatIds));

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
