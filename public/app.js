"use strict";

/* ---------- Pure date maths (UTC day numbers avoid daylight-saving errors) ---------- */
function daysInMonth(y, m) { return new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); }
function addMonths(y, m, d, n) {
  const t = y * 12 + m + n, ny = Math.floor(t / 12), nm = t - ny * 12;
  return Date.UTC(ny, nm, Math.min(d, daysInMonth(ny, nm)));
}
function parseISO(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
  if (!m) return null;
  const y = +m[1], mo = +m[2] - 1, d = +m[3];
  const t = Date.UTC(y, mo, d), c = new Date(t);
  return c.getUTCFullYear() === y && c.getUTCMonth() === mo && c.getUTCDate() === d ? { y, m: mo, d, t } : null;
}
function computeAge(b, to) {
  let months = (to.y - b.y) * 12 + (to.m - b.m);
  if (addMonths(b.y, b.m, b.d, months) > to.t) months--;
  const anchor = addMonths(b.y, b.m, b.d, months);
  const days = Math.round((to.t - anchor) / 864e5);
  const totalDays = Math.round((to.t - b.t) / 864e5);
  let ny = to.y, next = Date.UTC(ny, b.m, Math.min(b.d, daysInMonth(ny, b.m)));
  if (next < to.t) { ny++; next = Date.UTC(ny, b.m, Math.min(b.d, daysInMonth(ny, b.m))); }
  return {
    years: Math.floor(months / 12), months: months % 12, days,
    totalMonths: months, totalDays, totalWeeks: Math.floor(totalDays / 7), totalHours: totalDays * 24,
    nextBirthdayIn: Math.round((next - to.t) / 864e5),
    bornWeekday: new Intl.DateTimeFormat("en", { weekday: "long", timeZone: "UTC" }).format(b.t)
  };
}
if (typeof module !== "undefined") module.exports = { parseISO, computeAge };

