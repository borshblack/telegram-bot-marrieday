// index.js (CommonJS)
const { createClient } = require("redis");
const express = require("express");
const TelegramBot = require("node-telegram-bot-api");
const { TELEGRAM_API_TOKEN, REDIS_USER_PASSWORD, PORT = 3001 } = process.env;

async function main() {
  const redisUrl = REDIS_USER_PASSWORD
    ? `redis://:${encodeURIComponent(REDIS_USER_PASSWORD)}@redis:6379`
    : `redis://redis:6379`;

  const cacheService = createClient({ url: redisUrl });
  cacheService.on("error", (err) => console.error("Redis Client Error", err));
  await cacheService.connect();

  // бот создаём после успешного подключения к Redis
  const bot = new TelegramBot(TELEGRAM_API_TOKEN, { polling: true });

  // при получении сообщения добавляем chatId в SET (атомарно, без дублей)
  bot.on("message", async (msg) => {
    const chatId = String(msg.chat.id);
    try {
      await cacheService.watch("chatIds");
      const raw = await cacheService.get("chatIds");
      const arr = raw ? JSON.parse(raw) : [];
      if (!arr.includes(chatId)) {
        arr.push(chatId);
        const multi = cacheService.multi();
        multi.set("chatIds", JSON.stringify(arr));
      }

      console.log("Added chatId:", chatId);
    } catch (err) {
      console.error("Ошибка при добавлении chatId в Redis:", err);
    }
  });

  // API и контроллеры
  const app = express();
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));

  // пример endpoint отправки сообщения всем chatId из SET
  app.post("/tg-send-message", async (req, res) => {
    try {
      const text = req.body.text || "Hello";
      const members = await cacheService.sMembers("chatIds"); // массив строк
      for (const id of members) {
        try {
          await bot.sendMessage(Number(id), text);
        } catch (err) {
          console.warn(`Не удалось отправить сообщение ${id}:`, err.message);
        }
      }
      res.json({ ok: true, sent: members.length });
    } catch (err) {
      console.error(err);
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
