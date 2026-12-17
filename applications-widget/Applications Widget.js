// Scriptable widget: Usul of al-Shatibiyyah applications
// Widget Parameter = your Apps Script web app URL ending in ?key=...
// Works in Small and Medium sizes.

const URL_ = (args.widgetParameter || "").trim()
  || "PASTE_WEB_APP_URL_HERE?key=CHANGE_ME_TO_A_LONG_RANDOM_KEY"; // used when run inside the app

const MAROON = new Color("#621B1C");
const PAPER = Color.dynamic(new Color("#FBF7EF"), new Color("#1C1716"));
const INK = Color.dynamic(new Color("#1A1412"), new Color("#F4EEE6"));
const MUTED = Color.dynamic(new Color("#5E554D"), new Color("#B8ADA2"));
const ACCENT = Color.dynamic(MAROON, new Color("#D98C8C"));
const GOLD = new Color("#B08D4A");
const RED = Color.dynamic(new Color("#B3261E"), new Color("#F2B8B5"));

async function load() {
  const req = new Request(URL_);
  req.timeoutInterval = 20;
  const d = await req.loadJSON();
  if (d.error) throw new Error(d.error);
  Keychain.set("apps-widget-cache", JSON.stringify(d));
  return { d, stale: false };
}

async function getData() {
  try { return await load(); }
  catch (e) {
    if (Keychain.contains("apps-widget-cache"))
      return { d: JSON.parse(Keychain.get("apps-widget-cache")), stale: true };
    throw e;
  }
}

const money = (n) => "$" + Number(n).toLocaleString("en-CA");

function txt(stack, s, size, color, weight = "regular") {
  const t = stack.addText(String(s));
  t.font = weight === "bold" ? Font.boldRoundedSystemFont(size)
    : weight === "semibold" ? Font.semiboldSystemFont(size) : Font.systemFont(size);
  t.textColor = color;
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.6;
  return t;
}

function stat(parent, label, value, color = INK) {
  const s = parent.addStack();
  s.layoutVertically();
  txt(s, value, 20, color, "bold");
  txt(s, label, 11, MUTED);
  return s;
}

async function build() {
  const w = new ListWidget();
  w.backgroundColor = PAPER;
  w.setPadding(14, 14, 12, 14);
  w.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000);
  w.url = "https://docs.google.com/spreadsheets/d/1uWXNBOHsF__iJFqUTFwU2r8unfyvv31-2XlXfZCMdhc/edit";

  let data;
  try { data = await getData(); }
  catch (e) {
    txt(w, "Applications", 13, ACCENT, "semibold");
    w.addSpacer(6);
    const t = w.addText("Couldn’t load. Check the Widget Parameter URL.\n" + e.message);
    t.font = Font.systemFont(11); t.textColor = MUTED;
    return w;
  }
  const { d, stale } = data;
  const small = config.widgetFamily === "small" || !config.widgetFamily;

  txt(w, small ? "Shatibiyyah apps" : d.course + " · Applications", 12, ACCENT, "semibold");
  w.addSpacer(4);

  const top = w.addStack();
  top.bottomAlignContent();
  txt(top, d.total, small ? 40 : 44, INK, "bold");
  top.addSpacer(6);
  const sub = top.addStack(); sub.layoutVertically();
  txt(sub, "applicants", 12, MUTED);
  sub.addSpacer(6);

  w.addSpacer(small ? 4 : 6);
  const row = w.addStack();
  row.centerAlignContent();
  stat(row, "Male", d.male);
  row.addSpacer(small ? 12 : 18);
  stat(row, "Female", d.female);
  if (!small) {
    row.addSpacer(18);
    stat(row, "Est. income", money(d.income), GOLD);
    row.addSpacer(18);
    stat(row, "Can’t pay", d.cantPay, d.cantPay ? RED : INK);
  }

  w.addSpacer();
  const foot = w.addStack();
  if (small) {
    txt(foot, money(d.income) + " · " + d.cantPay + " can’t pay", 10, d.cantPay ? RED : MUTED);
  } else {
    const df = new DateFormatter(); df.dateFormat = "MMM d, h:mm a";
    const upd = "Updated " + df.string(new Date(d.updated)) + (stale ? " (offline)" : "");
    txt(foot, upd, 10, MUTED);
    if (d.noAnswer) { foot.addSpacer(); txt(foot, d.noAnswer + " left tuition blank", 10, MUTED); }
  }
  return w;
}

const widget = await build();
if (config.runsInWidget) Script.setWidget(widget);
else await widget.presentMedium();
Script.complete();