/* ---------- Page ---------- */
if (typeof document !== "undefined") (function () {
  const $ = (id) => document.getElementById(id);
  const fmt = new Intl.NumberFormat();
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  const todayISO = () => { const n = new Date(); return n.getFullYear() + "-" + String(n.getMonth() + 1).padStart(2, "0") + "-" + String(n.getDate()).padStart(2, "0"); };
  const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");

  const dob = $("dob"), asof = $("asof"), form = $("form");
  dob.max = asof.max = todayISO();
  asof.value = todayISO();

  /* Toast */
  let toastTimer;
  function toast(msg, actionLabel, action) {
    $("toastMsg").textContent = msg;
    const b = $("toastAct");
    b.hidden = !actionLabel;
    if (actionLabel) { b.textContent = actionLabel; b.onclick = action; }
    $("toast").classList.add("show");
    clearTimeout(toastTimer);
    if (!actionLabel) toastTimer = setTimeout(() => $("toast").classList.remove("show"), 3200);
  }

  /* Odometer */
  function buildOdo(el, value) {
    el.textContent = "";
    const strips = [];
    String(value).split("").forEach(() => {
      const d = document.createElement("span"), s = document.createElement("span");
      d.className = "digit"; s.className = "strip";
      for (let i = 0; i < 10; i++) { const n = document.createElement("span"); n.textContent = i; s.appendChild(n); }
      d.appendChild(s); el.appendChild(d); strips.push(s);
    });
    const go = () => String(value).split("").forEach((c, i) => { strips[i].style.transform = "translateY(" + (-c) + "em)"; });
    if (reduce) { strips.forEach((s) => (s.style.transition = "none")); go(); } else requestAnimationFrame(() => requestAnimationFrame(go));
  }

  /* Live seconds */
  let tick, birthLocalMs;
  function startLive(b) {
    clearInterval(tick);
    birthLocalMs = new Date(b.y, b.m, b.d).getTime();
    const upd = () => { $("liveN").textContent = fmt.format(Math.max(0, Math.floor((Date.now() - birthLocalMs) / 1000))); };
    upd(); tick = setInterval(() => { if (!document.hidden) upd(); }, 1000);
  }

  let lastText = "";
  function calculate() {
    const b = parseISO(dob.value), t = parseISO(asof.value || todayISO());
    const err = $("dobErr");
    dob.removeAttribute("aria-invalid"); err.textContent = "";
    let msg = "";
    if (!dob.value) msg = "Please choose your date of birth.";
    else if (!b || b.y < 1900) msg = "That date is not valid. Use a date from 1900 onwards.";
    else if (!t) msg = "The comparison date is not valid.";
    else if (b.t > t.t) msg = "Date of birth cannot be after the comparison date.";
    if (msg) { err.textContent = msg; dob.setAttribute("aria-invalid", "true"); $("result").hidden = true; clearInterval(tick); dob.focus(); return; }

    const r = computeAge(b, t);
    const isToday = asof.value === todayISO() || !asof.value;
    lastText = "I am " + plural(r.years, "year") + ", " + plural(r.months, "month") + " and " + plural(r.days, "day") + " old.";
    $("resText").textContent = "You are " + plural(r.years, "year") + ", " + plural(r.months, "month") + " and " + plural(r.days, "day") + " old.";
    buildOdo($("oY"), r.years); buildOdo($("oM"), r.months); buildOdo($("oD"), r.days);
    const nb = r.nextBirthdayIn === 0 ? "Today. Happy birthday!" : plural(r.nextBirthdayIn, "day");
    const facts = [["Born on a", r.bornWeekday], ["Next birthday in", nb], ["Total months", fmt.format(r.totalMonths)],
      ["Total weeks", fmt.format(r.totalWeeks)], ["Total days", fmt.format(r.totalDays)], ["Total hours", fmt.format(r.totalHours)]];
    const ul = $("facts"); ul.textContent = "";
    facts.forEach(([k, v]) => { const li = document.createElement("li"), s = document.createElement("span"), st = document.createElement("strong"); s.textContent = k; st.textContent = v; li.append(s, st); ul.appendChild(li); });
    $("result").hidden = false;
    $("live").hidden = !isToday;
    if (isToday) startLive(b); else clearInterval(tick);
    store[$("remember").checked ? "set" : "del"]("dob", dob.value);
    $("result").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    maybeOfferInstall();
  }

  form.addEventListener("submit", (e) => { e.preventDefault(); calculate(); });
  form.addEventListener("reset", () => {
    setTimeout(() => { asof.value = todayISO(); $("dobErr").textContent = ""; dob.removeAttribute("aria-invalid"); $("result").hidden = true; clearInterval(tick); store.del("dob"); }, 0);
  });

  const saved = store.get("dob");
  if (saved && parseISO(saved)) { dob.value = saved; $("remember").checked = true; calculate(); window.scrollTo(0, 0); }

  /* Share */
  $("shareBtn").addEventListener("click", async () => {
    const data = { title: "Age Calculator", text: lastText, url: location.origin + location.pathname };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.text + " " + data.url); toast("Copied to clipboard"); }
    } catch (e) { if (e.name !== "AbortError") toast("Could not share. Try copying the text manually."); }
  });

  /* Theme */
  const themeBtn = $("themeBtn");
  function syncTheme() { themeBtn.setAttribute("aria-label", window.__theme.current() === "dark" ? "Switch to light theme" : "Switch to dark theme"); }
  themeBtn.addEventListener("click", () => { window.__theme.set(window.__theme.current() === "dark" ? "light" : "dark"); syncTheme(); });
  syncTheme();

  /* Install */
  let deferred = null;
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; $("installBtn").hidden = standalone; });
  addEventListener("appinstalled", () => { deferred = null; $("installBtn").hidden = true; $("installCard").hidden = true; toast("Installed. Find it on your home screen."); });
  function maybeOfferInstall() {
    if (standalone || store.get("installDismissed") || !(deferred || isIOS)) return;
    setTimeout(() => { if (!store.get("installDismissed")) $("installCard").hidden = false; }, 4000);
  }
  async function install() {
    if (deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; $("installBtn").hidden = true; $("installCard").hidden = true; }
    else if (isIOS) $("iosDialog").showModal();
  }
  $("installBtn").addEventListener("click", install);
  $("installGo").addEventListener("click", install);
  $("installNo").addEventListener("click", () => { store.set("installDismissed", "1"); $("installCard").hidden = true; });
  $("iosClose").addEventListener("click", () => $("iosDialog").close());
  if (isIOS && !standalone) $("installBtn").hidden = false;

  /* Service worker and update flow */
  if ("serviceWorker" in navigator) {
    addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").then((reg) => {
        const offer = (w) => toast("A new version is ready.", "Refresh", () => w.postMessage("SKIP_WAITING"));
        if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
        reg.addEventListener("updatefound", () => {
          const w = reg.installing;
          w && w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) offer(w); });
        });
      }).catch(() => {});
      let reloaded = false;
      const hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadController && !reloaded) { reloaded = true; location.reload(); } });
    });
  }
  addEventListener("offline", () => toast("You are offline. The calculator still works."));
})();
