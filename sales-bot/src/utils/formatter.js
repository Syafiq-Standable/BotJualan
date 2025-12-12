const moment = require('moment');

class Formatter {
  static formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR'
    }).format(amount);
  }

  static formatDate(date) {
    return moment(date).format('DD/MM/YYYY');
  }

  static formatSalesData(sales) {
    if (sales.length === 0) {
      return '📭 Tidak ada data penjualan.';
    }

    let formatted = '📊 *DATA PENJUALAN*\n\n';
    
    sales.forEach((sale, index) => {
      formatted += `*${index + 1}. ${sale.namaCustomer}*\n`;
      formatted += `   Layanan: ${sale.jenisLayanan}\n`;
      formatted += `   HP: ${sale.noHp}\n`;
      formatted += `   Harga: ${this.formatCurrency(parseFloat(sale.harga))}\n`;
      formatted += `   Tanggal: ${sale.tanggal}\n`;
      formatted += `   Status: ${sale.status}\n`;
      formatted += `   Via: ${sale.via}\n`;
      formatted += `   ID: ${sale.id}\n\n`;
    });
    
    return formatted;
  }

  static formatStatistics(stats) {
    let formatted = '📈 *STATISTIK PENJUALAN*\n\n';
    formatted += `Total Transaksi: ${stats.totalSales}\n`;
    formatted += `Total Pendapatan: ${this.formatCurrency(stats.totalRevenue)}\n\n`;
    
    formatted += '*Status Transaksi:*\n';
    Object.entries(stats.statusCount).forEach(([status, count]) => {
      formatted += `  ${status}: ${count}\n`;
    });
    
    formatted += '\n*Jenis Layanan:*\n';
    Object.entries(stats.serviceCount).forEach(([service, count]) => {
      formatted += `  ${service}: ${count}\n`;
    });
    
    return formatted;
  }
}

module.exports = Formatter;