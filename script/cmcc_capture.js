// cmcc_capture.js — 抓取中国移动签到有礼的 app_token 凭证
// 触发：打开中国移动 App -> 签到有礼，页面登录时发出的 appTokenLogin 请求
// 只保存签到脚本需要的字段到本地持久存储，不上传任何地方。
(function () {
  try {
    var body = JSON.parse($request.body || "{}");
    if (body.token) {
      var cred = {
        token: body.token,
        provinceCode: body.provinceCode || "",
        cityCode: body.cityCode || "",
        userCheckId: body.userCheckId || "",
        carrierOperator: body.carrierOperator || "002",
        appVersionCode: body.appVersionCode || "12.5.2",
        savedAt: Date.now()
      };
      var old = $persistentStore.read("cmcc_cred");
      $persistentStore.write(JSON.stringify(cred), "cmcc_cred");
      if (!old || JSON.parse(old).token !== cred.token) {
        $notification.post("中国移动签到", "", "凭证抓取成功，可以关掉抓取开关了");
      }
    }
  } catch (e) {
    console.log("[cmcc-capture] " + e);
  }
  $done({});
})();
