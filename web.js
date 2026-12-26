/* Only for the copy on the web: build.sh puts it at the start of every page. The games on the computer never use it.
   On a phone it shows the laptop page, smaller, and asks to hold the phone sideways.
   The main page has a button to install the games, and a way to Chrome when the browser changes the colors. */
(() => {
  const home = new URL(".", document.currentScript.src).href, page = document.documentElement;
  /* Both languages are on the page, and the style below shows the one that the games use now. */
  const both = (english, spanish) => `<span class="web-en">${english}</span><span class="web-es">${spanish}</span>`;

  /* ---- install it, and play without internet ---- */
  if ("serviceWorker" in navigator) navigator.serviceWorker.register(home + "sw.js", { scope: home }).catch(() => { /* play with internet */ });

  /* ---- a phone browser keeps the music on when the page is not on the screen ---- */
  const sounds = new Set(), Real = window.AudioContext;
  if (Real) window.AudioContext = class extends Real { constructor(...a) { super(...a); sounds.add(this); } };
  document.addEventListener("visibilitychange", () => {
    for (const s of sounds) (document.hidden ? s.suspend() : s.resume()).catch(() => { /* the next tap starts it */ });
    if (document.hidden && "speechSynthesis" in window) speechSynthesis.cancel();
  });

  /* ---- phones have English voices from many countries, some written en_GB: the games take the first one of their language.
     A Spanish game (its page says lang="es") gets the voice from Spain first. ---- */
  if ("speechSynthesis" in window) {
    const voices = speechSynthesis.getVoices.bind(speechSynthesis), best = (v) => (page.lang === "es" ? /^es[-_]ES/i : /^en[-_]GB/i).test(v.lang);
    speechSynthesis.getVoices = () => { const all = voices(); return [...all.filter(best), ...all.filter((v) => !best(v))]; };
  }

  const web = navigator.userAgent, android = /Android/.test(web), iphone = /iPhone|iPad/.test(web) || (/Macintosh/.test(web) && navigator.maxTouchPoints > 1);   // an iPad says that it is a Mac
  const main = new URL("./", location.href).href === home;
  /* Asks for the system too: Samsung Internet, the first browser of many phones, can say that it has a mouse. */
  const touch = matchMedia("(pointer: coarse)").matches || (navigator.maxTouchPoints > 0 && (android || iphone));
  const phone = touch && Math.min(screen.width, screen.height) < 600;
  const add = (id, html, role) => {
    const box = Object.assign(document.createElement("div"), { id, innerHTML: html, hidden: true });
    if (role) box.setAttribute("role", role);
    page.append(box);
    return box;
  };
  const style = document.createElement("style");
  style.textContent = `
    #web-turn, #web-steps, #web-colors { position: fixed; inset: 0; z-index: 9999; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px;
      padding: 20px; background: #7cc8f5; color: #1d2b4f; font: 24px/1.35 "Trebuchet MS", Verdana, sans-serif; text-align: center; }
    #web-steps, #web-colors { z-index: 10000; }
    :root:not([lang="es"]) .web-es, :root[lang="es"] .web-en { display: none; }
    #web-turn[hidden], #web-steps[hidden], #web-colors[hidden], .web-button[hidden] { display: none; }
    #web-turn b, #web-steps b, #web-colors b { font-size: 32px; }
    #web-turn p, #web-steps p, #web-steps ol, #web-colors p { margin: 0; max-width: 860px; }
    #web-steps { justify-content: safe center; overflow: auto; }
    #web-steps ol { text-align: left; }
    #web-steps li + li { margin-top: 8px; }
    #web-steps .web-small { font-size: 20px; }
    @media (max-width: 480px) and (max-height: 680px) { #web-steps { gap: 11px; font-size: 20px; } #web-steps b { font-size: 27px; } #web-steps .web-small { font-size: 18px; } }
    .web-sign { width: 1.35em; height: 1.35em; vertical-align: -.3em; padding: 2px; border-radius: 7px; background: #fff; }
    #web-turn svg { width: 46vw; max-height: 44vh; animation: web-turn 2.6s ease-in-out infinite; }
    @keyframes web-turn { 0%, 25% { transform: none; } 60%, 100% { transform: rotate(-90deg); } }
    @media (prefers-reduced-motion: reduce) { #web-turn svg { animation: none; } }
    .web-button { font: bold 25px/1.2 "Trebuchet MS", Verdana, sans-serif; padding: 12px 28px; border: 0; border-radius: 16px; background: #2e7d4f; color: #fff; text-decoration: none; cursor: pointer; box-shadow: 0 5px 0 rgba(0, 0, 0, .25); }
    .web-button.plain { background: #fff; color: #1d2b4f; }
    .web-button:focus-visible { outline: 5px solid #ffb400; outline-offset: 3px; }
    #web-install { position: absolute; right: 14px; top: 10px; font-size: 19px; padding: 9px 14px; }`;
  document.head.append(style);

  /* ---- phones: the page is as big as a small laptop window, so the games fit without scrolling ---- */
  if (phone) {
    const WIDTH = 1180, HEIGHT = 620;
    const upright = matchMedia("(orientation: portrait)"), view = document.querySelector("meta[name=viewport]");
    const turn = add("web-turn", `<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="32" y="6" width="56" height="108" rx="11" fill="#2b2f4a"/><rect x="38" y="16" width="44" height="86" rx="4" fill="#fff"/>
      <circle cx="60" cy="54" r="15" fill="#ffd23f"/><circle cx="64" cy="50" r="3" fill="#2b2f4a"/><path d="M73 54q11 -1 9 4q-4 5 -11 2z" fill="#ff8a2a"/></svg>
      <b role="status">${both("Turn your phone.", "Gira el móvil.")}</b>${main ? `<button class="web-button web-install" hidden>📲 ${both("Install", "Instalar")}</button><a class="web-button plain web-chrome" hidden>${both("Open in Chrome", "Abrir en Chrome")}</a>` : ""}`);
    const fit = () => {
      turn.hidden = !upright.matches;
      const width = upright.matches ? "device-width" : Math.max(WIDTH, Math.round(HEIGHT * page.clientWidth / page.clientHeight));
      if (Math.abs((parseInt(view.content.slice(6)) || 0) - (parseInt(width) || 0)) > 2 || !view.content.includes("no")) view.content = `width=${width}, user-scalable=no`;
    };
    fit();
    addEventListener("resize", fit);
    upright.addEventListener("change", fit);
  }

  /* ---- a button to install the games, only on the main page ----
     The browser says when it can open its install window (`install`). A phone that can't gets the steps.
     No browser on an iPhone can: Apple only lets the person do it, from the share menu. So there the panel says so first, and shows the signs to look for.
     Don't save that the games were installed: a page can't see that somebody has removed them. */
  let install = null, badColors = false;
  let asApp = navigator.standalone === true || ["fullscreen", "standalone"].some((m) => matchMedia(`(display-mode: ${m})`).matches);
  const offer = () => { for (const b of document.querySelectorAll(".web-install")) b.hidden = asApp || badColors || !(install || (touch && !/; wv\)/.test(web))); };
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); install = e; asApp = false; offer(); });
  addEventListener("appinstalled", () => { install = null; asApp = true; offer(); });
  if (!main) return;

  const sign = (name, inside) => `<svg class="web-sign" viewBox="0 0 24 24" role="img" aria-label="${name}" fill="none" stroke="#1766c2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inside}</svg>`;
  const share = sign("Share", '<path d="M8 9H5v12h14V9h-3M12 15V3M8 6.5 12 2.5l4 4"/>');
  const dots = sign("Menu", '<circle cx="12" cy="12" r="10"/><path d="M7.5 12h.01M12 12h.01M16.5 12h.01" stroke-width="3"/>');
  const plus = sign("Add", '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>');
  const list = iphone ? [
    both(`Tap ${share} in the browser. You can't see it? Tap ${dots} first.`, `Toca ${share} en el navegador. ¿No lo ves? Toca antes ${dots}.`),
    both(`Go down the list. Tap ${plus} “Add to Home Screen”.`, `Baja por la lista. Toca ${plus} «Añadir a pantalla de inicio».`),
    both("Tap “Add”.", "Toca «Añadir»."),
  ] : [
    both("Open the menu of the browser (⋮ or ☰).", "Abre el menú del navegador (⋮ o ☰)."),
    both("Choose “Add to Home screen” or “Install”.", "Elige «Añadir a pantalla de inicio» o «Instalar»."),
  ];
  list.push(both("Open the games from the icon.", "Abre los juegos desde el icono."));
  const steps = add("web-steps", `<b>${both("Install the games", "Instala los juegos")}</b><p>${iphone
    ? both("This phone has no install button for web pages. You do it by hand:", "Este móvil no tiene botón para instalar páginas web. Se hace a mano:")
    : both("You get an icon on your phone. The games open in the whole screen, also without internet.", "Tendrás un icono en el móvil. Los juegos se abren en toda la pantalla, también sin internet.")}</p>
    <ol>${list.map((step) => `<li>${step}</li>`).join("")}</ol>
    ${iphone ? `<p class="web-small">${both("Not in the list? Copy the link and open it in Safari.", "¿No está en la lista? Copia el enlace y ábrelo en Safari.")}</p>
    <p><button class="web-button plain web-copy">${both("Copy the link", "Copiar el enlace")}</button> <button class="web-button web-close">OK</button></p>` : '<button class="web-button web-close">OK</button>'}`, "dialog");
  const copy = steps.querySelector(".web-copy");
  if (copy) copy.onclick = async () => {
    try { await navigator.clipboard.writeText(home); copy.innerHTML = both("Copied!", "¡Copiado!"); }
    catch (e) { copy.textContent = home; }   // then it can be read and typed
  };
  const showSteps = (yes) => { steps.hidden = !yes; if (yes) steps.querySelector(".web-close").focus({ preventScroll: true }); };
  steps.querySelector(".web-close").onclick = () => showSteps(false);
  addEventListener("keydown", (e) => { if (e.key === "Escape") showSteps(false); });

  /* ---- the dark mode of Samsung Internet repaints every page, drawings too, and a page can't stop it: offer Chrome ----
     A drawing that comes back in another color gives it away. The margin is for browsers that change colors a little for privacy. */
  const repainted = async () => {
    try {
      const picture = new Image();
      picture.src = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="20" fill="#ffeeb5"/></svg>');
      await picture.decode();
      const x = Object.assign(document.createElement("canvas"), { width: 20, height: 20 }).getContext("2d");
      x.drawImage(picture, 0, 0);
      const [r, g, b] = x.getImageData(10, 10, 1, 1).data;
      return Math.abs(r - 255) + Math.abs(g - 238) + Math.abs(b - 181) > 60;
    } catch (e) { return false; }
  };
  const colors = add("web-colors", `<b>${both("This browser changes the colors", "Este navegador cambia los colores")}</b>
    <p>${both("Its dark mode paints over the games. Chrome shows the real colors.", "Su modo oscuro pinta encima de los juegos. Chrome muestra los colores de verdad.")}</p>
    <a class="web-button web-chrome">${both("Open in Chrome", "Abrir en Chrome")}</a>
    <p>${both("Or turn off the dark mode of this browser, and open the games again.", "O quita el modo oscuro de este navegador y abre los juegos otra vez.")}</p>
    <button class="web-button plain">${both("Play anyway", "Jugar así")}</button>`, "dialog");
  colors.querySelector("button").onclick = () => { colors.hidden = true; };

  addEventListener("DOMContentLoaded", async () => {
    const button = Object.assign(document.createElement("button"), { id: "web-install", className: "web-button web-install", innerHTML: `📲 ${both("Install", "Instalar")}`, hidden: true });
    document.body.append(button);
    for (const b of document.querySelectorAll(".web-install")) b.onclick = () => {
      if (!install) return showSteps(true);
      install.prompt(); install = null; offer();   // each prompt works only once
    };
    if (android) {
      /* A link in another app can open in a small browser of that app, so there is always a way to Chrome. */
      const chrome = `intent://${location.host}${location.pathname}#Intent;scheme=${location.protocol.slice(0, -1)};package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(location.origin + location.pathname)};end`;
      for (const a of document.querySelectorAll(".web-chrome")) { a.href = chrome; a.hidden = asApp; }
      badColors = await repainted();
      colors.hidden = !badColors;
    }
    offer();
  });
})();
