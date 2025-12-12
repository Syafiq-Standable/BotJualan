const { makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const path = require('path');
const fs = require("fs");
const qrcode = require("qrcode-terminal");
const pino = require("pino");
const MessageHandler = require('./handlers/messageHandler');

// Buat folder data jika belum ada
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
    console.log('📁 Folder data created');
}

// Buat folder auth jika belum ada
const authDir = path.join(__dirname, '.', 'auth');
if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
    console.log('📁 Folder auth created');
}

async function startSock() {
    const { state, saveCreds } = await useMultiFileAuthState("./auth"); // Naik satu level ke root

    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
        version,
        auth: state,
        logger: pino({ level: "silent" }),
        printQRInTerminal: false,
        browser: ["Chrome", "Windows", "10.0"],
    });

    sock.ev.on("creds.update", saveCreds);

    // ✅ INI YANG PENTING: Inisialisasi MessageHandler
    const messageHandler = new MessageHandler(sock);
    messageHandler.initialize();

    sock.ev.on("connection.update", async (update) => {
        const { connection, lastDisconnect, qr, pairingCode } = update;

        if (qr) {
            console.log("📱 Scan QR untuk login:");
            qrcode.generate(qr, { small: true });
        }

        if (pairingCode) {
            console.log("🔑 Masukkan Pairing Code di WhatsApp:");
            console.log(`👉  ${pairingCode}`);
        }

        if (connection === "open") {
            console.log("✅ Terhubung ke WhatsApp!");
        }

        if (connection === "close") {
            const reason = lastDisconnect?.error?.output?.statusCode;

            if (reason === DisconnectReason.loggedOut) {
                console.log("⚠️ Session invalid → hapus auth dan login ulang");
                return startSock();
            }

            console.log("🔄 Reconnecting...");
            return startSock();
        }
    });

    // ❌ HAPUS handler lama karena sudah dihandle oleh MessageHandler
    // sock.ev.on("messages.upsert", ({ messages }) => {
    //     const m = messages[0];
    //     if (!m.message) return;
    //     console.log("📩 Pesan diterima:", m);
    // });

    return sock;
}

startSock().catch(error => {
    console.error("❌ Failed to start bot:", error);
    process.exit(1);
});

process.on('SIGINT', () => {
    console.log("\n👋 Bot shutting down...");
    process.exit(0);
});