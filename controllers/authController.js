const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Đăng ký tài khoản
exports.register = async (req, res) => {
  try {
    const { username, password, confirmPassword } = req.body;

    if (!username || !password || !confirmPassword) {
      return res.status(400).json({ message: "Vui lòng điền đầy đủ các thông tin bắt buộc!" });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Mật khẩu xác nhận không khớp!" });
    }

    const cleanUsername = username.trim().toLowerCase();

    // Kiểm tra tài khoản đã tồn tại chưa
    const existingUser = await User.findOne({ username: cleanUsername });
    if (existingUser) {
      return res.status(400).json({ message: "Tên đăng nhập này đã được sử dụng!" });
    }

    // Mã hóa mật khẩu
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Tạo user mới (mặc định role là "user")
    const newUser = new User({
      username: cleanUsername,
      password: hashedPassword,
      role: "user"
    });

    await newUser.save();
    return res.status(201).json({ message: "Đăng ký tài khoản thành công!" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Đăng nhập
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "Vui lòng nhập tên đăng nhập và mật khẩu!" });
    }

    const cleanUsername = username.trim().toLowerCase();

    // Tìm người dùng
    const user = await User.findOne({ username: cleanUsername });
    if (!user) {
      return res.status(400).json({ message: "Tên đăng nhập hoặc mật khẩu không chính xác!" });
    }

    // Kiểm tra mật khẩu
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Tên đăng nhập hoặc mật khẩu không chính xác!" });
    }

    // Tạo JWT token
    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      process.env.JWT_SECRET || "supersecretkeyforkidtoystore",
      { expiresIn: "1d" }
    );

    // Lưu token vào HTTP-only cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 24 * 60 * 60 * 1000 // 1 ngày
    });

    return res.json({
      message: "Đăng nhập thành công!",
      user: {
        id: user._id,
        username: user.username,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Đăng xuất
exports.logout = (req, res) => {
  res.clearCookie("token");
  return res.json({ message: "Đăng xuất thành công!" });
};

// Lấy thông tin tài khoản hiện tại (phục vụ frontend check login status)
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy thông tin tài khoản!" });
    }
    return res.json(user);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
