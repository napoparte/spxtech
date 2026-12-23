// ===== CHỈ CẦN SỬA PHẦN NÀY KHI ĐỔI ĐỊA CHỈ (đường chính đứng trước) =====
var APPS = {
  cmms: {
    name: "CMMS",
    check: "/assets/logo.png",
    urls: ["https://cmms.spxtech.dpdns.org", "https://spx-hcm1scada.tail32f542.ts.net"]
  },
  scada: {
    name: "SCADA",
    check: "/assets/spx_logo.png",
    urls: ["https://scada.spxtech.dpdns.org", "https://spx-hcm1scada.tail32f542.ts.net:8443"]
  }
};
var TIMEOUT_MS = 8000;
// ========================================================================

var TEXT = {
  vi: { title: "Cổng hệ thống HCM1", lead: "Chọn hệ thống bạn cần mở.",
        cmms: "Sự cố, bảo trì, phụ tùng và lịch làm việc", scada: "Giám sát thiết bị và màn hình vận hành",
        busy: "Đang kết nối...", back: "Chọn hệ thống khác", retry: "Thử lại",
        fail: "Không kết nối được. Hãy kiểm tra mạng rồi thử lại, hoặc báo người quản trị. Nếu đang ở trong nhà máy, dùng địa chỉ nội bộ." },
  en: { title: "HCM1 system portal", lead: "Choose the system you want to open.",
        cmms: "Incidents, maintenance, spare parts and work schedules", scada: "Equipment monitoring and operation screens",
        busy: "Connecting...", back: "Choose another system", retry: "Try again",
        fail: "Could not connect. Check your network and try again, or tell your administrator. If you are on site, use the internal address." }
};

var BASE = document.querySelector('script[src$="go.js"]').src.replace(/go\.js$/, "");
var key = document.body.getAttribute("data-app");
var app = APPS[key];
var lang = "";
try { lang = localStorage.getItem("lang") || ""; } catch (e) {}
if (!TEXT[lang]) lang = (navigator.language || "vi").indexOf("vi") === 0 ? "vi" : "en";
var failed = false;

var style = document.createElement("style");
style.textContent =
  ":root{color-scheme:light dark;--bg:#eef0f6;--card:#fff;--ink:#101c4d;--sub:#59627f;--line:#d9ddea;--o:#ee4d2d;--n:#0a1f7a}" +
  "@media(prefers-color-scheme:dark){:root{--bg:#0b1030;--card:#151c45;--ink:#eef1ff;--sub:#a9b1d6;--line:#2c3568;--n:#8fa2ff}}" +
  "*{box-sizing:border-box}body{margin:0;min-height:100vh;background:var(--bg);color:var(--ink);font-family:'Be Vietnam Pro','Segoe UI',system-ui,sans-serif}" +
  "header{display:flex;justify-content:space-between;align-items:center;padding:14px max(20px,calc(50% - 360px));background:#fff;border-bottom:4px solid var(--o)}" +
  "header img{height:44px}.lang{display:flex;gap:4px}" +
  "button{font:inherit;font-size:13px;font-weight:600;padding:8px 14px;border-radius:6px;border:1px solid #d9ddea;background:#fff;color:#101c4d;cursor:pointer}" +
  "button[aria-pressed=true],.retry{background:#0a1f7a;border-color:#0a1f7a;color:#fff}" +
  "main{max-width:760px;margin:0 auto;padding:56px 20px;text-align:center}h1{margin:0;font-size:clamp(26px,5vw,36px)}p{color:var(--sub);line-height:1.6}" +
  ".grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px;margin-top:32px}" +
  ".card{display:block;overflow:hidden;background:var(--card);border:1px solid var(--line);border-radius:14px;color:var(--ink);text-decoration:none;transition:border-color .15s,box-shadow .15s}" +
  ".card:hover,.card:focus-visible{border-color:var(--o);box-shadow:0 12px 30px #0a1f7a2e;outline:none}" +
  ".logo{display:flex;justify-content:center;align-items:center;height:170px;background:#fff;border-bottom:1px solid var(--line)}" +
  ".logo img{max-width:75%;max-height:134px}.card b{display:block;margin-top:18px;font-size:22px;color:var(--n)}.card p{margin:6px 18px 20px;font-size:14px}" +
  ".panel{max-width:420px;margin:0 auto}.panel .logo{border:1px solid var(--line);border-radius:14px;margin-bottom:24px}" +
  ".bar{height:6px;margin:20px 0;border-radius:3px;overflow:hidden;background:var(--line)}.bar i{display:block;width:40%;height:100%;background:var(--o);animation:go 1.2s ease-in-out infinite}" +
  "@keyframes go{from{transform:translateX(-100%)}to{transform:translateX(250%)}}@media(prefers-reduced-motion:reduce){.bar i{animation:none;width:100%}}" +
  ".back{display:inline-block;margin-top:24px;color:var(--n)}";
