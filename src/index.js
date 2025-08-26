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
  const responseChatId = msg.chat.id;
  try {
    createClient({
      url: `redis://:${REDIS_USER_PASSWORD}@redis:6379`,
    })
      .on("error", (err) => console.log("Redis Client Error", err))
      .connect()
      .then((cacheService) =>
        cacheService.get("chatIds").then((cachedChatIds) => ({
          cacheService,
          cachedChatIds: JSON.parse(cachedChatIds),
        }))
      )
      .then(({ cacheService, chatIds: cachedChatIds }) => {
        console.log(cacheService, cachedChatIds, [
          ...(cachedChatIds ?? []),
          responseChatId,
        ]);
        cacheService.set(
          "chatIds",
          JSON.stringify([...(cachedChatIds ?? []), responseChatId])
        );
      });
  } catch (e) {
    console.log(`Error = `, e);
  }
});

app.post("/tg-send-message", postTgSendMessageController(bot, chatIds));

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
