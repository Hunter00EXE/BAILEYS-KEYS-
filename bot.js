const {
  createHunterSocket,
  extractMessageText,
  replyText,
  sendReaction,
  checkWhatsAppNumber,
  getGroupInfo,
  classifyJid
} = require("../index");

async function main() {
  await createHunterSocket({
    authDir: "./hunter_session",
    // Isi nomor WA kamu (contoh: "6281234567890"), atau kosongkan "" agar diminta lewat terminal
    phoneNumber: "",
    // Opsional: isi 8 karakter alfanumerik jika ingin custom pairing code, atau biarkan ""
    customPairingCode: "",
    onMessage: async ({ messages, type }, sock) => {
      if (type !== "notify") return;

      for (const msg of messages) {
        if (!msg.message || msg.key.fromMe) continue;

        const jid = msg.key.remoteJid;
        const text = extractMessageText(msg).trim();
        if (!text) continue;

        const cmd = text.toLowerCase();

        if (cmd === "!ping") {
          await sendReaction(sock, msg, "⚡");
          await replyText(sock, msg, "*HUNTER00EXE* aktif dan berjalan via Pairing Code.");
        } else if (cmd.startsWith("!cek ")) {
          const target = text.slice(5).trim();
          const info = await checkWhatsAppNumber(sock, target);
          await replyText(
            sock,
            msg,
            info?.exists
              ? `Nomor terdaftar di WhatsApp.\nJID: ${info.jid}`
              : "Nomor tidak ditemukan di WhatsApp."
          );
        } else if (cmd === "!infogrup") {
          if (classifyJid(jid) !== "group") {
            await replyText(sock, msg, "Perintah ini hanya bisa digunakan di dalam grup.");
            continue;
          }
          const meta = await getGroupInfo(sock, jid);
          await replyText(
            sock,
            msg,
            `*Info Grup*\nNama: ${meta.subject}\nAnggota: ${meta.participants.length}`
          );
        }
      }
    }
  });
}

main();
