// ── Biwaire Maison Card ─────────────────────────────────────────────
// La maison en photo : la scène suit la météo et l'heure (12 photos), les flux d'énergie
// sont animés sur la photo avec leur puissance, les tuiles du haut ouvrent leurs panneaux (comme la
// carte Eco) et jusqu'à 8 batteries sont affichées en bas.
const VERSION = '__VERSION__';
const IMG = __IMAGES__;
const W0 = 1600, H0 = 900;
const BRANDS = { zendure: 'Zendure', izypower: 'Izypower', isypower: 'Isypower' };
const brandName = c => { const b = (c && c.brand) || 'zendure'; return BRANDS[b] || (b === 'neutre' ? String((c && c.brand_text) || '').trim() : b); };

// ── scènes : photo, retouche et effet animé ──
const SCENES = {
  jour: { img: 'jour', t: 'Jour ensoleillé' }, nuageux: { img: 'nuageux', t: 'Jour nuageux' }, coucher: { img: 'coucher', t: 'Lever / coucher du soleil' },
  pluie: { img: 'pluie', t: 'Pluie', fx: 'rain' }, orage: { img: 'orage', t: 'Orage', fx: 'storm' }, neige: { img: 'neige', t: 'Neige', fx: 'snow' },
  brouillard: { img: 'brouillard', t: 'Brouillard' }, nuit_lune: { img: 'nuit_lune', t: 'Nuit, pleine lune', night: 1 }, nuit_claire: { img: 'nuit_claire', t: 'Nuit claire', night: 1 },
  nuit_nuageuse: { img: 'nuit_nuageuse', t: 'Nuit nuageuse', night: 1 }, nuit_pluie: { img: 'nuit_nuageuse', t: 'Nuit de pluie', fx: 'rain', night: 1 },
  nuit_neige: { img: 'nuit_neige', t: 'Nuit sous la neige', fx: 'snow', night: 1 }, nuit_orage: { img: 'nuit_orage', t: 'Nuit d\'orage', fx: 'storm', night: 1 },
  nuit_brouillard: { img: 'brouillard', t: 'Nuit de brouillard', f: 'brightness(.46) saturate(.55) contrast(1.06)', night: 1 }
};
const WX = { 'clear-night': 'Nuit claire', cloudy: 'Nuageux', exceptional: 'Exceptionnel', fog: 'Brouillard', hail: 'Grêle', lightning: 'Orage', 'lightning-rainy': 'Orage et pluie',
  partlycloudy: 'Éclaircies', pouring: 'Averses', rainy: 'Pluie', snowy: 'Neige', 'snowy-rainy': 'Neige et pluie', sunny: 'Ensoleillé', windy: 'Venteux', 'windy-variant': 'Venteux et nuageux' };

// ── géométrie sur la photo (repère 1600 × 900) ──
const HUB = [868, 470];
const NODES = { sol: [732, 318], home: HUB, grid: [104, 432], bat: [868, 748], car: [1164, 456], ecs: [352, 488], pac: [1066, 470] };
const CABLE = 'M1164 484 C 1164 540, 1192 548, 1212 528';   // câble de la borne jusqu'à la voiture
const FLOWS = {
  sol: { d: 'M732 348 V362 Q732 375 745 375 H843 Q856 375 856 388 V438', col: '#ffd23f', at: .62 },
  grid: { d: 'M104 462 V558 Q104 572 118 572 H768 Q782 572 782 558 V496 Q782 484 796 484 H840', col: '#ff6b6b', col2: '#4ade80', at: .45 },
  bat: { d: 'M868 504 V720', col: '#4ade80', col2: '#fb923c', at: .5 },
  car: { d: 'M896 490 Q906 500 906 514 V558 Q906 572 920 572 H1150 Q1164 572 1164 558 V486', col: '#38bdf8', at: .55 },
  ecs: { d: 'M836 462 H814 Q800 462 800 449 V411 Q800 398 787 398 H366 Q352 398 352 411 V460', col: '#ff9a3d', at: .5 },
  pac: { d: 'M882 438 V412 Q882 399 895 399 H1053 Q1066 399 1066 412 V441', col: '#f472b6', at: .5 }
};

// ── icônes ──
const SV = (b, s = '#7fc4ff') => '<svg viewBox="0 0 48 48" fill="none" stroke="' + s + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' + b + '</svg>';
const IC = {
  sol: SV('<circle cx="24" cy="24" r="8" fill="#ffd23f" stroke="#ffd23f"/><path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.5 10.5l4.2 4.2M33.3 33.3l4.2 4.2M10.5 37.5l4.2-4.2M33.3 14.7l4.2-4.2" stroke="#ffd23f"/>'),
  home: SV('<path d="M7 23 24 9l17 14"/><path d="M12 20v19h24V20" fill="#13305e"/><rect x="20" y="28" width="8" height="11" fill="#7fc4ff" stroke="none"/>'),
  bat: SV('<rect x="8" y="14" width="30" height="20" rx="4" fill="#13305e"/><path d="M41 21v6"/><rect x="12" y="18" width="14" height="12" rx="2" fill="#4ade80" stroke="none"/>'),
  ext: SV('<path d="M20 8a4 4 0 0 1 8 0v20a8 8 0 1 1-8 0z" fill="#13305e"/><circle cx="24" cy="34" r="4" fill="#ff6b6b" stroke="none"/><path d="M24 31V16" stroke="#ff6b6b"/>'),
  grid: SV('<path d="M17 43 24 6l7 37M12 15h24M14 24h20M20 15l8 9M28 15l-8 9M18 34h12"/>'),
  wb: SV('<rect x="13" y="5" width="20" height="32" rx="5" fill="#13305e"/><rect x="17" y="10" width="12" height="7" rx="1.5" fill="#38bdf8" stroke="none"/><circle cx="23" cy="26" r="4" stroke="#38bdf8"/><path d="M33 28c6 0 7 4 7 8v7"/>'),
  car: SV('<path d="M6 30l4-10c1-3 3-4 6-4h16c3 0 5 1 6 4l4 10v7H6z" fill="#13305e"/><circle cx="14" cy="37" r="4" fill="#7fc4ff"/><circle cx="34" cy="37" r="4" fill="#7fc4ff"/><path d="M12 25h24"/>'),
  ecs: '<svg viewBox="0 0 48 48" fill="none"><rect x="13" y="5" width="22" height="36" rx="9" fill="#13305e" stroke="#7fc4ff" stroke-width="2.4"/><path d="M18 15h12" stroke="#7fc4ff" stroke-width="2" stroke-linecap="round"/><path class="fl" d="M24 37c-5 0-6-4-5-7 1 2 2 2 2 2-1-3 2-6 3-8 0 2 2 4 3 5 2 3 1 8-3 8z" fill="#ff9a3d"/><path d="M18 41v3M30 41v3" stroke="#7fc4ff" stroke-width="2.4" stroke-linecap="round"/></svg>',
  pac: '<svg viewBox="0 0 48 48" fill="none"><rect x="4" y="10" width="40" height="28" rx="5" fill="#13305e" stroke="#7fc4ff" stroke-width="2.4"/><circle cx="18" cy="24" r="8.5" stroke="#7fc4ff" stroke-width="2"/><g class="fan"><path d="M18 24v-7M18 24l6 4M18 24l-6 4" stroke="#9fd8ff" stroke-width="2.2" stroke-linecap="round"/></g><path class="fl" d="M35 32c-3 0-4-2-3-5 1 1 1 1 1 1 0-2 1-4 2-5 0 2 1 3 2 4 1 2 1 5-2 5z" fill="#ff9a3d"/><path d="M30 16h9" stroke="#7fc4ff" stroke-width="2" stroke-linecap="round"/></svg>'
};

// ── petites fonctions ──
const es = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sp = t => t.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
const fw = w => { w = Math.round(w || 0); return Math.abs(w) >= 1000 ? (Math.round(w / 100) / 10).toString().replace('.', ',') + ' kW' : w + ' W'; };
const fT = (t, d) => { const k = d == null ? 10 : Math.pow(10, d); return (Math.round(t * k) / k).toString().replace('.', ',') + ' °C'; };
const fK = v => v == null || !isFinite(v) ? '—' : (Math.abs(v) >= 100 ? sp(String(Math.round(v))) : (Math.round(v * 10) / 10).toFixed(1).replace('.', ',')) + ' kWh';
const fE = v => { if (v == null || !isFinite(v)) return '—'; const p = v.toFixed(2).split('.'); return sp(p[0]) + ',' + p[1] + ' €'; };
const pr = v => { v = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(v) ? v : null; };
const ago = ms => { const m = Math.round(ms / 60000); if (m < 60) return 'il y a ' + Math.max(1, m) + ' min'; const h = Math.round(m / 60); return h < 48 ? 'il y a ' + h + ' h' : 'il y a ' + Math.round(h / 24) + ' j'; };
const MODES = { off: 'Arrêt', heat: 'Chauffage', cool: 'Clim', heat_cool: 'Auto ±', auto: 'Auto', dry: 'Déshum.', fan_only: 'Ventilation' };
const PRESETS = { none: 'Aucun', eco: 'Éco', comfort: 'Confort', away: 'Absent', boost: 'Boost', sleep: 'Nuit', home: 'Maison', activity: 'Activité', frost_protection: 'Hors-gel' };
const ACTIONS = { heating: 'chauffe', cooling: 'refroidit', idle: 'en attente', off: 'éteint', drying: 'déshumidifie', fan: 'ventile', preheating: 'préchauffe', defrosting: 'dégivre' };
const moonAge = d => { const x = ((d.getTime() / 86400000 + 2440587.5) - 2451550.1) / 29.530588853; return x - Math.floor(x); };   // 0 = nouvelle lune, 0,5 = pleine lune

// ── effets animés (pluie, neige, éclairs) : motifs en SVG répétés, déplacés par le processeur graphique ──
const pat = (w, h, body) => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '">' + body + '</svg>') + '")';
const rnd = (n, f) => { let s = 7, o = ''; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < n; i++) o += f(r); return o; };
const RAIN1 = pat(240, 240, rnd(34, r => { const x = r() * 240, y = r() * 240; return '<line x1="' + x.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + (x - 4).toFixed(1) + '" y2="' + (y + 26).toFixed(1) + '" stroke="rgba(210,225,255,.42)" stroke-width="1.4"/>'; }));
const RAIN2 = pat(320, 320, rnd(22, r => { const x = r() * 320, y = r() * 320; return '<line x1="' + x.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + (x - 6).toFixed(1) + '" y2="' + (y + 40).toFixed(1) + '" stroke="rgba(230,240,255,.5)" stroke-width="2"/>'; }));
const SNOW1 = pat(260, 260, rnd(30, r => '<circle cx="' + (r() * 260).toFixed(1) + '" cy="' + (r() * 260).toFixed(1) + '" r="' + (1.4 + r() * 2).toFixed(1) + '" fill="rgba(255,255,255,.8)"/>'));
const SNOW2 = pat(380, 380, rnd(16, r => '<circle cx="' + (r() * 380).toFixed(1) + '" cy="' + (r() * 380).toFixed(1) + '" r="' + (3 + r() * 3).toFixed(1) + '" fill="rgba(255,255,255,.75)"/>'));

