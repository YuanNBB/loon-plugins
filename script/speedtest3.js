// speedtest.js — 节点下载速度测试
// 长按节点运行：测单个节点；手动运行：测 persistentStore 里 speedtest_nodes 列出的全部节点。
// 每节点下载 3MB（Cloudflare 测速文件），顺序执行，结果按速度排序通知。
(function () {
  var BYTES = 3000000;
  var URL = "https://speed.cloudflare.com/__down?bytes=" + BYTES;

  function testNode(node) {
    return new Promise(function (resolve) {
      var start = Date.now();
      $httpClient.get({ url: URL, node: node, timeout: 20000, "binary-mode": true }, function (err, resp, data) {
        var sec = (Date.now() - start) / 1000;
        if (err || !data || data.length < BYTES * 0.9) {
          resolve({ node: node, mbps: 0, note: err ? "失败" : "数据不完整" });
        } else {
          resolve({ node: node, mbps: (data.length * 8) / sec / 1000000, sec: sec });
        }
      });
    });
  }

  function report(results) {
    results.sort(function (a, b) { return b.mbps - a.mbps; });
    var lines = results.map(function (r) {
      return r.mbps > 0
        ? r.node + "：" + r.mbps.toFixed(1) + " Mbps（" + r.sec.toFixed(1) + "s）"
        : r.node + "：" + r.note;
    });
    console.log("[speedtest]\n" + lines.join("\n"));
    $notification.post("节点下载速度测试", "共 " + results.length + " 个节点，每节点 3MB", lines.join("\n"));
    $done({ title: "下载速度测试", htmlMessage: lines.join("<br>") });
  }

  var single = "";
  try { single = ($environment && $environment.params && $environment.params.node) || ""; } catch (e) {}

  if (single) {
    testNode(single).then(function (r) { report([r]); });
    return;
  }

  // 用 $config API 枚举全部节点：getConfig 拿策略组，getSubPolicies 拿组内成员，
  // 剔除策略组名和 DIRECT/REJECT，剩下的就是叶子节点。
  function collectNodes(cb) {
    var groups = [];
    try { groups = JSON.parse($config.getConfig() || "{}").all_policy_groups || []; } catch (e) {}
    if (!groups.length) { cb([]); return; }
    var groupSet = {};
    groups = groups.map(function (g) { return typeof g === "string" ? g : (g && (g.name || g.policy)); }).filter(Boolean);
    groups.forEach(function (g) { groupSet[g] = true; });
    var found = {}, pending = groups.length;
    groups.forEach(function (g) {
      $config.getSubPolicies(g, function (text) {
        try {
          (text ? JSON.parse(text) : []).forEach(function (item) {
            var name = typeof item === "string" ? item : (item && (item.name || item.policy || item.node));
            if (name && !groupSet[name] && name !== "DIRECT" && name !== "REJECT") found[name] = true;
          });
        } catch (e) {}
        if (--pending === 0) cb(Object.keys(found));
      });
    });
  }

  collectNodes(function (nodes) {
    if (!nodes.length) {
      $notification.post("节点下载速度测试", "没枚举到节点", "请确认 Loon 版本支持 $config API，或长按节点测单个");
      $done({});
      return;
    }
    runAll(nodes);
  });
  return;

  function runAll(nodes) {

  var results = [];
  (function next(i) {
    if (i >= nodes.length) { report(results); return; }
    console.log("[speedtest] (" + (i + 1) + "/" + nodes.length + ") " + nodes[i]);
    testNode(nodes[i]).then(function (r) { results.push(r); next(i + 1); });
  })(0);
  }
})();
