async function getGroupInfo(sock, groupJid) {
  return await sock.groupMetadata(groupJid);
}

async function updateGroupMembers(sock, groupJid, participants, action = "add") {
  // action: "add" | "remove" | "promote" | "demote"
  const normalized = participants.map((p) =>
    p.includes("@") ? p : `${String(p).replace(/[^0-9]/g, "")}@s.whatsapp.net`
  );
  return await sock.groupParticipantsUpdate(groupJid, normalized, action);
}

async function getGroupInviteLink(sock, groupJid) {
  const code = await sock.groupInviteCode(groupJid);
  return `https://chat.whatsapp.com/${code}`;
}

async function revokeGroupInviteLink(sock, groupJid) {
  const code = await sock.groupRevokeInvite(groupJid);
  return `https://chat.whatsapp.com/${code}`;
}

async function setGroupSubject(sock, groupJid, subject) {
  return await sock.groupUpdateSubject(groupJid, subject);
}

async function setGroupDescription(sock, groupJid, description) {
  return await sock.groupUpdateDescription(groupJid, description);
}

module.exports = {
  getGroupInfo,
  updateGroupMembers,
  getGroupInviteLink,
  revokeGroupInviteLink,
  setGroupSubject,
  setGroupDescription
};
