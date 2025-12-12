const { makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const fs = require("fs");
const qrcode = require("qrcode-terminal");
const pino = require("pino");

async function startSimpleBot() {
    console.log('🤖 Starting Simple WhatsApp Bot...\n');
    
    // Cek apakah sudah ada session
    if (!fs.existsSync("./auth")) {
        console.log('❌ No existing session found.');
        console.log('📁 Please run your main bot first to create auth session.');
        process.exit(1);
    }
    
    console.log('📁 Using existing auth session...');
    
    const { state, saveCreds } = await useMultiFileAuthState("./auth");
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
        version,
        auth: state,
        logger: pino({ level: "silent" }),
        printQRInTerminal: false,
        browser: ["Ubuntu", "Chrome", "120.0"],
        // Enable pairing code
        generateHighQualityLinkPreview: true,
        linkPreviewImageThumbnailWidth: 192,
    });

    sock.ev.on("creds.update", saveCreds);

    sock.ev.on("connection.update", async (update) => {
        const { connection, lastDisconnect, qr, pairingCode } = update;

        if (qr) {
            console.log("\n" + "=".repeat(50));
            console.log("📱 SCAN THIS QR CODE:");
            console.log("=".repeat(50) + "\n");
            qrcode.generate(qr, { small: true });
            console.log("\n" + "=".repeat(50));
        }

        if (pairingCode) {
            console.log("\n" + "=".repeat(50));
            console.log("🔑 PAIRING CODE (SAFER - Use this):");
            console.log("=".repeat(50));
            console.log(`\n👉  ${pairingCode}\n`);
            console.log("=".repeat(50));
            console.log("Instructions:");
            console.log("1. Open WhatsApp on your phone");
            console.log("2. Go to Settings → Linked Devices → Link a Device");
            console.log("3. Tap 'Link with Phone Number'");
            console.log("4. Enter this code: " + pairingCode);
            console.log("=".repeat(50) + "\n");
        }

        if (connection === "open") {
            console.log("\n" + "=".repeat(50));
            console.log("✅ CONNECTED TO WHATSAPP!");
            console.log("=".repeat(50));
            console.log("\n🤖 BOT IS READY!");
            console.log("📝 Test with these commands:");
            console.log("   • ping");
            console.log("   • hello");
            console.log("   • menu");
            console.log("   • !help");
            console.log("   • !tambah");
            console.log("=".repeat(50) + "\n");
            
            // Send test message to yourself if needed
            // const selfJid = sock.user.id;
            // await sock.sendMessage(selfJid, { text: "🤖 Bot connected and ready!" });
        }

        if (connection === "close") {
            console.log("❌ Connection closed");
            if (lastDisconnect?.error) {
                console.log("Error:", lastDisconnect.error.message);
            }
            console.log("🔄 Reconnecting in 5 seconds...");
            setTimeout(startSimpleBot, 5000);
        }
    });

    // Simple message handler
    sock.ev.on("messages.upsert", async ({ messages }) => {
        try {
            const m = messages[0];
            
            if (!m?.message || m.key.fromMe) return;
            
            const sender = m.key.remoteJid;
            const pushName = m.pushName || "User";
            
            // Extract message text
            let text = "";
            if (m.message.conversation) {
                text = m.message.conversation;
            } else if (m.message.extendedTextMessage?.text) {
                text = m.message.extendedTextMessage.text;
            } else if (m.message.imageMessage?.caption) {
                text = m.message.imageMessage.caption;
            }
            
            console.log(`\n📩 Message from ${pushName}: "${text}"`);
            
            if (!text.trim()) return;
            
            // Process commands
            const lowerText = text.toLowerCase().trim();
            
            if (lowerText === 'ping') {
                await sock.sendMessage(sender, { text: '🏓 Pong!' });
                console.log('✅ Replied: Pong!');
            }
            else if (lowerText === 'hello' || lowerText === 'halo') {
                await sock.sendMessage(sender, { 
                    text: `👋 Hello ${pushName}! I'm a simple test bot.` 
                });
                console.log('✅ Replied: Hello!');
            }
            else if (lowerText === 'menu' || lowerText === '!menu' || lowerText === '!help') {
                const menu = `📱 *SIMPLE BOT MENU*\n\n` +
                           `ping - Test connection\n` +
                           `hello/halo - Greeting\n` +
                           `menu - This menu\n` +
                           `!tambah - Add sales data\n` +
                           `!data - View data\n\n` +
                           `Bot is working! ✅`;
                await sock.sendMessage(sender, { text: menu });
                console.log('✅ Sent menu');
            }
            else if (lowerText.startsWith('!tambah')) {
                const example = `📝 *ADD SALES DATA*\n\n` +
                              `Format: !tambah NAMA | LAYANAN | NO HP | HARGA | TANGGAL | STATUS | VIA\n` +
                              `Example: !tambah Budi | Service AC | 08123456789 | 150000 | 15/12/2023 | PENDING | WhatsApp\n\n` +
                              `✅ Data format ready!`;
                await sock.sendMessage(sender, { text: example });
                console.log('✅ Sent add example');
            }
            else if (lowerText.startsWith('!data')) {
                await sock.sendMessage(sender, { 
                    text: `📊 *DATA PENJUALAN*\n\n` +
                         `Total data: 0 (test mode)\n` +
                         `This is a simple test bot.\n` +
                         `Use main bot for full features.` 
                });
                console.log('✅ Sent data info');
            }
            else if (lowerText.includes('test') || lowerText.includes('coba')) {
                await sock.sendMessage(sender, { 
                    text: `✅ Bot test successful!\n` +
                         `Connection: OK\n` +
                         `Response: OK\n` +
                         `Type "menu" for commands.` 
                });
                console.log('✅ Replied to test');
            }
            else if (text.startsWith('!')) {
                await sock.sendMessage(sender, { 
                    text: `❓ Unknown command: ${text}\n\n` +
                         `Type "menu" for available commands.` 
                });
                console.log(`❓ Unknown command: ${text}`);
            }
            
        } catch (error) {
            console.error('❌ Error processing message:', error.message);
        }
    });

    // Keep connection alive
    setInterval(() => {
        try {
            sock.sendPresenceUpdate('available');
        } catch (e) {
            // Ignore
        }
    }, 30000);

    // Auto-reconnect every hour to prevent timeout
    setInterval(() => {
        console.log('🔄 Refreshing connection...');
        startSimpleBot();
    }, 3600000); // 1 hour
}

// Error handlers
process.on('uncaughtException', (error) => {
    console.error('⚠️ Uncaught Exception:', error.message);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('⚠️ Unhandled Rejection at:', promise, 'reason:', reason?.message || reason);
});

process.on('SIGINT', () => {
    console.log("\n👋 Bot shutting down...");
    process.exit(0);
});

// Start the bot
startSimpleBot().catch(error => {
    console.error('❌ Failed to start bot:', error);
    console.log('🔄 Restarting in 10 seconds...');
    setTimeout(startSimpleBot, 10000);
});