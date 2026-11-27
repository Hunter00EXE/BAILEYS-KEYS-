async function followNewsletter(sock, newsletterJid) {
  if (typeof sock.newsletterFollow === "function") {
    return await sock.newsletterFollow(newsletterJid);
  }
  throw new Error("[HUNTER00EXE] Fitur newsletterFollow tidak tersedia pada versi Baileys ini.");
}

async function unfollowNewsletter(sock, newsletterJid) {
  if (typeof sock.newsletterUnfollow === "function") {
    return await sock.newsletterUnfollow(newsletterJid);
  }
  throw new Error("[HUNTER00EXE] Fitur newsletterUnfollow tidak tersedia pada versi Baileys ini.");
}

async function getNewsletterMetadata(sock, type, key) {
  if (typeof sock.newsletterMetadata === "function") {
    return await sock.newsletterMetadata(type, key);
  }
  throw new Error("[HUNTER00EXE] Fitur newsletterMetadata tidak tersedia pada versi Baileys ini.");
}

module.exports = {
  followNewsletter,
  unfollowNewsletter,
  getNewsletterMetadata
};