const CSS = `
:host{display:block}
ha-card.mc{overflow:hidden;background:#061018;border-radius:var(--ha-card-border-radius,12px);position:relative}
.wr{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;margin:0 auto;container-type:inline-size}
.st{position:absolute;left:0;top:0;width:${W0}px;height:${H0}px;transform-origin:0 0;transform:scale(var(--s,.5));font-family:Inter,Roboto,'Segoe UI',sans-serif;color:#e8f4ff;user-select:none;-webkit-user-select:none}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity 2.4s ease,filter 2.4s ease;opacity:0}
.bg.on{opacity:1}
.fx{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.fx i{position:absolute;left:-10%;top:-100%;width:120%;height:200%;opacity:0;transition:opacity 2s}
.fx.rain .r1,.fx.storm .r1{opacity:1;background-image:${RAIN1};animation:fxR .55s linear infinite}
.fx.rain .r2,.fx.storm .r2{opacity:1;background-image:${RAIN2};animation:fxR2 .42s linear infinite}
.fx.snow .s1{opacity:1;background-image:${SNOW1};animation:fxS 9s linear infinite}
.fx.snow .s2{opacity:1;background-image:${SNOW2};animation:fxS2 6.5s linear infinite}
@keyframes fxR{from{transform:translate(0,0)}to{transform:translate(-37px,240px)}}
@keyframes fxR2{from{transform:translate(0,0)}to{transform:translate(-48px,320px)}}
@keyframes fxS{from{transform:translate(0,0)}to{transform:translate(52px,260px)}}
@keyframes fxS2{from{transform:translate(0,0)}to{transform:translate(-38px,380px)}}
.fx .fl{inset:0;left:0;top:0;width:100%;height:100%;background:radial-gradient(ellipse at 76% 8%,rgba(220,225,255,.9),rgba(170,180,255,.35) 45%,transparent 75%);opacity:0}
.fx.storm .fl{animation:fxF 11s infinite}
@keyframes fxF{0%,61%,64.5%,68%,100%{opacity:0}62%{opacity:.75}63%{opacity:.1}66%{opacity:.55}}
.car{position:absolute;pointer-events:auto;cursor:pointer;transition:filter 2.4s;transform-origin:50% 100%}
.car.flip{transform:scaleX(-1)}
svg.flows{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.flows path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.flows .gl{stroke-width:22;opacity:.28;filter:url(#blur)}
.flows .ed{stroke-width:13;opacity:.95}
.flows .co{stroke:rgba(6,18,34,.62);stroke-width:8}
.flows text{font:900 19px Inter,Roboto,sans-serif;dominant-baseline:central;letter-spacing:0}
.flows .cb{stroke-width:4;stroke:#5b6b7d;transition:stroke .8s}.flows .cb.on{stroke:#38bdf8;filter:url(#blur2)}
.flows g{transition:opacity .8s}.flows g.off{opacity:0}
.nd{position:absolute;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;background:rgba(5,14,30,.72);border:2px solid rgba(127,212,255,.6);display:flex;align-items:center;justify-content:center;box-shadow:0 0 14px rgba(40,150,255,.45);cursor:pointer;transition:opacity .8s,border-color .8s}
.nd svg{width:34px;height:34px}.nd.off{opacity:0;pointer-events:none}
.nd.home{width:66px;height:66px;margin:-33px 0 0 -33px;border-color:#9fe6ff}
.pl{position:absolute;transform:translate(-50%,-50%);padding:4px 12px;border-radius:14px;font-weight:800;font-size:22px;white-space:nowrap;background:rgba(4,12,26,.8);border:2px solid currentColor;box-shadow:0 2px 10px rgba(0,0,0,.45);pointer-events:none;transition:opacity .8s}
.pl.off{opacity:0}
#kpi{position:absolute;left:14px;right:14px;top:12px;display:grid;gap:10px;grid-template-columns:repeat(var(--n,6),1fr)}
.kp{position:relative;display:flex;align-items:center;gap:10px;padding:10px 12px;min-width:0;border-radius:18px;background:linear-gradient(165deg,rgba(14,36,76,.78),rgba(6,16,36,.82));border:1.5px solid rgba(110,215,255,.55);box-shadow:0 6px 18px rgba(0,0,0,.35);cursor:pointer;color:#fff;font:inherit;text-align:left;backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px)}
.kp svg{width:44px;height:44px;flex:none}.kp>div{min-width:0}
.kp small{display:block;font-size:18px;color:#9fd4ff;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kp b{display:block;font-size:34px;line-height:1.1;font-weight:800;white-space:nowrap}
.kp span{display:block;font-size:15px;color:#cfe6ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kp u{position:absolute;right:9px;bottom:5px;font-size:16px;color:#7fc4ff;text-decoration:none}
.kp.sel{border-color:#ffd23f;box-shadow:0 0 16px rgba(255,210,63,.5)}
#kpi.n8 .kp{padding:9px 8px;gap:6px}#kpi.n8 .kp svg{width:34px;height:34px}#kpi.n8 .kp b{font-size:28px}#kpi.n8 .kp small{font-size:16px}#kpi.n8 .kp span{font-size:14px}
#kpi.n7 .kp svg{width:38px;height:38px}#kpi.n7 .kp b{font-size:31px}
.kp.off .fl{opacity:.2}.kp.cool .fl{fill:#6fc8ff}.kp.run .fan{transform-origin:18px 24px;animation:sp 1.2s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}
#bats{position:absolute;left:0;right:0;bottom:12px;display:flex;justify-content:center;gap:12px;pointer-events:none}
.bc{pointer-events:auto;cursor:pointer;width:230px;display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:16px;background:linear-gradient(165deg,rgba(14,36,76,.8),rgba(6,16,36,.86));border:1.5px solid rgba(110,215,255,.5);box-shadow:0 6px 18px rgba(0,0,0,.4);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px)}
#bats.n5 .bc,#bats.n6 .bc{width:218px;gap:10px;padding:9px 10px}#bats.n6{gap:10px}#bats.n7,#bats.n8{gap:8px;padding:0 70px}#bats.n7 .bc{width:196px;gap:8px;padding:8px 9px}#bats.n8 .bc{width:172px;gap:7px;padding:8px 7px}#bats.n7 .cell,#bats.n8 .cell{width:28px;height:58px}#bats.n7 .cell:before,#bats.n8 .cell:before{left:7px;width:8px}#bats.n7 b,#bats.n8 b{font-size:27px}#bats.n7 small,#bats.n8 small{font-size:14px;max-width:125px}#bats.n7 span,#bats.n8 span{font-size:13px}#bats.n8 b{font-size:25px}
.bc .cell{position:relative;width:34px;height:68px;flex:none;border:3px solid #9fd4ff;border-radius:7px;overflow:hidden;background:rgba(0,0,0,.35)}
.bc .cell:before{content:'';position:absolute;left:9px;top:-1px;width:10px;height:3px;background:#9fd4ff}
.bc .lv{position:absolute;left:0;right:0;bottom:0;transition:height 1s,background 1s}
.bc.chg .lv:after{content:'';position:absolute;inset:0;background:linear-gradient(0deg,transparent,rgba(255,255,255,.55),transparent);background-size:100% 40px;animation:ch 1.4s linear infinite}
@keyframes ch{from{background-position:0 60px}to{background-position:0 -40px}}
.bc small{display:block;font-size:16px;font-weight:700;color:#9fd4ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:160px}
.bc b{display:block;font-size:32px;font-weight:800;line-height:1.05}
.bc span{display:block;font-size:16px;font-weight:700;white-space:nowrap}
#pop{position:absolute;top:142px;width:580px;box-sizing:border-box;padding:12px 16px 10px;z-index:60;color:#e8f4ff;max-height:740px;overflow:auto;
 background:linear-gradient(165deg,rgba(14,36,76,.97),rgba(6,16,36,.98));border:1.5px solid rgba(110,215,255,.8);border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.5),0 0 18px rgba(50,170,255,.45)}
#pop .hd{display:flex;align-items:center;gap:10px;font-size:24px;font-weight:800;margin-bottom:6px}#pop .hd svg{width:36px;height:36px;flex:none}#pop .hd small{font-size:15px;font-weight:600;color:#9fd4ff}
#pop .x{margin-left:auto;font-size:30px;line-height:1;cursor:pointer;padding:2px 8px;color:#9fd4ff}
#pop .sum{display:flex;gap:10px;margin:4px 0 8px}#pop .sum div{flex:1;background:rgba(40,110,190,.2);border-radius:10px;padding:6px 10px;font-size:15px;color:#a9cdee}#pop .sum div[data-id]{cursor:pointer}#pop .sum b{display:block;font-size:25px;color:#fff}
#pop .set{display:flex;align-items:center;justify-content:center;gap:18px;margin:6px 0 10px}#pop .set b{font-size:40px;min-width:150px;text-align:center}#pop .set small{display:block;font-size:13px;color:#9fd4ff;font-weight:600}
#pop .bt{font-weight:800;font-size:18px;color:#fff;background:#173a6b;border:1.5px solid rgba(127,227,255,.7);border-radius:12px;padding:8px 14px;cursor:pointer;display:inline-block}
#pop .bt.big{font-size:32px;width:62px;height:56px;padding:0;display:inline-flex;align-items:center;justify-content:center;line-height:1}
#pop .bt.on{background:#e0761a;border-color:#ffc27a}#pop .bt.on.cool{background:#1f78c8;border-color:#9fd8ff}#pop .bt.on.offm{background:#5a6472;border-color:#c5ced8}
#pop .bt:active{filter:brightness(1.3)}#pop .bt.dim{opacity:.55}#pop .row{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 8px}#pop .lab{font-size:13px;color:#9fd4ff;margin:2px 0 4px;font-weight:700}
#pop .r{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:9px 4px;border-top:1px solid rgba(110,215,255,.18);font-size:18px}#pop .r[data-id]{cursor:pointer}
#pop .r[data-id]:active{background:rgba(110,215,255,.12)}#pop .r span{color:#cfe6ff}#pop .r b{color:#fff;text-align:right;white-space:nowrap}
#pop .r.cur{background:rgba(110,215,255,.1);border-radius:8px}#pop .r i{font-style:normal;font-size:12px;font-weight:800;color:#0b1d3a;background:#7fe3ff;border-radius:6px;padding:1px 6px;margin-left:8px}#pop .r em{font-style:normal;color:#9fd4ff;font-weight:600;margin-left:10px}
#pop .no{font-size:14px;color:#9fc0de;padding:8px 4px;border-top:1px solid rgba(110,215,255,.18)}
.fsb{position:absolute;right:10px;bottom:10px;z-index:99;width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;cursor:pointer;background:rgba(4,10,18,.66);border:1px solid rgba(127,212,255,.5);color:#cfeaff;font-size:18px}
ha-card.mc.fs,ha-card.mc:fullscreen{position:fixed;inset:0;z-index:9999;width:100vw;height:100vh;border-radius:0;background:#000;display:flex;align-items:center;justify-content:center}
ha-card.mc.fs .wr,ha-card.mc:fullscreen .wr{width:min(100vw,calc(100vh * 16 / 9))}
`;

