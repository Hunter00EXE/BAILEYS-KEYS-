const { jidNormalizedUser, isJidGroup, isJidBroadcast } = require("@whiskeysockets/baileys");

function toUserJid(phoneNumber) {
  const clean = String(phoneNumber).replace(/[^0-9]/g, "");
  return `${clean}@s.whatsapp.net`;
}

async function checkWhatsAppNumber(sock, phoneNumber) {
  const jid = toUserJid(phoneNumber);
  const results = await sock.onWhatsApp(jid);
  return Array.isArray(results) && results.length > 0 ? results[0] : null;
}

async function getProfilePicture(sock, jid, highRes = false) {
  try {
    return await sock.profilePictureUrl(jid, highRes ? "image" : "preview");
  } catch {
    return null;
  }
}

async function getUserStatus(sock, jid) {
  try {
    return await sock.fetchStatus(jid);
  } catch {
    return null;
  }
}

function classifyJid(jid) {
  if (!jid) return "unknown";
  if (isJidGroup(jid)) return "group";
  if (isJidBroadcast(jid)) return "broadcast";
  if (jid.endsWith("@newsletter")) return "newsletter";
  if (jid.endsWith("@lid")) return "lid";
  return "private";
}

module.exports = {
  jidNormalizedUser,
  toUserJid,
  checkWhatsAppNumber,
  getProfilePicture,
  getUserStatus,
  classifyJid
};
