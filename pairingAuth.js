const readline = require("readline");

function normalizePhoneNumber(rawNumber) {
  if (!rawNumber) return "";
  return String(rawNumber).replace(/[^0-9]/g, "");
}

function askPhoneNumberInteractive(promptText = "[HUNTER00EXE] Masukkan nomor WA (contoh 6281234567890): ") {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise((resolve) => {
    rl.question(promptText, (answer) => {
      rl.close();
      resolve(normalizePhoneNumber(answer));
    });
  });
}

async function requestHunterPairing(sock, phoneNumber, customCode) {
  let cleanNumber = normalizePhoneNumber(phoneNumber);

  if (!cleanNumber) {
    cleanNumber = await askPhoneNumberInteractive();
  }

  if (!cleanNumber || cleanNumber.length < 8) {
    throw new Error(
      "[HUNTER00EXE] Nomor WhatsApp tidak valid. Gunakan format kode negara, contoh: 6281234567890"
    );
  }

  // Jeda singkat memastikan handshake socket siap sebelum meminta kode
  await new Promise((resolve) => setTimeout(resolve, 1500));

  let formattedCustom = undefined;
  if (customCode) {
    const cleanCustom = String(customCode).replace(/[^A-Za-z0-9]/g, "").toUpperCase();
    if (cleanCustom.length === 8) {
      formattedCustom = cleanCustom;
    }
  }

  const rawCode = formattedCustom
    ? await sock.requestPairingCode(cleanNumber, formattedCustom)
    : await sock.requestPairingCode(cleanNumber);

  const displayCode = rawCode?.match(/.{1,4}/g)?.join("-") || rawCode;

  console.log("\n==================================================");
  console.log(`  HUNTER00EXE PAIRING CODE : ${displayCode}`);
  console.log(`  Target Number            : +${cleanNumber}`);
  console.log("==================================================\n");

  return rawCode;
}

module.exports = {
  normalizePhoneNumber,
  askPhoneNumberInteractive,
  requestHunterPairing
};
