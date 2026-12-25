/* Only for the copy on the web: build.sh puts it at the start of every page. The games on the computer never use it.
   On a phone it shows the laptop page, smaller, and asks to hold the phone sideways. */
(() => {
  const home = new URL(".", document.currentScript.src).href;

  /* ---- install it, and play without internet ---- */
  const link = (rel, file) => document.head.append(Object.assign(document.createElement("link"), { rel, href: home + file }));
  link("manifest", "games.webmanifest"); link("icon", "icon-192.png"); link("apple-touch-icon", "icon-192.png");
  if ("serviceWorker" in navigator) navigator.serviceWorker.register(home + "sw.js", { scope: home }).catch(() => { /* play with internet */ });

  /* ---- a phone browser keeps the music on when the page is not on the screen ---- */
  const sounds = new Set(), Real = window.AudioContext;
  if (Real) window.AudioContext = class extends Real { constructor(...a) { super(...a); sounds.add(this); } };
  document.addEventListener("visibilitychange", () => {
    for (const s of sounds) (document.hidden ? s.suspend() : s.resume()).catch(() => { /* the next tap starts it */ });
    if (document.hidden && "speechSynthesis" in window) speechSynthesis.cancel();
  });

  /* ---- phones have English voices from many countries, some written en_GB: the games take the first English one ---- */
  if ("speechSynthesis" in window) {
    const voices = speechSynthesis.getVoices.bind(speechSynthesis), british = (v) => /^en[-_]GB/i.test(v.lang);
    speechSynthesis.getVoices = () => { const all = voices(); return [...all.filter(british), ...all.filter((v) => !british(v))]; };
  }

  /* ---- phones: the page is as big as a small laptop window, so the games fit without scrolling ---- */
  const WIDTH = 1180, HEIGHT = 620;
  if (!matchMedia("(pointer: coarse)").matches || Math.min(screen.width, screen.height) >= 600) return;
  const upright = matchMedia("(orientation: portrait)"), view = document.querySelector("meta[name=viewport]"), page = document.documentElement;
  const turn = document.createElement("div");
  turn.id = "turn-phone";
  turn.setAttribute("role", "status");
  turn.innerHTML = `<style>
    #turn-phone { position: fixed; inset: 0; z-index: 9999; display: none; flex-direction: column; align-items: center; justify-content: center; gap: 24px;
      background: #7cc8f5; color: #1d2b4f; font: bold 30px "Trebuchet MS", Verdana, sans-serif; text-align: center; }
    #turn-phone svg { width: 46vw; animation: turn-phone 2.6s ease-in-out infinite; }
    @keyframes turn-phone { 0%, 25% { transform: none; } 60%, 100% { transform: rotate(-90deg); } }
  </style>
  <svg viewBox="0 0 120 120" aria-hidden="true"><rect x="32" y="6" width="56" height="108" rx="11" fill="#2b2f4a"/><rect x="38" y="16" width="44" height="86" rx="4" fill="#fff"/>
    <circle cx="60" cy="54" r="15" fill="#ffd23f"/><circle cx="64" cy="50" r="3" fill="#2b2f4a"/><path d="M73 54q11 -1 9 4q-4 5 -11 2z" fill="#ff8a2a"/></svg>
  Turn your phone.`;
  page.append(turn);
  const fit = () => {
    turn.style.display = upright.matches ? "flex" : "none";
    const width = upright.matches ? "device-width" : Math.max(WIDTH, Math.round(HEIGHT * page.clientWidth / page.clientHeight));
    const now = `width=${width}, user-scalable=no`;
    if (Math.abs((parseInt(view.content.slice(6)) || 0) - (parseInt(width) || 0)) > 2 || !view.content.includes("no")) view.content = now;
  };
  fit();
  addEventListener("resize", fit);
  upright.addEventListener("change", fit);
})();
