// jd_capture.js — 京东 Cookie 抓取（自用修改版）
// 原版 fmz_checkin_capture.js 依赖 $argument 为对象（$argument.key），
// 在当前 Loon 版本的旧式 http-request 语法下 $argument 可能是字符串，
// 导致 key 取不到、脚本静默退出。本脚本直接写死 key，并兼容两种 $argument 形式。
(function () {
  var key = "CookiesJD";
  var title = "京东每日签到";

  try {
    if (typeof $argument !== "undefined" && $argument) {
      if (typeof $argument === "object" && $argument.key) {
        key = $argument.key;
        if ($argument.title) title = $argument.title;
      } else if (typeof $argument === "string") {
        var pairs = $argument.split("&");
        for (var i = 0; i < pairs.length; i++) {
          var kv = pairs[i].split("=");
          if (kv[0] === "key" && kv[1]) key = decodeURIComponent(kv[1]);
          if (kv[0] === "title" && kv[1]) title = decodeURIComponent(kv[1]);
        }
      }
    }
  } catch (e) {}

  if (typeof $request === "undefined" || !$request || $request.method === "OPTIONS") {
    $done({});
    return;
  }

  var cookie = "";
  var headers = $request.headers || {};
  for (var k in headers) {
    if (k.toLowerCase() === "cookie") { cookie = headers[k]; break; }
  }
  cookie = (cookie || "").trim();

  // 只保存带登录态的 Cookie，避免把未登录的请求写进去
  if (!cookie || (cookie.indexOf("pt_key=") === -1 && cookie.indexOf("pt_pin=") === -1)) {
    $done({});
    return;
  }

  var old = "";
  try { old = $persistentStore.read(key) || ""; } catch (e) {}
  if (old === cookie) { $done({}); return; }

  try { $persistentStore.write(cookie, key); } catch (e) {}
  try { $notification.post("✅ " + title + " Cookie 获取成功", "", key + " 已保存"); } catch (e) {}
  $done({});
})();
