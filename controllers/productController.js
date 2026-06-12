const Product = require("../models/Product");

// Lấy tất cả sản phẩm
exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    return res.json(products);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Tìm kiếm sản phẩm theo tên
exports.searchProducts = async (req, res) => {
  try {
    const query = req.query.q || "";
    const products = await Product.find({
      name: { $regex: query, $options: "i" }
    }).sort({ createdAt: -1 });
    return res.json(products);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Lấy chi tiết sản phẩm theo ID
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm!" });
    }
    return res.json(product);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Thêm sản phẩm mới (Admin only)
exports.createProduct = async (req, res) => {
  try {
    const { name, price, category, description, image } = req.body;

    if (!name || price === undefined || !category) {
      return res.status(400).json({ message: "Vui lòng nhập tên, giá và danh mục sản phẩm!" });
    }

    const newProduct = new Product({
      name,
      price: Number(price),
      category,
      description: description || "",
      image: image || "",
      createdAt: new Date()
    });

    await newProduct.save();
    return res.status(201).json({
      message: "Thêm sản phẩm thành công!",
      product: newProduct
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Sửa thông tin sản phẩm (Admin only)
exports.updateProduct = async (req, res) => {
  try {
    const { name, price, category, description, image } = req.body;

    if (!name || price === undefined || !category) {
      return res.status(400).json({ message: "Vui lòng nhập tên, giá và danh mục sản phẩm!" });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm!" });
    }

    product.name = name;
    product.price = Number(price);
    product.category = category;
    product.description = description || "";
    product.image = image || "";

    await product.save();
    return res.json({
      message: "Cập nhật sản phẩm thành công!",
      product
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Xóa sản phẩm (Admin only)
exports.deleteProduct = async (req, res) => {
  console.log(`[Product Controller] deleteProduct called for ID: ${req.params.id}`);
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      console.log(`[Product Controller] deleteProduct failed: Product with ID ${req.params.id} not found`);
      return res.status(404).json({ message: "Không tìm thấy sản phẩm cần xóa!" });
    }
    console.log(`[Product Controller] deleteProduct succeeded for ID: ${req.params.id}`);
    return res.json({ message: "Xóa sản phẩm thành công!" });
  } catch (error) {
    console.error(`[Product Controller] deleteProduct error for ID: ${req.params.id}`, error);
    return res.status(500).json({ message: error.message });
  }
};
