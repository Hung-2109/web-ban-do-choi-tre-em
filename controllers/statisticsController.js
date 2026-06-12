const Product = require("../models/Product");

// Thống kê tổng quan (Tổng SP, Tổng Giá Trị, Max Price, Min Price, Avg Price)
exports.getGeneralStats = async (req, res) => {
  try {
    const stats = await Product.aggregate([
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          totalValue: { $sum: "$price" },
          maxPrice: { $max: "$price" },
          minPrice: { $min: "$price" },
          avgPrice: { $avg: "$price" }
        }
      }
    ]);

    if (stats.length === 0) {
      return res.json({
        totalProducts: 0,
        totalValue: 0,
        maxPrice: 0,
        minPrice: 0,
        avgPrice: 0
      });
    }

    // Trả về số liệu tổng hợp
    return res.json({
      totalProducts: stats[0].totalProducts,
      totalValue: stats[0].totalValue,
      maxPrice: stats[0].maxPrice,
      minPrice: stats[0].minPrice,
      avgPrice: Math.round(stats[0].avgPrice * 100) / 100 // Làm tròn 2 chữ số thập phân
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Thống kê số lượng & giá trị hàng theo Ngày
exports.getStatsByDay = async (req, res) => {
  try {
    const stats = await Product.aggregate([
      {
        $group: {
          _id: { $dayOfMonth: "$createdAt" },
          totalProducts: { $sum: 1 },
          totalValue: { $sum: "$price" }
        }
      },
      {
        $project: {
          _id: 0,
          day: "$_id",
          totalProducts: 1,
          totalValue: 1
        }
      },
      { $sort: { day: 1 } }
    ]);

    return res.json(stats);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Thống kê số lượng & giá trị hàng theo Tháng
exports.getStatsByMonth = async (req, res) => {
  try {
    const stats = await Product.aggregate([
      {
        $group: {
          _id: { $month: "$createdAt" },
          totalProducts: { $sum: 1 },
          totalValue: { $sum: "$price" }
        }
      },
      {
        $project: {
          _id: 0,
          month: "$_id",
          totalProducts: 1,
          totalValue: 1
        }
      },
      { $sort: { month: 1 } }
    ]);

    return res.json(stats);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Thống kê số lượng & giá trị hàng theo Năm
exports.getStatsByYear = async (req, res) => {
  try {
    const stats = await Product.aggregate([
      {
        $group: {
          _id: { $year: "$createdAt" },
          totalProducts: { $sum: 1 },
          totalValue: { $sum: "$price" }
        }
      },
      {
        $project: {
          _id: 0,
          year: "$_id",
          totalProducts: 1,
          totalValue: 1
        }
      },
      { $sort: { year: 1 } }
    ]);

    return res.json(stats);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
