// Sends one web push notification to the phone that enabled notifications in the app.
// PUSH_CONFIG (a repository secret) holds that phone's subscription and its key pair.
const fs = require("fs");
const webpush = require("web-push");

async function main() {
  let cfg;
  try { cfg = JSON.parse(process.env.PUSH_CONFIG || ""); } catch (e) { cfg = null; }
  if (!cfg || !cfg.sub || !cfg.pub || !cfg.priv) {
    console.error("PUSH_CONFIG secret is missing or not valid. Enable notifications in the app and paste the code as the PUSH_CONFIG secret.");
    process.exit(1);
  }
  let msg;
  if (process.env.EVENT_NAME === "schedule") {
    const table = JSON.parse(fs.readFileSync("push/schedule.json", "utf8"));
    msg = table.find((x) => x.cron === process.env.CRON);
    if (!msg) { console.log("No message for schedule", process.env.CRON); return; }
  } else {
    msg = { tag: "test", title: "صانع العادات", body: "تنبيه تجريبي: التنبيهات شغّالة." };
  }
  webpush.setVapidDetails("https://gindex96.github.io/Habits/", cfg.pub, cfg.priv);
  const res = await webpush.sendNotification(cfg.sub, JSON.stringify({ title: msg.title, body: msg.body, tag: msg.tag }), { TTL: 3600, urgency: "high" });
  console.log("Sent", msg.tag, "status", res.statusCode);
}
main().catch((e) => { console.error("Send failed:", e.statusCode || "", e.body || e.message); process.exit(1); });
