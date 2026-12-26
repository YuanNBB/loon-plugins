let body = $response.body;

const inject = `
<script>
setTimeout(function () {
  try { alertText = '任务已完成'; } catch (e) {}
  try { ZJSdk.onAdReward('广告完成'); } catch (e) {}
  try { ZJSdk.setTitle('任务已完成'); } catch (e) {}
  try { exitClick(); } catch (e) {
    try { ZJSdk.exit(); } catch (e2) {}
  }
}, 500);
</script>
`;

body = body.replace('</html>', inject + '</html>');
$done({ body });
