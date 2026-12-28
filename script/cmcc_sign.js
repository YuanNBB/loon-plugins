// cmcc_sign.js — 中国移动「签到有礼」每日签到（Loon 版）
// 接口流程参考 mli84/cmcc-auto-checkin（抓包分析）：
//   1. GET wx.10086.cn/qwhdsso/login 取一次性 loginPath
//   2. POST appTokenLogin 用抓取的 app_token 换活动页地址
//   3. GET 活动页地址拿 QWHD_SESSION_TOKEN cookie
//   4. POST mark31/markstatus 查状态，POST mark31/domark 签到
// 凭证由 cmcc_capture.js 抓取保存在本地 cmcc_cred，约 30 天过期需重抓。
(function () {
  var BASE = "https://wx.10086.cn";
  var ACT = BASE + "/qwhdhub/qwhdmark/1021122301?channelId=P00000109876";
  var UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148/wkwebview leadeon/12.5.2/CMCCIT";

  function done(title, body) {
    $notification.post("中国移动签到", title || "", body || "");
    $done({});
  }
  function req(opts) {
    return new Promise(function (resolve, reject) {
      var cb = function (err, resp, data) {
        if (err) return reject(err);
        resolve({ status: resp ? resp.status : 0, headers: resp ? resp.headers : {}, body: data || "" });
      };
      if ((opts.method || "GET") === "POST") $httpClient.post(opts, cb);
      else $httpClient.get(opts, cb);
    });
  }

  var raw = $persistentStore.read("cmcc_cred");
  if (!raw) { done("", "还没有凭证：打开抓取开关，进一次签到有礼页面"); return; }
  var cred;
  try { cred = JSON.parse(raw); } catch (e) { done("", "凭证损坏，请重新抓取"); return; }

  var cookie = "";
  var referer = ACT;

  req({ url: BASE + "/qwhdsso/login?dlwmh=true&actUrl=" + encodeURIComponent(ACT),
        headers: { "User-Agent": UA } })
    .then(function (r) {
      var m = r.body.match(/loginPath\s*=\s*'([^']+)'/);
      if (!m) throw new Error("登录页未返回 sid");
      var loginUrl = BASE + "/qwhdsso" + m[1];
      return req({ method: "POST", url: loginUrl,
        headers: { "User-Agent": UA, "Content-Type": "application/json;charset=UTF-8" },
        body: JSON.stringify({
          provinceCode: cred.provinceCode, cityCode: cred.cityCode,
          userCheckId: cred.userCheckId, carrierOperator: cred.carrierOperator || "002",
          appVersionCode: cred.appVersionCode || "12.5.2",
          took: 120 + Math.floor(Math.random() * 780),
          jwtToken: null, token: cred.token
        }) });
    })
    .then(function (r) {
      var resp = JSON.parse(r.body);
      if (resp.code !== "SUCCESS") throw new Error("登录失败 " + resp.code + " " + (resp.msg || "") + "，凭证可能过期，请重新抓取");
      referer = resp.data.url;
      return req({ url: referer, headers: { "User-Agent": UA }, "auto-redirect": false });
    })
    .then(function (r) {
      var sc = "";
      Object.keys(r.headers || {}).forEach(function (k) {
        if (k.toLowerCase() === "set-cookie") sc = r.headers[k];
      });
      var parts = Array.isArray(sc) ? sc : String(sc).split(/,(?=[^;,]+=)/);
      cookie = parts.map(function (c) { return c.trim().split(";")[0]; }).filter(Boolean).join("; ");
      console.log("[cmcc-sign] 活动页状态 " + r.status + "，cookie 名: " +
        cookie.split(";").map(function (c) { return c.split("=")[0].trim(); }).join(","));
      if (cookie.indexOf("SESSION_TOKEN") < 0 && !cookie) throw new Error("未取得活动会话令牌（活动页无 Set-Cookie）");
      return api("/qwhdhub/api/mark/mark31/markstatus", {});
    })
    .then(function (status) {
      if (status.code !== "SUCCESS") throw new Error("查签到状态失败 " + status.code);
      var d = status.data || {};
      var today = new Date();
      var date = today.getFullYear() +
        String(today.getMonth() + 1).padStart(2, "0") +
        String(today.getDate()).padStart(2, "0");
      // 已签到时 domark 会返回重复签到类错误，直接报状态即可
      return api("/qwhdhub/api/mark/mark31/domark", { date: date }).then(function (mark) {
        var prize = "";
        try { prize = (mark.data && (mark.data.prizeName || mark.data.prize)) || ""; } catch (e) {}
        if (mark.code === "SUCCESS" || mark.status === "HAVE_MARKED") done("", (mark.status === "HAVE_MARKED" ? "今天已签到" : "签到成功") + (prize ? "：" + prize : ""));
        else done("", "签到结果：" + (mark.msg || mark.code) + "（可能今天已签）");
      });
    })
    .catch(function (e) { done("", "失败：" + (e && e.message ? e.message : e)); });

  function api(path, body) {
    return req({ method: "POST", url: BASE + path,
      headers: { "User-Agent": UA, "Content-Type": "application/json;charset=UTF-8",
        "Origin": BASE, "Referer": referer, "login-check": "1",
        "X-Requested-With": "XMLHttpRequest", "Cookie": cookie },
      body: JSON.stringify(body) }).then(function (r) { return JSON.parse(r.body); });
  }
})();
