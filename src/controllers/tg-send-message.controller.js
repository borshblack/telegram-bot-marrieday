const fs = require("fs");
const path = require("path");

const buildMessage = ({
  fio,
  socialLink,
  phone,
  allergies,
  requiresAlhcohol,
  isCome,
}) => {
  const lines = [];
  lines.push(`<b><u>Кажеться у нас тут новый гость!!!</u></b>\n\n`);
  if (fio) lines.push(`<b>ФИО</b>: ${fio}`);
  if (socialLink)
    lines.push(
      `<b>Ссылка на соц.сеть</b>: ${
        socialLink
          ? `<a href="${socialLink}"}>${socialLink}</a>`
          : "гость не указал"
      }`
    );
  if (phone)
    lines.push(`<b>Телефон</b>: <a href="phone:${phone}">${phone}</a>`);
  if (allergies) lines.push(`<b>Аллергии</b>: ${allergies}`);
  if (requiresAlhcohol)
    lines.push(`<b>Нужен ли алкоголь</b>: ${requiresAlhcohol}`);
  if (isCome)
    lines.push(`<b>Сможет прийти</b>: ${isCome ? "Приду" : "Не приду"}`);

  return lines.join("\n");
};

const postTgSendMessageController = (bot, chatIds) => async (req, res) => {
  console.log(req.body);
  const message = buildMessage(req.body);
  console.log(
    __dirname,
    path.resolve(__dirname, "../../public", "images/guest.webp")
  );
  try {
    console.log("chatIds = ", chatIds);
    chatIds.forEach((chatId) => {
      bot.sendPhoto(
        chatId,
        fs.createReadStream(
          path.resolve(__dirname, "../../public", "images/image.png")
        ),
        {
          parse_mode: "HTML",
          caption: message,
        }
      );
    });
  } catch {
    console.log(e, req.body);
  }
  res.send("ok");
};

module.exports = {
  postTgSendMessageController,
};
