const jwt = require("jsonwebtoken");

// Middleware xác thực token (JWT)
const verifyToken = (req, res, next) => {
  const token = req.cookies.token || req.headers["authorization"]?.split(" ")[1];
  console.log(`[Auth] verifyToken called. Method: ${req.method}, URL: ${req.url}, Token exists: ${!!token}`);

  if (!token) {
    console.log("[Auth] verifyToken failed: No token found");
    return res.status(401).json({ message: "Không tìm thấy token. Vui lòng đăng nhập!" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "supersecretkeyforkidtoystore");
    req.user = decoded;
    next();
  } catch (error) {
    console.log("[Auth] verifyToken failed: Invalid or expired token", error.message);
    return res.status(401).json({ message: "Token không hợp lệ hoặc đã hết hạn!" });
  }
};

// Middleware kiểm tra quyền Admin
const isAdmin = (req, res, next) => {
  console.log(`[Auth] isAdmin called. User: ${req.user?.username}, Role: ${req.user?.role}`);
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    console.log(`[Auth] isAdmin failed: Access denied for role ${req.user?.role}`);
    return res.status(403).json({ message: "Từ chối truy cập. Yêu cầu quyền Admin!" });
  }
};

module.exports = {
  verifyToken,
  isAdmin
};