class BiwaireMaisonCard extends HTMLElement {
  static getConfigElement() { return document.createElement('biwaire-maison-card-editor'); }
  static getStubConfig() { return { brand: 'zendure' }; }
  setConfig(c) {
    if (!c) throw new Error('configuration manquante');
    this._c = Object.assign({ fullscreen_button: true, effects: true }, c); this._det = null; this._sig = '';
    if (this._built) this._render(true);
  }
  set hass(h) { this._h = h; if (!this._built && this.isConnected) this._build(); else this._tick(); }
  get hass() { return this._h; }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: 'full', min_columns: 6 }; }
  connectedCallback() { if (!this._built && this._h) this._build(); }
  disconnectedCallback() { clearInterval(this._iv); this._ro && this._ro.disconnect(); this._built = false; if (this.shadowRoot) this.shadowRoot.innerHTML = ''; }

  // ── construction ──
  _build() {
    this._built = true;
    const r = this.shadowRoot || this.attachShadow({ mode: 'open' });
    const flows = Object.keys(FLOWS).map(k => '<g id="f_' + k + '" class="off"><path id="fp_' + k + '" class="gl" d="' + FLOWS[k].d + '"/><path class="ed" d="' + FLOWS[k].d + '"/><path class="co" d="' + FLOWS[k].d + '"/>'
      + '<text><textPath href="#fp_' + k + '"><animate attributeName="startOffset" from="-36" to="0" dur="1s" repeatCount="indefinite"/></textPath></text></g>').join('');
    const nodes = Object.keys(NODES).map(k => '<div class="nd ' + k + ' off" id="n_' + k + '" style="left:' + NODES[k][0] + 'px;top:' + NODES[k][1] + 'px">' + IC[k === 'car' ? 'wb' : k] + '</div>').join('');
    const pills = Object.keys(FLOWS).map(k => '<div class="pl off" id="p_' + k + '"></div>').join('');
    r.innerHTML = '<style>' + CSS + '</style><ha-card class="mc"><div class="wr"><div class="st">'
      + '<img class="bg" id="bgA" alt=""><img class="bg" id="bgB" alt="">'
      + '<div class="fx" id="fx"><i class="r1"></i><i class="r2"></i><i class="s1"></i><i class="s2"></i><i class="fl"></i></div>'
      + '<img class="car" id="car" alt="" style="display:none">'
      + '<svg class="flows" viewBox="0 0 ' + W0 + ' ' + H0 + '"><defs><filter id="blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter><filter id="blur2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'
      + '<path id="cable" class="cb" d="' + CABLE + '" style="display:none"/>' + flows + '</svg>'
      + nodes + pills + '<div id="kpi"></div><div id="bats"></div><div id="pop" style="display:none"></div>'
      + '</div><div class="fsb" id="fsb" title="Plein écran">⛶</div></div></ha-card>';
    const $ = id => r.getElementById(id); this.$ = $; this._card = r.querySelector('ha-card');
    const wr = r.querySelector('.wr'), st = r.querySelector('.st');
    const fit = () => { const w = wr.clientWidth; if (w) st.style.setProperty('--s', (w / W0).toFixed(5)); };
    this._ro = new ResizeObserver(fit); this._ro.observe(wr); fit();
    // milieux des flux, pour y poser les étiquettes de puissance
    Object.keys(FLOWS).forEach(k => { const p = $('fp_' + k); let m = [0, 0]; try { const L = p.getTotalLength(), q = p.getPointAtLength(L * (FLOWS[k].at || .5)); this._len = this._len || {}; this._len[k] = L; m = [q.x, q.y]; } catch (e) { } const pl = $('p_' + k); pl.style.left = m[0] + 'px'; pl.style.top = m[1] + 'px'; pl.style.color = FLOWS[k].col; });
    $('fsb').onclick = e => this._fs(e, fit);
    $('kpi').addEventListener('click', e => { const t = e.target.closest('.kp'); if (!t) return; e.stopPropagation(); this._open(this._open_k === t.dataset.k ? null : t.dataset.k); });
    $('pop').addEventListener('click', e => this._popClick(e));
    $('bats').addEventListener('click', e => { const t = e.target.closest('.bc'); if (!t) return; e.stopPropagation(); const b = this._bats()[+t.dataset.i]; b && this._more(b.level || b.power || b.power_in); });
    $('car').addEventListener('click', e => { e.stopPropagation(); this._open('ev'); });
    const NI = { sol: 'sol', home: 'hou', grid: 'grd', bat: 'bat', car: 'ev', ecs: 'ecs', pac: 'pac' };
    Object.keys(NODES).forEach(k => $('n_' + k).addEventListener('click', e => { e.stopPropagation(); this._open(NI[k]); }));
    st.addEventListener('click', () => this._open(null));
    this._sig = ''; this._scene = null; this._render(true);
    clearInterval(this._iv); this._iv = setInterval(() => this._render(), 1000);
  }
  _fs(e, fit) {
    e.stopPropagation(); const d = document, card = this._card, cur = d.fullscreenElement || d.webkitFullscreenElement;
    if (cur || card.classList.contains('fs')) { if (cur) (d.exitFullscreen || d.webkitExitFullscreen).call(d); card.classList.remove('fs'); setTimeout(fit, 80); return; }
    const req = card.requestFullscreen || card.webkitRequestFullscreen, fake = () => card.classList.add('fs');
    try { const p = req ? req.call(card, { navigationUI: 'hide' }) : (fake(), null); p && p.catch && p.catch(fake); } catch (x) { fake(); }
    try { screen.orientation.lock('landscape').catch(() => { }); } catch (x) { }
    setTimeout(fit, 120);
  }
  _tick() { if (!this._built) return; const n = Date.now(); if (n - (this._last || 0) > 900) this._render(); }

  // ── lecture des capteurs ──
  _st(e) { return e && this._h && this._h.states[e]; }
  _num(e) {
    const s = this._st(e); if (!s) return null; const v = parseFloat(s.state); if (!isFinite(v)) return null;
    const u = (s.attributes.unit_of_measurement || '').toLowerCase(); return u === 'kw' ? v * 1000 : u === 'mw' ? v * 1e6 : v;
  }
  _kwh(e) { const s = this._st(e); if (!s) return null; const v = parseFloat(s.state); if (!isFinite(v)) return null; const u = (s.attributes.unit_of_measurement || '').toLowerCase(); if (u === 'w' || u === 'kw') return null; return u === 'wh' ? v / 1000 : u === 'mwh' ? v * 1000 : v; }
  _isW(e) { const s = this._st(e); return !!s && /^k?w$/i.test(s.attributes.unit_of_measurement || ''); }
  _temp(e) { const s = this._st(e); if (!s) return null; if (/^(water_heater|climate|weather)\./.test(e)) { const a = s.attributes || {}, t = /^weather\./.test(e) ? a.temperature : a.current_temperature; return t == null || isNaN(+t) ? null : +t; } const v = parseFloat(s.state); return isFinite(v) ? v : null; }
  _fmt(id) {
    const s = this._st(id); if (!s) return 'introuvable'; if (s.state === 'unavailable') return 'indisponible'; if (s.state === 'unknown') return 'inconnu';
    const a = s.attributes || {};
    if (a.device_class === 'timestamp' || /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(s.state)) { const d = new Date(s.state); if (!isNaN(d)) return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + ' · ' + ago(Date.now() - d); }
    try { if (this._h.formatEntityState) return this._h.formatEntityState(s); } catch (e) { }
    if (s.state === 'on') return 'activé'; if (s.state === 'off') return 'désactivé'; return s.state + (a.unit_of_measurement ? ' ' + a.unit_of_measurement : '');
  }
  _name(id) { const s = this._st(id); return (s && s.attributes && s.attributes.friendly_name) || id; }
  _more(id) { if (id) this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: id }, bubbles: true, composed: true })); }
  _call(d, s, data) { try { return this._h.callService(d, s, data); } catch (e) { } }
  _detect() {
    if (this._det) return this._det;
    const S = this._h.states, ids = Object.keys(S), d = { bats: [] };
    const pw = id => id.startsWith('sensor.') && /^(w|kw)$/i.test(S[id].attributes.unit_of_measurement || '');
    const nm = id => (id + ' ' + (S[id].attributes.friendly_name || '')).toLowerCase();
    const find = (re, bad) => ids.find(id => pw(id) && re.test(nm(id)) && !(bad && bad.test(nm(id))));
    d.pv = find(/solaire|solar|pv_power|photovolt|production/, /prev|forecast|solcast|estim|jour|day|total|energy/);
    d.grid = find(/r[ée]seau|grid|linky|compteur|import/, /export|injection|total|energy/);
    d.weather = ids.find(id => id.startsWith('weather.'));
    ids.filter(id => /_pile_average$/.test(id)).slice(0, 8).forEach((lv, i) => {
      const p = lv.replace(/_pile_average$/, ''), pwr = ids.find(x => x.startsWith(p) && /ac_input_and_output|bat_in_out|_power$/.test(x) && pw(x));
      d.bats.push({ name: (S[lv].attributes.friendly_name || 'Batterie ' + (i + 1)).replace(/\s*(pile )?average.*$/i, '').trim() || 'Batterie ' + (i + 1), level: lv, power: pwr });
    });
    if (!d.bats.length) ids.filter(id => /_electric_level$/.test(id)).slice(0, 8).forEach((lv, i) => {
      const p = lv.replace(/_electric_level$/, '');
      d.bats.push({ name: S[lv].attributes.friendly_name ? S[lv].attributes.friendly_name.replace(/\s*electric level.*$/i, '') : 'Batterie ' + (i + 1), level: lv,
        power_in: ids.find(x => x === p + '_output_pack_power'), power_out: ids.find(x => x === p + '_pack_input_power'), temperature: ids.find(x => x === p + '_hyper_tmp') });
    });
    return (this._det = d);
  }
  _ent(k) { const e = (this._c.entities || {})[k]; if (e) return e; if (k === 'pv' || k === 'grid') return this._detect()[k]; return null; }
  _bats() { const b = (this._c.batteries || []).filter(x => x && (x.level || x.power || x.power_in || x.power_out)); return (b.length ? b : this._detect().bats).slice(0, 8); }
  _batP(i) {
    const b = this._bats()[i]; if (!b) return null;
    let p = (b.power_in || b.power_out) ? (this._num(b.power_in) || 0) - (this._num(b.power_out) || 0) : this._num(b.power);
    if (p == null) return null; if (b.invert) p = -p; if (this._c.invert_bat) p = -p; return p;
  }
  _solcast() {
    const c = this._c.solcast || {}, S = this._h.states, ids = Object.keys(S);
    const kwh = id => /^(k?wh)$/i.test((S[id].attributes || {}).unit_of_measurement || '');
    const f = (re, bad) => ids.find(id => id.startsWith('sensor.') && /solcast/.test(id) && kwh(id) && re.test(id) && !(bad && bad.test(id)));
    return { today: c.today || f(/forecast_today$|(prevision|previsions)(_pour)?_aujourd_?hui$/, /remaining|restant/), tomorrow: c.tomorrow || f(/forecast_tomorrow$|(prevision|previsions)(_pour)?_demain$/, /day_\d|jour_\d/) };
  }
  _hcRanges() {
    const tr = this._c.tariffs || {};
    const hr = String(tr.hc_ranges || '').split(/[,;]+/).map(x => x.trim().match(/^(\d{1,2})(?:[h:](\d{2})?)?\s*[-–à]+\s*(\d{1,2})(?:[h:](\d{2})?)?$/i)).filter(Boolean)
      .map(m => [+m[1] + (+m[2] || 0) / 60, +m[3] + (+m[4] || 0) / 60]).filter(r => r[0] < 24.01 && r[1] < 24.01 && r[0] !== r[1]);
    return hr.length ? hr : [[pr(tr.hc_start) != null ? pr(tr.hc_start) : 23, pr(tr.hc_end) != null ? pr(tr.hc_end) : 7]];
  }
  _isHC(d) { const h = d.getHours() + d.getMinutes() / 60; return this._hcRanges().some(([a, b]) => a < b ? h >= a && h < b : h >= a || h < b); }

  // ── toutes les valeurs du moment ──
  _data() {
    const c = this._c, e = c.entities || {}, D = {};
    D.pv = Math.max(0, this._num(this._ent('pv')) || 0);
    let g = this._num(this._ent('grid')); D.gridOk = g != null; g = g || 0; if (c.invert_grid) g = -g; D.grid = g;
    D.bats = this._bats(); D.bp = D.bats.map((b, i) => this._batP(i)); D.lvl = D.bats.map(b => this._num(b.level)); D.tmp = D.bats.map(b => this._temp(b.temperature));
    D.cap = D.bats.map(b => pr(b.capacity) || 1.92);
    D.bat = D.bp.reduce((a, p) => a + (p || 0), 0);   // > 0 : les batteries se chargent
    D.chg = D.bp.reduce((a, p) => a + Math.max(0, p || 0), 0); D.dis = D.bp.reduce((a, p) => a + Math.max(0, -(p || 0)), 0);
    let cw = 0, cs = 0; D.lvl.forEach((l, i) => { if (l != null) { cw += D.cap[i]; cs += l * D.cap[i]; } }); D.avg = cw ? cs / cw : null; D.kwh = cw ? cs / 100 : null;
    D.ev = Math.max(0, this._num(e.ev) || 0); D.evSoc = this._num(e.ev_soc); D.evRange = this._num(e.ev_range);
    const wh = c.water_heater || {}, hp = c.heating || {};
    D.ecs = wh.power ? Math.max(0, this._num(wh.power) || 0) : null; D.pac = hp.power ? Math.max(0, this._num(hp.power) || 0) : null;
    const hm = this._num(e.house); D.house = hm != null ? Math.max(0, hm) : Math.max(0, D.pv + g - D.bat);
    // d'où vient l'énergie consommée : solaire d'abord, puis batteries, puis réseau
    const use = D.house; D.fSol = Math.min(D.pv, use); D.fBat = Math.min(D.dis, Math.max(0, use - D.fSol)); D.fGrid = Math.max(0, use - D.fSol - D.fBat);
    D.auto = use > 5 ? clamp((D.fSol + D.fBat) / use, 0, 1) : 1;
    const W = c.weather || this._detect().weather; D.wxId = W; const ws = this._st(W); D.wx = ws ? ws.state : null; D.wxa = (ws && ws.attributes) || {};
    const t = c.temperatures || {}; D.text = t.outdoor ? this._temp(t.outdoor) : (D.wxa.temperature != null ? +D.wxa.temperature : null);
    const sc = this._solcast(); D.sol = sc; D.today = this._kwh(sc.today); D.tomorrow = this._kwh(sc.tomorrow);
    D.pvMax = pr(c.pv_max) || 4000; D.hc = this._isHC(new Date());
    return D;
  }

  // ── choix de la photo ──
  _sceneKey(D) {
    const f = this._c.scene; if (f && f !== 'auto' && SCENES[f]) return f;
    const sun = this._st(this._c.sun || 'sun.sun'); let el = sun && sun.attributes ? pr(sun.attributes.elevation) : null;
    if (el == null) { if (sun) el = sun.state === 'below_horizon' ? -10 : 20; else { const h = new Date().getHours(); el = h >= 8 && h < 18 ? 20 : h === 7 || h === 18 ? 2 : -10; } }
    const night = el < -4, gold = !night && el < 6, w = D.wx || 'sunny';
    if (/lightning/.test(w)) return night ? 'nuit_orage' : 'orage';
    if (/snowy/.test(w)) return night ? 'nuit_neige' : 'neige';
    if (/rainy|pouring|hail/.test(w)) return night ? 'nuit_pluie' : 'pluie';
    if (w === 'fog') return night ? 'nuit_brouillard' : 'brouillard';
    if (w === 'cloudy' || w === 'windy-variant') return night ? 'nuit_nuageuse' : 'nuageux';
    if (night) {
      if (w === 'partlycloudy') return 'nuit_lune';
      const mn = this._st(this._c.moon); let full;
      if (mn) full = /full|gibbous|pleine|gibbeuse/.test(mn.state); else { const a = moonAge(new Date()); full = a > .3 && a < .7; }
      return full ? 'nuit_lune' : 'nuit_claire';
    }
    return gold ? 'coucher' : 'jour';
  }
  _setScene(k) {
    const S = SCENES[k], ov = (this._c.images || {})[k], src = ov || (S.img === 'nuageux' && (this._c.images || {}).nuageux) || IMG[S.img], filt = ov ? '' : (S.f || '');
    const key = k + '|' + src.length + '|' + (this._c.effects !== false);
    if (key === this._scene) return; this._scene = key; this._sk = k;
    const $ = this.$, a = $('bgA'), b = $('bgB'), cur = a.classList.contains('on') ? a : b.classList.contains('on') ? b : null, nx = cur === a ? b : a;
    const go = () => { nx.style.filter = filt; nx.classList.add('on'); if (cur && cur !== nx) cur.classList.remove('on'); };
    if (nx.getAttribute('src') === src) go(); else { nx.onload = go; nx.onerror = () => { if (ov) { nx.onerror = null; nx.src = IMG[S.img]; } }; nx.src = src; }
    $('fx').className = 'fx' + (this._c.effects !== false && S.fx ? ' ' + S.fx : '');
    this._night = !!S.night;
  }

  // ── rendu ──
  _render(force) {
    if (!this._built || !this._h) return; this._last = Date.now();
    let D; try { D = this._D = this._data(); } catch (e) { console.error('[maison-card]', e); return; }
    try { this._setScene(this._sceneKey(D)); } catch (e) { console.error('[maison-card] scène', e); }
    this._car(D); this._flows(D); this._tiles(D, force); this._batsDraw(D); this._drawPop();
    this.$('fsb').style.display = this._c.fullscreen_button === false ? 'none' : '';
  }
  _car(D) {
    const v = this._c.vehicle || {}, e = this._c.entities || {}, img = this.$('car');
    const show = !!v.image && v.show !== false;   // pas de voiture fournie : garage vide
    if (!show) { img.style.display = 'none'; return; }
    const src = v.image; if (img.getAttribute('src') !== src) { img.onerror = () => { img.style.visibility = 'hidden'; }; img.onload = () => { img.style.visibility = ''; }; img.src = src; }
    const w = 190 * (pr(v.size) || 100) / 100, x = 1296 + (pr(v.x) || 0), y = 564 + (pr(v.y) || 0);
    img.style.cssText = 'left:' + (x - w / 2) + 'px;top:auto;bottom:' + (H0 - y) + 'px;width:' + w + 'px;filter:' + (this._night ? 'brightness(.8) saturate(.9) ' : '') + 'drop-shadow(0 5px 5px rgba(0,0,0,.55))';
    img.classList.toggle('flip', !!v.flip);
  }
  _flows(D) {
    const $ = this.$, hasB = D.bats.length > 0, c = this._c, e = c.entities || {};
    const F = {
      sol: { p: D.pv, on: !!this._ent('pv') },
      grid: { p: Math.abs(D.grid), on: D.gridOk, rv: D.grid < 0, alt: D.grid < 0 },
      bat: { p: Math.abs(D.bat), on: hasB, rv: D.bat < 0, alt: D.bat < 0 },
      car: { p: D.ev, on: !!e.ev },
      ecs: { p: D.ecs || 0, on: D.ecs != null },
      pac: { p: D.pac || 0, on: D.pac != null }
    };
    Object.keys(F).forEach(k => {
      const f = F[k], g = $('f_' + k), pl = $('p_' + k), act = f.on && f.p >= 10, col = f.alt && FLOWS[k].col2 ? FLOWS[k].col2 : FLOWS[k].col;
      g.classList.toggle('off', !act); pl.classList.toggle('off', !act);
      if (!act) return;
      g.querySelector('.gl').style.stroke = col; g.querySelector('.ed').style.stroke = col;
      const tp = g.querySelector('textPath'), an = tp.querySelector('animate'), L = (this._len && this._len[k]) || 1000;
      const dur = clamp(2.2 - Math.log10(Math.max(10, f.p)) * .5, .35, 1.7).toFixed(1), sig = (f.rv ? 'r' : 'f') + dur;
      if (tp.__s !== sig) {   // chevrons dans le sens du flux, plus rapides quand la puissance monte
        tp.__s = sig; tp.textContent = ''; tp.appendChild(document.createTextNode((f.rv ? '‹\u2003\u2002' : '›\u2003\u2002').repeat(Math.ceil((L + 80) / 36))));
        tp.appendChild(an); an.setAttribute('from', f.rv ? '0' : '-36'); an.setAttribute('to', f.rv ? '-36' : '0'); an.setAttribute('dur', dur + 's');
        try { an.beginElement(); } catch (x) { }
      }
      tp.style.fill = col;
      const txt = (k === 'grid' ? (f.rv ? '↑ ' : '↓ ') : k === 'bat' ? (f.rv ? '▲ ' : '▼ ') : '') + fw(f.p);
      if (pl.textContent !== txt) pl.textContent = txt; pl.style.color = col;
    });
    const carOn = this.$('car').style.display !== 'none', cb = this.$('cable');
    cb.style.display = carOn && F.car.on ? '' : 'none'; cb.classList.toggle('on', F.car.on && F.car.p >= 10);
    const N = { sol: F.sol.on, home: true, grid: F.grid.on, bat: hasB, car: F.car.on, ecs: F.ecs.on, pac: F.pac.on };
    Object.keys(N).forEach(k => $('n_' + k).classList.toggle('off', !N[k]));
  }

  // ── tuiles du haut ──
  _kinds() {
    const c = this._c, e = c.entities || {}, wh = c.water_heater || {}, hp = c.heating || {};
    const K = ['sol', 'hou', 'bat', 'ext', 'grd'];
    if (e.ev || e.ev_soc || e.ev_range) K.push('ev');
    if (wh.power || wh.temperature) K.push('ecs');
    if (hp.entity || hp.power || hp.temperature) K.push('pac');
    return K;
  }
  _zones() { const e = (this._c.heating || {}).entity; return (Array.isArray(e) ? e : e ? [e] : []).filter(Boolean); }
  _zone() { const Z = this._zones(); if ((this._zsel || 0) >= Z.length) this._zsel = 0; return Z[this._zsel || 0] || null; }
  _tileVal(k, D) {
    const c = this._c, wh = c.water_heater || {}, hp = c.heating || {};
    switch (k) {
      case 'sol': return { n: 'Solaire', ic: IC.sol, v: fw(D.pv), col: D.pv > 20 ? '#ffd23f' : '#fff', s: D.today != null ? 'Prévu ' + fK(D.today) : Math.round(clamp(D.pv / D.pvMax, 0, 1) * 100) + ' % du max' };
      case 'hou': return { n: 'Maison', ic: IC.home, v: fw(D.house), s: 'Autonomie ' + Math.round(D.auto * 100) + ' %' };
      case 'bat': return { n: 'Batteries', ic: IC.bat, v: D.avg == null ? '—' : Math.round(D.avg) + ' %', col: D.avg == null ? '#fff' : D.avg < 20 ? '#ff6b6b' : D.avg < 50 ? '#fbbf24' : '#4ade80',
        s: !D.bats.length ? 'aucune' : D.bat > 10 ? '▼ charge ' + fw(D.bat) : D.bat < -10 ? '▲ décharge ' + fw(-D.bat) : 'au repos' };
      case 'ext': return { n: 'Extérieur', ic: IC.ext, v: D.text == null ? '—' : fT(D.text), s: WX[D.wx] || D.wx || '' };
      case 'grd': return { n: 'Réseau', ic: IC.grid, v: fw(Math.abs(D.grid)), col: D.grid > 20 ? '#ff6b6b' : D.grid < -20 ? '#4ade80' : '#fff', s: (D.grid > 20 ? 'Achat' : D.grid < -20 ? 'Vente' : 'Équilibré') + ' · ' + (D.hc ? 'HC' : 'HP') };
      case 'ev': return { n: 'Voiture', ic: IC.car, v: D.evSoc != null ? Math.round(D.evSoc) + ' %' : D.ev > 50 ? fw(D.ev) : '—', col: D.ev > 50 ? '#38bdf8' : '#fff',
        s: D.ev > 50 ? 'En charge ' + fw(D.ev) : D.evRange != null ? Math.round(D.evRange) + ' km' : 'Pas en charge' };
      case 'ecs': {
        const p = wh.power ? this._num(wh.power) : null, t = this._temp(wh.temperature), heat = p != null && p > 20;
        if (wh.power) return { n: wh.name || 'ECS', ic: IC.ecs, v: p == null ? '—' : fw(p), col: heat ? '#ff9a3d' : '#fff', s: (t != null ? fT(t) : '') + (heat ? (t != null ? ' · ' : '') + 'chauffe' : ''), cls: heat ? '' : 'off' };
        return { n: wh.name || 'ECS', ic: IC.ecs, v: t == null ? '—' : fT(t), col: '#ff9a3d', s: /^water_heater\./.test(wh.temperature || '') ? this._fmt(wh.temperature) : '' };
      }
      case 'pac': {
        const Z = this._zones(), nm = hp.name || 'Chauffage';
        if (Z.length > 1) {
          const ts = []; let heat = 0, cool = 0, on = 0;
          Z.forEach(id => { const e = this._st(id), a = (e && e.attributes) || {}; if (!e) return; const t = /^climate\./.test(id) ? this._temp(id) : null; if (t != null) ts.push(t); if (e.state !== 'off') on++; if (a.hvac_action === 'heating' || a.hvac_action === 'preheating' || (!/^climate\./.test(id) && e.state === 'on')) heat++; if (a.hvac_action === 'cooling') cool++; });
          const tt = hp.temperature ? this._temp(hp.temperature) : ts.length ? ts.reduce((x, y) => x + y, 0) / ts.length : null, pw = this._num(hp.power);
          return { n: nm, ic: IC.pac, v: tt != null ? fT(tt) : pw != null ? fw(pw) : Z.length + ' zones', col: !on ? '#9aa8b6' : cool ? '#6fc8ff' : heat ? '#ff9a3d' : '#fff',
            s: !on ? 'Tout éteint' : Z.length + ' zones' + (heat ? ' · ' + heat + ' chauffe' + (heat > 1 ? 'nt' : '') : cool ? ' · ' + cool + ' refroidi' + (cool > 1 ? 'ssent' : 't') : ' · en attente'), cls: !on ? 'off' : cool ? 'cool run' : heat ? 'run' : '' };
        }
        const id = Z[0], e = this._st(id), a = (e && e.attributes) || {}, clim = /^climate\./.test(id || '');
        const t = hp.temperature ? this._temp(hp.temperature) : clim ? this._temp(id) : null, p = this._num(hp.power), off = e ? e.state === 'off' : (p != null && p < 20);
        const ac = a.hvac_action || (e && !clim && e.state === 'on' ? 'heating' : ''), tg = this._pend && this._pend[id] != null ? this._pend[id] : a.temperature;
        const bits = []; if (off) bits.push('Éteint'); else { if (tg != null) bits.push('→ ' + fT(+tg)); if (ac && ACTIONS[ac]) bits.push(ACTIONS[ac]); }
        return { n: nm, ic: IC.pac, v: t != null ? fT(t) : p != null ? fw(p) : (e ? this._fmt(id) : '—'), col: off ? '#9aa8b6' : ac === 'cooling' ? '#6fc8ff' : ac === 'heating' || ac === 'preheating' ? '#ff9a3d' : '#fff',
          s: bits.join(' · '), cls: off ? 'off' : (ac === 'cooling' ? 'cool run' : ac === 'heating' || ac === 'preheating' || ac === 'fan' ? 'run' : '') };
      }
    }
    return { n: k, v: '—' };
  }
  _tiles(D, force) {
    const K = this._kinds(), sig = K.join(','), kpi = this.$('kpi');
    if (sig !== this._sig || force) {
      this._sig = sig; kpi.style.setProperty('--n', K.length); kpi.className = 'n' + K.length;
      kpi.innerHTML = K.map(k => '<div class="kp" data-k="' + k + '"><i class="ic"></i><div><small></small><b></b><span></span></div><u>▾</u></div>').join('');
      if (this._open_k && K.indexOf(this._open_k) < 0 && !['ev', 'ecs', 'pac'].includes(this._open_k)) this._open(null);
    }
    kpi.querySelectorAll('.kp').forEach(el => {
      const k = el.dataset.k, r = this._tileVal(k, D), ic = el.querySelector('.ic');
      if (ic.dataset.k !== k) { ic.outerHTML = r.ic || ''; el.querySelector('svg') && (el.querySelector('svg').classList.add('ic'), el.querySelector('svg').dataset.k = k); }
      const sm = el.querySelector('small'), b = el.querySelector('b'), s = el.querySelector('div span');
      if (sm.textContent !== r.n) sm.textContent = r.n; if (b.textContent !== r.v) b.textContent = r.v; b.style.color = r.col || '#fff';
      if (s.textContent !== (r.s || ' ')) s.textContent = r.s || ' ';
      const cl = 'kp' + (r.cls ? ' ' + r.cls : '') + (this._open_k === k ? ' sel' : ''); if (el.className !== cl) el.className = cl;
    });
  }

  // ── batteries du bas ──
  _batsDraw(D) {
    const box = this.$('bats'), n = D.bats.length;
    if (box.childElementCount !== n) {
      box.className = 'n' + n;
      box.innerHTML = D.bats.map((b, i) => '<div class="bc" data-i="' + i + '"><div class="cell"><div class="lv"></div></div><div><small></small><b></b><span></span></div></div>').join('');
    }
    D.bats.forEach((b, i) => {
      const el = box.children[i], l = D.lvl[i], p = D.bp[i], t = D.tmp[i];
      const col = l == null ? '#64748b' : l < 20 ? '#ef4444' : l < 50 ? '#f59e0b' : '#22c55e';
      el.querySelector('.lv').style.height = clamp(l || 0, 0, 100) + '%'; el.querySelector('.lv').style.background = col;
      el.classList.toggle('chg', p != null && p > 10);
      el.querySelector('small').textContent = b.name || 'Batterie ' + (i + 1);
      el.querySelector('b').textContent = l == null ? '—' : Math.round(l) + ' %';
      const sp_ = el.querySelector('span');
      sp_.textContent = (p == null ? '—' : Math.abs(p) <= 10 ? 'repos' : (p > 0 ? '▼ ' : '▲ ') + fw(Math.abs(p))) + (t != null ? ' · ' + fT(t, 0) : '');
      sp_.style.color = p == null || Math.abs(p) <= 10 ? '#cfe6ff' : p > 0 ? '#4ade80' : '#fb923c';
    });
  }

  // ── panneaux ──
  _open(k) { this._open_k = k; this._ph = ''; const p = this.$('pop'); p.style.display = k ? '' : 'none'; this._drawPop(); this._D && this._tiles(this._D); }
  _row(l, v, id, x) { return '<div class="r"' + (id ? ' data-id="' + es(id) + '"' : '') + '><span>' + l + '</span><b>' + v + (x ? '<em>' + x + '</em>' : '') + '</b></div>'; }
  _list(c) { return ((c && c.entities) || []).map(e => typeof e === 'string' ? { entity: e } : e).filter(e => e && e.entity); }
  _popBody(k, D) {
    const c = this._c, R = this._row.bind(this), e = c.entities || {}; let h = '';
    const sum = a => '<div class="sum">' + a.filter(Boolean).map(x => '<div' + (x[2] ? ' data-id="' + es(x[2]) + '"' : '') + '>' + x[0] + '<b' + (x[3] ? ' style="color:' + x[3] + '"' : '') + '>' + x[1] + '</b></div>').join('') + '</div>';
    if (k === 'sol') {
      const si = c.solar_info || {}, pz = pr(si.price), mo = this._kwh(si.month), yr = this._kwh(si.year), tot = this._kwh(si.total), td = this._kwh(si.today), sav = si.savings ? this._num(si.savings) : null;
      h += sum([['En ce moment', fw(D.pv), this._ent('pv')], si.today && ['Produit aujourd\'hui', fK(td), si.today], si.savings ? ['Économies', fE(sav), si.savings] : (pz != null && yr != null ? ['Économies année', fE(yr * pz)] : null)]);
      h += R('Part du maximum', Math.round(clamp(D.pv / D.pvMax, 0, 1) * 100) + ' %', null, 'maxi ' + fw(D.pvMax));
      h += R('Vers la maison', fw(D.fSol)); if (D.chg > 10) h += R('Vers les batteries', fw(Math.min(D.pv, D.chg))); if (D.grid < -20) h += R('Revendu au réseau', fw(-D.grid));
      if (D.today != null) h += R('Prévision aujourd\'hui', fK(D.today), D.sol.today); if (D.tomorrow != null) h += R('Prévision demain', fK(D.tomorrow), D.sol.tomorrow);
      if (si.month) h += R('Ce mois', fK(mo), si.month, pz != null && mo != null ? fE(mo * pz) : '');
      if (si.year) h += R('Cette année', fK(yr), si.year, pz != null && yr != null ? fE(yr * pz) : '');
      if (si.total) h += R('Depuis l\'installation', tot != null && tot >= 10000 ? (Math.round(tot / 100) / 10).toFixed(1).replace('.', ',') + ' MWh' : fK(tot), si.total, pz != null && tot != null ? fE(tot * pz) : '');
      if (!si.month && !si.year && !si.total && !si.today) h += '<div class="no">Production du jour, du mois, de l\'année et économies : éditeur, rubrique « Tuile Solaire ».</div>';
      return [h, c.solar_info];
    }
    if (k === 'hou') {
      h += sum([['En ce moment', fw(D.house), e.house], e.house_energy && ['Consommé aujourd\'hui', fK(this._kwh(e.house_energy)), e.house_energy], ['Autonomie', Math.round(D.auto * 100) + ' %']]);
      h += R('Depuis le solaire', fw(D.fSol)) + R('Depuis les batteries', fw(D.fBat)) + R('Depuis le réseau', fw(D.fGrid));
      if (D.ecs > 20) h += R('dont chauffe-eau', fw(D.ecs), (c.water_heater || {}).power); if (D.pac > 20) h += R('dont chauffage', fw(D.pac), (c.heating || {}).power); if (D.ev > 20) h += R('dont voiture', fw(D.ev), e.ev);
      if (!e.house) h += '<div class="no">Consommation calculée : solaire + réseau − batteries. Un capteur de la maison peut être choisi dans l\'éditeur.</div>';
      return [h];
    }
    if (k === 'bat') {
      h += sum([['Niveau moyen', D.avg == null ? '—' : Math.round(D.avg) + ' %'], ['▼ Charge', fw(D.chg), null, '#4ade80'], ['▲ Décharge', fw(D.dis), null, '#fb923c']]);
      D.bats.forEach((b, i) => { const l = D.lvl[i], p = D.bp[i] || 0, t = D.tmp[i];
        h += R(es(b.name || 'Batterie ' + (i + 1)), l == null ? '—' : Math.round(l) + ' %', b.level, (Math.abs(p) <= 10 ? 'repos' : (p > 0 ? '▼ ' : '▲ ') + fw(Math.abs(p))) + (t != null ? ' · ' + fT(t, 0) : '')); });
      if (D.kwh != null) h += R('Énergie stockée', fK(D.kwh));
      if (D.kwh != null && D.dis > 20) h += R('Autonomie à ce rythme', (() => { const m = Math.round(D.kwh * 1000 / D.dis * 60); return m >= 60 ? Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') : m + ' min'; })());
      if (!D.bats.length) h += '<div class="no">Aucune batterie trouvée : éditeur, rubriques « Batterie 1 » à « Batterie 8 ».</div>';
      return [h];
    }
    if (k === 'ext') {
      const t = c.temperatures || {}, a = D.wxa;
      h += sum([['Extérieur', D.text == null ? '—' : fT(D.text), t.outdoor || D.wxId], ['Météo', es(WX[D.wx] || D.wx || '—'), D.wxId]]);
      if (a.humidity != null) h += R('Humidité', Math.round(a.humidity) + ' %'); if (a.wind_speed != null) h += R('Vent', Math.round(a.wind_speed) + ' ' + (a.wind_speed_unit || 'km/h'));
      [['house', 'Maison'], ['living', 'Salon'], ['bedroom', 'Chambre']].forEach(([x, l]) => { if (t[x]) { const v = this._temp(t[x]); h += R(l, v == null ? '—' : fT(v), t[x]); } });
      if (D.today != null) h += R('☀ Prévision aujourd\'hui', fK(D.today)); if (D.tomorrow != null) h += R('☀ Prévision demain', fK(D.tomorrow));
      h += R('Photo affichée', es(SCENES[this._sk] ? SCENES[this._sk].t : '—'), null, c.scene && c.scene !== 'auto' ? 'forcée' : 'auto');
      return [h];
    }
    if (k === 'grd') {
      const gi = c.grid_info || {}, hp = pr((c.tariffs || {}).hp) != null ? pr(c.tariffs.hp) : .2941, hc = pr((c.tariffs || {}).hc) != null ? pr(c.tariffs.hc) : .2277;
      h += sum([['En ce moment', fw(Math.abs(D.grid)), this._ent('grid')], gi.day && ['Acheté aujourd\'hui', this._isW(gi.day) ? '—' : fK(this._kwh(gi.day)), gi.day], gi.cost && ['Coût du jour', fE(this._num(gi.cost)), gi.cost]]);
      h += R('Sens', D.grid > 20 ? 'Achat' : D.grid < -20 ? 'Vente' : 'Équilibré');
      h += '<div class="r cur"><span>' + (D.hc ? 'Heures creuses' : 'Heures pleines') + '<i>EN COURS</i></span><b>' + (D.hc ? hc : hp).toFixed(4).replace('.', ',') + ' €/kWh</b></div>';
      if (D.grid > 20) h += R('Coût à ce rythme', fE(D.grid / 1000 * (D.hc ? hc : hp)) + ' / h');
      if (gi.export) h += R('Revendu aujourd\'hui', fK(this._kwh(gi.export)), gi.export);
      if (gi.hp) h += R('Heures pleines (jour)', fK(this._kwh(gi.hp)), gi.hp, fE((this._kwh(gi.hp) || 0) * hp));
      if (gi.hc) h += R('Heures creuses (jour)', fK(this._kwh(gi.hc)), gi.hc, fE((this._kwh(gi.hc) || 0) * hc));
      if (gi.day && this._isW(gi.day)) h += R('Consommation du jour', '<span style="color:#ffb36b">capteur en W, il faut un kWh</span>', gi.day);
      if (gi.period) h += R('Période (compteur)', es(this._fmt(gi.period)), gi.period);
      if (!gi.day && !gi.hp && !gi.cost) h += '<div class="no">Consommation et coût du jour, HP / HC : éditeur, rubrique « Tuile Réseau ».</div>';
      return [h, gi];
    }
    if (k === 'ev') {
      h += sum([['Batterie', D.evSoc == null ? '—' : Math.round(D.evSoc) + ' %', e.ev_soc], ['Autonomie', D.evRange == null ? '—' : Math.round(D.evRange) + ' km', e.ev_range], ['Recharge', D.ev > 50 ? fw(D.ev) : 'non', e.ev]]);
      if (e.ev_lock && this._st(e.ev_lock)) h += R('Verrou', es(this._fmt(e.ev_lock)), e.ev_lock);
      if (!e.ev_soc && !e.ev) h += '<div class="no">Capteurs de la voiture : éditeur, rubrique « Capteurs ». Photo de votre véhicule : rubrique « Véhicule dans le garage ».</div>';
      return [h, { entities: (c.vehicle || {}).entities }];
    }
    if (k === 'ecs') {
      const wh = c.water_heater || {}, p = this._num(wh.power), t = this._temp(wh.temperature);
      h += sum([wh.power && ['Puissance', p == null ? '—' : fw(p), wh.power], wh.temperature && ['Température', t == null ? '—' : fT(t), wh.temperature]]);
      return [h, wh, 'Chauffe-eau → Autres entités : petite chauffe, grande chauffe, dernière désinfection…'];
    }
    if (k === 'pac') {
      const hp = c.heating || {}, Z = this._zones(), multi = Z.length > 1, id = multi ? this._zone() : Z[0], ent = this._st(id), a = (ent && ent.attributes) || {}, clim = /^climate\./.test(id || '');
      if (multi) { h += '<div class="lab">Zones</div><div class="row">'; Z.forEach((z, i) => { const s = this._st(z), at = (s && s.attributes) || {}, t = /^climate\./.test(z) ? this._temp(z) : null;
        h += '<span class="bt' + (i === (this._zsel || 0) ? ' on' : '') + (s && s.state === 'off' && i !== (this._zsel || 0) ? ' dim' : '') + '" data-act="zone:' + i + '">' + es(this._name(z)) + (t != null ? ' · ' + fT(t) : '') + (at.hvac_action === 'heating' ? ' 🔥' : at.hvac_action === 'cooling' ? ' ❄' : '') + '</span>'; }); h += '</div>'; }
      const t = !multi && hp.temperature ? this._temp(hp.temperature) : clim ? this._temp(id) : null, p = multi ? null : this._num(hp.power);
      h += sum([t != null && ['Température', fT(t), (!multi && hp.temperature) || id], p != null && ['Puissance', fw(p), hp.power]]).replace('<div class="sum"></div>', '');
      if (ent && clim) {
        const tg = this._pend && this._pend[id] != null ? this._pend[id] : a.temperature;
        if (tg != null) h += '<div class="set"><span class="bt big" data-act="dn">−</span><b><small>Consigne</small>' + fT(+tg) + '</b><span class="bt big" data-act="up">+</span></div>';
        const grp = (lab, arr, cur, pre, map) => { if (!arr || !arr.length) return ''; let s = '<div class="lab">' + lab + '</div><div class="row">'; arr.forEach(m => { s += '<span class="bt' + (cur === m ? ' on' + (m === 'cool' ? ' cool' : m === 'off' ? ' offm' : '') : '') + '" data-act="' + pre + ':' + es(m) + '">' + es((map && map[m]) || m) + '</span>'; }); return s + '</div>'; };
        h += grp('Mode', a.hvac_modes, ent.state, 'mode', MODES) + grp('Préréglage', a.preset_modes, a.preset_mode, 'preset', PRESETS) + grp('Ventilation', a.fan_modes, a.fan_mode, 'fan');
      } else if (ent) h += '<div class="row"><span class="bt' + (ent.state === 'on' ? ' on' : '') + '" data-act="sw:on">Allumer</span><span class="bt' + (ent.state === 'off' ? ' on offm' : '') + '" data-act="sw:off">Éteindre</span></div>';
      else if (id) h += '<div class="no">Entité introuvable : ' + es(id) + '</div>';
      return [h, hp, 'Chauffage → Autres entités : température extérieure de la PAC, consommation du jour, COP…'];
    }
    return [''];
  }
  _drawPop() {
    const P = this.$ && this.$('pop'), k = this._open_k; if (!P || !k || !this._D) return;
    const D = this._D, K = this._kinds(), ti = this._tileVal(k, D), [body, cfg, hint] = this._popBody(k, D);
    const zid = k === 'pac' && this._zones().length > 1 ? this._zone() : null;
    let h = '<div class="hd">' + (ti.ic || '') + es(ti.n) + (k === 'bat' && brandName(this._c) ? ' ' + es(brandName(this._c)) : '') + (zid ? ' <small>· ' + es(this._name(zid)) + '</small>' : '') + '<span class="x" data-x="1">×</span></div>' + body;
    const L = this._list(cfg); L.forEach(x => { h += this._row(es(x.name || this._name(x.entity)), es(this._fmt(x.entity)), x.entity); });
    if (!L.length && hint) h += '<div class="no">Ajoutez d\'autres entités dans l\'éditeur (' + hint + ')</div>';
    if (this._ph !== h) { P.innerHTML = h; this._ph = h; }
    const i = K.indexOf(k), n = K.length, cw = (W0 - 28 - (n - 1) * 10) / n, right = 14 + (i < 0 ? n - 1 : i) * (cw + 10) + cw;
    P.style.left = clamp(right - 580, 12, W0 - 592) + 'px';
  }
  _popClick(e) {
    e.stopPropagation(); let el = e.target; const P = this.$('pop');
    while (el && el !== P) {
      if (el.getAttribute) {
        if (el.getAttribute('data-x')) { this._open(null); return; }
        const a = el.getAttribute('data-act'); if (a) { this._act(a); return; }
        const id = el.getAttribute('data-id'); if (id) { this._more(id); return; }
      }
      el = el.parentNode;
    }
  }
  _act(a) {
    if (a.indexOf('zone:') === 0) { this._zsel = +a.slice(5) || 0; this._ph = ''; this._drawPop(); return; }
    const id = this._open_k === 'pac' ? (this._zones().length > 1 ? this._zone() : this._zones()[0]) : null; if (!id) return;
    this._pend = this._pend || {};
    if (a === 'up' || a === 'dn') {
      const s = this._st(id), at = (s && s.attributes) || {}, step = +at.target_temp_step || .5, cur = this._pend[id] != null ? this._pend[id] : +at.temperature; if (!isFinite(cur)) return;
      let v = Math.round((cur + (a === 'up' ? step : -step)) * 10) / 10; if (at.min_temp != null) v = Math.max(+at.min_temp, v); if (at.max_temp != null) v = Math.min(+at.max_temp, v);
      this._pend[id] = v; clearTimeout(this._pend['_' + id]);
      this._pend['_' + id] = setTimeout(() => { this._call('climate', 'set_temperature', { entity_id: id, temperature: v }); setTimeout(() => { delete this._pend[id]; }, 4000); }, 700);
    } else if (a.indexOf('mode:') === 0) this._call('climate', 'set_hvac_mode', { entity_id: id, hvac_mode: a.slice(5) });
    else if (a.indexOf('preset:') === 0) this._call('climate', 'set_preset_mode', { entity_id: id, preset_mode: a.slice(7) });
    else if (a.indexOf('fan:') === 0) this._call('climate', 'set_fan_mode', { entity_id: id, fan_mode: a.slice(4) });
    else if (a === 'sw:on' || a === 'sw:off') this._call('homeassistant', a === 'sw:on' ? 'turn_on' : 'turn_off', { entity_id: id });
    this._ph = ''; this._drawPop(); this._D && this._tiles(this._D);
  }
}
customElements.define('biwaire-maison-card', BiwaireMaisonCard);

// ── éditeur visuel ──
const SENSOR = { entity: { domain: 'sensor' } };
const EUR = { number: { min: 0, max: 5, step: 0.0001, mode: 'box', unit_of_measurement: '€/kWh' } };
const PHOTOS = ['jour', 'nuageux', 'coucher', 'pluie', 'orage', 'neige', 'brouillard', 'nuit_lune', 'nuit_claire', 'nuit_nuageuse', 'nuit_pluie', 'nuit_neige', 'nuit_orage', 'nuit_brouillard'];
const LBL = {
  brand: 'Marque des batteries', brand_text: 'Marque (texte libre)',
  pv: 'Production solaire (W)', grid: 'Réseau (W, positif = achat)', house: 'Consommation maison (W, facultatif)', house_energy: 'Consommation maison du jour (kWh)',
  ev: 'Recharge voiture (W)', ev_soc: 'Batterie de la voiture (%)', ev_range: 'Autonomie de la voiture (km)', ev_lock: 'Verrou de la voiture',
  weather: 'Météo', sun: 'Soleil', moon: 'Phase de la lune (facultatif)', scene: 'Photo affichée', effects: 'Pluie, neige et éclairs animés',
  today: 'Prévision du jour (kWh)', tomorrow: 'Prévision de demain (kWh)',
  outdoor: 'Extérieur (vide = météo)', living: 'Salon', bedroom: 'Chambre',
  name: 'Nom', level: 'Niveau (%)', power: 'Puissance (W, un seul capteur)', power_in: 'Puissance de charge (W)', power_out: 'Puissance de décharge (W)', temperature: 'Température', capacity: 'Capacité utile (kWh)', invert: 'Charge/décharge inversée',
  hp: 'Prix HP (€/kWh)', hc: 'Prix HC (€/kWh)', hc_start: 'Début des heures creuses (h)', hc_end: 'Fin des heures creuses (h)', hc_ranges: 'Plages d\'heures creuses (une ou plusieurs)',
  pv_max: 'Puissance maxi des panneaux (W)', fullscreen_button: 'Bouton plein écran', invert_grid: 'Réseau inversé', invert_bat: 'Toutes les batteries inversées',
  wh_name: 'Nom de la tuile', wh_power: 'Puissance (W)', wh_temp: 'Température', wh_entities: 'Autres entités (affichées en touchant la tuile)',
  hp_name: 'Nom de la tuile', hp_entity: 'Thermostats / pompes à chaleur (un ou plusieurs)', hp_power: 'Puissance (W)', hp_temp: 'Température intérieure (facultatif)', hp_entities: 'Autres entités (affichées en touchant la tuile)',
  si_today: 'Production du jour (kWh)', si_month: 'Production du mois (kWh)', si_year: 'Production de l\'année (kWh)', si_total: 'Production totale (kWh)', si_savings: 'Économies (€)', si_price: 'Prix du kWh acheté (€/kWh)', si_entities: 'Autres entités',
  gi_day: 'Consommation du jour (kWh)', gi_hp: 'Heures pleines du jour (kWh)', gi_hc: 'Heures creuses du jour (kWh)', gi_cost: 'Coût du jour (€)', gi_export: 'Injection du jour (kWh)', gi_period: 'Période en cours (HP / HC)', gi_entities: 'Autres entités',
  v_show: 'Afficher un véhicule dans le garage', v_image: 'Photo du véhicule (adresse)', v_size: 'Taille (%)', v_x: 'Décalage horizontal (px)', v_y: 'Décalage vertical (px)', v_flip: 'Retourner (miroir)', v_entities: 'Autres entités du véhicule'
};
PHOTOS.forEach(k => { LBL['img_' + k] = 'Photo « ' + SCENES[k].t + ' »'; });
const HELP = {
  brand: 'Le nom écrit au-dessus des batteries. « Autre » : écrivez la vôtre ci-dessous (ou rien).',
  pv: 'Ex. : sensor.…_production_solaire · sensor.…_pv_power', grid: 'Positif = achat au réseau. Ex. : sensor.…_total_active_power · sensor.…_grid_power',
  house: 'Vide = calculée (solaire + réseau − batteries).', house_energy: 'Ex. : sensor.…_consommation_jour',
  ev: 'Ex. : sensor.…_charging_power', ev_soc: 'Ex. : sensor.…_state_of_charge', ev_range: 'Ex. : sensor.…_range', ev_lock: 'Ex. : lock.… · sensor.…_lock',
  weather: 'Ex. : weather.forecast_home · choisit la photo (soleil, nuages, pluie, orage, neige, brouillard).', sun: 'Vide = sun.sun · donne le jour, la nuit et le coucher du soleil.',
  moon: 'Ex. : sensor.moon_phase · vide = calculée. Pleine lune ou presque = photo avec la lune.', scene: 'Automatique : suit la météo et l\'heure. Les autres choix servent à essayer chaque photo.',
  level: 'Ex. : sensor.…_electric_level · sensor.…_pile_average', power: 'Un seul capteur pour charge et décharge. Ex. : sensor.…_bat_in_out · sensor.…_ac_input_and_output',
  power_in: 'Si deux capteurs séparés. Ex. : sensor.…_output_pack_power', power_out: 'Si deux capteurs séparés. Ex. : sensor.…_pack_input_power',
  temperature: 'Ex. : sensor.…_hyper_tmp · sensor.…_battery_temperature', capacity: 'Ex. 1,92 · sert au niveau moyen et à l\'autonomie.', invert: 'À cocher si la charge s\'affiche comme une décharge.',
  hp: 'Ex. 0,2941', hc: 'Ex. 0,2277', hc_ranges: 'Remplace début / fin. Ex. : 23:00-07:00 · ou 01:30-07:30, 12:30-14:30', pv_max: 'Sert au « % du max » de la tuile Solaire. Ex. 4000',
  wh_power: 'Ex. : sensor.…_chauffe_eau_power', wh_temp: 'Ex. : sensor.…_ballon_temperature · water_heater.…', wh_entities: 'La tuile apparaît dès qu\'une puissance ou une température est choisie.',
  hp_entity: 'Plusieurs thermostats = une seule tuile avec un choix de zone. climate.… : consigne, mode, préréglage. switch.… : allumer / éteindre.',
  hp_power: 'Ex. : sensor.…_pac_puissance', si_price: 'Sert à estimer la valeur de la production si vous n\'avez pas de capteur d\'économies.',
  gi_hp: 'Ex. : sensor.…_hp_today', gi_hc: 'Ex. : sensor.…_hc_today', gi_period: 'Ex. : sensor.…_periode_tarifaire',
  v_image: 'Vide = garage vide. Photo détourée (fond transparent, .png ou .webp) placée dans /config/www/ · Ex. : /local/ma_voiture.png',
  v_size: '100 = taille normale du garage.', v_x: 'Négatif = vers la gauche.', v_y: 'Négatif = vers le haut.',
  invert_grid: 'Si l\'achat s\'affiche comme une vente.', invert_bat: 'Inverse le sens de toutes les batteries.'
};
PHOTOS.forEach(k => { HELP['img_' + k] = 'Vide = photo de la carte. Ex. : /local/maison/' + k + '.jpg'; });
const bat = i => ({ type: 'expandable', name: 'bat' + i, title: 'Batterie ' + i, schema: [
  { type: 'grid', name: '', schema: [{ name: 'name', selector: { text: {} } }, { name: 'level', selector: SENSOR }] },
  { type: 'grid', name: '', schema: [{ name: 'power', selector: SENSOR }, { name: 'temperature', selector: SENSOR }] },
  { type: 'grid', name: '', schema: [{ name: 'power_in', selector: SENSOR }, { name: 'power_out', selector: SENSOR }] },
  { type: 'grid', name: '', schema: [{ name: 'capacity', selector: { number: { min: 0, max: 100, step: 0.01, mode: 'box', unit_of_measurement: 'kWh' } } }, { name: 'invert', selector: { boolean: {} } }] }] });
const SCHEMA = [
  { type: 'grid', name: '', schema: [{ name: 'brand', selector: { select: { mode: 'dropdown', options: [{ value: 'zendure', label: 'ZENDURE' }, { value: 'izypower', label: 'IZYPOWER' }, { value: 'isypower', label: 'ISYPOWER' }, { value: 'neutre', label: 'Autre / sans marque' }] } } }, { name: 'brand_text', selector: { text: {} } }] },
  { type: 'expandable', name: 'entities', title: 'Capteurs (vides = détection automatique)', icon: 'mdi:flash', schema: [
    { type: 'grid', name: '', schema: [{ name: 'pv', selector: SENSOR }, { name: 'grid', selector: SENSOR }, { name: 'house', selector: SENSOR }, { name: 'house_energy', selector: SENSOR },
      { name: 'ev', selector: SENSOR }, { name: 'ev_soc', selector: SENSOR }, { name: 'ev_range', selector: SENSOR }, { name: 'ev_lock', selector: { entity: { domain: ['lock', 'sensor', 'binary_sensor'] } } }] }] },
  { type: 'expandable', name: '', flatten: true, title: 'Météo et photo de la maison', icon: 'mdi:weather-partly-snowy-rainy', schema: [
    { type: 'grid', name: '', schema: [{ name: 'weather', selector: { entity: { domain: 'weather' } } }, { name: 'sun', selector: { entity: { domain: 'sun' } } }, { name: 'moon', selector: { entity: { domain: 'sensor' } } },
      { name: 'scene', selector: { select: { mode: 'dropdown', options: [{ value: 'auto', label: 'Automatique (météo et heure)' }].concat(PHOTOS.map(k => ({ value: k, label: SCENES[k].t }))) } } }] },
    { name: 'effects', selector: { boolean: {} } }] },
  { type: 'expandable', name: 'vehicle', title: 'Véhicule dans le garage', icon: 'mdi:car-side', schema: [
    { name: 'v_image', selector: { text: {} } },
    { type: 'grid', name: '', schema: [{ name: 'v_size', selector: { number: { min: 30, max: 200, step: 1, mode: 'slider', unit_of_measurement: '%' } } }, { name: 'v_flip', selector: { boolean: {} } },
      { name: 'v_x', selector: { number: { min: -400, max: 300, step: 2, mode: 'slider', unit_of_measurement: 'px' } } }, { name: 'v_y', selector: { number: { min: -150, max: 150, step: 2, mode: 'slider', unit_of_measurement: 'px' } } }] },
    { name: 'v_entities', selector: { entity: { multiple: true } } }] },
  { type: 'expandable', name: 'solcast', title: 'Prévisions Solcast', icon: 'mdi:weather-sunny', schema: [{ type: 'grid', name: '', schema: [{ name: 'today', selector: SENSOR }, { name: 'tomorrow', selector: SENSOR }] }] },
  { type: 'expandable', name: 'temperatures', title: 'Températures', icon: 'mdi:thermometer', schema: [{ type: 'grid', name: '', schema: [{ name: 'outdoor', selector: SENSOR }, { name: 'house', selector: { entity: { domain: ['sensor', 'climate'] } } }, { name: 'living', selector: SENSOR }, { name: 'bedroom', selector: SENSOR }] }] },
  { type: 'expandable', name: '', flatten: true, title: 'Batteries (8 maximum, vides = détection automatique)', icon: 'mdi:battery-charging', schema: [1, 2, 3, 4, 5, 6, 7, 8].map(bat) },
  { type: 'expandable', name: 'water_heater', title: 'Chauffe-eau / ECS (tuile en option)', icon: 'mdi:water-boiler', schema: [
    { type: 'grid', name: '', schema: [{ name: 'wh_name', selector: { text: {} } }, { name: 'wh_power', selector: SENSOR }] },
    { name: 'wh_temp', selector: { entity: { domain: ['sensor', 'water_heater', 'climate'] } } }, { name: 'wh_entities', selector: { entity: { multiple: true } } }] },
  { type: 'expandable', name: 'heating', title: 'Chauffage / pompe à chaleur (tuile en option, une ou plusieurs zones)', icon: 'mdi:heat-pump', schema: [
    { type: 'grid', name: '', schema: [{ name: 'hp_name', selector: { text: {} } }, { name: 'hp_entity', selector: { entity: { multiple: true, domain: ['climate', 'switch', 'input_boolean'] } } }] },
    { type: 'grid', name: '', schema: [{ name: 'hp_power', selector: SENSOR }, { name: 'hp_temp', selector: { entity: { domain: ['sensor', 'climate'] } } }] },
    { name: 'hp_entities', selector: { entity: { multiple: true } } }] },
  { type: 'expandable', name: 'solar_info', title: 'Tuile Solaire : jour, mois, année, économies (option)', icon: 'mdi:solar-power-variant', schema: [
    { type: 'grid', name: '', schema: [{ name: 'si_today', selector: SENSOR }, { name: 'si_month', selector: SENSOR }, { name: 'si_year', selector: SENSOR }, { name: 'si_total', selector: SENSOR }, { name: 'si_savings', selector: SENSOR }, { name: 'si_price', selector: EUR }] },
    { name: 'si_entities', selector: { entity: { multiple: true } } }] },
  { type: 'expandable', name: 'grid_info', title: 'Tuile Réseau : consommation du jour, HP / HC (option)', icon: 'mdi:transmission-tower', schema: [
    { type: 'grid', name: '', schema: [{ name: 'gi_day', selector: SENSOR }, { name: 'gi_cost', selector: SENSOR }, { name: 'gi_hp', selector: SENSOR }, { name: 'gi_hc', selector: SENSOR }, { name: 'gi_export', selector: SENSOR },
      { name: 'gi_period', selector: { entity: { domain: ['sensor', 'binary_sensor', 'select', 'input_select', 'input_boolean'] } } }] },
    { name: 'gi_entities', selector: { entity: { multiple: true } } }] },
  { type: 'expandable', name: 'tariffs', title: 'Tarifs et heures creuses', icon: 'mdi:currency-eur', schema: [{ type: 'grid', name: '', schema: [{ name: 'hp', selector: EUR }, { name: 'hc', selector: EUR },
    { name: 'hc_start', selector: { number: { min: 0, max: 23, step: 1, mode: 'box' } } }, { name: 'hc_end', selector: { number: { min: 0, max: 23, step: 1, mode: 'box' } } }] }, { name: 'hc_ranges', selector: { text: {} } }] },
  { type: 'expandable', name: 'images', title: 'Vos propres photos (facultatif)', icon: 'mdi:image-multiple', schema: PHOTOS.map(k => ({ name: 'img_' + k, selector: { text: {} } })) },
  { type: 'expandable', name: '', flatten: true, title: 'Affichage et options', icon: 'mdi:tune', schema: [
    { name: 'pv_max', selector: { number: { min: 100, max: 40000, step: 100, mode: 'box', unit_of_measurement: 'W' } } },
    { type: 'grid', name: '', schema: [{ name: 'fullscreen_button', selector: { boolean: {} } }, { name: 'invert_grid', selector: { boolean: {} } }, { name: 'invert_bat', selector: { boolean: {} } }] }] }
];
const clean = o => { if (!o || typeof o !== 'object') return o; const r = {}; for (const k in o) if (o[k] !== '' && o[k] != null && o[k] !== false) r[k] = o[k]; return Object.keys(r).length ? r : null; };
const ids = l => (l || []).map(e => typeof e === 'string' ? e : e && e.entity).filter(Boolean);
const keep = (old, l) => { const o = (old || []).filter(e => e && typeof e === 'object'); return (l || []).filter(Boolean).map(id => o.find(e => e.entity === id) || id); };
function toForm(c) {
  const d = Object.assign({}, c); d.fullscreen_button = c.fullscreen_button !== false; d.effects = c.effects !== false; d.brand = c.brand || 'zendure'; d.brand_text = c.brand_text || ''; d.scene = c.scene || 'auto';
  (c.batteries || []).slice(0, 8).forEach((b, i) => { d['bat' + (i + 1)] = Object.assign({}, b); }); delete d.batteries;
  const hp = c.heating || {}; d.heating = { hp_name: hp.name || '', hp_entity: (Array.isArray(hp.entity) ? hp.entity : hp.entity ? [hp.entity] : []), hp_power: hp.power || '', hp_temp: hp.temperature || '', hp_entities: ids(hp.entities) };
  const w = c.water_heater || {}; d.water_heater = { wh_name: w.name || '', wh_power: w.power || '', wh_temp: w.temperature || '', wh_entities: ids(w.entities) };
  const si = c.solar_info || {}; d.solar_info = { si_today: si.today || '', si_month: si.month || '', si_year: si.year || '', si_total: si.total || '', si_savings: si.savings || '', si_price: si.price, si_entities: ids(si.entities) };
  const gi = c.grid_info || {}; d.grid_info = { gi_day: gi.day || '', gi_hp: gi.hp || '', gi_hc: gi.hc || '', gi_cost: gi.cost || '', gi_export: gi.export || '', gi_period: gi.period || '', gi_entities: ids(gi.entities) };
  const v = c.vehicle || {}; d.vehicle = { v_show: v.show !== false, v_image: v.image || '', v_size: v.size != null ? v.size : 100, v_x: v.x || 0, v_y: v.y || 0, v_flip: !!v.flip, v_entities: ids(v.entities) };
  const im = c.images || {}; d.images = {}; PHOTOS.forEach(k => { d.images['img_' + k] = im[k] || ''; });
  return d;
}
function fromForm(d, type, prev) {
  const c = { type }, bats = []; prev = prev || {};
  Object.keys(d).forEach(k => {
    if (k === 'type') return;
    if (/^bat[1-8]$/.test(k)) { const b = clean(d[k]); if (b) bats[+k.slice(3) - 1] = b; return; }
    if (k === 'fullscreen_button' || k === 'effects') { if (d[k] === false) c[k] = false; return; }
    if (k === 'brand') { if (d[k] && d[k] !== 'zendure') c.brand = d[k]; return; }
    if (k === 'scene') { if (d[k] && d[k] !== 'auto') c.scene = d[k]; return; }
    if (k === 'brand_text') { const v = (d[k] || '').trim(); if (v) c[k] = v; return; }
    if (k === 'entities' || k === 'solcast' || k === 'temperatures' || k === 'tariffs') { const v = clean(d[k]); if (v) c[k] = v; return; }
    if (k === 'images') { const f = d[k] || {}, o = {}; PHOTOS.forEach(p => { const v = String(f['img_' + p] || '').trim(); if (v) o[p] = v; }); if (Object.keys(o).length) c.images = o; return; }
    if (k === 'vehicle') {
      const f = d[k] || {}, v = {}; if (f.v_show === false) v.show = false; const im = String(f.v_image || '').trim(); if (im) v.image = im;
      if (f.v_size != null && +f.v_size !== 100) v.size = +f.v_size; if (+f.v_x) v.x = +f.v_x; if (+f.v_y) v.y = +f.v_y; if (f.v_flip) v.flip = true;
      const e = keep(prev.vehicle && prev.vehicle.entities, f.v_entities); if (e.length) v.entities = e; if (Object.keys(v).length) c.vehicle = v; return;
    }
    if (k === 'heating') {
      const f = d[k] || {}, he = (Array.isArray(f.hp_entity) ? f.hp_entity : f.hp_entity ? [f.hp_entity] : []).filter(Boolean);
      const w = clean({ name: (f.hp_name || '').trim(), entity: he.length > 1 ? he : he[0], power: f.hp_power, temperature: f.hp_temp }) || {};
      const e = keep(prev.heating && prev.heating.entities, f.hp_entities); if (e.length) w.entities = e; if (Object.keys(w).length) c.heating = w; return;
    }
    if (k === 'water_heater') {
      const f = d[k] || {}, w = clean({ name: (f.wh_name || '').trim(), power: f.wh_power, temperature: f.wh_temp }) || {};
      const e = keep(prev.water_heater && prev.water_heater.entities, f.wh_entities); if (e.length) w.entities = e; if (Object.keys(w).length) c.water_heater = w; return;
    }
    if (k === 'solar_info') {
      const f = d[k] || {}, g = clean({ today: f.si_today, month: f.si_month, year: f.si_year, total: f.si_total, savings: f.si_savings, price: f.si_price }) || {};
      const e = keep(prev.solar_info && prev.solar_info.entities, f.si_entities); if (e.length) g.entities = e; if (Object.keys(g).length) c.solar_info = g; return;
    }
    if (k === 'grid_info') {
      const f = d[k] || {}, g = clean({ day: f.gi_day, hp: f.gi_hp, hc: f.gi_hc, cost: f.gi_cost, export: f.gi_export, period: f.gi_period }) || {};
      const e = keep(prev.grid_info && prev.grid_info.entities, f.gi_entities); if (e.length) g.entities = e; if (Object.keys(g).length) c.grid_info = g; return;
    }
    if (d[k] !== '' && d[k] != null && d[k] !== false) c[k] = d[k];
  });
  if (bats.some(Boolean)) c.batteries = bats.filter(Boolean);
  return c;
}
class BiwaireMaisonCardEditor extends HTMLElement {
  setConfig(c) { this._cfg = c; this._render(); }
  set hass(h) { this._h = h; if (this._f) this._f.hass = h; else this._render(); }
  _render() {
    if (!this._h || !this._cfg) return;
    if (!this._f) {
      this._f = document.createElement('ha-form'); this._f.computeLabel = s => LBL[s.name] || s.title || s.name; this._f.computeHelper = s => HELP[s.name] || '';
      this._f.addEventListener('value-changed', e => { e.stopPropagation(); this._cfg = fromForm(e.detail.value, this._cfg.type, this._cfg); this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: this._cfg }, bubbles: true, composed: true })); });
      const n = document.createElement('div'); n.style.cssText = 'padding:4px 0 12px;font-size:13px;color:var(--secondary-text-color)';
      n.textContent = 'Solaire, réseau, batteries Zendure ou Izypower, météo et Solcast sont détectés automatiquement. La photo suit la météo et l\'heure. Ajoutez si besoin le chauffe-eau, le chauffage et la photo de votre véhicule.';
      this.append(n, this._f);
    }
    this._f.hass = this._h; this._f.schema = SCHEMA; this._f.data = toForm(this._cfg);
  }
}
customElements.define('biwaire-maison-card-editor', BiwaireMaisonCardEditor);
window.customCards = window.customCards || [];
window.customCards.push({ type: 'biwaire-maison-card', name: 'Biwaire Maison Card', description: 'La maison en photo selon la météo et l\'heure, flux d\'énergie animés, tuiles Solaire, Maison, Batteries, Réseau, Voiture, ECS, chauffage et jusqu\'à 8 batteries.', preview: false });
console.info('%c BIWAIRE-MAISON-CARD %c ' + VERSION + ' ', 'background:#f59e0b;color:#000;font-weight:700', 'background:#1a2436;color:#fff');
