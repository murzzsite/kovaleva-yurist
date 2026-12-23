(function () {
  var KEY = "kovaleva_analytics_consent", ID = 115247031;
  function loadAnalytics() {
    if (window.ym) return;
    window.ym = function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://mc.yandex.ru/metrika/tag.js?id=" + ID;
    document.head.appendChild(script);
    window.ym(ID, "init", { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false });
  }
  try { if (localStorage.getItem(KEY) === "yes") { loadAnalytics(); return; } if (localStorage.getItem(KEY) === "no") return; } catch (e) {}
  var st = document.createElement("style");
  st.textContent = ".ck{position:fixed;left:12px;bottom:12px;z-index:50;box-sizing:border-box;max-width:520px;width:calc(100% - 24px);display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:12px 14px;background:#141821;color:#f4f5f2;border-radius:6px;box-shadow:0 12px 30px rgba(20,24,33,.25);font:400 13.5px/1.4 'Golos Text',system-ui,sans-serif}.ck p{margin:0;flex:1}.ck a{color:#b9c8ff}.ck button{flex:0 0 auto;border:0;border-radius:3px;padding:11px 16px;background:#fcfcfa;color:#141821;font:600 14px/1 'Golos Text',system-ui,sans-serif;cursor:pointer}@media(max-width:520px){.ck{left:8px;bottom:8px;width:calc(100% - 16px);padding:8px 10px;font-size:12px;line-height:1.3}.ck button{padding:10px 12px;font-size:13px}}";
  st.textContent += 'body:has(.ck) iframe[src*="sales-agent.ru/widget-frame/"]{translate:0 -115px}@media(max-width:520px){body:has(.ck) iframe[src*="sales-agent.ru/widget-frame/"]{translate:0 -132px}}';
  document.head.appendChild(st);
  var box = document.createElement("div");
  box.className = "ck";
  box.setAttribute("role", "region");
  box.setAttribute("aria-label", "Уведомление о файлах cookie");
  box.innerHTML = "<p>Сайт использует технические cookie. С вашего согласия подключаем Яндекс Метрику для статистики посещений. <a href=\"/privacy.html\">Подробнее</a></p><button type=\"button\">Принять</button><button type=\"button\">Отклонить</button>";
  box.querySelectorAll("button").forEach(function(button, index) { button.addEventListener("click", function () {
    try { localStorage.setItem(KEY, index === 0 ? "yes" : "no"); } catch (e) {}
    box.remove();
    if (index === 0) loadAnalytics();
  }); });
  document.body.appendChild(box);
})();
