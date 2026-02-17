const { Router } = require("express");
const path = require("path");
const ProductManager = require("../managers/ProductManager");

const router = Router();
const productsPath = path.join(__dirname, "../data/products.json");
const pm = new ProductManager(productsPath);

// GET ALL
router.get("/", async (req, res) => {
  try {
    const products = await pm.getProducts();
    res.json({ status: "success", payload: products });
  } catch (err) {
    res.status(500).json({ status: "error", error: err.message });
  }
});

// GET 
router.get("/:pid", async (req, res) => {
  try {
    const pid = Number(req.params.pid);
    const product = await pm.getProductById(pid);
    if (!product) return res.status(404).json({ status: "error", error: "Producto no encontrado" });
    res.json({ status: "success", payload: product });
  } catch (err) {
    res.status(500).json({ status: "error", error: err.message });
  }
});

// POST 
router.post("/", async (req, res) => {
  try {
    const created = await pm.addProduct(req.body);
    res.status(201).json({ status: "success", payload: created });
  } catch (err) {
    res.status(400).json({ status: "error", error: err.message });
  }
});

// PUT 
router.put("/:pid", async (req, res) => {
  try {
    const pid = Number(req.params.pid);
    const updated = await pm.updateProduct(pid, req.body);
    if (!updated) return res.status(404).json({ status: "error", error: "Producto no encontrado" });
    res.json({ status: "success", payload: updated });
  } catch (err) {
    res.status(400).json({ status: "error", error: err.message });
  }
});

// DELETE 
router.delete("/:pid", async (req, res) => {
  try {
    const pid = Number(req.params.pid);
    const ok = await pm.deleteProduct(pid);
    if (!ok) return res.status(404).json({ status: "error", error: "Producto no encontrado" });
    res.json({ status: "success", message: "Producto eliminado" });
  } catch (err) {
    res.status(500).json({ status: "error", error: err.message });
  }
});

module.exports = router;