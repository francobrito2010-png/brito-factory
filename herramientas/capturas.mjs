/* Capturas en alta calidad para las fichas de Trabajos.
   Uso:  node herramientas/capturas.mjs mapa [id]      -> lista las secciones de la web
         node herramientas/capturas.mjs captura [id]   -> guarda PNG en la carpeta temporal
   Qué se captura de cada web: herramientas/capturas.json */
import { spawn } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")).replace(/%20/g, " ");
const conf = JSON.parse(fs.readFileSync(process.env.BF_CONF || path.join(here, "capturas.json"), "utf8"));
const [mode = "mapa", only] = process.argv.slice(2);
const OUT = process.env.BF_OUT || path.join(os.tmpdir(), "bf-capturas"); fs.mkdirSync(OUT, { recursive: true });
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const prof = fs.mkdtempSync(path.join(os.tmpdir(), "bf-edge-"));
const edge = spawn(EDGE, ["--headless=new", "--hide-scrollbars", "--mute-audio", "--remote-debugging-port=9334", "--user-data-dir=" + prof, "about:blank"]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let list; for (let i = 0; i < 40 && !list; i++) { await sleep(300); try { list = await (await fetch("http://127.0.0.1:9334/json")).json(); } catch {} }
const ws = new WebSocket(list.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let n = 0; const wait = {};
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (wait[m.id]) { wait[m.id](m.result || {}); delete wait[m.id]; } };
const send = (method, params = {}) => new Promise((r) => { wait[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); });
const ev = async (x) => (await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true })).result?.value;
// Cierra la puerta de edad y RECHAZA las cookies opcionales
const CLEAN = `(() => { for (const g of [[/^sim,? tenho/i,/tenho \\+?18/i,/^s[ií],? tengo/i],[/^recusar/i,/^rechazar/i,/essenciais$/i,/esenciales$/i,/^decline/i,/^reject/i]])
  { const b=[...document.querySelectorAll('button,a,[role=button]')].find(b=>g.some(r=>r.test(b.textContent.trim()))&&b.getClientRects().length); if(b) b.click(); } })()`;
// Esconde botones flotantes (WhatsApp, firma) que tapan la captura
const HIDE = `(() => { for (const el of document.querySelectorAll('body *')) { const s=getComputedStyle(el); if (s.position!=='fixed') continue; const r=el.getBoundingClientRect();
  if (r.width && r.top>innerHeight*.55 && r.height<innerHeight*.4) el.style.setProperty('visibility','hidden','important'); } })()`;
const size = (m) => send("Emulation.setDeviceMetricsOverride", m ? { width: 390, height: 844, deviceScaleFactor: 3, mobile: true } : { width: 1600, height: 1000, deviceScaleFactor: 2, mobile: false });
async function open(url, m) {
  await size(m); await send("Page.navigate", { url }); await sleep(5000); await ev(CLEAN); await sleep(1300); await ev(CLEAN); await sleep(900);
  await ev(`(async()=>{const h=document.documentElement.scrollHeight;for(let y=0;y<h;y+=innerHeight*.6){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,160));}scrollTo({top:0,behavior:'instant'});})()`);
  await sleep(900);
}
async function shot(name) { await ev(HIDE); await sleep(250); const r = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(OUT, name + ".png"), Buffer.from(r.data, "base64")); console.log(name); }
await send("Page.enable");
for (const w of conf) {
  if (only && w.id !== only) continue;
  if (mode === "mapa") {
    await open(w.url, false);
    console.log("\n## " + w.id); console.log(await ev(`[...document.querySelectorAll('section,main>div,[id]>h2')].filter(e=>e.offsetHeight>300).map(e=>Math.round(e.getBoundingClientRect().top+scrollY)+' h'+e.offsetHeight+' #'+e.id+' .'+String(e.className).slice(0,30)+' | '+((e.querySelector('h1,h2,h3')||{}).textContent||'').trim().replace(/\\s+/g,' ').slice(0,50)).join('\\n')`));
    continue;
  }
  for (const m of [false, true]) {
    const shots = (m ? w.movil : w.pc) || []; if (!shots.length) continue;
    await open(w.url, m);
    for (const [i, s] of shots.entries()) {
      if (s.url) await open(s.url, m);
      await ev(`(async()=>{const e=${s.sel ? `document.querySelector(${JSON.stringify(s.sel)})` : "null"};const y=e?e.getBoundingClientRect().top+scrollY:0;scrollTo({top:y+${s.mas || 0},behavior:'instant'});})()`);
      await sleep(s.espera || 2200); if (s.js) { await ev(s.js); await sleep(1500); }
      await shot(`${w.id}-${m ? "m" : "p"}${i + 1}`);
    }
  }
}
ws.close(); edge.kill(); process.exit(0);
