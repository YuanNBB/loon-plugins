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

  var nodes = [];
  try { nodes = JSON.parse($persistentStore.read("speedtest_nodes") || "[]"); } catch (e) {}
  if (!nodes.length) {
    $notification.post("节点下载速度测试", "还没有节点列表", "长按任意节点可测单个；全部节点列表等 Muse 连上 Loon 后帮你写入");
    $done({});
    return;
  }

  var results = [];
  (function next(i) {
    if (i >= nodes.length) { report(results); return; }
    console.log("[speedtest] (" + (i + 1) + "/" + nodes.length + ") " + nodes[i]);
    testNode(nodes[i]).then(function (r) { results.push(r); next(i + 1); });
  })(0);
})();
