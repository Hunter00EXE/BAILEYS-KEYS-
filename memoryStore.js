function createHunterStore(maxMessagesPerChat = 100) {
  const messages = new Map();
  const contacts = new Map();
  const chats = new Map();

  function saveMessage(msg) {
    const jid = msg?.key?.remoteJid;
    const id = msg?.key?.id;
    if (!jid || !id) return;

    if (!messages.has(jid)) {
      messages.set(jid, new Map());
    }
    const chatMsgs = messages.get(jid);
    chatMsgs.set(id, msg);

    if (chatMsgs.size > maxMessagesPerChat) {
      const oldestKey = chatMsgs.keys().next().value;
      chatMsgs.delete(oldestKey);
    }
  }

  function loadMessage(jid, id) {
    return messages.get(jid)?.get(id) || null;
  }

  function bind(ev) {
    ev.on("messages.upsert", ({ messages: upserted }) => {
      for (const msg of upserted || []) {
        saveMessage(msg);
      }
    });

    ev.on("contacts.upsert", (newContacts) => {
      for (const contact of newContacts || []) {
        if (contact.id) {
          contacts.set(contact.id, { ...contacts.get(contact.id), ...contact });
        }
      }
    });

    ev.on("chats.upsert", (newChats) => {
      for (const chat of newChats || []) {
        if (chat.id) {
          chats.set(chat.id, { ...chats.get(chat.id), ...chat });
        }
      }
    });
  }

  return {
    messages,
    contacts,
    chats,
    saveMessage,
    loadMessage,
    bind
  };
}

module.exports = { createHunterStore };
