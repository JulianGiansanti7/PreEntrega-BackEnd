const fs = require("fs/promises");
const path = require("path");

class ProductManager {
  constructor(filePath) {
    this.filePath = filePath;
  }

  async _readFile() {
    try {
      const data = await fs.readFile(this.filePath, "utf-8");
      return JSON.parse(data || "[]");
    } catch (err) {
      if (err.code === "ENOENT") {
        await fs.writeFile(this.filePath, "[]");
        return [];
      }
      throw err;
    }
  }

  async _writeFile(data) {
    await fs.writeFile(this.filePath, JSON.stringify(data, null, 2));
  }

  async getProducts() {
    return await this._readFile();
  }

  async getProductById(id) {
    const products = await this._readFile();
    return products.find((p) => p.id === id) || null;
  }

  async addProduct(productData) {
    const required = ["title", "description", "code", "price", "stock", "category"];
    for (const field of required) {
      if (productData[field] === undefined || productData[field] === "") {
        throw new Error(`Campo requerido faltante: ${field}`);
      }
    }

    const products = await this._readFile();

    if (products.some((p) => p.code === productData.code)) {
      throw new Error("El campo code ya existe (debe ser único).");
    }

    const newId = products.length ? Math.max(...products.map((p) => p.id)) + 1 : 1;

    const newProduct = {
      id: newId,
      title: productData.title,
      description: productData.description,
      code: productData.code,
      price: Number(productData.price),
      status: productData.status !== undefined ? Boolean(productData.status) : true,
      stock: Number(productData.stock),
      category: productData.category,
      thumbnail: productData.thumbnail ?? "",
    };

    products.push(newProduct);
    await this._writeFile(products);
    return newProduct;
  }

  async updateProduct(id, updates) {
    const products = await this._readFile();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return null;

    if (updates.code && products.some((p) => p.code === updates.code && p.id !== id)) {
      throw new Error("El campo code ya existe (debe ser único).");
    }

    const updated = { ...products[index], ...updates, id };

    if (updated.price !== undefined) updated.price = Number(updated.price);
    if (updated.stock !== undefined) updated.stock = Number(updated.stock);

    products[index] = updated;
    await this._writeFile(products);
    return updated;
  }

  async deleteProduct(id) {
    const products = await this._readFile();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return false;

    products.splice(index, 1);
    await this._writeFile(products);
    return true;
  }
}

module.exports = ProductManager;