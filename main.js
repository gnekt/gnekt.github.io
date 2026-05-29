/* ===========================================================
   christian di maio — minimal terminal soul.
   the page reads fine with JS off. this just adds the prompt.
   =========================================================== */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var promptEl = document.getElementById("prompt");
  var typedEl  = document.getElementById("typed");
  var realEl   = document.getElementById("real");
  var curEl    = document.getElementById("cur");
  var log      = document.getElementById("log");

  /* ---------- warmth toggle ---------- */
  var warmBtn = document.getElementById("warm");
  try { if (localStorage.getItem("warm") === "1") document.body.classList.add("warm"); } catch (e) {}
  if (warmBtn) warmBtn.addEventListener("click", function () {
    document.body.classList.toggle("warm");
    try { localStorage.setItem("warm", document.body.classList.contains("warm") ? "1" : "0"); } catch (e) {}
  });

  if (!promptEl || !realEl || !typedEl) return;

  /* keep the fake cursor glued after whatever has been typed */
  function render() { typedEl.textContent = realEl.value; }
  realEl.addEventListener("input", render);

  /* clicking the prompt line focuses the (hidden) real input */
  promptEl.addEventListener("click", function () { realEl.focus(); });
  document.addEventListener("keydown", function (e) {
    // start typing anywhere (ignore modifiers / when already focused / in links)
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (document.activeElement === realEl) return;
    if (e.key.length === 1 || e.key === "Backspace") { realEl.focus(); }
  });

  /* ---------- type out `whoami` on load, then hand over ---------- */
  function typeIntro(done) {
    var w = "whoami";
    if (reduce) { realEl.value = w; render(); return done(); }
    var i = 0;
    (function step() {
      realEl.value = w.slice(0, i);
      render();
      if (i++ < w.length) setTimeout(step, 95);
      else setTimeout(done, 500);
    })();
  }

  /* ---------- commands ---------- */
  var nav = {
    home: "home", whoami: "home",
    research: "research",
    unaiverse: "unaiverse",
    projects: "projects", code: "projects",
    publications: "publications", pubs: "publications", papers: "publications",
    before: "before", work: "before", experience: "before",
    photos: "photos", photography: "photos",
    contact: "contact", email: "contact"
  };

  function line(html, cls) {
    var d = document.createElement("div");
    if (cls) d.className = cls;
    d.innerHTML = html;
    log.appendChild(d);
  }
  function esc(s) { return s.replace(/[&<>]/g, function (c) { return { "&":"&amp;","<":"&lt;",">":"&gt;" }[c]; }); }
  function go(id) {
    var el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  var HELP = "sections: research · unaiverse · projects · pubs · before · photos · contact\n" +
             "type one to jump there, or just scroll. ls, clear, help also work.";

  function run(raw) {
    var cmd = raw.trim();
    realEl.value = ""; render();
    if (!cmd) return;
    line('<span class="e">christian@pisa:~$</span> ' + esc(cmd));

    var a = cmd.toLowerCase().split(/\s+/);
    var b = a[0];

    if (b === "clear" || b === "cls") { log.innerHTML = ""; return; }
    if (b === "help" || b === "?" ) { line(HELP); return; }
    if (b === "ls" || b === "dir") { line("research/  unaiverse/  projects/  publications/  before/  photos/  contact/"); return; }
    if (b === "cat" && a[1]) b = a[1].replace(/\.(md|txt|pdf)$/, "");

    if (nav.hasOwnProperty(b)) { go(nav[b]); return; }

    // a few easter eggs, because he asked for terminal and he is self-ironic
    if (a[0] === "sudo") { line("you are not in the sudoers file. this incident will be reported.", "err"); return; }
    if (b === "bread" || /(install|eat) bread/.test(cmd.toLowerCase())) {
      line("E: package 'bread' has unmet dependency: gluten. coeliac, remember? skipping.", "err"); return;
    }
    if (b === "ferrari") { line("Ferrari."); return; }
    if (a[0] === "rm" && /-[a-z]*r[a-z]*f|-[a-z]*f[a-z]*r/.test(cmd)) { line("absolutely not.", "err"); return; }
    if (b === "exit" || b === "quit") { line("you can close the tab, but the tab never closes you."); return; }

    line(esc(a[0]) + ": command not found. try 'help'.", "err");
  }

  realEl.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); run(realEl.value); }
    if (e.key === "l" && e.ctrlKey) { e.preventDefault(); log.innerHTML = ""; }
  });

  typeIntro(function () { /* leave whoami sitting there; the page is the answer */ });

  /* ---------- the red button: do not click ---------- */
  var redBtn = document.getElementById("redbutton");
  var boom = document.getElementById("boom");
  var boomText = document.getElementById("boom-text");
  var booming = false;

  // a (fake) kernel panic, then the real warning
  var LINES = [
    { t: "[ 4823.119273] ------------[ cut here ]------------", c: "dim" },
    { t: "[ 4823.119281] kernel BUG at mm/christian.c:404!", c: "dim" },
    { t: "[ 4823.119284] invalid opcode: 0000 [#1] SMP PREEMPT", c: "dim" },
    { t: "[ 4823.119290] CPU: 0 PID: 1 Comm: do-not-click Not tainted 6.9.0-cdm", c: "dim" },
    { t: "[ 4823.119295] Hardware name: Christian/Brain-v1, BIOS 0.0.1 04/04/1996", c: "dim" },
    { t: "[ 4823.119299] RIP: 0010:curiosity_handler+0x42/0x404", c: "dim" },
    { t: "[ 4823.119302] RSP: 0018:ffffae71 EFLAGS: 00010282", c: "dim" },
    { t: "[ 4823.119305] Call Trace:", c: "dim" },
    { t: "[ 4823.119308]  <TASK>", c: "dim" },
    { t: "[ 4823.119310]  user_clicked_the_button+0x00/0xbad", c: "dim" },
    { t: "[ 4823.119312]  ignored_the_warning+0x1f/0x44", c: "dim" },
    { t: "[ 4823.119314]  consequences+0xff/0xff", c: "dim" },
    { t: "[ 4823.119316]  </TASK>", c: "dim" },
    { t: "[ 4823.119319] Kernel panic - not syncing: you were warned.", c: "panic" },
    { t: "[ 4823.119322] ---[ end Kernel panic - not syncing ]---", c: "dim" },
    { t: "", c: "" },
    { t: "> Now my computer will reboot.", c: "msg" },
    { t: "> Now I'm very, very hungry.", c: "msg" },
    { t: "> DON'T DO IT AGAIN!", c: "yell" },
    { t: "", c: "" },
    { t: "rebooting", c: "reboot" }
  ];

  function renderBoom(n, extra) {
    var out = "";
    for (var k = 0; k < n; k++) {
      var L = LINES[k];
      var t = esc(L.t);
      if (k === LINES.length - 1 && extra) t += extra;
      out += L.c ? '<span class="' + L.c + '">' + t + "</span>" : t;
      out += "\n";
    }
    boomText.innerHTML = out + '<span class="cur"></span>';
  }

  function endBoom() {
    boom.classList.add("off");
    setTimeout(function () {
      boom.classList.remove("on", "off");
      boomText.innerHTML = "";
      booming = false;
    }, 470);
  }

  function lineDelay(L) {
    if (L.c === "panic") return 700;
    if (L.c === "yell") return 760;
    if (L.c === "msg") return 480;
    if (L.t === "") return 220;
    return 52; // the dump scrolls fast, like the real thing
  }

  function runBoom() {
    if (booming) return;
    booming = true;
    boom.classList.add("on");

    if (reduce) {
      renderBoom(LINES.length, "....");
      setTimeout(endBoom, 3600);
      return;
    }

    var n = 0;
    (function step() {
      n++;
      renderBoom(n);
      if (n >= LINES.length) {
        var dots = 0;
        var di = setInterval(function () {
          dots++;
          renderBoom(LINES.length, ".".repeat(dots));
          if (dots >= 5) { clearInterval(di); setTimeout(endBoom, 560); }
        }, 300);
        return;
      }
      setTimeout(step, lineDelay(LINES[n - 1]));
    })();
  }

  if (redBtn && boom && boomText) redBtn.addEventListener("click", runBoom);
})();
