// Kiểm tra trạng thái đăng nhập khi load trang
document.addEventListener("DOMContentLoaded", () => {
  checkAuthStatus();
});

// Hàm hiển thị thông báo Toast
function showToast(message, type = "success") {
  const toast = document.getElementById("toast-notify");
  if (!toast) return;

  toast.textContent = message;
  toast.className = `toast show ${type}`;
  
  setTimeout(() => {
    toast.className = "toast";
  }, 3000);
}

// Kiểm tra phiên đăng nhập hiện tại từ server
async function checkAuthStatus() {
  const navAuth = document.getElementById("nav-auth-section");
  const adminNavLink = document.getElementById("admin-nav-link");
  if (!navAuth) return;

  try {
    const res = await fetch("/api/auth/me");
    if (res.ok) {
      const user = await res.json();
      
      // Cập nhật thông tin vào localStorage để client-side cache
      localStorage.setItem("user", JSON.stringify(user));

      // Hiển thị nút dựa trên trạng thái đăng nhập
      navAuth.innerHTML = `
        <div style="display: flex; align-items: center; gap: 15px;">
          <span style="font-weight: 600;"><i class="fa-solid fa-circle-user" style="color: var(--primary);"></i> ${user.username}</span>
          <button onclick="logoutUser()" class="btn btn-outline" style="padding: 6px 14px; font-size: 14px;"><i class="fa-solid fa-right-from-bracket"></i> Đăng xuất</button>
        </div>
      `;

      // Nếu là admin thì hiện link Admin
      if (user.role === "admin" && adminNavLink) {
        adminNavLink.style.display = "flex";
      }
    } else {
      // Chưa đăng nhập hoặc token hết hạn
      localStorage.removeItem("user");
      if (adminNavLink) adminNavLink.style.display = "none";
      
      navAuth.innerHTML = `
        <a href="/login" class="btn btn-outline">Đăng nhập</a>
        <a href="/register" class="btn btn-primary">Đăng ký</a>
      `;
    }
  } catch (error) {
    console.error("Lỗi xác thực:", error);
  }
}

// Đăng xuất người dùng
async function logoutUser() {
  try {
    const res = await fetch("/api/auth/logout", { method: "POST" });
    if (res.ok) {
      localStorage.removeItem("user");
      showToast("Đã đăng xuất tài khoản!", "success");
      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
    } else {
      showToast("Đăng xuất thất bại!", "error");
    }
  } catch (error) {
    showToast("Lỗi hệ thống khi đăng xuất!", "error");
  }
}
