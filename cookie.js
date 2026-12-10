(function () {
  var KEY = "cookie_notice_ok";
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  var st = document.createElement("style");
  st.textContent = ".ck{position:fixed;left:12px;bottom:12px;z-index:50;box-sizing:border-box;max-width:520px;width:calc(100% - 24px);display:flex;gap:12px;align-items:center;padding:12px 14px;background:#141821;color:#f4f5f2;border-radius:6px;box-shadow:0 12px 30px rgba(20,24,33,.25);font:400 13.5px/1.4 'Golos Text',system-ui,sans-serif}.ck p{margin:0;flex:1}.ck a{color:#b9c8ff}.ck button{flex:0 0 auto;border:0;border-radius:3px;padding:11px 16px;background:#fcfcfa;color:#141821;font:600 14px/1 'Golos Text',system-ui,sans-serif;cursor:pointer}@media(max-width:520px){.ck{left:8px;bottom:8px;width:calc(100% - 16px);padding:8px 10px;font-size:12px;line-height:1.3}.ck button{padding:10px 12px;font-size:13px}}";
  document.head.appendChild(st);
  var box = document.createElement("div");
  box.className = "ck";
  box.setAttribute("role", "region");
  box.setAttribute("aria-label", "Уведомление о файлах cookie");
  box.innerHTML = "<p>Сайт использует cookie, чтобы работать корректно. <a href=\"privacy.html\">Подробнее</a></p><button type=\"button\">Понятно</button>";
  box.querySelector("button").addEventListener("click", function () {
    try { localStorage.setItem(KEY, "1"); } catch (e) {}
    box.remove();
  });
  document.body.appendChild(box);
})();
