const path = require('path');
const salesDB = require(path.join(__dirname, '..', 'database', 'salesDatabase'));

console.log('🔄 LOADING CommandHandler v2.0');

class CommandHandler {
  async handleMessage(message, sender) {
    console.log(`\n🎯 RAW COMMAND: "${message}"`);
    
    // METHOD YANG PASTI BEKERJA
    const msg = message.trim();
    console.log(`📏 Length: ${msg.length}, First char: "${msg[0]}" (code: ${msg.charCodeAt(0)})`);
    
    // Cara 100% pasti - hapus karakter pertama jika bukan huruf
    let cleanMsg = msg;

    // Jika dimulai dengan ~ atau /
    if (cleanMsg.startsWith(',') || cleanMsg.startsWith('/')) {
      console.log('🔍 Removing prefix...');
      cleanMsg = cleanMsg.substring(1).trim();
    }
    
    console.log(`🔧 AFTER CLEAN: "${cleanMsg}"`);
    
    // Split
    const parts = cleanMsg.split(/\s+/);
    const command = parts[0] ? parts[0].toLowerCase() : '';
    const args = parts.slice(1);
    
    console.log(`📊 FINAL - Command: "${command}", Args:`, args);
    
    // DEBUG: Tampilkan semua kemungkinan
    console.log('🔬 DEBUG COMPARISON:');
    console.log(`  command === 'menu'? ${command === 'menu'}`);
    console.log(`  command === 'ping'? ${command === 'ping'}`);
    console.log(`  command === 'test'? ${command === 'test'}`);
    
    // SIMPLE IF-ELSE DULU (jangan pakai switch)
    if (command === 'ping') {
      console.log('✅ HANDLING: ping');
      return '🏓 Pong! Bot aktif!';
    }
    
    if (command === 'menu' || command === 'help') {
      console.log('✅ HANDLING: menu/help');
      return this.getMenu();
    }
    
    if (command === 'test') {
      console.log('✅ HANDLING: test');
      return '✅ Bot berfungsi! Coba !menu untuk perintah lengkap.';
    }
    
    if (command === 'data' || command === 'list') {
      console.log('✅ HANDLING: data/list');
      return await this.handleData();
    }
    
    if (command === 'tambah' || command === 'add') {
      console.log('✅ HANDLING: tambah/add');
      return await this.handleAdd(args.join(' '));
    }
    
    console.log(`❌ UNKNOWN COMMAND: "${command}"`);
    return `❌ Command "${command}" tidak dikenali.\n\n` + this.getMenu();
  }
  
  getMenu() {
    return `📱 *MENU BOT PENJUALAN*\n\n` +
           `/ping - Test koneksi\n` +
           `/menu / /help - Menu ini\n` +
           `/tambah - Tambah data penjualan\n` +
           `/data - Lihat semua data\n` +
           `/search <query> - Cari data\n` +
           `/stats - Lihat statistik\n` +
           `/update <id> <status> - Update status\n\n` +
           `*Contoh:*\n` +
           `/tambah Budi | Service AC | 08123456789 | 150000 | 15/12/2023 | PENDING | WhatsApp`;
  }
  
  async handleAdd(input) {
    try {
      if (!input) {
        return '❌ Format: /tambah NAMA | LAYANAN | NO HP | HARGA | TANGGAL | STATUS | VIA\n' +
               'Contoh: /tambah Budi | Service AC | 08123456789 | 150000 | 15/12/2023 | PENDING | WhatsApp';
      }
      
      const parts = input.split('|').map(p => p.trim());
      if (parts.length < 7) return '❌ Data kurang lengkap. Periksa format!';
      
      const result = await salesDB.addSale({
        namaCustomer: parts[0],
        jenisLayanan: parts[1],
        noHp: parts[2],
        harga: parts[3],
        tanggal: parts[4],
        status: parts[5].toUpperCase(),
        via: parts[6]
      });
      
      if (result) {
        return `✅ *Data berhasil disimpan!*\n\n` +
               `📝 *Detail:*\n` +
               `• Nama: ${result.namaCustomer}\n` +
               `• Layanan: ${result.jenisLayanan}\n` +
               `• Harga: Rp ${parseInt(result.harga).toLocaleString('id-ID')}\n` +
               `• Tanggal: ${result.tanggal}\n` +
               `• Status: ${result.status}\n` +
               `• Via: ${result.via}\n` +
               `• ID: ${result.id}`;
      } else {
        return '❌ Gagal menyimpan data ke database.';
      }
      
    } catch (error) {
      console.error('Add error:', error);
      return '❌ Terjadi kesalahan: ' + error.message;
    }
  }
  
