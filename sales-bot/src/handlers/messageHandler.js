const qrcode = require('qrcode-terminal');

class MessageHandler {
  constructor(sock) {
    this.sock = sock;
    this.commandHandler = require('./commandHandler');
  }

  initialize() {
    console.log('🤖 MessageHandler initialized');
    
    // Handle QR code
    this.sock.ev.on('connection.update', (update) => {
      const { connection, qr } = update;
      
      if (qr) {
        console.log('\n📱 SCAN QR CODE:');
        qrcode.generate(qr, { small: true });
      }
      
      if (connection === 'open') {
        console.log('✅ WhatsApp Connected!');
        this.showWelcomeMessage();
      }
    });
    
    // Message handler
    this.sock.ev.on('messages.upsert', async (m) => {
      try {
        console.log('\n📩 RAW MESSAGE EVENT:', m.type);
        
        const msg = m.messages[0];
        if (!msg?.message || msg.key.fromMe) return;
        
        // Simple text extraction
        let text = '';
        if (msg.message.conversation) {
          text = msg.message.conversation;
        } else if (msg.message.extendedTextMessage?.text) {
          text = msg.message.extendedTextMessage.text;
        } else if (msg.message.imageMessage?.caption) {
          text = msg.message.imageMessage.caption;
        }
        
        console.log(`📝 From: ${msg.pushName || 'Unknown'}`);
        console.log(`💬 Text: "${text}"`);
        console.log(`👤 JID: ${msg.key.remoteJid}`);
        
        if (text.trim()) {
          await this.processMessage(text.trim(), msg.key.remoteJid, msg.pushName);
        }
        
      } catch (error) {
        console.error('❌ Error in message handler:', error.message);
      }
    });
  }

  async processMessage(text, jid, pushName) {
    try {
      console.log(`🔄 Processing: "${text}" from ${pushName}`);
      
      // Check if it's a command
      if (text.startsWith('!') || text.startsWith('/')) {
        const response = await this.commandHandler.handleMessage(text, jid);
        
        if (response) {
          console.log(`📤 Sending response: ${response.substring(0, 100)}...`);
          await this.sock.sendMessage(jid, { text: response });
          console.log('✅ Response sent!');
        }
      } else {
        // Auto reply for non-commands
        if (text.toLowerCase().includes('halo') || text.toLowerCase().includes('hello')) {
          await this.sock.sendMessage(jid, { 
            text: `Halo ${pushName}! 👋\nKetik !menu untuk melihat perintah yang tersedia.` 
          });
        }
      }
      
    } catch (error) {
      console.error('❌ Error processing message:', error);
      try {
        await this.sock.sendMessage(jid, { 
          text: '❌ Terjadi kesalahan. Silakan coba lagi.' 
        });
      } catch (sendError) {
        console.error('Failed to send error message:', sendError);
      }
    }
  }

  showWelcomeMessage() {
    console.log('\n' + '='.repeat(50));
    console.log('🤖 SALES BOT READY TO USE!');
    console.log('='.repeat(50));
    console.log('Test dengan mengirim:');
    console.log('• "ping"');
    console.log('• "!menu"');
    console.log('• "!help"');
    console.log('• "!tambah Budi | Service | 08123 | 100000 | 12/12/2023 | PENDING | WA"');
    console.log('='.repeat(50) + '\n');
  }
}

module.exports = MessageHandler;