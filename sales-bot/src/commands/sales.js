const salesDB = require('../database/salesDatabase');
const Formatter = require('../utils/formatter');

class SalesCommands {
  constructor() {
    this.commands = {
      tambah: this.addSale.bind(this),
      data: this.getSales.bind(this),
      cari: this.searchSales.bind(this),
      status: this.updateStatus.bind(this),
      statistik: this.getStatistics.bind(this),
      help: this.showHelp.bind(this)
    };
  }

  async addSale(message, args) {
    try {
      // Format: !tambah Nama|Layanan|NoHP|Harga|Tanggal|Status|Via
      const input = args.join(' ');
      const parts = input.split('|').map(part => part.trim());
      
      if (parts.length < 7) {
        return '❌ Format salah! Gunakan format:\n' +
               '!tambah NAMA | JENIS LAYANAN | NO HP | HARGA | TANGGAL | STATUS | VIA\n' +
               'Contoh: !tambah Budi | Service AC | 08123456789 | 150000 | 15/12/2023 | PENDING | WhatsApp';
      }
      
      const [namaCustomer, jenisLayanan, noHp, harga, tanggal, status, via] = parts;
      
      // Validasi harga numeric
      if (isNaN(harga)) {
        return '❌ Harga harus berupa angka!';
      }
      
      const saleData = {
        namaCustomer,
        jenisLayanan,
        noHp,
        harga,
        tanggal,
        status: status.toUpperCase(),
        via
      };
      
      const newSale = await salesDB.addSale(saleData);
      
      if (newSale) {
        return `✅ Data penjualan berhasil ditambahkan!\n\n` +
               `Nama: ${namaCustomer}\n` +
               `Layanan: ${jenisLayanan}\n` +
               `No HP: ${noHp}\n` +
               `Harga: ${Formatter.formatCurrency(parseFloat(harga))}\n` +
               `Tanggal: ${tanggal}\n` +
               `Status: ${status}\n` +
               `Via: ${via}\n` +
               `ID: ${newSale.id}`;
      } else {
        return '❌ Gagal menambahkan data.';
      }
      
    } catch (error) {
      console.error('Error adding sale:', error);
      return '❌ Terjadi kesalahan saat menambahkan data.';
    }
  }

  async getSales(message, args) {
    try {
      const filter = args[0]?.toLowerCase();
      let sales;
      
      if (filter === 'hariini') {
        const today = Formatter.formatDate(new Date());
        sales = await salesDB.getSalesByDate(today);
      } else if (filter) {
        sales = await salesDB.getSalesByStatus(filter.toUpperCase());
      } else {
        sales = await salesDB.getAllSales();
      }
      
      return Formatter.formatSalesData(sales);
      
    } catch (error) {
      console.error('Error getting sales:', error);
      return '❌ Terjadi kesalahan saat mengambil data.';
    }
  }

  async searchSales(message, args) {
    try {
      if (args.length === 0) {
        return '❌ Masukkan kata kunci pencarian!\nContoh: !cari budi';
      }
      
      const query = args.join(' ');
      const results = await salesDB.searchSales(query);
      
      if (results.length === 0) {
        return `🔍 Tidak ditemukan data untuk "${query}"`;
      }
      
      return `🔍 *Hasil Pencarian: "${query}"*\n\n${Formatter.formatSalesData(results)}`;
      
    } catch (error) {
      console.error('Error searching sales:', error);
      return '❌ Terjadi kesalahan saat mencari data.';
    }
  }

  async updateStatus(message, args) {
    try {
      if (args.length < 2) {
        return '❌ Format: !status ID_STATUS STATUS_BARU\nContoh: !status 123456789 LUNAS';
      }
      
      const [id, ...statusParts] = args;
      const newStatus = statusParts.join(' ').toUpperCase();
      
      const updated = await salesDB.updateStatus(id, newStatus);
      
      if (updated) {
        return `✅ Status berhasil diubah!\n\n` +
               `ID: ${id}\n` +
               `Status: ${newStatus}\n` +
               `Nama: ${updated.namaCustomer}`;
      } else {
        return `❌ Data dengan ID ${id} tidak ditemukan.`;
      }
      
    } catch (error) {
      console.error('Error updating status:', error);
      return '❌ Terjadi kesalahan saat mengubah status.';
    }
  }

  async getStatistics() {
    try {
      const stats = await salesDB.getStatistics();
      return Formatter.formatStatistics(stats);
    } catch (error) {
      console.error('Error getting statistics:', error);
      return '❌ Terjadi kesalahan saat mengambil statistik.';
    }
  }

  showHelp() {
    return `📱 *BOT PENJUALAN - PERINTAH*\n\n` +
           `*!tambah* - Tambah data penjualan\n` +
           `Format: !tambah NAMA | LAYANAN | NO HP | HARGA | TANGGAL | STATUS | VIA\n\n` +
           `*!data* - Lihat semua data\n` +
           `*!data hariini* - Lihat data hari ini\n` +
           `*!data STATUS* - Filter berdasarkan status\n\n` +
           `*!cari* [kata kunci] - Cari data\n` +
           `*!status* [id] [status baru] - Ubah status\n` +
           `*!statistik* - Lihat statistik\n` +
           `*!help* - Bantuan ini\n\n` +
           `*Status yang tersedia:* PENDING, LUNAS, PROSES, BATAL\n` +
           `*Format tanggal:* DD/MM/YYYY`;
  }
}

module.exports = new SalesCommands();