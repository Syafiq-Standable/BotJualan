const { BOT_NAME } = require('../config');

class HelpCommands {
  getHelp() {
    return `👋 *${BOT_NAME} - Bot Pendataan Penjualan*\n\n` +
           `*PERINTAH YANG TERSEDIA:*\n\n` +
           `📋 *MENU & INFO*\n` +
           `!menu / !help - Tampilkan menu ini\n` +
           `!ping - Cek koneksi bot\n` +
           `!about - Info tentang bot\n\n` +
           `📝 *TAMBAH DATA*\n` +
           `!tambah NAMA | LAYANAN | NO HP | HARGA | TANGGAL | STATUS | VIA\n` +
           `Contoh: !tambah Budi | Service AC | 08123456789 | 150000 | 15/12/2023 | PENDING | WhatsApp\n\n` +
           `📊 *LIHAT DATA*\n` +
           `!data - Semua data\n` +
           `!data hariini - Data hari ini\n` +
           `!data STATUS - Filter by status\n\n` +
           `🔍 *CARI DATA*\n` +
           `!cari [nama/NoHP/layanan]\n` +
           `Contoh: !cari Budi\n\n` +
           `🔄 *UPDATE STATUS*\n` +
           `!status [ID] [STATUS_BARU]\n` +
           `Contoh: !status 1702365600000 LUNAS\n\n` +
           `📈 *STATISTIK*\n` +
           `!statistik - Lihat statistik penjualan\n\n` +
           `📌 *CATATAN:*\n` +
           `• Format tanggal: DD/MM/YYYY\n` +
           `• Status: PENDING, LUNAS, PROSES, BATAL\n` +
           `• Harga: angka saja (contoh: 150000)\n` +
           `• ID: lihat di !data`;
  }
}

module.exports = new HelpCommands();