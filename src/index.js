const { createClient } = require("redis");
const { TELEGRAM_API_TOKEN, REDIS_USER_PASSWORD, PORT } = process.env;

console.log(REDIS_USER_PASSWORD);
// const cacheService = createClient({
//   url: `redis://root:@awesome.redis.server:6380`,
// })
//   .on("error", (err) => console.log("Redis Client Error", err))
//   .connect();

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
  console.log(chatId, chatIds);
  if (!chatIds.includes(chatId)) {
    chatIds.push(chatId);
  }
});

app.post("/tg-send-message", postTgSendMessageController(bot, chatIds));

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
