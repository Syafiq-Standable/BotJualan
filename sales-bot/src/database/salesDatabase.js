const fs = require('fs').promises;
const path = require('path');
const { DATA_FILE } = require('../config');

class SalesDatabase {
  constructor() {
    this.filePath = path.resolve(DATA_FILE);
    this.ensureDataFile();
  }

  async ensureDataFile() {
    try {
      await fs.access(this.filePath);
    } catch {
      await fs.writeFile(this.filePath, JSON.stringify([], null, 2));
    }
  }

  async readData() {
    try {
      const data = await fs.readFile(this.filePath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error reading data:', error);
      return [];
    }
  }

  async writeData(data) {
    try {
      await fs.writeFile(this.filePath, JSON.stringify(data, null, 2));
      return true;
    } catch (error) {
      console.error('Error writing data:', error);
      return false;
    }
  }

  async addSale(saleData) {
    const sales = await this.readData();
    
    // Generate ID unik
    const newSale = {
      id: Date.now().toString(),
      ...saleData,
      createdAt: new Date().toISOString()
    };
    
    sales.push(newSale);
    const success = await this.writeData(sales);
    return success ? newSale : null;
  }

  async getAllSales() {
    return await this.readData();
  }

  async getSalesByDate(date) {
    const sales = await this.readData();
    return sales.filter(sale => sale.tanggal === date);
  }

  async getSalesByStatus(status) {
    const sales = await this.readData();
    return sales.filter(sale => sale.status === status);
  }

  async updateStatus(id, newStatus) {
    const sales = await this.readData();
    const saleIndex = sales.findIndex(sale => sale.id === id);
    
    if (saleIndex !== -1) {
      sales[saleIndex].status = newStatus;
      sales[saleIndex].updatedAt = new Date().toISOString();
      await this.writeData(sales);
      return sales[saleIndex];
    }
    
    return null;
  }

  async searchSales(query) {
    const sales = await this.readData();
    return sales.filter(sale => 
      sale.namaCustomer.toLowerCase().includes(query.toLowerCase()) ||
      sale.noHp.includes(query) ||
      sale.jenisLayanan.toLowerCase().includes(query.toLowerCase())
    );
  }

  async getStatistics() {
    const sales = await this.readData();
    
    const totalSales = sales.length;
    const totalRevenue = sales.reduce((sum, sale) => sum + parseFloat(sale.harga), 0);
    
    const statusCount = {};
    const serviceCount = {};
    
    sales.forEach(sale => {
      statusCount[sale.status] = (statusCount[sale.status] || 0) + 1;
      serviceCount[sale.jenisLayanan] = (serviceCount[sale.jenisLayanan] || 0) + 1;
    });
    
    return {
      totalSales,
      totalRevenue,
      statusCount,
      serviceCount
    };
  }
}

module.exports = new SalesDatabase();