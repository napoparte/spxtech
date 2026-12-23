// ===== CHỈ CẦN SỬA PHẦN NÀY KHI ĐỔI ĐỊA CHỈ =====
var APPS = {
  cmms: {
    name: "CMMS",
    check: "/assets/logo.png",            // ảnh tải được khi chưa đăng nhập
    urls: [
      ["Đường chính (Cloudflare)", "https://cmms.spxtech.dpdns.org"],
      ["Đường dự phòng (Tailscale)", "https://spx-hcm1scada.tail32f542.ts.net"]
    ]
  },
  scada: {
    name: "SCADA",
    check: "/assets/spx_logo.png",
    urls: [
      ["Đường chính (Cloudflare)", "https://scada.spxtech.dpdns.org"],
      ["Đường dự phòng (Tailscale)", "https://spx-hcm1scada.tail32f542.ts.net:8443"]
    ]
  }
};
var TIMEOUT_MS = 8000;
// ==================================================

var app = APPS[document.body.getAttribute("data-app")];
// Giữ phần đuôi của link: .../cmms/shelf?x=1  ->  <địa chỉ app>/shelf?x=1
var m = location.pathname.match(/\/(cmms|scada)(\/.*)?$/);
var tail = ((m && m[2]) || "/") + location.search + location.hash;
var statusEl = document.getElementById("status");
var linksEl = document.getElementById("links");

app.urls.forEach(function (u) {
  var a = document.createElement("a");
  a.href = u[1] + tail;
  a.textContent = u[0];
  linksEl.appendChild(a);
});

function alive(base) {
  return new Promise(function (resolve) {
    var img = new Image();
    var timer = setTimeout(function () { resolve(false); }, TIMEOUT_MS);
    img.onload = function () { clearTimeout(timer); resolve(true); };
    img.onerror = function () { clearTimeout(timer); resolve(false); };
    img.src = base + app.check + "?t=" + Date.now();   // tránh lấy ảnh cũ trong cache
  });
}

(async function () {
  for (var i = 0; i < app.urls.length; i++) {
    statusEl.textContent = "Đang kiểm tra " + app.urls[i][0] + "...";
    if (await alive(app.urls[i][1])) {
      location.replace(app.urls[i][1] + tail);
      return;
    }
  }
  document.body.className = "";
  statusEl.textContent = "Không kết nối được. Kiểm tra mạng, thử lại sau hoặc báo người quản trị. Nếu đang ở trong nhà máy, dùng địa chỉ nội bộ.";
})();