  async handleData() {
    try {
      const data = await salesDB.getAllSales();
      if (data.length === 0) return '📭 Belum ada data penjualan.';
      
      let response = `📊 *TOTAL DATA: ${data.length}*\n\n`;
      
      const recentData = data.slice(-5).reverse();
      
      recentData.forEach((item, i) => {
        response += `*${i+1}. ${item.namaCustomer}* - ${item.jenisLayanan}\n`;
        response += `   💰 Rp ${parseInt(item.harga).toLocaleString('id-ID')}\n`;
        response += `   📅 ${item.tanggal} | ${item.status}\n`;
        response += `   🆔 ${item.id}\n\n`;
      });
      
      if (data.length > 5) {
        response += `📋 *${data.length - 5} data lainnya tersimpan.*`;
      }
      
      return response;
    } catch (error) {
      console.error('Data error:', error);
      return '❌ Gagal mengambil data: ' + error.message;
    }
  }
  
  async handleSearch(query) {
    try {
      if (!query) return '❌ Format: !search <nama/hp/layanan>\nContoh: !search budi';
      
      const results = await salesDB.searchSales(query);
      if (results.length === 0) return `🔍 Tidak ditemukan data untuk "${query}"`;
      
      let response = `🔍 *Hasil pencarian "${query}": ${results.length} data*\n\n`;
      
      results.slice(0, 5).forEach((item, i) => {
        response += `*${i+1}. ${item.namaCustomer}* - ${item.jenisLayanan}\n`;
        response += `   📞 ${item.noHp}\n`;
        response += `   💰 Rp ${parseInt(item.harga).toLocaleString('id-ID')}\n`;
        response += `   📅 ${item.tanggal} | ${item.status}\n`;
        response += `   🆔 ${item.id}\n\n`;
      });
      
      if (results.length > 5) {
        response += `📋 *${results.length - 5} data lainnya ditemukan.*`;
      }
      
      return response;
    } catch (error) {
      console.error('Search error:', error);
      return '❌ Gagal mencari data.';
    }
  }
  
  async handleStats() {
    try {
      const stats = await salesDB.getStatistics();
      
      return `📈 *STATISTIK PENJUALAN*\n\n` +
             `📊 Total Transaksi: ${stats.totalSales}\n` +
             `💰 Total Pendapatan: Rp ${stats.totalRevenue.toLocaleString('id-ID')}\n\n` +
             `*Status:*\n${Object.entries(stats.statusCount).map(([status, count]) => `• ${status}: ${count}`).join('\n')}\n\n` +
             `*Layanan Terpopuler:*\n${Object.entries(stats.serviceCount).map(([service, count]) => `• ${service}: ${count}`).join('\n')}`;
    } catch (error) {
      console.error('Stats error:', error);
      return '❌ Gagal mengambil statistik.';
    }
  }
  
  async handleUpdate(input) {
    try {
      const [id, ...statusParts] = input.split(' ');
      const newStatus = statusParts.join(' ').toUpperCase();
      
      if (!id || !newStatus) {
        return '❌ Format: !update <id> <status_baru>\nContoh: !update 1700000000000 PAID';
      }
      
      const result = await salesDB.updateStatus(id, newStatus);
      
      if (result) {
        return `✅ *Status berhasil diupdate!*\n\n` +
               `• ID: ${result.id}\n` +
               `• Nama: ${result.namaCustomer}\n` +
               `• Status Baru: ${result.status}\n` +
               `• Update: ${new Date().toLocaleString('id-ID')}`;
      } else {
        return '❌ Data tidak ditemukan. Periksa ID.';
      }
    } catch (error) {
      console.error('Update error:', error);
      return '❌ Gagal update status.';
    }
  }
}

module.exports = new CommandHandler();