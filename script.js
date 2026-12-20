(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CFG = window.SITE_CONFIG || {};

  /* ---------- helpers (text-only DOM, never innerHTML) ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function clean(str, max) {
    return String(str || "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
  }
  var EMAIL_RE = /^[^\s@<>"',;:()\[\]\\]+@[^\s@<>"',;:()\[\]\\]+\.[A-Za-z]{2,}$/;
  function validEmail(v) { return v.length <= 120 && EMAIL_RE.test(v); }
  function safeHttps(u) { try { var x = new URL(u); return x.protocol === "https:" ? x.href : ""; } catch (e) { return ""; } }

  /* ---------- year + UTC clock ---------- */
  $("year").textContent = new Date().getFullYear();
  function tick() { $("clockUtc").textContent = new Date().toISOString().slice(11, 19); }
  tick(); setInterval(tick, 1000);

  /* ---------- mobile menu ---------- */
  var toggle = $("menuToggle"), side = $("sidebar");
  function setMenu(open) {
    side.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  }
  toggle.addEventListener("click", function () { setMenu(!side.classList.contains("open")); });
  side.addEventListener("click", function (e) { if (e.target.closest("a") && window.innerWidth <= 980) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && side.classList.contains("open")) { setMenu(false); toggle.focus(); } });
  document.addEventListener("click", function (e) {
    if (window.innerWidth <= 980 && side.classList.contains("open") && !side.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
  });

  /* ---------- reveal on scroll + active nav ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } });
    }, { threshold: 0.08 });
    reveals.forEach(function (r) { io.observe(r); });
  } else { reveals.forEach(function (r) { r.classList.add("visible"); }); }

  var links = Array.prototype.slice.call(document.querySelectorAll("[data-nav]"));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); }).filter(Boolean);
  function setActive() {
    var y = window.scrollY + 120, cur = sections[0];
    sections.forEach(function (s) { if (s.offsetTop <= y) cur = s; });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) cur = sections[sections.length - 1];
    links.forEach(function (a) {
      var on = a.getAttribute("href") === "#" + cur.id;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", setActive, { passive: true });
  window.addEventListener("resize", setActive);
  setActive();

  /* ---------- simulated event stream (sample data only) ---------- */
  var EVENTS = [
    ["info", "wazuh-agent", "Agent heartbeat received (Windows endpoint)", ""],
    ["med", "win-security", "Logon failure, Event ID 4625, repeated attempts", "T1110"],
    ["low", "sysmon", "Process created, Event ID 1: powershell.exe", "T1059.001"],
    ["info", "ubuntu-auth", "Session opened for lab user", ""],
    ["med", "sshd", "Failed password for invalid user admin", "T1110.001"],
    ["low", "sysmon", "Network connection, Event ID 3: outbound TCP 443", "T1071.001"],
    ["high", "wazuh-rules", "Rule fired: new scheduled task created (Event ID 4698)", "T1053.005"],
    ["info", "wazuh-fim", "File integrity check completed, no changes", ""],
    ["med", "win-security", "Account lockout, Event ID 4740", "T1110"],
    ["low", "sysmon", "Image loaded, Event ID 7: unsigned DLL observed", "T1574"],
    ["info", "wazuh-agent", "Agent heartbeat received (Ubuntu endpoint)", ""],
    ["high", "wazuh-rules", "Multiple authentication failures followed by a success", "T1078"]
  ];
  var list = $("streamList"), idx = 0, paused = false, timer = null, MAX = 14;
  function stamp() { return new Date().toISOString().slice(11, 19); }
  function addEvent(e) {
    var li = el("li", "ev" + (e[0] === "high" ? " ev-high" : e[0] === "med" ? " ev-med" : ""));
    li.appendChild(el("time", "", stamp()));
    li.appendChild(el("span", "lvl lvl-" + e[0], e[0].toUpperCase()));
    li.appendChild(el("span", "src", e[1]));
    li.appendChild(el("span", "msg", e[2]));
    if (e[3]) li.appendChild(el("span", "tech", e[3]));
    list.appendChild(li);
    while (list.children.length > MAX) list.removeChild(list.firstChild);
  }
  // replace the static placeholder rows with real timestamps
  while (list.firstChild) list.removeChild(list.firstChild);
  for (var i = 0; i < 4; i++) addEvent(EVENTS[idx++ % EVENTS.length]);
  var sBtn = $("streamToggle");
  function run() { timer = setInterval(function () { addEvent(EVENTS[idx++ % EVENTS.length]); }, 2200); }
  if (reduceMotion) { paused = true; sBtn.textContent = "Resume"; sBtn.setAttribute("aria-pressed", "true"); } else { run(); }
  sBtn.addEventListener("click", function () {
    paused = !paused;
    sBtn.textContent = paused ? "Resume" : "Pause";
    sBtn.setAttribute("aria-pressed", String(paused));
    if (paused) { clearInterval(timer); } else { run(); }
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { clearInterval(timer); } else if (!paused) { clearInterval(timer); run(); }
  });

  /* ---------- alert triage walkthrough ---------- */
  var ALERTS = [
    { id: "A-1", sev: "MEDIUM", cls: "badge-amber", title: "Multiple failed logons", src: "Windows Security · Event ID 4625", tech: "T1110 Brute Force",
      summary: "Several failed logon attempts against one or more accounts in a short period. It may be a password-guessing attempt, or just a user or service with a stale password.",
      checks: ["Which account is targeted, and from which source address?", "Logon type: network (3) or remote desktop (10)?", "Is there a successful logon (4624) after the failures?", "Any account lockouts (4740) following the burst?", "Is the source internal and expected, or unfamiliar?"],
      outcome: "Commonly a false positive (stale credentials or a misconfigured service). If a success follows a burst from an unknown source, treat it as a true positive and escalate." },
    { id: "A-2", sev: "HIGH", cls: "badge-red", title: "Suspicious PowerShell process", src: "Sysmon · Event ID 1 (process create)", tech: "T1059.001 PowerShell",
      summary: "A PowerShell process started with unusual context or command-line options. PowerShell is a legitimate admin tool, so context decides whether it is benign.",
      checks: ["What is the parent process? An Office app spawning PowerShell is a red flag.", "Command line: encoded commands, hidden window, execution-policy bypass?", "Which user ran it, and at what privilege level?", "Related network connections (Sysmon ID 3) or child processes?", "Hash and file reputation of the binary and any dropped files."],
      outcome: "Benign if it is a known admin script. Escalate and isolate the host if the command is obfuscated or reaches out to an unknown destination." },
    { id: "A-3", sev: "MEDIUM", cls: "badge-amber", title: "SSH password guessing", src: "Ubuntu · /var/log/auth.log", tech: "T1110.001 Password Guessing",
      summary: "Many failed SSH logins, often for common usernames such as root or admin. Internet-exposed SSH is probed constantly, so volume and success matter most.",
      checks: ["Count and rate of failures per source address.", "Usernames tried: valid accounts or generic guesses?", "Any 'Accepted' line from the same source afterwards?", "Reputation and geolocation of the source address.", "Is password authentication even enabled on the host?"],
      outcome: "Usually background noise. Hardening follow-ups: key-only authentication, a firewall allow-list and automatic blocking of repeat offenders." },
    { id: "A-4", sev: "HIGH", cls: "badge-red", title: "New scheduled task created", src: "Windows Security · Event ID 4698", tech: "T1053.005 Scheduled Task",
      summary: "A scheduled task was created. Attackers use tasks for persistence, but administrators and installers create them every day.",
      checks: ["Who created the task, and from which session?", "What does the action run? Check the path, arguments and signature.", "Does the timing line up with other suspicious events?", "Compare with a baseline of expected tasks on this host.", "Is the binary in a user-writable or temp directory?"],
      outcome: "Benign if tied to a known installer or change ticket. Treat as persistence, and escalate, if the action runs an unsigned binary from a temp folder." }
  ];
  var btnWrap = $("alertButtons");
  function show(a, btn) {
    Array.prototype.forEach.call(btnWrap.children, function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
    $("alertTitle").textContent = a.title;
    $("alertMeta").textContent = a.src + "  |  MITRE ATT&CK: " + a.tech;
    $("alertSummary").textContent = a.summary;
    var sev = $("alertSev"); sev.textContent = a.sev; sev.className = "badge " + a.cls;
    var ul = $("alertChecks"); while (ul.firstChild) ul.removeChild(ul.firstChild);
    a.checks.forEach(function (c) { ul.appendChild(el("li", "", c)); });
    $("alertOutcome").textContent = a.outcome;
  }
  ALERTS.forEach(function (a, i) {
    var b = el("button", "alert-btn"); b.type = "button"; b.setAttribute("aria-pressed", "false");
    var wrap = el("span", "");
    wrap.appendChild(el("span", "t", a.title));
    wrap.appendChild(el("span", "s", a.id + " · " + a.tech.split(" ")[0]));
    var sev = el("span", "badge " + a.cls, a.sev);
    b.appendChild(wrap); b.appendChild(sev);
    b.addEventListener("click", function () { show(a, b); });
    btnWrap.appendChild(b);
    if (i === 0) show(a, b);
  });

  /* ---------- contact: config-driven links ---------- */
  var email = clean(CFG.email, 120), github = safeHttps(clean(CFG.github, 200));
  var emailOk = validEmail(email);
  if (emailOk) {
    $("emailRow").hidden = false;
    var ea = $("emailLink"); ea.textContent = email; ea.href = "mailto:" + email;
    $("copyEmail").addEventListener("click", function () {
      var b = this;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1800); }, function () { b.textContent = "Press Ctrl+C"; });
      }
    });
    $("contactNote").textContent = "Email or LinkedIn both work. I aim to reply promptly.";
  } else {
    $("copyEmail").hidden = true;
    $("formSubmit").disabled = true;
    $("formHint").textContent = "The email form is not active yet. Please reach me through LinkedIn in the meantime.";
  }
  if (github) { $("githubRow").hidden = false; var ga = $("githubLink"); ga.href = github; ga.textContent = github.replace("https://", "") + " ↗"; }

  /* ---------- contact form (direct send via Formspree, or mailto fallback) ---------- */
  var endpoint = clean(CFG.formEndpoint, 120);
  if (!/^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(endpoint)) endpoint = "";
  if (endpoint) { $("formSubmit").disabled = false; $("formMode").textContent = "SENDS DIRECTLY"; }
  var form = $("contactForm");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!emailOk && !endpoint) return;
    var hint = $("formHint");
    if ($("website").value) return; // honeypot: bots fill this, people never see it
    var name = clean($("name").value, 80).replace(/[\r\n]+/g, " ");
    var from = clean($("email").value, 120);
    var msg = clean($("message").value, 1500);
    var bad = [];
    if (!name) bad.push($("name"));
    if (!validEmail(from)) bad.push($("email"));
    if (!msg) bad.push($("message"));
    [$("name"), $("email"), $("message")].forEach(function (f) { f.removeAttribute("aria-invalid"); });
    if (bad.length) {
      bad.forEach(function (f) { f.setAttribute("aria-invalid", "true"); });
      hint.textContent = "Please complete the highlighted fields with a valid name, email and message.";
      bad[0].focus();
      return;
    }
    var subject = "Portfolio enquiry from " + name;
    function viaMailto() {
      var body = "Name: " + name + "\nEmail: " + from + "\n\n" + msg;
      hint.textContent = "Your email app should open with the message ready. If nothing happens, email me directly at " + email + ".";
      window.location.href = "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    }
    if (!endpoint) { viaMailto(); return; }
    var btn = $("formSubmit");
    btn.disabled = true; hint.textContent = "Sending...";
    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ name: name, email: from, message: msg, _subject: subject }),
      referrerPolicy: "no-referrer", credentials: "omit"
    }).then(function (r) {
      if (!r.ok) throw new Error("bad status");
      form.reset();
      hint.textContent = "Thank you, your message has been sent. I'll reply to " + from + " soon.";
    }).catch(function () {
      hint.textContent = "Sending failed. Opening your email app instead.";
      viaMailto();
    }).then(function () { btn.disabled = false; });
  });
})();
