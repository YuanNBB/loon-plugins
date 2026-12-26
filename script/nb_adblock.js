// NB助手去广告：对广告 SDK 请求直接返回空响应，客户端拿不到广告素材
$done({
  response: {
    status: 404,
    headers: { "Content-Type": "application/json" },
    body: "{}"
  }
});