document.head.appendChild(style);
var font = document.createElement("link");
font.rel = "stylesheet";
font.href = "https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;700&display=swap";
document.head.appendChild(font);

var root = document.createElement("div");
document.body.appendChild(root);

function img(name, alt) { return '<img src="' + BASE + 'img/' + name + '.png" alt="' + alt + '">'; }

function render() {
  var t = TEXT[lang], body;
  document.documentElement.lang = lang;
  document.title = app ? app.name + " | SPX Tech" : "SPX Tech";
  if (app) {
    body = '<div class="panel"><div class="logo">' + img(key, app.name) + '</div><h1>' + app.name + '</h1>' +
      (failed ? '<p role="alert">' + t.fail + '</p><button class="retry">' + t.retry + '</button>'
              : '<p role="status">' + t.busy + '</p><div class="bar"><i></i></div>') +
      '<div><a class="back" href="' + BASE + '">' + t.back + '</a></div></div>';
  } else {
    body = '<h1>' + t.title + '</h1><p>' + t.lead + '</p><div class="grid">' +
      Object.keys(APPS).map(function (k) {
        return '<a class="card" href="' + BASE + k + '/"><span class="logo">' + img(k, "") + '</span><b>' + APPS[k].name + '</b><p>' + t[k] + '</p></a>';
      }).join("") + '</div>';
  }
  root.innerHTML = '<header>' + img("spx", "SPX Express") + '<div class="lang">' +
    ["vi", "en"].map(function (l) {
      return '<button data-lang="' + l + '" aria-pressed="' + (l === lang) + '">' + (l === "vi" ? "Tiếng Việt" : "English") + '</button>';
    }).join("") + '</div></header><main>' + body + '</main>';
}

root.addEventListener("click", function (e) {
  var l = e.target.getAttribute("data-lang");
  if (l) { lang = l; try { localStorage.setItem("lang", l); } catch (err) {} render(); }
  else if (e.target.className === "retry") { failed = false; render(); connect(); }
});

function alive(url) {
  return new Promise(function (resolve) {
    var probe = new Image();
    var timer = setTimeout(function () { resolve(false); }, TIMEOUT_MS);
    probe.onload = function () { clearTimeout(timer); resolve(true); };
    probe.onerror = function () { clearTimeout(timer); resolve(false); };
    probe.src = url + app.check + "?t=" + Date.now();
  });
}

async function connect() {
  // Giữ phần đuôi của link: .../cmms/shelf?x=1  ->  <địa chỉ app>/shelf?x=1
  var m = location.pathname.match(/\/(cmms|scada)(\/.*)?$/);
  var tail = ((m && m[2]) || "/").replace(/^\/index\.html$/, "/") + location.search + location.hash;
  for (var i = 0; i < app.urls.length; i++) {
    if (await alive(app.urls[i])) { location.replace(app.urls[i] + tail); return; }
  }
  failed = true;
  render();
}

render();
if (app) connect();
