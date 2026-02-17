const fs = require("fs/promises");

class CartManager {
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

  async createCart() {
    const carts = await this._readFile();
    const newId = carts.length ? Math.max(...carts.map((c) => c.id)) + 1 : 1;

    const newCart = { id: newId, products: [] };
    carts.push(newCart);
    await this._writeFile(carts);
    return newCart;
  }

  async getCartById(id) {
    const carts = await this._readFile();
    return carts.find((c) => c.id === id) || null;
  }

  async addProductToCart(cartId, productId) {
    const carts = await this._readFile();
    const cartIndex = carts.findIndex((c) => c.id === cartId);
    if (cartIndex === -1) return null;

    const cart = carts[cartIndex];
    const prodIndex = cart.products.findIndex((p) => p.id === productId);

    if (prodIndex === -1) {
      cart.products.push({ id: productId, quantity: 1 });
    } else {
      cart.products[prodIndex].quantity += 1;
    }

    carts[cartIndex] = cart;
    await this._writeFile(carts);
    return cart;
  }
}

module.exports = CartManager;