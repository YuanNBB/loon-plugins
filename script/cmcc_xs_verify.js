// cmcc_xs_verify.js — 本地验证中国移动 App 原生接口的 xs / x-sign 签名规则
// 只在手机本地计算并输出匹配结论，不保存、不上传任何凭证或 Body。
// 已实证: x-sign = md5(x-token + "_" + x-time + "_" + x-nonce + "_" + JSESSIONID)
// 待验证: xs = md5(path + "_" + body + "_Leadeon/SecurityOrganization")
(function () {
  function md5cycle(x, k) {
    var a = x[0], b = x[1], c = x[2], d = x[3];
    function ff(a, b, c, d, x, s, t) { a = (a + ((b & c) | (~b & d)) + x + t) | 0; return ((a << s) | (a >>> (32 - s))) + b; }
    function gg(a, b, c, d, x, s, t) { a = (a + ((b & d) | (c & ~d)) + x + t) | 0; return ((a << s) | (a >>> (32 - s))) + b; }
    function hh(a, b, c, d, x, s, t) { a = (a + (b ^ c ^ d) + x + t) | 0; return ((a << s) | (a >>> (32 - s))) + b; }
    function ii(a, b, c, d, x, s, t) { a = (a + (c ^ (b | ~d)) + x + t) | 0; return ((a << s) | (a >>> (32 - s))) + b; }
    a = ff(a, b, c, d, k[0], 7, -680876936); d = ff(d, a, b, c, k[1], 12, -389564586);
    c = ff(c, d, a, b, k[2], 17, 606105819); b = ff(b, c, d, a, k[3], 22, -1044525330);
    a = ff(a, b, c, d, k[4], 7, -176418897); d = ff(d, a, b, c, k[5], 12, 1200080426);
    c = ff(c, d, a, b, k[6], 17, -1473231341); b = ff(b, c, d, a, k[7], 22, -45705983);
    a = ff(a, b, c, d, k[8], 7, 1770035416); d = ff(d, a, b, c, k[9], 12, -1958414417);
    c = ff(c, d, a, b, k[10], 17, -42063); b = ff(b, c, d, a, k[11], 22, -1990404162);
    a = ff(a, b, c, d, k[12], 7, 1804603682); d = ff(d, a, b, c, k[13], 12, -40341101);
    c = ff(c, d, a, b, k[14], 17, -1502002290); b = ff(b, c, d, a, k[15], 22, 1236535329);
    a = gg(a, b, c, d, k[1], 5, -165796510); d = gg(d, a, b, c, k[6], 9, -1069501632);
    c = gg(c, d, a, b, k[11], 14, 643717713); b = gg(b, c, d, a, k[0], 20, -373897302);
    a = gg(a, b, c, d, k[5], 5, -701558691); d = gg(d, a, b, c, k[10], 9, 38016083);
    c = gg(c, d, a, b, k[15], 14, -660478335); b = gg(b, c, d, a, k[4], 20, -405537848);
    a = gg(a, b, c, d, k[9], 5, 568446438); d = gg(d, a, b, c, k[14], 9, -1019803690);
    c = gg(c, d, a, b, k[3], 14, -187363961); b = gg(b, c, d, a, k[8], 20, 1163531501);
    a = gg(a, b, c, d, k[13], 5, -1444681467); d = gg(d, a, b, c, k[2], 9, -51403784);
    c = gg(c, d, a, b, k[7], 14, 1735328473); b = gg(b, c, d, a, k[12], 20, -1926607734);
    a = hh(a, b, c, d, k[5], 4, -378558); d = hh(d, a, b, c, k[8], 11, -2022574463);
    c = hh(c, d, a, b, k[11], 16, 1839030562); b = hh(b, c, d, a, k[14], 23, -35309556);
    a = hh(a, b, c, d, k[1], 4, -1530992060); d = hh(d, a, b, c, k[4], 11, 1272893353);
    c = hh(c, d, a, b, k[7], 16, -155497632); b = hh(b, c, d, a, k[10], 23, -1094730640);
    a = hh(a, b, c, d, k[13], 4, 681279174); d = hh(d, a, b, c, k[0], 11, -358537222);
    c = hh(c, d, a, b, k[3], 16, -722521979); b = hh(b, c, d, a, k[6], 23, 76029189);
    a = hh(a, b, c, d, k[9], 4, -640364487); d = hh(d, a, b, c, k[12], 11, -421815835);
    c = hh(c, d, a, b, k[15], 16, 530742520); b = hh(b, c, d, a, k[2], 23, -995338651);
    a = ii(a, b, c, d, k[0], 6, -198630844); d = ii(d, a, b, c, k[7], 10, 1126891415);
    c = ii(c, d, a, b, k[14], 15, -1416354905); b = ii(b, c, d, a, k[5], 21, -57434055);
    a = ii(a, b, c, d, k[12], 6, 1700485571); d = ii(d, a, b, c, k[3], 10, -1894986606);
    c = ii(c, d, a, b, k[10], 15, -1051523); b = ii(b, c, d, a, k[1], 21, -2054922799);
    a = ii(a, b, c, d, k[8], 6, 1873313359); d = ii(d, a, b, c, k[15], 10, -30611744);
    c = ii(c, d, a, b, k[6], 15, -1560198380); b = ii(b, c, d, a, k[13], 21, 1309151649);
    a = ii(a, b, c, d, k[4], 6, -145523070); d = ii(d, a, b, c, k[11], 10, -1120210379);
    c = ii(c, d, a, b, k[2], 15, 718787259); b = ii(b, c, d, a, k[9], 21, -343485551);
    x[0] = (a + x[0]) | 0; x[1] = (b + x[1]) | 0; x[2] = (c + x[2]) | 0; x[3] = (d + x[3]) | 0;
  }
  function md5blk(s) {
    var md5blks = [], i;
    for (i = 0; i < 64; i += 4) md5blks[i >> 2] = s.charCodeAt(i) + (s.charCodeAt(i + 1) << 8) + (s.charCodeAt(i + 2) << 16) + (s.charCodeAt(i + 3) << 24);
    return md5blks;
  }
  function md51(s) {
    var n = s.length, state = [1732584193, -271733879, -1732584194, 271733878], i;
    for (i = 64; i <= n; i += 64) md5cycle(state, md5blk(s.substring(i - 64, i)));
    s = s.substring(i - 64);
    var tail = new Array(16).fill(0);
    for (i = 0; i < s.length; i++) tail[i >> 2] |= s.charCodeAt(i) << ((i % 4) << 3);
    tail[i >> 2] |= 0x80 << ((i % 4) << 3);
    if (i > 55) { md5cycle(state, tail); tail = new Array(16).fill(0); }
    tail[14] = n * 8;
    md5cycle(state, tail);
    return state;
  }
  function rhex(n) {
    var s = "", j;
    for (j = 0; j < 4; j++) s += ("0" + ((n >> (j * 8 + 4)) & 0x0F).toString(16)).slice(-1) + ("0" + ((n >> (j * 8)) & 0x0F).toString(16)).slice(-1);
    return s;
  }
  function md5(s) {
    s = unescape(encodeURIComponent(s));
    return md51(s).map(rhex).join("");
  }

  try {
    var h = {};
    Object.keys($request.headers || {}).forEach(function (k) { h[k.toLowerCase()] = $request.headers[k]; });
    if (h["xs"] || h["x-sign"]) {
      var url = $request.url || "";
      var path = url.replace(/^https?:\/\/[^\/]+/, "").split("?")[0];
      var body = $request.body || "";
      var results = [];
      if (h["xs"]) {
        var S = "_Leadeon/SecurityOrganization";
        var shortPath = path.replace(/^\/biz-orange/, "");
        var lastSeg = path.split("/").pop();
        var cands = {
          "path_body_suffix": path + "_" + body + S,
          "body_suffix": body + S,
          "path_body": path + "_" + body,
          "fullurl_body_suffix": url.split("?")[0] + "_" + body + S,
          "shortpath_body_suffix": shortPath + "_" + body + S,
          "lastseg_body_suffix": lastSeg + "_" + body + S,
          "body_path_suffix": body + "_" + path + S,
          "path_suffix_body": path + S + "_" + body,
          "suffix_path_body": "Leadeon/SecurityOrganization_" + path + "_" + body,
          "path_body_time_suffix": path + "_" + body + "_" + (h["x-time"]||"") + S,
          "path_body_nonce_suffix": path + "_" + body + "_" + (h["x-nonce"]||"") + S,
          "token_path_body_suffix": (h["x-token"]||"") + "_" + path + "_" + body + S,
          "path_body_token_suffix": path + "_" + body + "_" + (h["x-token"]||"") + S,
          "body_only": body,
          "path_only_suffix": path + S
        };
        Object.keys(cands).forEach(function (name) {
          if (md5(cands[name]) === h["xs"].toLowerCase()) results.push("xs MATCH " + name);
        });
        if (!results.length) results.push("xs no match");
      }
      if (h["x-sign"] && h["x-token"]) {
        var jsid = ((h["cookie"] || "").match(/JSESSIONID=([^;]+)/) || [])[1] || "";
        var calc = md5(h["x-token"] + "_" + h["x-time"] + "_" + h["x-nonce"] + "_" + jsid);
        results.push("x-sign " + (calc === h["x-sign"].toLowerCase() ? "MATCH" : "no match"));
      }
      var line = "[cmcc-verify] " + path + " -> " + results.join(", ");
      console.log(line);
      var prev = $persistentStore.read("cmcc_verify_log") || "";
      $persistentStore.write((prev + "\n" + line).slice(-4000), "cmcc_verify_log");
    }
  } catch (e) {
    console.log("[cmcc-verify] error " + e);
  }
  $done({});
})();
