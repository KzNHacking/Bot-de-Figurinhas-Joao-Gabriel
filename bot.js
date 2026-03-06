const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const sharp = require('sharp');

const client = new Client({
    authStrategy: new LocalAuth()
});

client.on('qr', (qr) => {
    console.log("Escaneie o QR Code abaixo:");
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log("Bot conectado ao WhatsApp!");
});

client.on('message', async (msg) => {
    try {

        // verifica comando
        if (msg.body === "/figurinha" && msg.hasMedia) {

            const media = await msg.downloadMedia();

            // verifica se é imagem
            if (!media.mimetype.includes("image")) {
                msg.reply("Envie uma imagem junto com /figurinha");
                return;
            }

            // converte base64 para buffer
            const buffer = Buffer.from(media.data, "base64");

            // cria figurinha
            const stickerBuffer = await sharp(buffer)
                .resize(512, 512, {
                    fit: "contain",
                    background: { r: 0, g: 0, b: 0, alpha: 0 }
                })
                .webp({ quality: 100 })
                .toBuffer();

            const sticker = new MessageMedia(
                "image/webp",
                stickerBuffer.toString("base64")
            );

            // envia figurinha
            await client.sendMessage(msg.from, sticker, {
                sendMediaAsSticker: true,
                stickerAuthor: "Melhor Bot",
                stickerName: "João Gabriel"
            });

        }

    } catch (error) {
        console.log("Erro:", error);
        msg.reply("Erro ao criar figurinha.");
    }
});

client.initialize();