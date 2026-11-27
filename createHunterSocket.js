const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  jidNormalizedUser
} = require("@whiskeysockets/baileys");
const pino = require("pino");
const { requestHunterPairing } = require("./pairingAuth");
const { createHunterStore } = require("../store/memoryStore");

async function createHunterSocket(options = {}) {
  const {
    authDir = "./hunter_session",
    phoneNumber = "",
    customPairingCode = "",
    browser = ["HUNTER00EXE", "Chrome", "1.0.0"],
    logLevel = "silent",
    useStore = true,
    onMessage,
    onConnectionUpdate,
    onGroupUpdate
  } = options;

  const { state, saveCreds } = await useMultiFileAuthState(authDir);
  const { version } = await fetchLatestBaileysVersion();
  const logger = pino({ level: logLevel });
  const store = useStore ? createHunterStore() : null;

  const sock = makeWASocket({
    version,
    logger,
    printQRInTerminal: false,
    browser,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger)
    },
    getMessage: async (key) => {
      if (store) {
        const msg = store.loadMessage(key.remoteJid, key.id);
        return msg?.message || undefined;
      }
      return undefined;
    }
  });

  if (store) {
    store.bind(sock.ev);
  }

  // Request Pairing Code jika session belum terdaftar
  if (!sock.authState.creds.registered) {
    requestHunterPairing(sock, phoneNumber, customPairingCode).catch((err) => {
      console.error("[HUNTER00EXE] Error Pairing:", err.message);
    });
  }

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect } = update;

    if (typeof onConnectionUpdate === "function") {
      await onConnectionUpdate(update, sock);
    }

    if (connection === "open") {
      const userJid = sock.user?.id ? jidNormalizedUser(sock.user.id) : "Unknown";
      console.log(`[HUNTER00EXE] Connected successfully as ${userJid}`);
    }

    if (connection === "close") {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut;

      console.log(
        `[HUNTER00EXE] Connection closed (code: ${statusCode}). Reconnect: ${shouldReconnect}`
      );

      if (shouldReconnect) {
        await createHunterSocket(options);
      } else {
        console.log("[HUNTER00EXE] Logged out. Hapus folder session untuk melakukan pairing ulang.");
      }
    }
  });

  sock.ev.on("messages.upsert", async (chatUpdate) => {
    if (typeof onMessage === "function") {
      await onMessage(chatUpdate, sock, store);
    }
  });

  if (typeof onGroupUpdate === "function") {
    sock.ev.on("group-participants.update", async (update) => {
      await onGroupUpdate(update, sock);
    });
  }

  sock.hunterStore = store;
  return sock;
}

module.exports = { createHunterSocket };
