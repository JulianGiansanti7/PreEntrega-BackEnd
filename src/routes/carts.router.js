const { Router } = require("express");
const path = require("path");
const CartManager = require("../managers/CartManager");
const ProductManager = require("../managers/ProductManager");

const router = Router();
const cartsPath = path.join(__dirname, "../data/carts.json");
const productsPath = path.join(__dirname, "../data/products.json");

const cm = new CartManager(cartsPath);
const pm = new ProductManager(productsPath);

// POST 
router.post("/", async (req, res) => {
  try {
    const cart = await cm.createCart();
    res.status(201).json({ status: "success", payload: cart });
  } catch (err) {
    res.status(500).json({ status: "error", error: err.message });
  }
});

// GET 
router.get("/:cid", async (req, res) => {
  try {
    const cid = Number(req.params.cid);
    const cart = await cm.getCartById(cid);
    if (!cart) return res.status(404).json({ status: "error", error: "Carrito no encontrado" });
    res.json({ status: "success", payload: cart.products });
  } catch (err) {
    res.status(500).json({ status: "error", error: err.message });
  }
});

// POST 
router.post("/:cid/product/:pid", async (req, res) => {
  try {
    const cid = Number(req.params.cid);
    const pid = Number(req.params.pid);

    const product = await pm.getProductById(pid);
    if (!product) return res.status(404).json({ status: "error", error: "Producto no existe" });

    const cart = await cm.addProductToCart(cid, pid);
    if (!cart) return res.status(404).json({ status: "error", error: "Carrito no encontrado" });

    res.json({ status: "success", payload: cart });
  } catch (err) {
    res.status(500).json({ status: "error", error: err.message });
  }
});

module.exports = router;