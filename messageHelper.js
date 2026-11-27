function extractMessageText(msg) {
  const content = msg?.message;
  if (!content) return "";

  return (
    content.conversation ||
    content.extendedTextMessage?.text ||
    content.imageMessage?.caption ||
    content.videoMessage?.caption ||
    content.documentMessage?.caption ||
    content.buttonsResponseMessage?.selectedButtonId ||
    content.listResponseMessage?.singleSelectReply?.selectedRowId ||
    ""
  );
}

async function replyText(sock, msg, text, mentions = []) {
  const jid = msg.key.remoteJid;
  return await sock.sendMessage(
    jid,
    {
      text,
      mentions
    },
    { quoted: msg }
  );
}

async function sendReaction(sock, msg, emoji) {
  return await sock.sendMessage(msg.key.remoteJid, {
    react: {
      text: emoji,
      key: msg.key
    }
  });
}

module.exports = {
  extractMessageText,
  replyText,
  sendReaction
};
