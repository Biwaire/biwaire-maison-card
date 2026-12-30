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
  nuit_brouillard: { img: 'brouillard', t: 'Nuit de brouillard', f: 'brightness(.46) saturate(.55) contrast(1.06)', night: 1 },
  noel: { img: 'noel', t: 'Noël' }
};
const WX = { 'clear-night': 'Nuit claire', cloudy: 'Nuageux', exceptional: 'Exceptionnel', fog: 'Brouillard', hail: 'Grêle', lightning: 'Orage', 'lightning-rainy': 'Orage et pluie',
  partlycloudy: 'Éclaircies', pouring: 'Averses', rainy: 'Pluie', snowy: 'Neige', 'snowy-rainy': 'Neige et pluie', sunny: 'Ensoleillé', windy: 'Venteux', 'windy-variant': 'Venteux et nuageux' };

// ── sapin de Noël : ampoules repérées sur la photo (repère 1600 × 900) ──
const TREE = [[1268,334],[1424,674],[1421,574],[1238,333],[1274,651],[1382,726],[1270,377],[1161,580],[1386,321],[1178,636],[1499,669],[1325,269],[1352,376],[1360,297],[1532,701],[1216,382],[1237,436],[1235,464],[1328,559],[1151,716],[1469,514],[1555,684],[1367,680],[1488,589],[1419,399],[1335,451],[1335,490],[1356,269],[1296,299],[1272,603],[1185,681],[1202,584],[1229,408],[1461,581],[1528,660],[1504,705],[1463,428],[1408,539],[1335,306],[1390,419],[1420,715],[1465,638],[1116,695],[1329,696],[1305,407],[1284,712],[1488,472],[1499,557],[1450,697],[1381,361],[1448,460],[1186,729],[1171,543],[1514,600],[1534,617],[1245,387],[1282,569],[1401,617],[1356,720],[1312,580],[1118,632],[1268,420],[1419,476],[1224,535],[1206,479],[1357,428],[1256,481],[1318,370],[1434,426],[1455,541],[1139,566],[1523,569],[1371,589],[1282,457],[1426,503],[1209,510],[1249,545],[1428,607],[1163,614],[1367,457],[1356,548],[1494,637],[1203,660],[1414,332],[1309,500],[1145,669],[1187,458],[1310,643],[1061,728],[1352,510],[1466,611],[1391,473],[1503,506],[1129,608],[1393,694],[1118,730],[1167,480],[1524,538],[1305,610],[1239,654],[1105,655],[1231,689],[1420,360],[1380,388],[1200,429],[1162,510],[1356,633],[1092,731]];
const FLAME = 'data:image/webp;base64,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';   // flamme seule, découpée sur la photo (sans briques ni bûches)
const DECO = [[644,459],[192,435],[359,441],[271,454],[208,437],[753,545],[168,459],[232,463],[712,479],[426,439],[62,483],[495,466],[402,468],[602,478],[750,522],[147,439],[310,465],[84,458],[578,474],[390,447],[340,434],[529,465],[467,475],[49,537],[736,488],[72,505],[36,522],[274,428],[66,524],[417,462],[288,467],[450,467],[115,444],[69,467],[34,487],[347,454],[660,481],[622,472],[102,455],[29,505],[484,443],[256,464],[332,468],[324,441],[455,444],[370,454],[326,424],[50,462],[726,468],[90,498],[511,456],[385,482],[413,482],[434,471],[141,476],[80,484],[49,498],[748,504],[726,542],[484,203],[365,378],[498,239],[481,330],[351,320],[392,167],[449,184],[329,259],[307,337],[530,298],[502,325],[372,334],[354,206],[508,207],[457,362],[450,396],[321,222],[340,287],[498,298],[303,259],[513,259],[420,175],[484,382],[368,232],[337,184],[320,195],[303,231],[373,360],[479,362],[334,370],[373,172],[350,358],[481,184],[335,309],[305,313],[533,265],[535,342],[518,366],[389,386],[426,388],[524,318],[531,246],[544,282],[422,367],[513,226],[339,242],[358,187],[478,236],[343,340]];   // guirlande de la cheminée + couronne
const TREE_COL = ["#ffd98a", "#fff4d6", "#ffb347", "#ffe9a8", "#ff7a6b", "#fff4d6", "#ffd98a", "#9ad4ff"];
const TREE_MC = ['#ff3b3b', '#3dff6a', '#4aa8ff', '#ffd23f', '#ff5cd6', '#ff9a2e', '#38f0e0'];
const TREE_HTML = TREE.concat(DECO).map((p, i) => '<b style="' + (i >= TREE.length ? '--z:14px;' : '') + 'left:' + p[0] + 'px;top:' + p[1] + 'px;--c:' + TREE_COL[(i * 5) % TREE_COL.length] + ';--m:' + TREE_MC[(i * 3) % TREE_MC.length] + ';--d:-' + ((i * 37 % 29) / 10).toFixed(1) + 's;--t:' + (1.6 + (i * 53 % 17) / 10).toFixed(1) + 's"></b>').join('') + '<u></u>';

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
  lk: SV('<rect x="6" y="9" width="26" height="20" rx="4"/><rect x="16" y="20" width="26" height="20" rx="4"/><path d="M22 15h4M30 31h6"/>'),
  lgt: SV('<path d="M18 33c0-4-5-6-5-12a11 11 0 0 1 22 0c0 6-5 8-5 12z" stroke="#ffd76a"/><path d="M19 38h10M21 43h6" stroke="#ffd76a"/>'),
  cam: SV('<rect x="5" y="14" width="28" height="20" rx="4"/><path d="M33 21l10-6v18l-10-6z"/><circle cx="19" cy="24" r="4.5"/>'),
  pool: SV('<path d="M6 34c4 0 4-3 8-3s4 3 8 3 4-3 8-3 4 3 8 3 4-3 6-3" stroke="#5fd0ff"/><path d="M6 41c4 0 4-3 8-3s4 3 8 3 4-3 8-3 4 3 8 3 4-3 6-3" stroke="#5fd0ff"/><path d="M16 30V11a4 4 0 0 1 8 0M30 30V11a4 4 0 0 1 8 0M16 17h14M16 24h14"/>'),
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
const SNOWW1 = pat(200, 200, rnd(75, r => '<circle cx="' + (r() * 200).toFixed(1) + '" cy="' + (r() * 200).toFixed(1) + '" r="' + (1.1 + r() * 1.3).toFixed(1) + '" fill="rgba(255,255,255,.9)"/>'));
const SNOWW2 = pat(300, 300, rnd(30, r => '<circle cx="' + (r() * 300).toFixed(1) + '" cy="' + (r() * 300).toFixed(1) + '" r="' + (2.2 + r() * 1.8).toFixed(1) + '" fill="rgba(255,255,255,.88)"/>'));

const TILE_CSS = "#pop.lk{width:900px;padding:8px}.pt #pop.lk{width:876px}#pop .lkh{min-height:120px}#pop.w2{width:1000px}.pt #pop.w2{width:876px}#pop .lgg{display:grid;grid-template-columns:1fr 1fr;gap:0 12px;align-items:start}#pop .lgt{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}#pop .lgt .bt{padding:6px 14px;font-size:17px}#pop .lgb{display:flex;gap:8px;margin:0 0 10px}#pop .lg{background:rgba(10,30,62,.7);border:1px solid rgba(127,196,255,.25);border-radius:12px;padding:8px 12px;margin:0 0 8px}#pop .lgh{display:flex;align-items:center;justify-content:space-between;gap:10px}#pop .lgn{font-weight:800;font-size:19px;cursor:pointer}#pop .lsw{width:58px;height:32px;border-radius:16px;background:#3a4a62;position:relative;cursor:pointer;flex:none;border:1.5px solid rgba(255,255,255,.3)}#pop .lsw:after{content:\"\";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:left .15s}#pop .lsw.on{background:#e0a21a;border-color:#ffd76a}#pop .lsw.on:after{left:29px}#pop .lsw.na{opacity:.4;pointer-events:none}#pop .lgr{display:flex;align-items:center;gap:10px;margin-top:8px;font-size:16px}#pop .lgr span{width:28px;text-align:center}#pop .lgr em{font-style:normal;width:70px;text-align:right;font-weight:700;color:#ffe08a}#pop .lgr input[type=range]{flex:1;min-width:0;height:26px;accent-color:#ffc247;margin:0}#pop .lgr input.ct{-webkit-appearance:none;appearance:none;height:12px;border-radius:7px;background:linear-gradient(90deg,#ffb15c,#fff,#a9d3ff)}#pop .lgr input.ct::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;border-radius:50%;background:#fff;border:2px solid #345}#pop .lgr input.ct::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:#fff;border:2px solid #345}#pop .lgc{display:flex;align-items:center;gap:8px;margin-top:10px;flex-wrap:wrap}#pop .sq{width:32px;height:32px;border-radius:50%;border:2px solid rgba(255,255,255,.65);cursor:pointer}#pop .sq:active{transform:scale(.9)}#pop .lgc input[type=color]{width:44px;height:36px;padding:0;border:0;background:none;cursor:pointer}";
const BAR_CSS = ".pt .kar,.smw .kar{width:44px;height:44px;font-size:32px;border-color:rgba(110,215,255,.6)}.pt .mnb,.smw .mnb{width:50px;height:50px}.pt .mnb svg,.smw .mnb svg{width:28px;height:28px}.pt .kar:after,.pt .mnb:after,.smw .kar:after,.smw .mnb:after{content:'';position:absolute;inset:-13px -20px -13px -50px}.pt #kal:after,.smw #kal:after{inset:-13px -50px -13px -20px}#kpi{position:absolute;left:10px;right:var(--kr,14px);top:4px;display:flex;gap:10px;padding:8px 4px 10px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;touch-action:pan-y}#kpi::-webkit-scrollbar{display:none}:is(#kpi,#kpf) .kp{box-sizing:border-box;flex:0 0 calc((100% - (var(--vn,11) - 1) * 10px)/var(--vn,11))}.kar{position:absolute;z-index:7;width:30px;height:30px;border-radius:50%;display:none;align-items:center;justify-content:center;font-size:22px;line-height:1;padding-bottom:2px;box-sizing:border-box;color:#fff;background:rgba(4,12,26,.85);border:1.5px solid rgba(110,215,255,.75);cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.5)}.mnb{position:absolute;right:14px;top:112px;z-index:6;width:36px;height:36px;display:none;align-items:center;justify-content:center;border-radius:50%;background:rgba(8,12,20,.55);border:1px solid rgba(255,255,255,.2);color:#fff;cursor:pointer;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}.mnb svg{width:20px;height:20px;stroke:#fff;fill:none;stroke-width:2.2;stroke-linecap:round}.mnb:hover{background:rgba(8,12,20,.8)}.mnb i{position:absolute;right:-3px;top:-4px;min-width:16px;height:16px;border-radius:8px;padding:0 4px;box-sizing:border-box;background:#ffd23f;color:#1a1200;font:800 11px/16px Inter,Roboto,sans-serif;text-align:center;font-style:normal}#mnv{position:absolute;inset:0;z-index:69;background:rgba(0,6,16,.6);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}#mnu{position:absolute;left:50%;top:150px;transform:translateX(-50%);width:1120px;max-width:calc(100% - 24px);box-sizing:border-box;z-index:70;padding:18px 20px 16px;border-radius:20px;color:#e8f4ff;background:linear-gradient(165deg,rgba(10,26,58,.98),rgba(5,13,30,.99));border:1.5px solid rgba(90,200,255,.85);box-shadow:0 14px 40px rgba(0,0,0,.6),0 0 22px rgba(50,170,255,.4);max-height:720px;overflow:auto}#mnu .mh{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}#mnu .mh b{font-size:28px;letter-spacing:.32em;text-transform:uppercase;font-weight:800}#mnu .mh span{font-size:36px;line-height:1;color:#4fd1ff;cursor:pointer;padding:0 6px}#mnu .mtb{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}#mnu .mnt{flex:1 1 0;min-width:120px;padding:10px 8px;text-align:center;border-radius:10px;cursor:pointer;background:rgba(14,30,62,.8);border:1px solid rgba(110,170,230,.3);font-size:15px;font-weight:800;letter-spacing:.12em;text-transform:uppercase}#mnu .mnt small{display:block;font-size:14px;letter-spacing:.1em;font-weight:700;color:#9fd4ff}#mnu .mnt.on{background:#4fd7ff;color:#06182c;border-color:#4fd7ff;box-shadow:0 0 14px rgba(79,215,255,.5)}#mnu .mnt.on small{color:#06304a}#mnu .mgr{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}.pt #mnu .mgr{grid-template-columns:repeat(2,1fr)}#mnu .mnc{display:flex;align-items:center;gap:10px;padding:12px;border-radius:12px;cursor:pointer;min-width:0;background:rgba(14,30,62,.75);border:1px solid rgba(110,170,230,.3)}#mnu .mnc.on{border-color:#ffb830;background:rgba(60,44,12,.55);box-shadow:0 0 12px rgba(255,184,48,.35)}#mnu .mnc.na{opacity:.6}#mnu .mnc svg{width:32px;height:32px;flex:none;stroke:#8aa4c4;fill:none;stroke-width:2.4;stroke-linecap:round}#mnu .mnc.on svg{stroke:#ffc23a}#mnu .mnc>div{flex:1;min-width:0}#mnu .mnc b{display:block;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#mnu .mnc small{display:block;font-size:14px;color:#9fb8d8}#mnu .mnc.on small{color:#ffc23a}#mnu .mng{flex:none;width:42px;height:24px;border-radius:12px;background:#43506b;position:relative}#mnu .mng:after{content:'';position:absolute;left:3px;top:3px;width:18px;height:18px;border-radius:50%;background:#cdd7e8;transition:left .2s}#mnu .mnc.on .mng{background:#ffb830}#mnu .mnc.on .mng:after{left:21px;background:#fff}#mnu .mfo{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}#mnu .mfo span{padding:9px 16px;border-radius:10px;cursor:pointer;font-size:16px;font-weight:700;background:rgba(20,50,100,.7);border:1px solid rgba(110,200,255,.4)}#mnu .mno{padding:20px;text-align:center;color:#9fb8d8;font-size:17px}.kp{position:relative;display:flex;align-items:center;gap:10px;padding:10px 12px;min-width:0;border-radius:18px;background:linear-gradient(165deg,rgba(14,36,76,.78),rgba(6,16,36,.82));border:1.5px solid rgba(110,215,255,.55);box-shadow:0 6px 18px rgba(0,0,0,.35);cursor:pointer;color:#fff;font:inherit;text-align:left;backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px)}.kp svg{width:44px;height:44px;flex:none}.kp>div{min-width:0}.kp small{display:block;font-size:18px;color:#9fd4ff;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kp b{display:block;font-size:34px;line-height:1.1;font-weight:800;white-space:nowrap}.kp span{display:block;font-size:15px;color:#cfe6ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kp u{position:absolute;right:9px;bottom:5px;font-size:16px;color:#7fc4ff;text-decoration:none}.kp.sel{border-color:#ffd23f;box-shadow:0 0 16px rgba(255,210,63,.5)}.kp.alarm{border-color:#ff4d4d;animation:al 1s ease-in-out infinite}.kp.near{border-color:#ffb547;box-shadow:0 0 14px rgba(255,181,71,.45)}@keyframes al{50%{box-shadow:0 0 26px rgba(255,60,60,.95);background:linear-gradient(165deg,rgba(120,20,20,.85),rgba(60,8,8,.88))}}:is(#kpi,#kpf).n8 .kp{padding:9px 8px;gap:6px}:is(#kpi,#kpf).n8 .kp svg{width:34px;height:34px}:is(#kpi,#kpf).n8 .kp b{font-size:28px}:is(#kpi,#kpf).n8 .kp small{font-size:16px}:is(#kpi,#kpf).n8 .kp span{font-size:14px}:is(#kpi,#kpf).n7 .kp svg{width:38px;height:38px}:is(#kpi,#kpf).n7 .kp b{font-size:31px}:is(#kpi,#kpf).n9 .kp{padding:8px 6px;gap:5px}:is(#kpi,#kpf).n9 .kp svg{width:30px;height:30px}:is(#kpi,#kpf).n9 .kp b{font-size:25px}:is(#kpi,#kpf).n9 .kp small{font-size:15px}:is(#kpi,#kpf).n9 .kp span{font-size:13px}.kp.off .fl{opacity:.2}.kp.cool .fl{fill:#6fc8ff}.kp.run .fan{transform-origin:18px 24px;animation:sp 1.2s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}:is(#kpi,#kpf).n10 .kp{padding:8px 5px;gap:4px}:is(#kpi,#kpf).n10 .kp svg{width:28px;height:28px}:is(#kpi,#kpf).n10 .kp b{font-size:23px}:is(#kpi,#kpf).n10 .kp small{font-size:14px}:is(#kpi,#kpf).n10 .kp span{font-size:12px}:is(#kpi,#kpf).n11 .kp{padding:7px 4px;gap:3px}:is(#kpi,#kpf).n11 .kp svg{width:24px;height:24px}:is(#kpi,#kpf).n11 .kp b{font-size:21px}:is(#kpi,#kpf).n11 .kp small{font-size:13px}:is(#kpi,#kpf).n11 .kp span{font-size:11px}";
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
.tl{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity 1.6s}.tl.on{opacity:1}
.tl b{position:absolute;width:var(--z,20px);height:var(--z,20px);margin:calc(var(--z,20px) / -2) 0 0 calc(var(--z,20px) / -2);border-radius:50%;background:radial-gradient(circle,#fff 0 14%,var(--c) 28%,transparent 68%);mix-blend-mode:screen;animation:tw var(--t) ease-in-out var(--d) infinite}
.ws{position:absolute;inset:0;overflow:hidden;pointer-events:none;opacity:0;transition:opacity 1.6s;clip-path:polygon(738px 252px,1425px 252px,1425px 300px,1350px 300px,1300px 320px,1230px 360px,1190px 420px,1160px 520px,1130px 600px,1090px 670px,1075px 705px,738px 705px)}
.ws.on{opacity:1}
.ws i{position:absolute;left:-10%;top:-100%;width:120%;height:200%}
.ws .w1{background-image:${SNOWW1};animation:wsA 7s linear infinite}
.ws .w2{background-image:${SNOWW2};animation:wsB 5s linear infinite}
@keyframes wsA{from{transform:translate(0,0)}to{transform:translate(30px,200px)}}
@keyframes wsB{from{transform:translate(0,0)}to{transform:translate(-45px,300px)}}
.fire{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity 1.6s}.fire.on{opacity:1}
.fire i{position:absolute;left:285px;top:620px;width:265px;height:180px;background:url("${FLAME}") 0 0/100% 100% no-repeat;transform-origin:50% 86%;mix-blend-mode:screen}
.fire .f1{animation:ff1 .9s ease-in-out infinite alternate}
.fire .f2{opacity:.65;animation:ff2 1.35s ease-in-out infinite alternate}
.fire u{position:absolute;left:300px;top:640px;width:230px;height:190px;border-radius:50%;background:radial-gradient(ellipse,rgba(255,150,40,.22),rgba(255,110,20,.08) 50%,transparent 72%);mix-blend-mode:screen;animation:fg .8s ease-in-out infinite alternate}
@keyframes ff1{0%{transform:scale(1,1) skewX(0);opacity:.55}35%{transform:scale(1.02,1.12) skewX(-3deg);opacity:.9}70%{transform:scale(.98,.95) skewX(2deg);opacity:.6}100%{transform:scale(1.01,1.16) skewX(-1deg);opacity:.85}}
@keyframes ff2{0%{transform:scale(1.01,1.08) skewX(2deg)}45%{transform:scale(.98,.96) skewX(-2.5deg)}100%{transform:scale(1.02,1.18) skewX(1.5deg)}}
@keyframes fg{0%{opacity:.5}50%{opacity:.9}100%{opacity:.65}}
.tl.mc b{width:calc(var(--z,20px) * 1.3);height:calc(var(--z,20px) * 1.3);margin:calc(var(--z,20px) * -.65) 0 0 calc(var(--z,20px) * -.65);background:radial-gradient(circle,rgba(255,255,255,.9) 0 6%,var(--m) 22%,var(--m) 34%,transparent 70%);mix-blend-mode:normal}
.tl u{position:absolute;left:1243px;top:92px;width:200px;height:200px;border-radius:50%;background:radial-gradient(circle,rgba(255,225,140,.55),rgba(255,200,90,.18) 45%,transparent 70%);mix-blend-mode:screen;animation:tws 3.2s ease-in-out infinite}
@keyframes tw{0%,100%{opacity:.12;transform:scale(.55)}50%{opacity:1;transform:scale(1.3)}}
@keyframes tws{0%,100%{opacity:.55;transform:scale(.92)}50%{opacity:1;transform:scale(1.08)}}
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
#pbar{position:absolute;left:50%;top:8px;transform:translateX(-50%);z-index:100;width:max-content;max-width:96%;box-sizing:border-box;padding:7px;border-radius:14px;background:rgba(32,17,5,.94);border:1px solid rgba(255,190,110,.6);box-shadow:0 10px 30px rgba(0,0,0,.5);font-family:Inter,Roboto,'Segoe UI',sans-serif}
#pbar.mini{padding:4px}#pbar.mini button{padding:5px 7px;font-size:15px}#pbar.mini span{display:none}#pbar.mini p{margin:3px 0 0;font-size:11px}#pbar.mini div{gap:4px;flex-wrap:nowrap}#pbar.bas{top:auto;bottom:8px}#pbar div{display:flex;flex-wrap:wrap;gap:5px;justify-content:center}
#pbar button{all:unset;cursor:pointer;padding:6px 10px;border-radius:9px;background:#67411b;color:#fff;font-size:13px;font-weight:700;border:1px solid rgba(255,190,110,.4)}
#pbar button.sel{background:#e0761a;border-color:#ffd6a0}#pbar button[data-p=ok]{background:#1f8a4c}#pbar button[data-p=no]{background:#5f554b}
#pbar p{margin:6px 0 0;text-align:center;color:#ffe3c2;font-size:12px}
#ptst{position:absolute;left:50%;bottom:18%;transform:translateX(-50%);z-index:101;max-width:90%;padding:8px 16px;border-radius:12px;background:rgba(32,17,5,.94);border:1px solid rgba(255,190,110,.6);color:#fff;font:600 13px Inter,Roboto,sans-serif;text-align:center;pointer-events:none;opacity:0;transition:opacity .3s}#ptst.on{opacity:1}
.plc .flows g{opacity:.5!important}.plc .flows g.sel{opacity:1!important}.plc .flows g.off{opacity:0!important}.plc .st{cursor:crosshair}.plc #kpi,.plc #kpf,.plc .kar,.plc .mnb,.plc #bats{opacity:.25;pointer-events:none}.plc #kpi *,.plc #kpf *,.plc #bats *{pointer-events:none}.plc .fsb,.plc .pl{display:none!important}.nd{transition:opacity .8s,border-color .8s}
#kpi{position:absolute;left:14px;right:14px;top:12px;display:grid;gap:10px;grid-template-columns:repeat(var(--n,6),1fr);touch-action:pan-y}
.kp.drg{z-index:5;border-color:#ffd23f;box-shadow:0 10px 26px rgba(0,0,0,.55),0 0 18px rgba(255,210,63,.6);transition:none}.kp{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.kp{position:relative;display:flex;align-items:center;gap:10px;padding:10px 12px;min-width:0;border-radius:18px;background:linear-gradient(165deg,rgba(14,36,76,calc(.78*var(--ot,1))),rgba(6,16,36,calc(.82*var(--ot,1))));border:1.5px solid rgba(110,215,255,calc(.55*var(--ot,1)));box-shadow:0 6px 18px rgba(0,0,0,calc(.35*var(--ot,1)));cursor:pointer;color:#fff;font:inherit;text-align:left;backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px)}
.kp svg{width:44px;height:44px;flex:none}.kp>div{min-width:0}
.kp small{display:block;font-size:18px;color:#9fd4ff;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kp b{display:block;font-size:34px;line-height:1.1;font-weight:800;white-space:nowrap}
.kp span{display:block;font-size:15px;color:#cfe6ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kp u{position:absolute;right:9px;bottom:5px;font-size:16px;color:#7fc4ff;text-decoration:none}
.kp.sel{border-color:#ffd23f;box-shadow:0 0 16px rgba(255,210,63,.5)}
.kp.alarm{border-color:#ff4d4d;animation:al 1s ease-in-out infinite}.kp.near{border-color:#ffb547;box-shadow:0 0 14px rgba(255,181,71,.45)}@keyframes al{50%{box-shadow:0 0 26px rgba(255,60,60,.95);background:linear-gradient(165deg,rgba(120,20,20,.85),rgba(60,8,8,.88))}}
#kpi.n8 .kp{padding:9px 8px;gap:6px}#kpi.n8 .kp svg{width:34px;height:34px}#kpi.n8 .kp b{font-size:28px}#kpi.n8 .kp small{font-size:16px}#kpi.n8 .kp span{font-size:14px}
#kpi.n7 .kp svg{width:38px;height:38px}#kpi.n7 .kp b{font-size:31px}
#kpi.n9 .kp{padding:8px 6px;gap:5px}#kpi.n9 .kp svg{width:30px;height:30px}#kpi.n9 .kp b{font-size:25px}#kpi.n9 .kp small{font-size:15px}#kpi.n9 .kp span{font-size:13px}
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
#pop .cams{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;margin:6px 0}#pop .cam{position:relative;cursor:pointer;border-radius:10px;overflow:hidden;background:#06101f;aspect-ratio:16/9;border:1px solid rgba(127,196,255,.3)}#pop .cam img{width:100%;height:100%;object-fit:cover;display:block}#pop .cam span{position:absolute;left:0;right:0;bottom:0;padding:4px 10px;font-size:15px;font-weight:700;background:linear-gradient(transparent,rgba(0,0,0,.75))}#pop .cam .no{padding:30px 10px;text-align:center}
#kpi.n10 .kp{padding:8px 5px;gap:4px}#kpi.n10 .kp svg{width:28px;height:28px}#kpi.n10 .kp b{font-size:23px}#kpi.n10 .kp small{font-size:14px}#kpi.n10 .kp span{font-size:12px}#kpi.n11 .kp{padding:7px 4px;gap:3px}#kpi.n11 .kp svg{width:24px;height:24px}#kpi.n11 .kp b{font-size:21px}#kpi.n11 .kp small{font-size:13px}#kpi.n11 .kp span{font-size:11px}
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

/* ── Commandes de la maison : chauffe-eau (scripts), borne, piscine ── (commun Energy Scene Card / Biwaire Maison Card) */
const XC_MODE = { smart: "Intelligent", manual: "Manuel", hybrid: "Hybride", solar_only: "Solaire seul", solar_battery: "Solaire + batterie", solar_grid_battery: "Solaire + réseau + batterie", on: "Marche", off: "Arrêt" };
const XC_EV = { 0: ["Débranchée", ""], unplugged: ["Débranchée", ""], 1: ["Branchée", "xc-pl"], plugged_standby: ["Branchée (veille)", "xc-pl"], 4: ["Prête", "xc-pl"], ready: ["Prête", "xc-pl"],
  6: ["En charge", "xc-chg"], charging: ["En charge", "xc-chg"], 9: ["Branchée · en attente", "xc-pl"], preparing: ["Préparation", "xc-pl"] };
const XC_PLUG = { plugged: "Branchée", unplugged: "Débranchée", plug_error: "Erreur de prise", on: "Branchée", off: "Débranchée", connected: "Branchée", disconnected: "Débranchée", true: "Branchée", false: "Débranchée" };
const XC_PUSH = ["script", "scene", "button", "input_button"], XC_TOG = ["input_boolean", "switch", "light", "fan", "automation", "siren", "humidifier"];
const XC_CSS = `
.xc{font-size:1em;color:#e8f4ff}.xc *{box-sizing:border-box}
.xc-st{display:flex;justify-content:center;margin:.1em 0 .6em}.xc-st span{display:inline-flex;align-items:center;gap:.5em;padding:.3em 1em;border-radius:999px;background:rgba(40,110,190,.25);font-weight:700}
.xc-st i{width:.65em;height:.65em;border-radius:50%;background:#7b8794}.xc-st.xc-pl i{background:#38bdf8}.xc-st.xc-chg i{background:#4ade80;box-shadow:0 0 8px #4ade80}
.xc-sec{margin:.2em 0 .7em}.xc-t{display:flex;align-items:center;justify-content:space-between;font-size:.72em;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#9fd4ff;margin:.5em 0 .45em}
.xc-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(13em,1fr));gap:.5em}
.xc-c{display:flex;align-items:center;gap:.7em;padding:.6em .8em;border-radius:12px;background:rgba(30,70,130,.35);border:1px solid rgba(127,227,255,.25);cursor:pointer;min-width:0;user-select:none;-webkit-user-select:none}
.xc-c:active{filter:brightness(1.3)}.xc-c .xn{flex:1;min-width:0}.xc-c .xn b{display:block;font-size:.95em;line-height:1.2;overflow:hidden;text-overflow:ellipsis}.xc-c .xn small{display:block;font-size:.78em;color:#a9cdee;margin-top:.1em}
.xc-c.xc-push{background:linear-gradient(160deg,rgba(60,90,160,.55),rgba(25,45,95,.6))}.xc-c.xc-push .xi{font-size:1.2em;width:1.8em;height:1.8em;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#26406f;flex:none}
.xc-c.xc-act{border-color:#ffb547;box-shadow:0 0 10px rgba(255,170,60,.35)}.xc-c.xc-act .xi{background:#e0761a}.xc-c.xc-ro{cursor:default}
.xc-sw{flex:none;width:2.6em;height:1.45em;border-radius:999px;background:#3a4656;position:relative;transition:background .2s}.xc-sw:after{content:"";position:absolute;top:.15em;left:.15em;width:1.15em;height:1.15em;border-radius:50%;background:#cfd8e3;transition:left .2s}
.xc-c.xc-on .xc-sw{background:#e0761a}.xc-c.xc-on .xc-sw:after{left:1.3em;background:#fff}.xc-dot{flex:none;width:.7em;height:.7em;border-radius:50%;background:#5a6472}.xc-c.xc-on .xc-dot{background:#4ade80;box-shadow:0 0 8px #4ade80}
.xc-n{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:.6em;padding:.55em .8em;border-radius:12px;background:rgba(30,70,130,.35);border:1px solid rgba(127,227,255,.25)}
.xc-n .xn{flex:1;min-width:0}.xc-n .xn b{display:block;font-size:.95em}.xc-n .xn small{font-size:.78em;color:#a9cdee}.xc-n .xv{font-size:1.45em;font-weight:800;min-width:3.6em;text-align:center;white-space:nowrap}.xc-n .xv small{display:block;font-size:.5em;color:#a9cdee;font-weight:600}
.xc-bt{all:unset;cursor:pointer;flex:none;width:2.3em;height:2em;border-radius:10px;background:#26406f;color:#fff;font-weight:800;font-size:1.2em;text-align:center;line-height:2em}.xc-bt:active{filter:brightness(1.35)}
.xc-ch{grid-column:1/-1}.xc-pre{flex-basis:100%;display:flex;gap:.4em;margin-top:.1em}.xc-pre .xc-o{flex:0 1 auto}.xc-ch .xn b{font-size:.85em;color:#9fd4ff;font-weight:700}.xc-ch .xc-row{display:flex;flex-wrap:wrap;gap:.4em;margin-top:.35em}
.xc-o{all:unset;cursor:pointer;flex:1 1 auto;text-align:center;padding:.5em .8em;border-radius:10px;background:#26406f;font-weight:700;font-size:.9em}.xc-o.xc-on{background:#0ea5e9;box-shadow:0 0 10px rgba(14,165,233,.45)}
.xc-sl{display:flex;align-items:center;gap:.5em;margin-top:.4em}.xc-sl span{width:3.6em;color:#a9cdee;font-size:.9em}.xc-sl input{flex:1;min-width:0;padding:.45em;border-radius:8px;border:1px solid rgba(127,227,255,.35);background:#13244a;color:#fff;font:inherit;color-scheme:dark}
.xc-pt{all:unset;cursor:pointer;padding:.3em .9em;border-radius:999px;background:#26406f;font-size:1.25em;letter-spacing:0;text-transform:none;font-weight:700;color:#fff}.xc-pt.xc-on{background:#e0761a}
.xc-i{display:grid;grid-template-columns:repeat(auto-fit,minmax(7em,1fr));gap:.5em;margin:.2em 0 .6em}.xc-i div{background:rgba(30,70,130,.35);border-radius:10px;padding:.45em .5em;text-align:center;cursor:pointer}.xc-i b{display:block;font-size:1.15em}.xc-i small{font-size:.75em;color:#a9cdee}
.xc-car{background:rgba(30,70,130,.35);border-radius:12px;padding:.6em .8em;margin-top:.45em;cursor:pointer}.xc-car .xc-h{display:flex;justify-content:space-between;font-weight:800}.xc-car .xc-bar{height:.45em;border-radius:4px;background:#3a4656;margin:.4em 0 .3em;overflow:hidden}.xc-car .xc-bar b{display:block;height:100%;background:#4ade80;border-radius:4px}
.xc-car .xc-l{display:flex;flex-wrap:wrap;gap:.2em .9em;font-size:.82em;color:#a9cdee}.xc-car .xc-l .xc-hl{color:#4ade80;font-weight:700}
.xc-no{font-size:.85em;color:#9fc0de;padding:.4em 0}`;
const xcEsc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const xcOk = (s) => s && s.state !== "unavailable" && s.state !== "unknown";
const xcFmt = (H, id) => { const s = H.states[id]; if (!s) return "introuvable"; if (s.state === "unavailable") return "indisponible"; if (s.state === "unknown") return "—";
  try { if (H.formatEntityState) return H.formatEntityState(s); } catch (e) {} const n = Number(s.state);
  if (s.state !== "" && isFinite(n)) return (Math.abs(n) >= 100 || Number.isInteger(n) ? Math.round(n) : Math.round(n * 10) / 10).toLocaleString("fr-FR") + (s.attributes.unit_of_measurement ? " " + s.attributes.unit_of_measurement : "");
  return s.state === "on" ? "activé" : s.state === "off" ? "désactivé" : s.state; };
const xcNum = (H, id) => { const s = id && H.states[id]; if (!xcOk(s) || s.state === "") return NaN; return Number(s.state); };
const xcName = (H, x) => x.name || (H.states[x.entity] && H.states[x.entity].attributes.friendly_name) || x.entity;
const xcList = (a) => (Array.isArray(a) ? a : []).map((x) => (typeof x === "string" ? { entity: x } : x)).filter((x) => x && x.entity);
/* un panneau = { sections: [{ title, toggle, controls, slots }], status_entity, info, cars } ; water_heater.controls / pool.controls seuls marchent aussi */
function xcSections(P) {
  if (!P) return [];
  const S = (Array.isArray(P.sections) ? P.sections : []).map((s) => ({ title: s.title || "", toggle: s.toggle || null, controls: xcList(s.controls), slots: Array.isArray(s.slots) ? s.slots.filter((x) => x && (x.start || x.end)) : [] }));
  if (xcList(P.controls).length) S.unshift({ title: "", toggle: null, controls: xcList(P.controls), slots: [] });
  return S.filter((s) => s.controls.length || s.slots.length || s.toggle);
}
function xcHas(P) { return !!P && (xcSections(P).length > 0 || !!P.status_entity || xcList(P.info).length > 0 || (Array.isArray(P.cars) && P.cars.length > 0)); }
function xcTimer(s) {
  if (!s) return "—"; if (s.state === "idle") return "Inactif";
  let sec = NaN; const a = s.attributes || {};
  if (s.state === "active" && a.finishes_at) sec = (new Date(a.finishes_at) - Date.now()) / 1000;
  else if (a.remaining) { const p = String(a.remaining).split(":").map(Number); sec = p[0] * 3600 + p[1] * 60 + (p[2] || 0); }
  if (!isFinite(sec)) return s.state === "paused" ? "En pause" : s.state; sec = Math.max(0, Math.round(sec));
  const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), ss = sec % 60;
  return (h ? h + " h " + String(m).padStart(2, "0") : sec < 60 ? "moins d'1 min" : m + " min") + (s.state === "paused" ? " · pause" : "");
}
function xcCtl(H, x, key, pend) {
  const id = x.entity, dom = id.split(".")[0], s = H.states[id], a = (s && s.attributes) || {}, nm = xcEsc(xcName(H, x)), k = ' data-xc="' + key + '"';
  if (!s) return '<div class="xc-c xc-ro"><div class="xn"><b>' + nm + '</b><small>introuvable : ' + xcEsc(id) + "</small></div></div>";
  if (XC_PUSH.indexOf(dom) >= 0) {
    let sub = x.sub || "Lancer", act = s.state === "on";
    if (x.state_entity) { const v = xcNum(H, x.state_entity); if (isFinite(v)) { act = act || v > 0; sub = v > 0 ? Math.round(v) + (x.unit ? " " + x.unit : "") : (x.off_text || "OFF"); } else sub = xcFmt(H, x.state_entity); }
    else if (act) sub = "en cours…";
    return '<div class="xc-c xc-push' + (act ? " xc-act" : "") + '"' + k + ' data-xa="run"><span class="xi">' + xcEsc(x.icon_text || "▶") + '</span><div class="xn"><b>' + nm + "</b><small>" + xcEsc(sub) + "</small></div></div>";
  }
  if (XC_TOG.indexOf(dom) >= 0) {
    const on = s.state === "on", ro = !!x.readonly;
    return '<div class="xc-c' + (on ? " xc-on" : "") + (ro ? " xc-ro" : "") + '"' + k + ' data-xa="' + (ro ? "info" : "tog") + '"><div class="xn"><b>' + nm + "</b>" + (x.sub ? "<small>" + xcEsc(x.sub) + "</small>" : "") + "</div>" + (ro ? '<span class="xc-dot"></span>' : '<span class="xc-sw"></span>') + "</div>";
  }
  if (dom === "number" || dom === "input_number") {
    const V = Number(x.voltage) || 0; let v = pend && pend[id] != null ? pend[id] : xcNum(H, id);
    let txt = "—", sub = "";
    if (isFinite(v)) { if (V) { const amp = Math.round(v / V); txt = amp + " A"; sub = Math.round(amp * V).toLocaleString("fr-FR") + " W"; } else { txt = (Number.isInteger(v) ? v : Math.round(v * 10) / 10).toLocaleString("fr-FR") + " " + (x.unit || a.unit_of_measurement || ""); } }
    const pre = (Array.isArray(x.presets) ? x.presets : []).map((p, i) => '<button class="xc-o' + (isFinite(v) && Number(p) === Number(v) ? " xc-on" : "") + '"' + k + ' data-xa="pre:' + i + '">' + xcEsc(Number(p).toLocaleString("fr-FR") + " " + (x.unit || a.unit_of_measurement || "")) + "</button>").join("");
    return '<div class="xc-n"><div class="xn"><b>' + nm + "</b>" + (x.sub ? "<small>" + xcEsc(x.sub) + "</small>" : "") + '</div><button class="xc-bt"' + k + ' data-xa="dn">−</button><div class="xv">' + xcEsc(txt.trim()) + (sub ? "<small>" + sub + "</small>" : "") + '</div><button class="xc-bt"' + k + ' data-xa="up">+</button>' + (pre ? '<div class="xc-row xc-pre">' + pre + "</div>" : "") + "</div>";
  }
  if (dom === "select" || dom === "input_select") {
    const L = Object.assign({}, XC_MODE, x.labels || {});
    return '<div class="xc-ch"><div class="xn"><b>' + nm + '</b></div><div class="xc-row">' + (a.options || []).map((o, i) => '<button class="xc-o' + (s.state === o ? " xc-on" : "") + '"' + k + ' data-xa="opt:' + i + '">' + xcEsc(L[o] || o) + "</button>").join("") + "</div></div>";
  }
  if (dom === "input_datetime") {
    const v = String(s.state).slice(-8, -3);
    return '<div class="xc-c xc-ro"><div class="xn"><b>' + nm + '</b></div><input type="time" class="xc-tm" data-xe="' + xcEsc(id) + '" value="' + xcEsc(/^\d\d:\d\d$/.test(v) ? v : "") + '" style="font:inherit;background:#13244a;color:#fff;border:1px solid rgba(127,227,255,.35);border-radius:8px;padding:.3em;color-scheme:dark"></div>';
  }
  const val = dom === "timer" ? xcTimer(s) : xcFmt(H, id);
  return '<div class="xc-c xc-ro"' + k + ' data-xa="info"><div class="xn"><b>' + nm + "</b><small>" + xcEsc(val) + "</small></div></div>";
}
function xcHtml(H, P, pend) {
  if (!P || !H) return "";
  let h = '<div class="xc">';
  if (P.status_entity || P.power_entity) {
    const ss = H.states[P.status_entity], pw = xcNum(H, P.power_entity), m = P.status_map || {}; let lab = "—", cls = "";
    if (isFinite(pw) && pw >= (Number(P.charging_min) || 100)) { lab = "En charge · " + Math.round(pw).toLocaleString("fr-FR") + " W"; cls = "xc-chg"; }
    else if (xcOk(ss)) { const raw = String(ss.state).toLowerCase(), key = raw in XC_EV ? raw : String(Number(raw)), d = XC_EV[key]; lab = m[ss.state] != null ? m[ss.state] : m[key] != null ? m[key] : d ? d[0] : ss.state; cls = d ? d[1] : ""; }
    else if (ss) lab = "Indisponible";
    h += '<div class="xc-st ' + cls + '"><span><i></i>' + xcEsc(lab) + "</span></div>";
  }
  const I = xcList(P.info);
  if (I.length) h += '<div class="xc-i">' + I.map((x) => '<div data-xi="' + xcEsc(x.entity) + '"><b>' + xcEsc(xcFmt(H, x.entity)) + "</b><small>" + xcEsc(xcName(H, x)) + "</small></div>").join("") + "</div>";
  xcSections(P).forEach((s, si) => {
    h += '<div class="xc-sec">';
    if (s.title || s.toggle) { const t = s.toggle && H.states[s.toggle], on = !!t && t.state === "on";
      h += '<div class="xc-t"><span>' + xcEsc(s.title) + "</span>" + (s.toggle ? '<button class="xc-pt' + (on ? " xc-on" : "") + '" data-xc="' + si + ':t" data-xa="tog">' + (on ? "Activé" : "Désactivé") + "</button>" : "") + "</div>"; }
    if (s.controls.length) h += '<div class="xc-g">' + s.controls.map((x, ci) => xcCtl(H, x, si + ":" + ci, pend)).join("") + "</div>";
    s.slots.forEach((sl) => { const tv = (e) => { const st = e && H.states[e]; const v = st ? String(st.state).slice(-8, -3) : ""; return /^\d\d:\d\d$/.test(v) ? v : ""; };
      h += '<div class="xc-sl"><span>' + xcEsc(sl.name || "") + '</span><input type="time" class="xc-tm" data-xe="' + xcEsc(sl.start || "") + '" value="' + tv(sl.start) + '"><span style="width:auto">→</span><input type="time" class="xc-tm" data-xe="' + xcEsc(sl.end || "") + '" value="' + tv(sl.end) + '"></div>'; });
    h += "</div>";
  });
  (Array.isArray(P.cars) ? P.cars : []).forEach((car, i) => {
    const so = xcNum(H, car.soc), rg = xcNum(H, car.range), ch = H.states[car.charging], pl = H.states[car.plug], tl = H.states[car.time_left];
    const charging = xcOk(ch) && (ch.state === "on" || ch.state === "charging"), bits = [];
    if (isFinite(rg)) bits.push(Math.round(rg) + " km");
    if (charging) bits.push('<span class="xc-hl">En charge</span>'); else if (xcOk(pl)) bits.push(xcEsc(XC_PLUG[String(pl.state).toLowerCase()] || pl.state));
    if (charging && xcOk(tl)) { const n = Number(tl.state), u = tl.attributes.unit_of_measurement || "min", mi = u === "h" ? Math.round(n * 60) : Math.round(n); if (mi > 0) bits.push("reste " + (mi >= 60 ? Math.floor(mi / 60) + " h " + String(mi % 60).padStart(2, "0") : mi + " min")); }
    h += '<div class="xc-car" data-xi="' + xcEsc(car.soc || car.range || "") + '"><div class="xc-h"><span>' + xcEsc(car.name || "Voiture") + "</span><span>" + (isFinite(so) ? Math.round(so) + " %" : "—") + '</span></div><div class="xc-bar"><b style="width:' + (isFinite(so) ? Math.max(0, Math.min(100, so)) : 0) + '%"></b></div><div class="xc-l">' + (bits.map((b) => "<span>" + b + "</span>").join("") || "<span>—</span>") + "</div></div>";
  });
  return h + "</div>";
}
/* appui dans un panneau : renvoie true si c'était une commande */
function xcClick(H, P, ev, pend, redraw, info) {
  const t = ev.target.closest && ev.target.closest("[data-xc],[data-xi]"); if (!t || !P || !H) return false;
  if (t.hasAttribute("data-xi")) { const id = t.getAttribute("data-xi"); if (id) info(id); return true; }
  const [si, ci] = t.getAttribute("data-xc").split(":"), sec = xcSections(P)[+si]; if (!sec) return true;
  const act = t.getAttribute("data-xa"), call = (d, s, data) => { try { H.callService(d, s, data); } catch (e) {} };
  if (ci === "t") { call("homeassistant", "toggle", { entity_id: sec.toggle }); setTimeout(redraw, 300); return true; }
  const x = sec.controls[+ci]; if (!x) return true; const id = x.entity, dom = id.split(".")[0], s = H.states[id], a = (s && s.attributes) || {};
  if (act === "info") { info(id); return true; }
  if (act === "run") {
    if (x.confirm && !window.confirm(typeof x.confirm === "string" ? x.confirm : "Lancer « " + xcName(H, x) + " » ?")) return true;
    if (dom === "script") call("script", "turn_on", { entity_id: id }); else if (dom === "scene") call("scene", "turn_on", { entity_id: id }); else call(dom, "press", { entity_id: id });
    t.classList.add("xc-act"); setTimeout(redraw, 1200); return true;
  }
  if (act === "tog") { if (x.confirm && !window.confirm(typeof x.confirm === "string" ? x.confirm : "Changer « " + xcName(H, x) + " » ?")) return true;
    call(XC_TOG.indexOf(dom) >= 0 && dom !== "siren" ? dom : "homeassistant", "toggle", { entity_id: id }); t.classList.toggle("xc-on"); setTimeout(redraw, 400); return true; }
  if (act && act.indexOf("opt:") === 0) { const o = (a.options || [])[+act.slice(4)]; if (o != null) call(dom, "select_option", { entity_id: id, option: o }); setTimeout(redraw, 300); return true; }
  if (act && act.indexOf("pre:") === 0) { const v = Number((x.presets || [])[+act.slice(4)]); if (isFinite(v)) { pend[id] = v; clearTimeout(pend["_" + id]); redraw(); call(dom, "set_value", { entity_id: id, value: v }); pend["_" + id] = setTimeout(() => { delete pend[id]; redraw(); }, 4000); } return true; }
  if (act === "up" || act === "dn") {
    const V = Number(x.voltage) || 0, cur = pend[id] != null ? pend[id] : xcNum(H, id); if (!isFinite(cur)) return true;
    let v;
    if (V) { const amp = Math.round(cur / V) + (act === "up" ? 1 : -1), lo = x.min != null ? +x.min : 6, hi = x.max != null ? +x.max : 32; v = Math.max(lo, Math.min(hi, amp)) * V; }
    else { const st = Number(x.step || a.step) || 1; v = Math.round((cur + (act === "up" ? st : -st)) * 1000) / 1000;
      const lo = x.min != null ? +x.min : a.min, hi = x.max != null ? +x.max : a.max; if (lo != null && isFinite(+lo)) v = Math.max(+lo, v); if (hi != null && isFinite(+hi)) v = Math.min(+hi, v); }
    pend[id] = v; clearTimeout(pend["_" + id]); redraw();
    pend["_" + id] = setTimeout(() => { call(dom, "set_value", { entity_id: id, value: v }); setTimeout(() => { delete pend[id]; redraw(); }, 4000); }, 700);
    return true;
  }
  return true;
}
/* changement d'heure (input type=time) */
function xcChange(H, ev) {
  const t = ev.target; if (!t || !t.classList || !t.classList.contains("xc-tm")) return false;
  const id = t.getAttribute("data-xe"); if (id && t.value) { try { H.callService("input_datetime", "set_datetime", { entity_id: id, time: t.value + ":00" }); } catch (e) {} }
  return true;
}

class BiwaireMaisonCard extends HTMLElement {
  static getConfigElement() { return document.createElement('biwaire-maison-card-editor'); }
  static getStubConfig() { return { brand: 'zendure' }; }
  setConfig(c) {
    if (!c) throw new Error('configuration manquante');
    try { this._raw = JSON.parse(JSON.stringify(c)); } catch (e) { this._raw = c; }
    this._gk = null; this._c = Object.assign({ fullscreen_button: true, effects: true, flows: true, tree_lights: true, window_snow: true, fire_anim: true }, c); this._det = null; this._sig = '';
    this._opa();
    if (this._built) this._render(true);
  }
  set hass(h) { this._h = h; if (!this._built && this.isConnected) this._build(); else this._tick(); this._lkHass(); }
  get hass() { return this._h; }
  _opa() { if (!this._card) return; const o = this._c.opacity_top; this._card.style.setProperty('--ot', o == null || o === '' || isNaN(+o) ? 1 : clamp(+o, 0, 100) / 100); }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: 'full', min_columns: 6 }; }
  connectedCallback() { if (!this._built && this._h) this._build(); if (!this._gUnl) { this._gUnl = () => this._gCtx(); this.addEventListener('pointerdown', this._gUnl, { passive: true }); } }
  disconnectedCallback() { this._pl = null; if (this._plEv) { window.removeEventListener('bmm-place', this._plEv); this._plEv = null; } clearInterval(this._iv); this._ro && this._ro.disconnect(); this._built = false; if (this.shadowRoot) this.shadowRoot.innerHTML = ''; }

  // ── construction ──
  _build() {
    this._built = true;
    const r = this.shadowRoot || this.attachShadow({ mode: 'open' });
    const flows = Object.keys(FLOWS).map(k => '<g id="f_' + k + '" class="off"><path id="fp_' + k + '" class="gl" d="' + FLOWS[k].d + '"/><path class="ed" d="' + FLOWS[k].d + '"/><path class="co" d="' + FLOWS[k].d + '"/>'
      + '<text><textPath href="#fp_' + k + '"><animate attributeName="startOffset" from="-36" to="0" dur="1s" repeatCount="indefinite"/></textPath></text></g>').join('');
    const nodes = Object.keys(NODES).map(k => '<div class="nd ' + k + ' off" id="n_' + k + '" style="left:' + NODES[k][0] + 'px;top:' + NODES[k][1] + 'px">' + IC[k === 'car' ? 'wb' : k] + '</div>').join('');
    const pills = Object.keys(FLOWS).map(k => '<div class="pl off" id="p_' + k + '"></div>').join('');
    r.innerHTML = '<style>' + CSS + XC_CSS + '#pop .xc{font-size:19px}#pop .xc-t{font-size:13px}' + TILE_CSS + BAR_CSS + '#kpf{position:absolute;inset:0;pointer-events:none;z-index:6}:is(#kpi,#kpf) .kp{touch-action:none}#kpi .kp{touch-action:pan-y}#kpf .kp{position:absolute;pointer-events:auto;box-sizing:border-box;touch-action:none}#kpi .gap{flex:0 0 calc((100% - (var(--vn,11) - 1) * 10px)/var(--vn,11));border:2px dashed transparent;border-radius:18px;box-sizing:border-box;pointer-events:none}#kpi.pose .gap{border-color:rgba(255,210,63,.45)}#kpi.pose>.vise{outline:3px solid #ffd23f;outline-offset:-3px;border-radius:18px}</style><ha-card class="mc"><div class="wr"><div class="st">'
      + '<img class="bg" id="bgA" alt=""><img class="bg" id="bgB" alt="">'
      + '<div class="fx" id="fx"><i class="r1"></i><i class="r2"></i><i class="s1"></i><i class="s2"></i><i class="fl"></i></div>'
      + '<div class="tl" id="tl">' + TREE_HTML + '</div><div class="ws" id="ws"><i class="w1"></i><i class="w2"></i></div><div class="fire" id="fire"><i class="f1"></i><i class="f2"></i><u></u></div>'
      + '<img class="car" id="car" alt="" style="display:none">'
      + '<svg class="flows" viewBox="0 0 ' + W0 + ' ' + H0 + '"><defs><filter id="blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter><filter id="blur2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'
      + '<path id="cable" class="cb" d="' + CABLE + '" style="display:none"/>' + flows + '</svg>'
      + nodes + pills + '<div id="kpi"></div><div id="kpf"></div><div class="kar" id="kal">‹</div><div class="kar" id="kar">›</div><div class="mnb" id="mnb" title="Lumières et prises"><svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" stroke-width="3"/></svg></div><div id="bats"></div><div id="pop" style="display:none"></div><div id="mnv" style="display:none"></div><div id="mnu" style="display:none"></div>'
      + '</div><div class="fsb" id="fsb" title="Plein écran">⛶</div><div class="fsb" id="rst" title="Remettre les tuiles à leur place" style="display:none;right:54px">↺</div></div></ha-card>';
    const $ = id => r.getElementById(id); this.$ = $; this._card = r.querySelector('ha-card'); this._opa();
    const wr = r.querySelector('.wr'), st = r.querySelector('.st');
    const fit = () => { const w = wr.clientWidth; if (w) st.style.setProperty('--s', (w / W0).toFixed(5)); this._kpiUi(); };
    this._ro = new ResizeObserver(fit); this._ro.observe(wr); fit();
    // milieux des flux, pour y poser les étiquettes de puissance
    Object.keys(FLOWS).forEach(k => { const p = $('fp_' + k); let m = [0, 0]; try { const L = p.getTotalLength(), q = p.getPointAtLength(L * (FLOWS[k].at || .5)); this._len = this._len || {}; this._len[k] = L; m = [q.x, q.y]; } catch (e) { } const pl = $('p_' + k); pl.style.left = m[0] + 'px'; pl.style.top = m[1] + 'px'; pl.style.color = FLOWS[k].col; });
    $('fsb').onclick = e => this._fs(e, fit);
    this._dragInit(); this._gk = null; this._plInit(wr);
    $('rst').onclick = e => { e.stopPropagation(); this._posSave(null); this._slotSave(null); this._ordSave(null); this._sig = ''; this._tiles(this._D || {}, true); };
    $('kpf').addEventListener('click', e => { const t = e.target.closest('.kp'); if (!t) return; e.stopPropagation(); if (this._noClick && Date.now() - this._noClick < 500) return; this._open(this._open_k === t.dataset.k ? null : t.dataset.k); });
    $('mnb').addEventListener('click', e => { e.stopPropagation(); this._open(null); this._mnuOpen(); });
    $('mnv').addEventListener('click', e => { e.stopPropagation(); this._mnuClose(); });
    $('mnu').addEventListener('click', e => this._mnuClick(e));
    $('kal').addEventListener('click', e => { e.stopPropagation(); const k = $('kpi'); k.scrollBy({ left: -(k.querySelector('.kp').offsetWidth + 10) * (this._pt ? 4 : 3), behavior: 'smooth' }); });
    $('kar').addEventListener('click', e => { e.stopPropagation(); const k = $('kpi'); k.scrollBy({ left: (k.querySelector('.kp').offsetWidth + 10) * (this._pt ? 4 : 3), behavior: 'smooth' }); });
    $('kpi').addEventListener('scroll', () => this._kpiUi());
    st.addEventListener('click', () => this._mnuClose());
    $('kpi').addEventListener('click', e => { const t = e.target.closest('.kp'); if (!t) return; e.stopPropagation(); if (this._noClick && Date.now() - this._noClick < 500) return; this._open(this._open_k === t.dataset.k ? null : t.dataset.k); });
    $('pop').addEventListener('click', e => this._popClick(e));
    $('pop').addEventListener('input', e => { const t = e.target, g = t && t.getAttribute && t.getAttribute('data-lg'); if (!g) return; e.stopPropagation(); const em = t.parentNode && t.parentNode.querySelector('em'); if (em) em.textContent = t.value + (g.slice(0, 2) === 'br' ? ' %' : ' K'); });
    $('pop').addEventListener('change', e => { if (this._lgChange(e)) { e.stopPropagation(); return; } if (xcChange(this._h, e)) { e.stopPropagation(); setTimeout(() => { this._ph = ''; this._drawPop(); }, 600); } });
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
  _temp(e) { const s = this._st(e); if (!s) return null; if (/^(m|k)?w(h)?$/i.test((s.attributes || {}).unit_of_measurement || '')) return null; if (/^(water_heater|climate|weather)\./.test(e)) { const a = s.attributes || {}, t = /^weather\./.test(e) ? a.temperature : a.current_temperature; return t == null || isNaN(+t) ? null : +t; } const v = parseFloat(s.state); return isFinite(v) ? v : null; }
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
    D.ev = Math.max(0, this._num(e.ev || (c.charger || {}).power_entity) || 0); D.evSoc = this._num(e.ev_soc); D.evRange = this._num(e.ev_range);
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
    const gl = pr((c.grid_info || {}).limit); D.gLim = gl != null && gl >= 3 ? Math.min(gl, 22) * 1000 : null;
    if (D.gLim) { const ap = pr((c.grid_info || {}).alert); D.gWarn = D.gLim * (ap != null ? clamp(ap, 50, 100) : 90) / 100; D.gOver = g > D.gLim; D.gNear = !D.gOver && g >= D.gWarn;
      this._gSound(D.gOver, (c.grid_info || {}).sound !== false);
      if (D.gOver) this._gMem(g); else if (this._gWas) { const m = this._gGet(); if (m.on) { m.on = 0; try { localStorage.setItem(this._gKey(), JSON.stringify(m)); } catch (e) { } } } this._gWas = D.gOver; }
    return D;
  }

  // ── alerte sonore : un bip à l'entrée en dépassement, puis toutes les 30 s ; « Couper le son » jusqu'à la fin du dépassement ──
  _gCtx() {
    try { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; if (!window.__bmcAudio) window.__bmcAudio = new A(); const x = window.__bmcAudio; if (x.state === 'suspended') x.resume(); return x; } catch (e) { return null; }
  }
  _gBeep() {
    const x = this._gCtx(); if (!x) return; const t0 = x.currentTime + .02;
    [0, .28, .56].forEach((d, i) => { const o = x.createOscillator(), v = x.createGain(); o.type = 'square'; o.frequency.value = i === 2 ? 1320 : 990;
      v.gain.setValueAtTime(0, t0 + d); v.gain.linearRampToValueAtTime(.18, t0 + d + .02); v.gain.setValueAtTime(.18, t0 + d + .18); v.gain.linearRampToValueAtTime(0, t0 + d + .22);
      o.connect(v); v.connect(x.destination); o.start(t0 + d); o.stop(t0 + d + .25); });
  }
  _gSound(over, on) {
    if (!over) { this._gMuted = false; this._gLastBeep = 0; return; }
    if (!on || this._gMuted) return;
    const now = Date.now(); if (now - (this._gLastBeep || 0) < 30000) return;
    this._gLastBeep = now; this._gBeep();
  }
  // ── dépassements de la puissance souscrite, retenus sur l'appareil ──
  _gKey() { return 'biwaire-maison-card-reseau-' + ((this._c && this._c.title) || location.pathname); }
  _gGet() { try { return JSON.parse(localStorage.getItem(this._gKey()) || '{}') || {}; } catch (e) { return {}; } }
  _gMem(w) {
    const m = this._gGet(), now = Date.now(), day = new Date().toDateString();
    if (m.day !== day) { m.day = day; m.n = 0; m.dayPeak = 0; }
    if (!m.on || now - (m.lastT || 0) > 120000) { m.n = (m.n || 0) + 1; m.total = (m.total || 0) + 1; }
    m.on = 1; m.lastT = now; m.dayPeak = Math.max(m.dayPeak || 0, w);
    if (!m.peak || w > m.peak) { m.peak = w; m.peakT = now; }
    try { localStorage.setItem(this._gKey(), JSON.stringify(m)); } catch (e) { }
  }
  // ── choix de la photo ──
  _noel() { const n = this._c.noel; if (!n) return false; const st = this._st(n); return !!st && st.state === 'on'; }
  _sceneKey(D) {
    const f = this._c.scene; if (f && f !== 'auto' && SCENES[f]) return f;
    if (this._noel()) return 'noel';   // mode Noël : la météo n'est plus utilisée pour la photo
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
    if (this._pl && this._plK) k = this._plK;   // placement des flux : on montre ta photo
    const S = SCENES[k], ov = (this._c.images || {})[k], src = ov || (S.img === 'nuageux' && (this._c.images || {}).nuageux) || IMG[S.img], filt = ov ? '' : (S.f || '');
    const key = k + '|' + src.length + '|' + (this._c.effects !== false) + '|' + (this._c.tree_lights !== false) + '|' + (this._c.window_snow !== false) + '|' + (this._c.fire_anim !== false);
    this._custom = !!(ov || (S.img === 'nuageux' && (this._c.images || {}).nuageux));
    if (key === this._scene) return; this._scene = key; this._sk = k;
    const $ = this.$, a = $('bgA'), b = $('bgB'), cur = a.classList.contains('on') ? a : b.classList.contains('on') ? b : null, nx = cur === a ? b : a;
    const go = () => { nx.style.filter = filt; nx.classList.add('on'); if (cur && cur !== nx) cur.classList.remove('on'); };
    if (nx.getAttribute('src') === src) go(); else { nx.onload = go; nx.onerror = () => { if (ov) { nx.onerror = null; nx.src = IMG[S.img]; } }; nx.src = src; }
    $('fx').className = 'fx' + (this._c.effects !== false && S.fx ? ' ' + S.fx : '');
    $('tl').classList.toggle('on', k === 'noel' && !ov && this._c.tree_lights !== false); $('tl').classList.toggle('mc', !!this._c.tree_multicolor); $('ws').classList.toggle('on', k === 'noel' && !ov && this._c.window_snow !== false);
    const fi = $('fire'); fi.classList.toggle('on', k === 'noel' && !ov && this._c.fire_anim !== false);   // sapin illuminé (positions calées sur la photo de la carte)
    this._night = !!S.night;
  }

  // ── rendu ──
  _render(force) {
    if (!this._built || !this._h) return; this._last = Date.now();
    let D; try { D = this._D = this._data(); } catch (e) { console.error('[maison-card]', e); return; }
    try { this._setScene(this._sceneKey(D)); } catch (e) { console.error('[maison-card] scène', e); }
    this._car(D); this._flows(D); this._tiles(D, force); this._kpiUi(); this._mnuDraw(); this._batsDraw(D); this._drawPop();
    this.$('fsb').style.display = this._c.fullscreen_button === false ? 'none' : '';
  }
  _car(D) {
    const v = this._c.vehicle || {}, e = this._c.entities || {}, img = this.$('car');
    const show = !!v.image && v.show !== false && this._sk !== 'noel';   // pas de voiture fournie : garage vide ; retirée avec la photo de Noël
    if (!show) { img.style.display = 'none'; return; }
    const src = v.image; if (img.getAttribute('src') !== src) { img.onerror = () => { img.style.visibility = 'hidden'; }; img.onload = () => { img.style.visibility = ''; }; img.src = src; }
    const w = 190 * (pr(v.size) || 100) / 100, x = 1296 + (pr(v.x) || 0), y = 564 + (pr(v.y) || 0);
    img.style.cssText = 'left:' + (x - w / 2) + 'px;top:auto;bottom:' + (H0 - y) + 'px;width:' + w + 'px;filter:' + (this._night ? 'brightness(.8) saturate(.9) ' : '') + 'drop-shadow(0 5px 5px rgba(0,0,0,.55))';
    img.classList.toggle('flip', !!v.flip);
  }
  /* ── flux sur une image personnelle : points choisis par l'utilisateur, en % de l'image ── */
  _places() { const v = this._pl ? this._pl.v : this._c.flow_places; return v && !v.def && (this._custom || this._pl) ? v : null; }
  _geo() {
    const V = this._places(), key = JSON.stringify(V); if (key === this._gk) return; this._gk = key;
    const $ = this.$, ok = p => Array.isArray(p) && p.length === 2 && isFinite(p[0]) && isFinite(p[1]), px = p => [+p[0] / 100 * W0, +p[1] / 100 * H0];
    const H = V && ok(V.house) ? px(V.house) : HUB, moved = H !== HUB;
    Object.keys(FLOWS).forEach(k => {
      const f = V && V[k], own = f && ok(f.p), P = own ? px(f.p) : NODES[k]; let d = FLOWS[k].d;
      if (own || moved) {
        let q = [P].concat(own ? (f.via || []).filter(ok).map(px) : [[P[0], H[1]]], [H]);
        if (k !== 'sol' && k !== 'grid') q = q.reverse();
        d = 'M' + q[0][0] + ' ' + q[0][1];
        for (let i = 1; i < q.length; i++) {   // coudes arrondis
          const a = q[i - 1], b = q[i], c = q[i + 1]; if (!c) { d += ' L' + b[0] + ' ' + b[1]; break; }
          const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, r1 = Math.min(16, l1 / 2), r2 = Math.min(16, l2 / 2);
          d += ' L' + (b[0] - (b[0] - a[0]) / l1 * r1) + ' ' + (b[1] - (b[1] - a[1]) / l1 * r1) + ' Q' + b[0] + ' ' + b[1] + ' ' + (b[0] + (c[0] - b[0]) / l2 * r2) + ' ' + (b[1] + (c[1] - b[1]) / l2 * r2);
        }
      }
      const g = $('f_' + k); g.querySelectorAll('path').forEach(x => x.setAttribute('d', d)); g.querySelector('textPath').__s = '';
      const n = $('n_' + k); n.style.left = P[0] + 'px'; n.style.top = P[1] + 'px';
      let m = [0, 0]; const path = $('fp_' + k); try { const L = path.getTotalLength(), pt = path.getPointAtLength(L * (FLOWS[k].at || .5)); this._len = this._len || {}; this._len[k] = L; m = [pt.x, pt.y]; } catch (e) { }
      const pl = $('p_' + k); pl.style.left = m[0] + 'px'; pl.style.top = m[1] + 'px';
    });
    const h = $('n_home'); h.style.left = H[0] + 'px'; h.style.top = H[1] + 'px';
  }
  _flows(D) {
    const $ = this.$, hasB = D.bats.length > 0, c = this._c, e = c.entities || {};
    this._geo();
    const hide = c.flows === false || (this._sk === 'noel' && !this._custom);   // flux coupés : réglage, ou photo de Noël
        const F = {
      sol: { p: D.pv, on: !!this._ent('pv') },
      grid: { p: Math.abs(D.grid), on: D.gridOk, rv: D.grid < 0, alt: D.grid < 0 },
      bat: { p: Math.abs(D.bat), on: hasB, rv: D.bat < 0, alt: D.bat < 0 },
      car: { p: D.ev, on: !!(e.ev || (c.charger || {}).power_entity) },
      ecs: { p: D.ecs || 0, on: D.ecs != null },
      pac: { p: D.pac || 0, on: D.pac != null }
    };
    Object.keys(F).forEach(k => {
      const f = F[k], g = $('f_' + k), pl = $('p_' + k), act = !hide && f.on && f.p >= 10, col = f.alt && FLOWS[k].col2 ? FLOWS[k].col2 : FLOWS[k].col;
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
    cb.style.display = !hide && !this._custom && carOn && F.car.on ? '' : 'none'; cb.classList.toggle('on', F.car.on && F.car.p >= 10);
    const N = { sol: F.sol.on, home: true, grid: F.grid.on, bat: hasB, car: F.car.on, ecs: F.ecs.on, pac: F.pac.on };
    Object.keys(N).forEach(k => $('n_' + k).classList.toggle('off', hide || !N[k]));
    if (this._pl) this._pl.keys.concat('home').forEach(k => { $('n_' + k).classList.remove('off'); const g = $('f_' + k); if (g) { g.classList.remove('off'); g.classList.toggle('sel', this._pl.k === k); } });
  }

  _inPrev() { let n = this; while (n) { if (n.tagName && /^(HUI-CARD-PREVIEW|HUI-DIALOG-EDIT-CARD)$/.test(n.tagName)) return true; n = n.parentNode || n.host; } return false; }
  _toast(t) { const w = this.shadowRoot.querySelector('.wr'); let e = this.$('ptst'); if (!e) { e = document.createElement('div'); e.id = 'ptst'; w.appendChild(e); void e.offsetWidth; } e.textContent = t; e.classList.add('on'); clearTimeout(this._tt); this._tt = setTimeout(() => e.classList.remove('on'), 3200); }
  _plInit(wr) {
    let t = null, x = 0, y = 0; const stop = () => { clearTimeout(t); t = null; };
    wr.addEventListener('pointerdown', e => {
      if (this._pl) { this._pl.skip = false; return; }
      if (e.button > 0 || this._c.flows === false || !Object.keys(this._c.images || {}).length || !(this._h && this._h.user && this._h.user.is_admin) || e.target.closest('.kp,#bats,#pop,.fsb,#pbar,.kar,.mnb,#mnu,#mnv')) return;
      x = e.clientX; y = e.clientY; stop(); t = setTimeout(() => { t = null; try { navigator.vibrate && navigator.vibrate(30); } catch (z) { } this._plStart(true); }, 1200);
    });
    wr.addEventListener('pointermove', e => { if (t && Math.hypot(e.clientX - x, e.clientY - y) > 10) stop(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => wr.addEventListener(n, stop));
    wr.addEventListener('contextmenu', e => { if (this._pl || t) e.preventDefault(); });
    wr.addEventListener('click', e => this._plTap(e), true);
    if (this._plEv) window.removeEventListener('bmm-place', this._plEv);
    this._plEv = () => { if (!this.isConnected || !this._inPrev()) return; this._plStart(); }; window.addEventListener('bmm-place', this._plEv);
  }
  _plStart(hold) {
    if (this._pl) return; this._open(null); this._plK = null;
    if (!this._custom) { const im = this._c.images || {}; this._plK = Object.keys(im).find(k => im[k] && SCENES[k]) || null; if (!this._plK) { this._toast('Ajoute d\'abord ta photo dans « Vos propres photos »'); return; } }
    const D = this._D || {}, c = this._c, e = c.entities || {};
    const keys = ['sol', 'grid'].concat((D.bats || []).length ? ['bat'] : [], e.ev || (c.charger || {}).power_entity ? ['car'] : [], D.ecs != null ? ['ecs'] : [], D.pac != null ? ['pac'] : []);
    const v = c.flow_places ? JSON.parse(JSON.stringify(c.flow_places)) : {}; delete v.def;
    this._pl = { v, k: 'sol', st: {}, keys, skip: !!hold };
    if (this._plK) this._setScene(this._plK);
    const wr = this.shadowRoot.querySelector('.wr'), b = document.createElement('div'), N = { sol: '☀️ Solaire', grid: '⚡ Réseau', bat: '🔋 Batteries', car: '🚗 Voiture', ecs: '💧 Eau chaude', pac: '♨️ Chauffage' };
    b.id = 'pbar'; wr.classList.add('plc');
    b.innerHTML = '<div>' + [['house', '🏠 Maison']].concat(keys.map(k => [k, N[k]]), [['undo', '↺ Refaire ce flux'], ['def', '⟲ Tracés d\'origine'], ['mv', '⇅'], ['ok', '✓ Terminer'], ['no', '✕ Annuler']]).map(a => '<button type="button" data-p="' + a[0] + '">' + a[1].replace(/^(\S+) (.+)$/, '$1<span> $2</span>') + '</button>').join('') + '</div><p></p>';
    b.classList.toggle('mini', wr.clientWidth < 1000); wr.appendChild(b); this._plShow();
  }
  _plShow() {
    const p = this._pl, b = this.$('pbar'); if (!p || !b) return;
    b.querySelector('p').textContent = p.k === 'house' ? 'Maison : touche là où les flux arrivent' : p.st[p.k] ? 'Touche pour ajouter un coude (en allant vers la maison), ou choisis un autre flux' : 'Touche l\'endroit de l\'appareil sur ta photo';
    b.querySelectorAll('button').forEach(x => x.classList.toggle('sel', x.dataset.p === p.k)); this._flows(this._D);
  }
  _plTap(e) {
    const p = this._pl; if (!p) return; e.stopPropagation(); e.preventDefault();
    const b = e.target.closest('[data-p]');
    if (b) {
      const k = b.dataset.p;
      if (k === 'ok') return this._plEnd(true); if (k === 'no') return this._plEnd(false);
      if (k === 'mv') { this.$('pbar').classList.toggle('bas'); return; }
      if (k === 'def') { p.v = { def: 1 }; p.st = {}; }
      else if (k === 'undo') { if (p.k !== 'house') { p.st[p.k] = 0; delete p.v[p.k]; } else delete p.v.house; }
      else { p.k = k; p.st[k] = 0; }
      return this._plShow();
    }
    if (e.target.closest('#pbar')) return;
    if (p.skip) return;
    const r = this.shadowRoot.querySelector('.st').getBoundingClientRect(), q = [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100].map(z => +clamp(z, 0, 100).toFixed(1));
    delete p.v.def;
    if (p.k === 'house') p.v.house = q; else if (!p.st[p.k]) { p.v[p.k] = { p: q, via: [] }; p.st[p.k] = 1; } else p.v[p.k].via.push(q);
    this._plShow();
  }
  _plEnd(save) {
    const p = this._pl; if (!p) return; this._pl = null; if (this._plK) { this._plK = null; setTimeout(() => this._render(true), 0); } this.shadowRoot.querySelector('.wr').classList.remove('plc'); const b = this.$('pbar'); if (b) b.remove();
    Object.keys(FLOWS).forEach(k => this.$('f_' + k).classList.remove('sel'));
    if (save) {
      const val = !p.v.def && Object.keys(p.v).length ? p.v : null;
      this._c = Object.assign({}, this._c); if (val) this._c.flow_places = val; else delete this._c.flow_places;
      if (this._inPrev()) { window.dispatchEvent(new CustomEvent('bmm-place-done', { detail: val })); this._toast('Flux placés ✓ : enregistre la carte'); } else this._plSave(val);
    }
    this._flows(this._D);
  }
  async _plSave(val) {
    const h = this._h, no = 'Flux gardés jusqu\'au rechargement', canon = o => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((a, x) => ((a[x] = v[x]), a), {}) : v));
    try {
      const seg = location.pathname.split('/')[1] || 'lovelace', url_path = seg === 'lovelace' ? null : seg, U = url_path ? { url_path } : {};
      const conf = await h.callWS(Object.assign({ type: 'lovelace/config' }, U)), want = canon(this._raw); let hit = null;
      const walk = o => { if (hit || !o || typeof o !== 'object') return; if (!Array.isArray(o) && o.type === 'custom:biwaire-maison-card' && canon(o) === want) { hit = o; return; } Object.values(o).forEach(walk); };
      walk(conf); if (!hit) { this._toast(no + ' (carte non trouvée dans le tableau de bord)'); return; }
      if (val) hit.flow_places = val; else delete hit.flow_places;
      await h.callWS(Object.assign({ type: 'lovelace/config/save', config: conf }, U)); this._raw = JSON.parse(JSON.stringify(hit)); this._toast('Flux enregistrés ✓');
    } catch (e) { this._toast(no + ' (tableau de bord en YAML ?)'); }
  }
  // ── tuiles du haut ──
  _kinds() {
    const c = this._c, e = c.entities || {}, wh = c.water_heater || {}, hp = c.heating || {};
    const K = ['sol', 'hou', 'bat', 'ext', 'grd'];
    if (e.ev || e.ev_soc || e.ev_range || (c.charger || {}).power_entity) K.push('ev');
    if (this._car2()) K.push('ev2');
    if (this._car3()) K.push('ev3');
    if (wh.power || wh.temperature) K.push('ecs');
    if (hp.entity || hp.power || hp.temperature) K.push('pac');
    if (xcHas(c.pool)) K.push('pool');
    if (this._cams().length) K.push('cam');
    if (this._lights().length) K.push('lgt');
    this._links().forEach((x, i) => K.push('lk' + i));
    const hid = Array.isArray(c.hide_tiles) ? c.hide_tiles : []; if (hid.length) for (let i = K.length - 1; i >= 0; i--) if (hid.indexOf(K[i]) >= 0) K.splice(i, 1);
    const ord = Array.isArray(c.tile_order) && c.tile_order.length ? c.tile_order : this._ordLoad();
    if (ord && ord.length) { const ix = k => { const i = ord.indexOf(k); return i < 0 ? 99 + K.indexOf(k) : i; }; K.sort((a, b) => ix(a) - ix(b)); }
    return K;
  }
  _car2() { const v = this._c.car2 || {}; return v.soc || v.range || v.power || v.charging ? v : null; }
  _car3() { const v = this._c.car3 || {}; return v.soc || v.range || v.power || v.charging ? v : null; }
  _car2Data(o) {
    const v = o || this._c.car2 || {}, pw = v.power ? Math.max(0, this._num(v.power) || 0) : null, st = this._st(v.charging);
    return { soc: this._num(v.soc), range: this._num(v.range), pw, on: (pw != null && pw > 50) || !!(st && st.state === 'on') };
  }
  _links() { const L = this._c.linked_cards; return Array.isArray(L) ? L.filter(x => x && x.card && x.card.type) : []; }
  _lgNorm(a) { return (Array.isArray(a) ? a : []).map(x => typeof x === 'string' ? { entity: x } : x).filter(x => x && x.entity); }
  /* pièces : [{name, items}] ; les lumières hors pièce vont dans « Autres » quand il existe des pièces */
  _lgRooms() {
    const R = (Array.isArray(this._c.light_rooms) ? this._c.light_rooms : []).filter(r => r && r.name).map(r => ({ name: String(r.name), items: this._lgNorm(r.entities) })).filter(r => r.items.length);
    const used = {}; R.forEach(r => r.items.forEach(x => { used[x.entity] = 1; }));
    const o = this._lgNorm(this._c.lights).filter(x => !used[x.entity]); if (R.length && o.length) R.push({ name: 'Autres', items: o });
    return R;
  }
  _lights() {
    const seen = {}, out = [], add = x => { if (!seen[x.entity]) { seen[x.entity] = 1; out.push(x); } };
    (Array.isArray(this._c.light_rooms) ? this._c.light_rooms : []).forEach(r => r && this._lgNorm(r.entities).forEach(add)); this._lgNorm(this._c.lights).forEach(add); return out;
  }
  /* lumières de l'onglet affiché (-1 = toutes) */
  _lgCur() { const R = this._lgRooms(); if (!R.length) return this._lights(); const i = this._lgSel == null ? 0 : this._lgSel; return i < 0 || i >= R.length ? this._lights() : R[i].items; }
  _cams() { return (Array.isArray(this._c.cameras) ? this._c.cameras : []).map(x => typeof x === 'string' ? { entity: x } : x).filter(x => x && x.entity); }
  _ordKey() { return 'biwaire-maison-card-ordre-' + ((this._c && this._c.title) || location.pathname); }
  _ordLoad() { try { return JSON.parse(localStorage.getItem(this._ordKey()) || 'null'); } catch (e) { return null; } }
  _ordSave(o) { try { localStorage.setItem(this._ordKey(), JSON.stringify(o)); } catch (e) { } }
  /* appui long sur une tuile du haut, puis glisser : les tuiles changent de place et restent alignées */
  /* placement libre enregistré : { tuile: [x, y, largeur] } dans le repère 1600 × 900 */
  _posKey() { return 'biwaire-maison-card-libre-' + ((this._c && this._c.title) || location.pathname); }
  _posLoad() { if (this._c.move_tiles === false) return {}; try { return JSON.parse(localStorage.getItem(this._posKey()) || 'null') || {}; } catch (e) { return {}; } }
  _posSave(o) { this._free = o; try { if (o && Object.keys(o).length) localStorage.setItem(this._posKey(), JSON.stringify(o)); else localStorage.removeItem(this._posKey()); } catch (e) { } }
  /* ligne du haut : une liste de places, une place vide (null) reste vide, rien ne se regroupe */
  _slotKey() { return this._posKey() + '-ligne'; }
  _slotLoad() { if (this._c.move_tiles === false || (Array.isArray(this._c.tile_order) && this._c.tile_order.length)) return null; try { const s = JSON.parse(localStorage.getItem(this._slotKey()) || 'null'); return Array.isArray(s) ? s : null; } catch (e) { return null; } }
  _slotSave(s) { try { if (s) { while (s.length && !s[s.length - 1]) s.pop(); localStorage.setItem(this._slotKey(), JSON.stringify(s)); } else localStorage.removeItem(this._slotKey()); } catch (e) { } }
  _slots(K) {
    const P = this._posLoad(), old = this._slotLoad(), seen = {};
    const s = (old || K).filter(k => !k || (K.indexOf(k) >= 0 && !seen[k] && (seen[k] = 1))).map(k => k && !P[k] ? k : null);
    K.forEach(k => { if (!P[k] && s.indexOf(k) < 0) s.push(k); });
    return s;
  }
  _place(K) {
    const kpi = this.$('kpi'), kpf = this.$('kpf'), P = this._posLoad(), els = {}; let n = 0;
    kpi.querySelectorAll('.kp').forEach(e => { els[e.dataset.k] = e; });
    const S = this._slots(K);
    K.forEach(k => { const e = els[k], q = P[k]; if (!e || !q) return; n++; e.style.left = q[0] + 'px'; e.style.top = q[1] + 'px'; e.style.width = q[2] + 'px'; kpf.appendChild(e); });
    while (S.length && !S[S.length - 1]) S.pop();
    S.forEach(k => { if (k && els[k]) kpi.appendChild(els[k]); else { const h = document.createElement('div'); h.className = 'gap'; kpi.appendChild(h); } });
    this.$('rst').style.display = n || this._slotLoad() ? '' : 'none';
  }
  /* appui long sur une tuile puis glisser : dans la ligne elle change de rang, ailleurs elle reste où on la pose */
  _dragInit() {
    let hold = null, drag = null, pan = null, p0 = null, sl0 = 0;
    const kpi = this.$('kpi'), kpf = this.$('kpf');
    const scale = () => (kpf.getBoundingClientRect().width / kpf.offsetWidth) || 1;
    const mark = i => { [...kpi.children].forEach((c, j) => c.classList.toggle('vise', j === i)); };
    const end = () => {
      clearTimeout(hold); hold = null;
      if (pan) { pan = null; this._noClick = Date.now(); }
      if (!drag) return; const d = drag, el = d.el, k = el.dataset.k, P = this._posLoad(), S = d.slots; drag = null; el.classList.remove('drg'); kpi.classList.remove('pose');
      if (d.to != null) {
        const other = S[d.to] || null; delete P[k];
        while (S.length < d.to) S.push(null);
        S[d.to] = k;
        if (other && other !== k) { const h = d.from != null ? d.from : S.indexOf(null); if (h >= 0) S[h] = other; else S.push(other); }
      } else P[k] = [Math.round(parseFloat(el.style.left)), Math.round(parseFloat(el.style.top)), Math.round(parseFloat(el.style.width))];
      this._posSave(P); this._slotSave(S);
      const x = kpi.scrollLeft; el.remove(); this._sig = ''; this._tiles(this._D || {}, false); kpi.scrollLeft = x;
      this._noClick = Date.now(); this._kpiUi();
    };
    const move = e => {
      if (hold && p0 && Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) > 12) {
        clearTimeout(hold); hold = null;
        if (p0[2] && Math.abs(e.clientX - p0[0]) > Math.abs(e.clientY - p0[1])) { pan = true; try { kpi.setPointerCapture(e.pointerId); } catch (x) { } }
      }
      if (pan && !drag) { kpi.scrollLeft = sl0 - (e.clientX - p0[0]) / scale(); return; }
      if (!drag) return; e.preventDefault();
      const s = scale(), o = kpf.getBoundingClientRect(), el = drag.el, w = el.offsetWidth, h = el.offsetHeight;
      el.style.left = Math.max(0, Math.min(kpf.offsetWidth - w, (e.clientX - o.left) / s - drag.dx)) + 'px';
      el.style.top = Math.max(0, Math.min(kpf.offsetHeight - h, (e.clientY - o.top) / s - drag.dy)) + 'px';
      const r = kpi.getBoundingClientRect();
      if (e.clientY > r.bottom + 10 * s) { drag.to = null; mark(-1); return; }
      if (e.clientX < r.left + 40) kpi.scrollLeft -= 14; else if (e.clientX > r.right - 40) kpi.scrollLeft += 14;
      const one = kpi.firstElementChild, cw = (one ? one.offsetWidth : w) + 10;
      let i = Math.max(0, Math.floor(((e.clientX - r.left) / s + kpi.scrollLeft - 4) / cw));
      const vn = +kpi.style.getPropertyValue('--vn') || 11; i = Math.min(i, Math.max(drag.slots.length, vn - 1));
      while (kpi.children.length <= i) { const h = document.createElement('div'); h.className = 'gap'; kpi.appendChild(h); }
      drag.to = i; mark(i);
    };
    [kpi, kpf].forEach(box => {
      box.addEventListener('pointerdown', e => {
        const el = e.target.closest('.kp'); if (!el || this._c.move_tiles === false || (Array.isArray(this._c.tile_order) && this._c.tile_order.length)) return;
        if (e.pointerType === 'mouse') { e.preventDefault(); const sel = window.getSelection && window.getSelection(); sel && sel.removeAllRanges(); }
        const pid = e.pointerId; p0 = [e.clientX, e.clientY, box === kpi]; sl0 = kpi.scrollLeft; drag = null; pan = null; clearTimeout(hold);
        hold = setTimeout(() => {
          hold = null; const s = scale(), o = kpf.getBoundingClientRect(), b = el.getBoundingClientRect(), w = el.offsetWidth;
          const K = this._kinds(), slots = this._slots(K), k = el.dataset.k, from = el.parentNode === kpi ? [...kpi.children].indexOf(el) : null;
          if (from != null) { while (slots.length <= from) slots.push(null); slots[from] = null; }
          drag = { el, dx: (p0[0] - b.left) / s, dy: (p0[1] - b.top) / s, slots, from, to: from }; this._open(null); kpi.classList.add('pose');
          if (from != null) { const h = document.createElement('div'); h.className = 'gap'; kpi.insertBefore(h, el); mark(from); }
          el.style.width = w + 'px'; el.style.left = (b.left - o.left) / s + 'px'; el.style.top = (b.top - o.top) / s + 'px'; el.classList.add('drg'); kpf.appendChild(el);
          try { kpf.setPointerCapture(pid); } catch (x) { } if (navigator.vibrate) try { navigator.vibrate(25); } catch (x) { }
        }, 450);
      });
      box.addEventListener('pointermove', move); box.addEventListener('dragstart', e => e.preventDefault());
      box.addEventListener('touchmove', e => { if (drag) e.preventDefault(); }, { passive: false });
      ['pointerup', 'pointercancel'].forEach(t => box.addEventListener(t, end));
      box.addEventListener('contextmenu', e => { if (drag || this._noClick && Date.now() - this._noClick < 600) e.preventDefault(); });
    });
  }
  _zones() { const e = (this._c.heating || {}).entity; return (Array.isArray(e) ? e : e ? [e] : []).filter(Boolean); }
  _zone() { const Z = this._zones(); if ((this._zsel || 0) >= Z.length) this._zsel = 0; return Z[this._zsel || 0] || null; }
  _kpiUi() {
    const k = this.$ && this.$('kpi'); if (!k || !k.querySelector('.kp')) return; const l = this.$('kal'), rr = this.$('kar'), m = this.$('mnb'), has = this._lights().length > 0;
    m.style.display = has ? 'flex' : 'none';
    const S = (this._card.clientWidth || W0) / W0, big = S * W0 < 1100, a = big ? 44 : 30, b = big ? 50 : 36, g = big ? 26 : 4, cx = 32;
    this._card.classList.toggle('smw', big);
    const t = k.offsetTop, h = k.offsetHeight, mx = k.scrollWidth - k.clientWidth, x = k.scrollLeft, y0 = t + h + (big ? 6 : 2), y1 = y0 + a + g;
    l.style.top = rr.style.top = y0 + 'px'; l.style.left = (cx - a / 2) + 'px'; rr.style.right = (cx - a / 2) + 'px';
    m.style.top = y1 + 'px'; m.style.right = (cx - b / 2) + 'px';
    l.style.display = x > 3 ? 'flex' : 'none'; rr.style.display = x < mx - 3 ? 'flex' : 'none';
    const P = this.$('pop').getBoundingClientRect(), op = !!this._open_k && P.width > 0;
    [m, l, rr].forEach(e => { const r = e.getBoundingClientRect(); e.style.visibility = op && r.width > 0 && r.left < P.right && P.left < r.right && r.top < P.bottom && P.top < r.bottom ? 'hidden' : ''; });
  }
  /* menu « Lumières et prises » */
  _mnItems() { const R = this._lgRooms(), i = this._mnSel == null ? 0 : this._mnSel; return R.length && i >= 0 && i < R.length ? R[i].items : this._lights(); }
  _mnuOpen() { if (this._mnSel == null || this._mnSel >= this._lgRooms().length) this._mnSel = this._lgRooms().length ? 0 : -1; this._mnOpen = true; this._card.classList.add('mnop'); this._mnH = ''; this.$('mnv').style.display = ''; this.$('mnu').style.display = ''; this._mnuDraw(); }
  _mnuClose() { if (!this._mnOpen) return; this._mnOpen = false; this._card.classList.remove('mnop'); this.$('mnv').style.display = 'none'; this.$('mnu').style.display = 'none'; }
  _mnuDraw() {
    if (!this._mnOpen) return; const R = this._lgRooms(), sel = this._mnSel == null ? 0 : this._mnSel, st = x => { const s = this._st(x.entity); return s ? s.state : 'na'; };
    const cnt = L => { const on = L.filter(x => st(x) === 'on').length; return '(' + on + '/' + L.length + ')'; };
    const PW = '<svg viewBox="0 0 32 32"><path d="M16 5v10"/><path d="M9.5 8.5a9.5 9.5 0 1 0 13 0"/></svg>', BU = '<svg viewBox="0 0 32 32"><path d="M11 20c0-3-3-4-3-8a8 8 0 0 1 16 0c0 4-3 5-3 8z"/><path d="M12 25h8M13.5 29h5"/></svg>';
    let h = '<div class="mh"><b>Lumières et prises</b><span data-m="x">×</span></div><div class="mtb">';
    R.forEach((r, i) => { h += '<div class="mnt' + (sel === i ? ' on' : '') + '" data-m="t:' + i + '">' + es(r.name) + '<small>' + cnt(r.items) + '</small></div>'; });
    if (R.length !== 1) h += '<div class="mnt' + (sel === -1 || !R.length ? ' on' : '') + '" data-m="t:-1">Toutes<small>' + cnt(this._lights()) + '</small></div>';
    h += '</div>'; const L = this._mnItems(); h += '<div class="mgr">';
    L.forEach(x => { const s = this._st(x.entity), a = s ? s.state : 'na', on = a === 'on', na = a === 'na' || a === 'unavailable' || a === 'unknown', lt = x.entity.split('.')[0] === 'light';
      h += '<div class="mnc' + (on ? ' on' : '') + (na ? ' na' : '') + '" data-m="e:' + es(x.entity) + '">' + (lt ? BU : PW) + '<div><b>' + es(x.name || this._name(x.entity)) + '</b><small>' + (na ? 'indisponible' : on ? 'Allumé' : 'Éteint') + '</small></div><i class="mng"></i></div>'; });
    if (!L.length) h += '<div class="mno">Aucune lumière ni prise</div>';
    h += '</div><div class="mfo"><span data-m="a:on">Tout allumer</span><span data-m="a:off">Tout éteindre</span>' + (L.some(x => x.entity.split('.')[0] === 'light') ? '<span data-m="set">⚙ Luminosité et couleurs</span>' : '') + '</div>';
    if (h !== this._mnH) { this.$('mnu').innerHTML = h; this._mnH = h; }
  }
  _mnuClick(e) {
    e.stopPropagation(); let el = e.target; const box = this.$('mnu');
    while (el && el !== box) { const m = el.getAttribute && el.getAttribute('data-m'); if (m) { this._mnuAct(m); return; } el = el.parentNode; }
  }
  _mnuAct(m) {
    const p = m.split(':'); if (m === 'x') { this._mnuClose(); return; }
    if (p[0] === 't') { this._mnSel = +p[1]; this._mnuDraw(); return; }
    if (p[0] === 'e') { const id = m.slice(2), s = this._st(id); this._call(id.split('.')[0] === 'light' ? 'light' : 'homeassistant', s && s.state === 'on' ? 'turn_off' : 'turn_on', { entity_id: id }); }
    else if (p[0] === 'a') this._call('homeassistant', p[1] === 'on' ? 'turn_on' : 'turn_off', { entity_id: this._mnItems().map(x => x.entity) });
    else if (m === 'set') { const R = this._lgRooms(); this._lgSel = this._mnSel == null ? 0 : this._mnSel; if (R.length && this._lgSel >= R.length) this._lgSel = -1; this._mnuClose(); this._open('lgt'); return; }
    setTimeout(() => this._mnuDraw(), 700);
  }
  _tileVal(k, D) {
    const c = this._c, wh = c.water_heater || {}, hp = c.heating || {};
    if (/^lk\d+$/.test(k)) { const x = this._links()[+k.slice(2)] || {}; return { n: x.name || 'Carte', ic: IC.lk, v: 'Ouvrir', col: '#7fe3ff', s: ' ' }; }
    switch (k) {
      case 'sol': return { n: 'Solaire', ic: IC.sol, v: fw(D.pv), col: D.pv > 20 ? '#ffd23f' : '#fff', s: D.today != null ? 'Prévu ' + fK(D.today) : Math.round(clamp(D.pv / D.pvMax, 0, 1) * 100) + ' % du max' };
      case 'hou': return { n: 'Maison', ic: IC.home, v: fw(D.house), s: 'Autonomie ' + Math.round(D.auto * 100) + ' %' };
      case 'bat': return { n: 'Batteries', ic: IC.bat, v: D.avg == null ? '—' : Math.round(D.avg) + ' %', col: D.avg == null ? '#fff' : D.avg < 20 ? '#ff6b6b' : D.avg < 50 ? '#fbbf24' : '#4ade80',
        s: !D.bats.length ? 'aucune' : D.bat > 10 ? '▼ charge ' + fw(D.bat) : D.bat < -10 ? '▲ décharge ' + fw(-D.bat) : 'au repos' };
      case 'ext': return { n: 'Extérieur', ic: IC.ext, v: D.text == null ? '—' : fT(D.text), s: WX[D.wx] || D.wx || '' };
      case 'grd': { const r = { n: 'Réseau', ic: IC.grid, v: fw(Math.abs(D.grid)), col: D.grid > 20 ? '#ff6b6b' : D.grid < -20 ? '#4ade80' : '#fff', s: (D.grid > 20 ? 'Achat' : D.grid < -20 ? 'Vente' : 'Équilibré') + ' · ' + (D.hc ? 'HC' : 'HP') };
        if (D.gOver) { r.col = '#ff4d4d'; r.s = '⚠ Dépassement · ' + (D.grid / 1000).toFixed(1).replace('.', ',') + ' / ' + (D.gLim / 1000).toLocaleString('fr-FR') + ' kW'; r.cls = 'alarm'; }
        else if (D.gNear) { r.col = '#ffb547'; r.s = 'Proche du seuil · ' + Math.round(D.grid / D.gLim * 100) + ' %'; r.cls = 'near'; }
        return r; }
      case 'cam': { const L = this._cams(), ok = L.filter(x => { const s = this._st(x.entity); return s && s.state !== 'unavailable'; }).length;
        return { n: 'Caméras', ic: IC.cam, v: String(L.length), col: ok === L.length ? '#7fe3ff' : '#ffb547', s: ok === L.length ? L.map(x => x.name || this._name(x.entity)).join(', ') : (L.length - ok) + ' indisponible' + (L.length - ok > 1 ? 's' : '') }; }
      case 'lgt': { const L = this._lights(), ss = L.map(x => this._st(x.entity)), on = ss.filter(x => x && x.state === 'on').length, ok = ss.filter(x => x && x.state !== 'unavailable').length;
        return { n: 'Lumières', ic: IC.lgt, v: ok ? on + ' / ' + L.length : '—', col: on ? '#ffd76a' : '#fff', s: !ok ? 'Indisponibles' : on ? (on > 1 ? 'allumées' : 'allumée') : 'Tout éteint', cls: on ? '' : 'off' }; }
      case 'pool': { const P = c.pool || {}, se = P.state_entity && this._st(P.state_entity); let tm = null;
        xcSections(P).forEach(sc => sc.controls.forEach(x => { const t = /^timer\./.test(x.entity) && this._st(x.entity); if (t && t.state === 'active') tm = xcTimer(t); }));
        const sl = (xcSections(P).find(sc => sc.slots.length) || {}).slots, st0 = sl && sl[0] ? [sl[0].start, sl[0].end].map(x => { const v = x && this._st(x); return v ? String(v.state).slice(-8, -3) : '?'; }) : null;
        const ft = xcSections(P).map(sc => sc.controls.find(x => /^(input_boolean|switch)\./.test(x.entity))).find(Boolean), au = ft && this._st(ft.entity) && this._st(ft.entity).state === 'on';
        const on = se ? se.state === 'on' : !!tm, v = tm ? 'Forcée' : se ? (on ? 'Marche' : 'Arrêt') : au ? 'Auto' : 'Arrêt';
        return { n: P.name || 'Piscine', ic: IC.pool, v, col: on || au ? '#5fd0ff' : '#fff', s: tm ? 'reste ' + tm : st0 ? st0[0] + ' → ' + st0[1] : '', cls: on || au ? '' : 'off' }; }
      case 'ev': return { n: String(c.car_name || '').trim() || 'Voiture', ic: IC.car, v: D.evSoc != null ? Math.round(D.evSoc) + ' %' : D.ev > 50 ? fw(D.ev) : '—', col: D.ev > 50 ? '#38bdf8' : '#fff',
        s: D.ev > 50 ? 'En charge ' + fw(D.ev) : D.evRange != null ? Math.round(D.evRange) + ' km' : 'Pas en charge' };
      case 'ev2': { const v = c.car2 || {}, d = this._car2Data(), kw = d.pw != null && d.pw > 50 ? fw(d.pw) : null;
        return { n: v.name || 'Voiture 2', ic: IC.car, v: d.soc != null ? Math.round(d.soc) + ' %' : kw || (d.range != null ? Math.round(d.range) + ' km' : '—'), col: d.on ? '#38bdf8' : '#fff',
          s: d.on ? 'En charge' + (kw ? ' ' + kw : '') : d.range != null && d.soc != null ? Math.round(d.range) + ' km' : 'Pas en charge' }; }
      case 'ev3': { const v = c.car3 || {}, d = this._car2Data(c.car3 || {}), kw = d.pw != null && d.pw > 50 ? fw(d.pw) : null;
        return { n: v.name || 'Voiture 3', ic: IC.car, v: d.soc != null ? Math.round(d.soc) + ' %' : kw || (d.range != null ? Math.round(d.range) + ' km' : '—'), col: d.on ? '#38bdf8' : '#fff',
          s: d.on ? 'En charge' + (kw ? ' ' + kw : '') : d.range != null && d.soc != null ? Math.round(d.range) + ' km' : 'Pas en charge' }; }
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
      this._sig = sig; kpi.className = 'n' + Math.max(7, Math.min(11, K.length)); kpi.style.setProperty('--vn', Math.max(7, Math.min(11, K.length)));
      this.$('kpf').innerHTML = ''; kpi.innerHTML = K.map(k => '<div class="kp" data-k="' + k + '"><i class="ic"></i><div><small></small><b></b><span></span></div><u>▾</u></div>').join(''); this.$('kpf').className = kpi.className; this._place(K);
      if (this._open_k && K.indexOf(this._open_k) < 0 && !['ev', 'ev2', 'ev3', 'ecs', 'pac', 'lgt'].includes(this._open_k)) this._open(null);
    }
    [...kpi.querySelectorAll('.kp'), ...this.$('kpf').querySelectorAll('.kp')].forEach(el => {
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
    if (/^lk\d+$/.test(k)) return ['<div class="lkh"></div>'];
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
      const c2 = this._car2(), p2 = c2 && c2.power !== e.ev && c2.power !== (c.charger || {}).power_entity ? this._car2Data().pw : null; if (p2 > 20) h += R('dont ' + es(c2.name || 'voiture 2'), fw(p2), c2.power);
      const c3_ = this._car3(), p3 = c3_ && c3_.power !== e.ev && c3_.power !== (c.charger || {}).power_entity ? this._car2Data(c3_).pw : null; if (p3 > 20) h += R('dont ' + es(c3_.name || 'voiture 3'), fw(p3), c3_.power);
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
      if (xcHas(c.battery_panel)) h += xcHtml(this._h, c.battery_panel, this._xp);
      return [h];
    }
    if (k === 'ext') {
      const t = c.temperatures || {}, a = D.wxa;
      h += sum([['Extérieur', D.text == null ? '—' : fT(D.text), t.outdoor || D.wxId], ['Météo', es(WX[D.wx] || D.wx || '—'), D.wxId]]);
      if (a.humidity != null) h += R('Humidité', Math.round(a.humidity) + ' %'); if (a.wind_speed != null) h += R('Vent', Math.round(a.wind_speed) + ' ' + (a.wind_speed_unit || 'km/h'));
      [['house', 'Maison'], ['living', 'Salon'], ['bedroom', 'Chambre']].forEach(([x, l]) => { if (t[x]) { const v = this._temp(t[x]); h += R(l, v == null ? '—' : fT(v), t[x]); } });
      if (D.today != null) h += R('☀ Prévision aujourd\'hui', fK(D.today)); if (D.tomorrow != null) h += R('☀ Prévision demain', fK(D.tomorrow));
      if (this._sk === 'noel') h += R('Mode Noël', 'météo désactivée sur la photo');
      h += R('Photo affichée', es(SCENES[this._sk] ? SCENES[this._sk].t : '—'), null, c.scene && c.scene !== 'auto' ? 'forcée' : 'auto');
      return [h];
    }
    if (k === 'grd') {
      const gi = c.grid_info || {}, hp = pr((c.tariffs || {}).hp) != null ? pr(c.tariffs.hp) : .2941, hc = pr((c.tariffs || {}).hc) != null ? pr(c.tariffs.hc) : .2277;
      h += sum([['En ce moment', fw(Math.abs(D.grid)), this._ent('grid')], gi.day && ['Acheté aujourd\'hui', this._isW(gi.day) ? '—' : fK(this._kwh(gi.day)), gi.day], gi.cost && ['Coût du jour', fE(this._num(gi.cost)), gi.cost]]);
      h += R('Sens', D.grid > 20 ? 'Achat' : D.grid < -20 ? 'Vente' : 'Équilibré');
      if (D.gLim) {
        const pc = Math.max(0, D.grid) / D.gLim * 100, col = D.gOver ? '#ff4d4d' : D.gNear ? '#ffb547' : '#4ade80', m = this._gGet(), today = m.day === new Date().toDateString();
        const dt = t => { const x = new Date(t); return x.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' à ' + x.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); };
        h += '<div class="r' + (D.gOver ? ' cur' : '') + '"><span>Puissance souscrite' + (D.gOver ? '<i style="background:#ff4d4d;color:#fff">DÉPASSEMENT</i>' : '') + '</span><b>' + (D.gLim / 1000).toLocaleString('fr-FR') + ' kW<em>' + Math.round(pc) + ' %</em></b></div>';
        h += '<div style="height:10px;border-radius:6px;background:rgba(255,255,255,.12);margin:4px 4px 8px;position:relative;overflow:hidden"><b style="display:block;height:100%;width:' + clamp(pc, 0, 100) + '%;background:' + col + '"></b><i style="position:absolute;top:0;bottom:0;left:' + (D.gWarn / D.gLim * 100) + '%;width:2px;background:#ffb547"></i></div>';
        h += R('Dépassements aujourd\'hui', today ? String(m.n || 0) : '0', null, today && m.dayPeak ? 'pic ' + fw(m.dayPeak) : '');
        if (m.lastT) h += R('Dernier dépassement', dt(m.lastT));
        if (m.peak) h += R('Pic le plus haut', fw(m.peak), null, dt(m.peakT));
        const snd = (c.grid_info || {}).sound !== false;
        h += '<div class="row" style="margin-top:6px;gap:6px;flex-wrap:wrap">' + (snd && D.gOver && !this._gMuted ? '<span class="bt" data-act="gmute">🔇 Couper le son</span>' : '') + (snd ? '<span class="bt" data-act="gtest">🔔 Tester le son</span>' : '') + (m.lastT ? '<span class="bt" data-act="greset">Effacer l\'historique</span>' : '') + '</div>';
      }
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
      const pe = e.ev || (c.charger || {}).power_entity;
      if (e.ev_soc || pe || e.ev_range) h += sum([['Batterie', D.evSoc == null ? '—' : Math.round(D.evSoc) + ' %', e.ev_soc], ['Autonomie', D.evRange == null ? '—' : Math.round(D.evRange) + ' km', e.ev_range], ['Recharge', D.ev > 50 ? fw(D.ev) : 'non', pe]]);
      if (e.ev_lock && this._st(e.ev_lock)) h += R('Verrou', es(this._fmt(e.ev_lock)), e.ev_lock);
      if (!e.ev_soc && !pe) h += '<div class="no">Capteurs de la voiture : éditeur, rubrique « Première voiture ». Photo de votre véhicule : rubrique « Véhicule dans le garage ».</div>';
      return [h, { entities: (c.vehicle || {}).entities }];
    }
    if (k === 'ev2') {
      const v = c.car2 || {}, d = this._car2Data();
      h += sum([v.soc && ['Batterie', d.soc == null ? '—' : Math.round(d.soc) + ' %', v.soc], v.range && ['Autonomie', d.range == null ? '—' : Math.round(d.range) + ' km', v.range],
        (v.power || v.charging) && ['Recharge', d.on ? (d.pw != null && d.pw > 50 ? fw(d.pw) : 'en cours') : 'non', v.power || v.charging]]);
      [['plug', 'Branchement'], ['time_left', 'Temps de charge restant'], ['lock', 'Verrou']].forEach(([x, l]) => { if (v[x] && this._st(v[x])) h += R(l, es(this._fmt(v[x])), v[x]); });
      return [h, v];
    }
    if (k === 'ev3') {
      const v = c.car3 || {}, d = this._car2Data(c.car3 || {});
      h += sum([v.soc && ['Batterie', d.soc == null ? '—' : Math.round(d.soc) + ' %', v.soc], v.range && ['Autonomie', d.range == null ? '—' : Math.round(d.range) + ' km', v.range],
        (v.power || v.charging) && ['Recharge', d.on ? (d.pw != null && d.pw > 50 ? fw(d.pw) : 'en cours') : 'non', v.power || v.charging]]);
      [['plug', 'Branchement'], ['time_left', 'Temps de charge restant'], ['lock', 'Verrou']].forEach(([x, l]) => { if (v[x] && this._st(v[x])) h += R(l, es(this._fmt(v[x])), v[x]); });
      return [h, v];
    }
    if (k === 'ecs') {
      const wh = c.water_heater || {}, p = this._num(wh.power), t = this._temp(wh.temperature);
      h += sum([wh.power && ['Puissance', p == null ? '—' : fw(p), wh.power], wh.temperature && ['Température', t == null ? '—' : fT(t), wh.temperature]]);
      if (xcHas(wh)) h += xcHtml(this._h, wh, this._xp);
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
    if (k === 'pool') return [xcHtml(this._h, c.pool, this._xp)];
    if (k === 'lgt') {
      const R = this._lgRooms(), L = this._lgCur(), hex = a => a && a.length >= 3 ? '#' + a.slice(0, 3).map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('') : '#ffffff';
      const SW = [[255, 255, 255], [255, 190, 110], [255, 60, 60], [255, 140, 30], [255, 225, 40], [60, 220, 90], [40, 220, 220], [60, 120, 255], [170, 80, 255], [255, 80, 200]];
      const sel = this._lgSel == null || this._lgSel >= R.length ? 0 : this._lgSel; h = '';
      if (R.length) h += '<div class="lgt">' + R.map((r, i) => '<span class="bt' + (sel === i ? ' on' : '') + '" data-act="lg:r:' + i + '">' + es(r.name) + '</span>').join('') + '<span class="bt' + (this._lgSel === -1 ? ' on' : '') + '" data-act="lg:r:-1">Toutes</span></div>';
      h += '<div class="lgb"><span class="bt" data-act="lg:all:on">Tout allumer</span><span class="bt" data-act="lg:all:off">Tout éteindre</span></div>';
      h += L.length > 5 ? '<div class="lgg">' : '';
      L.forEach(x => {
        const s = this._st(x.entity), nm = es(x.name || this._name(x.entity));
        if (!s) { h += '<div class="lg"><div class="lgh"><span class="lgn">' + nm + '</span></div><div class="no">Entité introuvable : ' + es(x.entity) + '</div></div>'; return; }
        const a = s.attributes || {}, on = s.state === 'on', na = s.state === 'unavailable' || s.state === 'unknown', md = a.supported_color_modes || [];
        const hasBr = md.some(m => m !== 'onoff'), hasCt = md.indexOf('color_temp') >= 0, hasCol = md.some(m => ['hs', 'xy', 'rgb', 'rgbw', 'rgbww'].indexOf(m) >= 0);
        h += '<div class="lg"><div class="lgh"><span class="lgn" data-id="' + es(x.entity) + '">' + nm + '</span><span class="lsw' + (on ? ' on' : '') + (na ? ' na' : '') + '" data-act="lg:t:' + es(x.entity) + '"></span></div>';
        if (on) {
          if (hasBr) { const b = a.brightness != null ? Math.max(1, Math.round(a.brightness / 2.55)) : 100; h += '<div class="lgr"><span>☀️</span><input type="range" min="1" max="100" step="1" value="' + b + '" data-lg="br:' + es(x.entity) + '"><em>' + b + ' %</em></div>'; }
          if (hasCt) { const mn = Math.round(a.min_color_temp_kelvin || 2000), mx = Math.round(a.max_color_temp_kelvin || 6500), k0 = Math.max(mn, Math.min(mx, Math.round(a.color_temp_kelvin || (mn + mx) / 2))); h += '<div class="lgr"><span>🌡️</span><input class="ct" type="range" min="' + mn + '" max="' + mx + '" step="50" value="' + k0 + '" data-lg="ct:' + es(x.entity) + '"><em>' + k0 + ' K</em></div>'; }
          if (hasCol) { h += '<div class="lgc">' + SW.map(c => '<span class="sq" style="background:rgb(' + c.join(',') + ')" data-act="lg:c:' + es(x.entity) + ':' + c.join(',') + '"></span>').join('') + '<input type="color" value="' + hex(a.rgb_color) + '" data-lg="co:' + es(x.entity) + '"></div>'; }
        }
        h += '</div>';
      });
      h += L.length > 5 ? '</div>' : '';
      return [h];
    }
    if (k === 'cam') {
      const t = Math.floor(Date.now() / 10000), H = this._h;
      h = '<div class="cams">' + this._cams().map(x => { const s = this._st(x.entity), pic = s && s.attributes && s.attributes.entity_picture, nm = es(x.name || this._name(x.entity));
        const url = pic ? (H.hassUrl ? H.hassUrl(pic) : pic) + (pic.indexOf('?') >= 0 ? '&' : '?') + 't=' + t : '';
        return '<div class="cam" data-id="' + es(x.entity) + '">' + (url ? '<img src="' + es(url) + '" alt="">' : '<div class="no">' + (s ? 'Pas d\'image' : 'Entité introuvable') + '</div>') + '<span>' + nm + '</span></div>'; }).join('') + '</div>';
      return [h + '<div class="no">Image rafraîchie toutes les 10 s · touche une caméra pour le direct</div>'];
    }
    return [''];
  }
  _lkMount(k, P) {
    const i = +k.slice(2), x = this._links()[i], box = P.querySelector('.lkh'); if (!x || !box) return;
    this._lkc = this._lkc || {}; const sg = JSON.stringify(x.card); let r = this._lkc[k];
    if (!r || r.sg !== sg) {
      r = this._lkc[k] = { sg, el: null }; const mk = (el) => { r.el = el; el.hass = this._h; if (box.isConnected) { box.innerHTML = ''; box.appendChild(el); this._lkFit(box); } };
      box.innerHTML = '<div class="no">Chargement…</div>';
      try {
        const f = window.loadCardHelpers ? window.loadCardHelpers() : Promise.reject();
        f.then(hp => hp.createCardElement(x.card)).then(mk).catch(() => { try { const el = document.createElement(x.card.type.replace(/^custom:/, '')); el.setConfig && el.setConfig(x.card); mk(el); } catch (e) { box.innerHTML = '<div class="no">Carte introuvable : ' + es(x.card.type) + '</div>'; } });
      } catch (e) { box.innerHTML = '<div class="no">Carte introuvable : ' + es(x.card.type) + '</div>'; }
    } else if (r.el && r.el.parentNode !== box && !(r.el.parentNode && r.el.parentNode.parentNode === box)) { box.innerHTML = ''; box.appendChild(r.el); this._lkFit(box); }
  }
  _minFont() {   // taille de police minimale imposée par l'appareil (réglage Android / WebView), mesurée avec un texte de 4 px
    if (this._mf != null) return this._mf; const d = document.createElement('span'); d.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:4px/1 Roboto,sans-serif;left:0;top:0'; d.textContent = 'MMMMMMMMMM'; this._card.appendChild(d);
    const w4 = d.getBoundingClientRect().width; d.style.fontSize = '40px'; const w40 = d.getBoundingClientRect().width; d.remove(); const m = w40 ? 40 * (w4 / w40) : 4; return (this._mf = Math.round(m * 10) / 10); }
  _lkFit(box) {   // carte liée dessinée plus large que la fenêtre puis réduite, si l'appareil gonfle les petits textes (sinon rien ne change)
    if (!box || !box.isConnected) return; const el = box.firstElementChild; if (!el || el.classList.contains('no')) return;
    const mf = this._minFont(), need = mf > 4.6 ? Math.min(2, Math.max(1, mf / 9)) : 1;   // 4,6 = marge de mesure ; 9 px ≈ plus petit texte de la carte Borne
    let w = box.querySelector(':scope > .lks');
    if (need <= 1.02) { if (w) { box.innerHTML = ''; box.style.height = ''; box.appendChild(el === w ? w.firstElementChild : el); } return; }
    if (!w) { w = document.createElement('div'); w.className = 'lks'; w.style.cssText = 'transform-origin:0 0'; box.innerHTML = ''; w.appendChild(el); box.appendChild(w); }
    const bw = box.clientWidth || 800; w.style.width = Math.round(bw * need) + 'px'; w.style.transform = 'scale(' + (1 / need).toFixed(4) + ')'; box.style.overflow = 'hidden';
    const hh = () => { box.style.height = Math.ceil(w.offsetHeight / need) + 'px'; }; hh(); if (window.ResizeObserver && !w._ro) { w._ro = new ResizeObserver(hh); w._ro.observe(w); } }

  _lkHass() { const C = this._lkc; if (C) Object.keys(C).forEach(k => { const e = C[k].el; if (e && this._h) e.hass = this._h; }); }
  _xpOf(k) { const c = this._c; return k === 'bat' ? c.battery_panel : k === 'ecs' ? c.water_heater : k === 'pool' ? c.pool : null; }
  _drawPop() {
    const P = this.$ && this.$('pop'), k = this._open_k; if (!P || !k || !this._D) return;
    this._xp = this._xp || {}; const D = this._D, K = this._kinds(), ti = this._tileVal(k, D), [body, cfg, hint] = this._popBody(k, D);
    const zid = k === 'pac' && this._zones().length > 1 ? this._zone() : null;
    let h = '<div class="hd">' + (ti.ic || '') + es(ti.n) + (k === 'bat' && brandName(this._c) ? ' ' + es(brandName(this._c)) : '') + (zid ? ' <small>· ' + es(this._name(zid)) + '</small>' : '') + '<span class="x" data-x="1">×</span></div>' + body;
    const L = k === 'pool' || k === 'cam' || k === 'lgt' ? [] : this._list(cfg); L.forEach(x => { h += this._row(es(x.name || this._name(x.entity)), es(this._fmt(x.entity)), x.entity); });
    if (!L.length && hint && !xcHas(cfg)) h += '<div class="no">Ajoutez d\'autres entités dans l\'éditeur (' + hint + ')</div>';
    const fo = this.shadowRoot.activeElement; if (this._ph !== h && !(fo && fo.classList && (fo.classList.contains('xc-tm') || (fo.hasAttribute && fo.hasAttribute('data-lg'))))) { P.innerHTML = h; this._ph = h; }
    P.classList.toggle('lk', /^lk\d+$/.test(k)); if (/^lk\d+$/.test(k)) this._lkMount(k, P);
    const te = this.shadowRoot.querySelector('.kp[data-k="' + k + '"]'), st0 = this.$('kpf').getBoundingClientRect(), right = te && st0.width ? (te.getBoundingClientRect().right - st0.left) / (st0.width / W0) : W0 - 14;
    const wide = k === 'lgt' && this._lgCur().length > 5, pw = /^lk\d+$/.test(k) ? 900 : wide ? 1000 : 580; P.classList.toggle('w2', wide);
    P.style.left = clamp(right - pw, 12, W0 - pw - 12) + 'px';
  }
  _popClick(e) {
    e.stopPropagation(); let el = e.target; const P = this.$('pop');
    const XP = this._xpOf(this._open_k); this._xp = this._xp || {};
    if (XP && xcClick(this._h, XP, e, this._xp, () => { this._ph = ''; this._drawPop(); }, id => this._more(id))) return;
    while (el && el !== P) {
      if (el.getAttribute) {
        if (el.getAttribute('data-x')) { this._open(null); return; }
        const a = el.getAttribute('data-act'); if (a) { this._act(a); return; }
        const id = el.getAttribute('data-id'); if (id) { this._more(id); return; }
      }
      el = el.parentNode;
    }
  }
  _lgChange(e) {
    const t = e.target, g = t && t.getAttribute && t.getAttribute('data-lg'); if (!g) return false;
    const i = g.indexOf(':'), k = g.slice(0, i), id = g.slice(i + 1);
    if (k === 'br') this._call('light', 'turn_on', { entity_id: id, brightness_pct: +t.value });
    else if (k === 'ct') this._call('light', 'turn_on', { entity_id: id, color_temp_kelvin: +t.value });
    else if (k === 'co') { const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(t.value); if (m) this._call('light', 'turn_on', { entity_id: id, rgb_color: [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] }); }
    setTimeout(() => { try { t.blur(); } catch (x) { } this._ph = ''; this._drawPop(); }, 900);
    return true;
  }
  _lgAct(a) {
    const p = a.split(':'), k = p[1];
    if (k === 'all') this._call('homeassistant', p[2] === 'on' ? 'turn_on' : 'turn_off', { entity_id: this._lgCur().map(x => x.entity) });
    else if (k === 'r') { this._lgSel = +p[2]; this._ph = ''; this._drawPop(); return; }
    else if (k === 't') { const s = this._st(p[2]); this._call(p[2].split('.')[0] === 'light' ? 'light' : 'homeassistant', s && s.state === 'on' ? 'turn_off' : 'turn_on', { entity_id: p[2] }); }
    else if (k === 'c') this._call('light', 'turn_on', { entity_id: p[2], rgb_color: p[3].split(',').map(Number) });
    setTimeout(() => { this._ph = ''; this._drawPop(); }, 700);
  }
  _act(a) {
    if (a.indexOf('lg:') === 0) { this._lgAct(a); return; }
    if (a === 'gtest') { this._gBeep(); return; }
    if (a === 'gmute') { this._gMuted = true; this._ph = ''; this._drawPop(); return; }
    if (a === 'greset') { try { localStorage.removeItem(this._gKey()); } catch (e) { } this._ph = ''; this._drawPop(); return; }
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
const PHOTOS = ['jour', 'nuageux', 'coucher', 'pluie', 'orage', 'neige', 'brouillard', 'nuit_lune', 'nuit_claire', 'nuit_nuageuse', 'nuit_pluie', 'nuit_neige', 'nuit_orage', 'nuit_brouillard', 'noel'];
const LBL = {
  cam_list: 'Caméras', 
  gi_limit: 'Puissance souscrite (kW, 0 = pas d\'alerte)', gi_alert: 'Prévenir à partir de (% de la puissance souscrite)', gi_sound: 'Alerte sonore en cas de dépassement',
  brand: 'Marque des batteries', brand_text: 'Marque (texte libre)',
  pv: 'Production solaire (W)', grid: 'Réseau (W, positif = achat)', house: 'Consommation maison (W, facultatif)', house_t: 'Maison (température intérieure)', house_energy: 'Consommation maison du jour (kWh)',
  ev: 'Recharge voiture (W)', ev_soc: 'Batterie de la voiture (%)', ev_range: 'Autonomie de la voiture (km)', ev_lock: 'Verrou de la voiture',
  weather: 'Météo', sun: 'Soleil', noel: 'Mode Noël (interrupteur)', moon: 'Phase de la lune (facultatif)', scene: 'Photo affichée', effects: 'Pluie, neige et éclairs animés', tree_lights: 'Lumières de Noël (sapin, guirlande, couronne)', fire_anim: 'Flamme de la cheminée animée', tree_multicolor: 'Lumières multicolores', window_snow: 'Neige qui tombe à la fenêtre', flows: 'Flux d\'énergie animés',
  today: 'Prévision du jour (kWh)', tomorrow: 'Prévision de demain (kWh)',
  outdoor: 'Extérieur (vide = météo)', living: 'Salon', bedroom: 'Chambre',
  name: 'Nom', level: 'Niveau (%)', power: 'Puissance (W, un seul capteur)', power_in: 'Puissance de charge (W)', power_out: 'Puissance de décharge (W)', temperature: 'Température', capacity: 'Capacité utile (kWh)', invert: 'Charge/décharge inversée',
  hp: 'Prix HP (€/kWh)', hc: 'Prix HC (€/kWh)', hc_start: 'Début des heures creuses (h)', hc_end: 'Fin des heures creuses (h)', hc_ranges: 'Plages d\'heures creuses (une ou plusieurs)',
  pv_max: 'Puissance maxi des panneaux (W)', fullscreen_button: 'Bouton plein écran', invert_grid: 'Réseau inversé', invert_bat: 'Toutes les batteries inversées',
  wh_name: 'Nom de la tuile', wh_power: 'Puissance (W)', wh_temp: 'Température', wh_entities: 'Autres entités (affichées en touchant la tuile)',
  hp_name: 'Nom de la tuile', hp_entity: 'Thermostats / pompes à chaleur (un ou plusieurs)', hp_power: 'Puissance (W)', hp_temp: 'Température intérieure (facultatif)', hp_entities: 'Autres entités (affichées en touchant la tuile)',
  si_today: 'Production du jour (kWh)', si_month: 'Production du mois (kWh)', si_year: 'Production de l\'année (kWh)', si_total: 'Production totale (kWh)', si_savings: 'Économies (€)', si_price: 'Prix du kWh acheté (€/kWh)', si_entities: 'Autres entités',
  gi_day: 'Consommation du jour (kWh)', gi_hp: 'Heures pleines du jour (kWh)', gi_hc: 'Heures creuses du jour (kWh)', gi_cost: 'Coût du jour (€)', gi_export: 'Injection du jour (kWh)', gi_period: 'Période en cours (HP / HC)', gi_entities: 'Autres entités',
  v_show: 'Afficher un véhicule dans le garage', v_image: 'Photo du véhicule (adresse)', v_size: 'Taille (%)', v_x: 'Décalage horizontal (px)', v_y: 'Décalage vertical (px)', v_flip: 'Retourner (miroir)', v_entities: 'Autres entités du véhicule',
  c2_name: 'Nom de la tuile', c2_soc: 'Batterie (%)', c2_range: 'Autonomie (km)', c2_power: 'Puissance de recharge (W)', c2_charging: 'En charge (binary_sensor)', c2_plug: 'Branchement', c2_time_left: 'Temps de charge restant', c2_lock: 'Verrou', c2_entities: 'Autres entités (affichées en touchant la tuile)'
};
PHOTOS.forEach(k => { LBL['img_' + k] = 'Photo « ' + SCENES[k].t + ' »'; });
Object.assign(LBL, { hide_tiles: 'Tuiles du haut à cacher (cocher celles dont tu n\'as pas besoin)', opacity_top: 'Opacité des tuiles du haut (100 % = comme avant, moins = plus transparent)', linked_cards: 'Cartes liées', light_list: 'Lumières, prises connectées, disjoncteurs à commander', light_rooms: 'Pièces (facultatif)' });
['name', 'soc', 'range', 'power', 'charging', 'plug', 'time_left', 'lock', 'entities'].forEach(x => { if (LBL['c2_' + x]) LBL['c3_' + x] = LBL['c2_' + x].replace(/voiture 2|2e voiture/i, 'voiture 3'); });
Object.assign(LBL, { c1_name: 'Nom de la tuile', c1_soc: 'Batterie (%)', c1_range: 'Autonomie (km)', c1_power: 'Puissance de recharge (W)', c1_lock: 'Verrou' });
const HELP = {
  c1_name: 'Vide = « Voiture ». Ex. : le nom ou le modèle de ta voiture.', c3_name: 'Vide = « Voiture 3 ».', c3_soc: 'La tuile apparaît dès qu\'une batterie, une autonomie, une puissance ou « En charge » est choisie.',
  light_list: 'Une tuile Lumières apparaît : allumer / éteindre, et pour les lumières luminosité, couleur et blanc chaud / froid.',
  light_rooms: 'Pour ranger par pièce : ajoute une pièce, donne-lui un nom et choisis ses lumières.',
  window_snow: 'De la neige tombe derrière la fenêtre du salon, sur la photo de Noël de la carte (pas sur votre propre photo).',
  tree_multicolor: 'Cochez pour des guirlandes rouges, vertes, bleues, jaunes, roses… au lieu du blanc chaud.',
  tree_lights: 'Le sapin, la guirlande et la couronne de la cheminée scintillent sur la photo de Noël de la carte (pas sur votre propre photo).',
  fire_anim: 'La flamme de la cheminée vacille sur la photo de Noël de la carte (pas sur votre propre photo).',
  flows: 'Décochez pour masquer les flux, leurs puissances et les pastilles sur la photo. Ils sont aussi masqués automatiquement avec la photo de Noël.',
  cam_list: 'Une tuile Caméras apparaît : images rafraîchies toutes les 10 s, un appui ouvre le direct. Pour changer le nom affiché : name dans le YAML.',
  gi_limit: 'De 3 à 22 kW. Au-delà, la tuile Réseau clignote en rouge et chaque dépassement est retenu.', gi_alert: 'Ex. 90 % : la tuile passe en orange avant de dépasser.', gi_sound: 'Bip à l\'entrée en dépassement puis toutes les 30 s, sur l\'appareil où la carte est ouverte.',
  brand: 'Le nom écrit au-dessus des batteries. « Autre » : écrivez la vôtre ci-dessous (ou rien).',
  pv: 'Ex. : sensor.…_production_solaire · sensor.…_pv_power', grid: 'Positif = achat au réseau. Ex. : sensor.…_total_active_power · sensor.…_grid_power',
  house: 'Vide = calculée (solaire + réseau − batteries).', house_t: 'Une sonde en °C, pas la consommation', house_energy: 'Ex. : sensor.…_consommation_jour',
  ev: 'Ex. : sensor.…_charging_power', ev_soc: 'Ex. : sensor.…_state_of_charge', ev_range: 'Ex. : sensor.…_range', ev_lock: 'Ex. : lock.… · sensor.…_lock',
  weather: 'Ex. : weather.forecast_home · choisit la photo (soleil, nuages, pluie, orage, neige, brouillard).', sun: 'Vide = sun.sun · donne le jour, la nuit et le coucher du soleil.',
  noel: 'Ex. : input_boolean.mode_noel · quand il est sur « on », la photo de Noël s\'affiche et la météo (photo, pluie, neige, éclairs) est désactivée. Vide = pas de mode Noël automatique.', moon: 'Ex. : sensor.moon_phase · vide = calculée. Pleine lune ou presque = photo avec la lune.', scene: 'Automatique : suit la météo et l\'heure. Les autres choix servent à essayer chaque photo.',
  level: 'Ex. : sensor.…_electric_level · sensor.…_pile_average', power: 'Un seul capteur pour charge et décharge. Ex. : sensor.…_bat_in_out · sensor.…_ac_input_and_output',
  power_in: 'Si deux capteurs séparés. Ex. : sensor.…_output_pack_power', power_out: 'Si deux capteurs séparés. Ex. : sensor.…_pack_input_power',
  temperature: 'Ex. : sensor.…_hyper_tmp · sensor.…_battery_temperature', capacity: 'Ex. 1,92 · sert au niveau moyen et à l\'autonomie.', invert: 'À cocher si la charge s\'affiche comme une décharge.',
  hp: 'Ex. 0,2941', hc: 'Ex. 0,2277', hc_ranges: 'Remplace début / fin. Ex. : 23:00-07:00 · ou 01:30-07:30, 12:30-14:30', pv_max: 'Sert au « % du max » de la tuile Solaire. Ex. 4000',
  wh_power: 'Ex. : sensor.…_chauffe_eau_power', wh_temp: 'Ex. : sensor.…_ballon_temperature · water_heater.…', wh_entities: 'La tuile apparaît dès qu\'une puissance ou une température est choisie.',
  hp_entity: 'Plusieurs thermostats = une seule tuile avec un choix de zone. climate.… : consigne, mode, préréglage. switch.… : allumer / éteindre.',
  hp_power: 'Ex. : sensor.…_pac_puissance', si_price: 'Sert à estimer la valeur de la production si vous n\'avez pas de capteur d\'économies.',
  gi_hp: 'Ex. : sensor.…_hp_today', gi_hc: 'Ex. : sensor.…_hc_today', gi_period: 'Ex. : sensor.…_periode_tarifaire',
  v_image: 'Vide = garage vide. Photo détourée (fond transparent, .png ou .webp) placée dans /config/www/ · Ex. : /local/ma_voiture.png',
  c2_name: 'Vide = « Voiture 2 ».', c2_soc: 'La tuile apparaît dès qu\'une batterie, une autonomie, une puissance ou « En charge » est choisie.', c2_range: 'Ex. : sensor.xxx_autonomie',
  c2_power: 'Ex. : sensor.xxx_puissance_recharge', c2_charging: 'Ex. : binary_sensor.xxx_en_charge · utile sans capteur de puissance.',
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
    { type: 'grid', name: '', schema: [{ name: 'pv', selector: SENSOR }, { name: 'grid', selector: SENSOR }, { name: 'house', selector: SENSOR }, { name: 'house_energy', selector: SENSOR }] }] },
  { type: 'expandable', name: '', flatten: true, title: 'Météo et photo de la maison', icon: 'mdi:weather-partly-snowy-rainy', schema: [
    { type: 'grid', name: '', schema: [{ name: 'weather', selector: { entity: { domain: 'weather' } } }, { name: 'sun', selector: { entity: { domain: 'sun' } } }, { name: 'moon', selector: { entity: { domain: 'sensor' } } }, { name: 'noel', selector: { entity: { domain: ['input_boolean', 'switch'] } } },
      { name: 'scene', selector: { select: { mode: 'dropdown', options: [{ value: 'auto', label: 'Automatique (météo et heure)' }].concat(PHOTOS.map(k => ({ value: k, label: SCENES[k].t }))) } } }] },
    { name: 'effects', selector: { boolean: {} } }, { name: 'flows', selector: { boolean: {} } }, { name: 'tree_lights', selector: { boolean: {} } }, { name: 'tree_multicolor', selector: { boolean: {} } }, { name: 'window_snow', selector: { boolean: {} } }, { name: 'fire_anim', selector: { boolean: {} } }] },
  { type: 'expandable', name: 'vehicle', title: 'Véhicule dans le garage', icon: 'mdi:car-side', schema: [
    { name: 'v_image', selector: { text: {} } },
    { type: 'grid', name: '', schema: [{ name: 'v_size', selector: { number: { min: 30, max: 200, step: 1, mode: 'slider', unit_of_measurement: '%' } } }, { name: 'v_flip', selector: { boolean: {} } },
      { name: 'v_x', selector: { number: { min: -400, max: 300, step: 2, mode: 'slider', unit_of_measurement: 'px' } } }, { name: 'v_y', selector: { number: { min: -150, max: 150, step: 2, mode: 'slider', unit_of_measurement: 'px' } } }] },
    { name: 'v_entities', selector: { entity: { multiple: true } } }] },
  { type: 'expandable', name: 'car1', title: 'Première voiture', icon: 'mdi:car', schema: [
    { type: 'grid', name: '', schema: [{ name: 'c1_name', selector: { text: {} } }, { name: 'c1_soc', selector: SENSOR }, { name: 'c1_range', selector: SENSOR }, { name: 'c1_power', selector: SENSOR },
      { name: 'c1_lock', selector: { entity: { domain: ['lock', 'sensor', 'binary_sensor'] } } }] }] },
  { type: 'expandable', name: 'car2', title: 'Seconde voiture (tuile en option)', icon: 'mdi:car-multiple', schema: [
    { type: 'grid', name: '', schema: [{ name: 'c2_name', selector: { text: {} } }, { name: 'c2_soc', selector: SENSOR }, { name: 'c2_range', selector: SENSOR }, { name: 'c2_power', selector: SENSOR },
      { name: 'c2_charging', selector: { entity: { domain: ['binary_sensor', 'input_boolean', 'switch'] } } }, { name: 'c2_plug', selector: { entity: {} } }, { name: 'c2_time_left', selector: SENSOR }, { name: 'c2_lock', selector: { entity: { domain: ['lock', 'sensor', 'binary_sensor'] } } }] },
    { name: 'c2_entities', selector: { entity: { multiple: true } } }] },
  { type: 'expandable', name: 'car3', title: 'Troisième voiture (tuile en option)', icon: 'mdi:car-multiple', schema: [
    { type: 'grid', name: '', schema: [{ name: 'c3_name', selector: { text: {} } }, { name: 'c3_soc', selector: SENSOR }, { name: 'c3_range', selector: SENSOR }, { name: 'c3_power', selector: SENSOR },
      { name: 'c3_charging', selector: { entity: { domain: ['binary_sensor', 'input_boolean', 'switch'] } } }, { name: 'c3_plug', selector: { entity: {} } }, { name: 'c3_time_left', selector: SENSOR }, { name: 'c3_lock', selector: { entity: { domain: ['lock', 'sensor', 'binary_sensor'] } } }] },
    { name: 'c3_entities', selector: { entity: { multiple: true } } }] },
  { type: 'expandable', name: 'solcast', title: 'Prévisions Solcast', icon: 'mdi:weather-sunny', schema: [{ type: 'grid', name: '', schema: [{ name: 'today', selector: SENSOR }, { name: 'tomorrow', selector: SENSOR }] }] },
  { type: 'expandable', name: 'temperatures', title: 'Températures', icon: 'mdi:thermometer', schema: [{ type: 'grid', name: '', schema: [{ name: 'outdoor', selector: SENSOR }, { name: 'house_t', selector: { entity: { domain: ['sensor', 'climate'] } } }, { name: 'living', selector: SENSOR }, { name: 'bedroom', selector: SENSOR }] }] },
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
    { name: 'gi_entities', selector: { entity: { multiple: true } } },
    { name: 'gi_limit', selector: { number: { min: 0, max: 22, step: 0.5, mode: 'slider', unit_of_measurement: 'kW' } } },
    { name: 'gi_alert', selector: { number: { min: 50, max: 100, step: 5, mode: 'slider', unit_of_measurement: '%' } } },
    { name: 'gi_sound', selector: { boolean: {} } }] },
  { type: 'expandable', name: 'tariffs', title: 'Tarifs et heures creuses', icon: 'mdi:currency-eur', schema: [{ type: 'grid', name: '', schema: [{ name: 'hp', selector: EUR }, { name: 'hc', selector: EUR },
    { name: 'hc_start', selector: { number: { min: 0, max: 23, step: 1, mode: 'box' } } }, { name: 'hc_end', selector: { number: { min: 0, max: 23, step: 1, mode: 'box' } } }] }, { name: 'hc_ranges', selector: { text: {} } }] },
  { type: 'expandable', name: 'link_box', title: 'Cartes liées (boutons qui ouvrent une autre carte)', icon: 'mdi:card-multiple-outline', schema: [{ name: 'linked_cards', selector: { object: { multiple: true, label_field: 'name', fields: { name: { required: true, selector: { text: {} } }, card: { required: true, selector: { object: {} } } } } } }] },
  { type: 'expandable', name: 'light_box', title: 'Lumières et prises (tuile en option)', icon: 'mdi:lightbulb-group', schema: [{ name: 'light_list', selector: { entity: { multiple: true, domain: ['light', 'switch'] } } }, { name: 'light_rooms', selector: { object: { multiple: true, label_field: 'name', fields: { name: { required: true, selector: { text: {} } }, entities: { required: true, selector: { entity: { multiple: true, domain: ['light', 'switch'] } } } } } } }] },
  { type: 'expandable', name: 'cam_box', title: 'Caméras (tuile en option)', icon: 'mdi:cctv', schema: [{ name: 'cam_list', selector: { entity: { multiple: true, domain: 'camera' } } }] },
  { type: 'expandable', name: 'images', title: 'Vos propres photos (facultatif)', icon: 'mdi:image-multiple', schema: PHOTOS.map(k => ({ name: 'img_' + k, selector: { text: {} } })) },
  { type: 'expandable', name: '', flatten: true, title: 'Affichage et options', icon: 'mdi:tune', schema: [
    { name: 'hide_tiles', selector: { select: { multiple: true, mode: 'list', options: [{ value: 'sol', label: 'Solaire' }, { value: 'hou', label: 'Maison' }, { value: 'bat', label: 'Batteries' }, { value: 'ext', label: 'Extérieur' }, { value: 'grd', label: 'Réseau' }, { value: 'ev', label: 'Voiture' }, { value: 'ev2', label: 'Voiture 2' }, { value: 'ev3', label: 'Voiture 3' }, { value: 'ecs', label: 'Eau chaude (ECS)' }, { value: 'pac', label: 'Chauffage / pompe à chaleur' }, { value: 'pool', label: 'Piscine' }, { value: 'cam', label: 'Caméras' }, { value: 'lgt', label: 'Lumières' }] } } }, { name: 'opacity_top', selector: { number: { min: 0, max: 100, step: 5, mode: 'slider', unit_of_measurement: '%' } } },
    { name: 'pv_max', selector: { number: { min: 100, max: 40000, step: 100, mode: 'box', unit_of_measurement: 'W' } } },
    { type: 'grid', name: '', schema: [{ name: 'fullscreen_button', selector: { boolean: {} } }, { name: 'invert_grid', selector: { boolean: {} } }, { name: 'invert_bat', selector: { boolean: {} } }] }] }
];
const clean = o => { if (!o || typeof o !== 'object') return o; const r = {}; for (const k in o) if (o[k] !== '' && o[k] != null && o[k] !== false) r[k] = o[k]; return Object.keys(r).length ? r : null; };
const ids = l => (l || []).map(e => typeof e === 'string' ? e : e && e.entity).filter(Boolean);
const keep = (old, l) => { const o = (old || []).filter(e => e && typeof e === 'object'); return (l || []).filter(Boolean).map(id => o.find(e => e.entity === id) || id); };
const CAR1 = { c1_power: 'ev', c1_soc: 'ev_soc', c1_range: 'ev_range', c1_lock: 'ev_lock' };   // 1re voiture : mêmes clés YAML qu'avant (entities.ev…)
const CAR2 = ['name', 'soc', 'range', 'power', 'charging', 'plug', 'time_left', 'lock'];
function toForm(c) {
  const d = Object.assign({}, c); d.fullscreen_button = c.fullscreen_button !== false; d.effects = c.effects !== false; d.flows = c.flows !== false; d.tree_lights = c.tree_lights !== false; d.tree_multicolor = !!c.tree_multicolor; d.window_snow = c.window_snow !== false; d.fire_anim = c.fire_anim !== false; d.brand = c.brand || 'zendure'; d.brand_text = c.brand_text || ''; d.scene = c.scene || 'auto';
  (c.batteries || []).slice(0, 8).forEach((b, i) => { d['bat' + (i + 1)] = Object.assign({}, b); }); delete d.batteries;
  const hp = c.heating || {}; d.heating = { hp_name: hp.name || '', hp_entity: (Array.isArray(hp.entity) ? hp.entity : hp.entity ? [hp.entity] : []), hp_power: hp.power || '', hp_temp: hp.temperature || '', hp_entities: ids(hp.entities) };
  const w = c.water_heater || {}; d.water_heater = { wh_name: w.name || '', wh_power: w.power || '', wh_temp: w.temperature || '', wh_entities: ids(w.entities) };
  const si = c.solar_info || {}; d.solar_info = { si_today: si.today || '', si_month: si.month || '', si_year: si.year || '', si_total: si.total || '', si_savings: si.savings || '', si_price: si.price, si_entities: ids(si.entities) };
  const gi = c.grid_info || {}; d.grid_info = { gi_limit: gi.limit != null ? +gi.limit : 0, gi_alert: gi.alert != null ? +gi.alert : 90, gi_sound: gi.sound !== false, gi_day: gi.day || '', gi_hp: gi.hp || '', gi_hc: gi.hc || '', gi_cost: gi.cost || '', gi_export: gi.export || '', gi_period: gi.period || '', gi_entities: ids(gi.entities) };
  const v = c.vehicle || {}; d.vehicle = { v_show: v.show !== false, v_image: v.image || '', v_size: v.size != null ? v.size : 100, v_x: v.x || 0, v_y: v.y || 0, v_flip: !!v.flip, v_entities: ids(v.entities) };
  const c2 = c.car2 || {}; d.car2 = { c2_entities: ids(c2.entities) }; CAR2.forEach(x => { d.car2['c2_' + x] = c2[x] || ''; });
  const c3_ = c.car3 || {}; d.car3 = { c3_entities: ids(c3_.entities) }; CAR2.forEach(x => { d.car3['c3_' + x] = c3_[x] || ''; });
  const tp = Object.assign({}, c.temperatures || {}); if ('house' in tp) { tp.house_t = tp.house; delete tp.house; } d.temperatures = tp;
  d.cam_box = { cam_list: ids(c.cameras) }; delete d.cameras;
  d.hide_tiles = Array.isArray(c.hide_tiles) ? c.hide_tiles : []; d.opacity_top = c.opacity_top != null ? +c.opacity_top : 100;
  d.link_box = { linked_cards: (c.linked_cards || []).map(x => ({ name: x.name || '', card: x.card || {} })) }; delete d.linked_cards; d.light_box = { light_list: ids(c.lights), light_rooms: (c.light_rooms || []).map(r => ({ name: r.name || '', entities: ids(r.entities) })) }; delete d.lights; delete d.light_rooms;
  d.car1 = { c1_name: c.car_name || '' }; delete d.car_name; d.entities = Object.assign({}, c.entities || {});
  Object.keys(CAR1).forEach(x => { d.car1[x] = d.entities[CAR1[x]] || ''; delete d.entities[CAR1[x]]; });
  const im = c.images || {}; d.images = {}; PHOTOS.forEach(k => { d.images['img_' + k] = im[k] || ''; });
  return d;
}
function fromForm(d, type, prev) {
  const c = { type }, bats = []; prev = prev || {};
  Object.keys(d).forEach(k => {
    if (k === 'type' || k === 'car1' || k === 'charger' || k === 'pool' || k === 'battery_panel' || k === 'cameras' || k === 'lights' || k === 'light_rooms') return;
    if (k === 'link_box') { const R = ((d[k] || {}).linked_cards || []).filter(x => x && String(x.name || '').trim() && x.card && x.card.type).map(x => ({ name: String(x.name).trim(), card: x.card })); if (R.length) c.linked_cards = R; return; }
    if (k === 'light_box') { const f = d[k] || {}, e = keep(prev.lights, f.light_list); if (e.length) c.lights = e;
      const R = (Array.isArray(f.light_rooms) ? f.light_rooms : []).map((r, i) => { const nm = String((r && r.name) || '').trim(), po = (prev.light_rooms || []).find(x => x && x.name === nm) || (prev.light_rooms || [])[i], en = keep(po && po.entities, r && r.entities); return nm && en.length ? { name: nm, entities: en } : null; }).filter(Boolean);
      if (R.length) c.light_rooms = R; return; }
    if (k === 'hide_tiles') { if (Array.isArray(d[k]) && d[k].length) c[k] = d[k]; return; }
    if (k === 'opacity_top') { if (d[k] != null && d[k] !== '' && +d[k] !== 100) c.opacity_top = +d[k]; return; }
    if (k === 'cam_box') { const e = keep(prev.cameras, (d[k] || {}).cam_list); if (e.length) c.cameras = e; return; }
    if (/^bat[1-8]$/.test(k)) { const b = clean(d[k]); if (b) bats[+k.slice(3) - 1] = b; return; }
    if (k === 'fullscreen_button' || k === 'effects' || k === 'flows' || k === 'tree_lights' || k === 'window_snow' || k === 'fire_anim') { if (d[k] === false) c[k] = false; return; }
    if (k === 'brand') { if (d[k] && d[k] !== 'zendure') c.brand = d[k]; return; }
    if (k === 'scene') { if (d[k] && d[k] !== 'auto') c.scene = d[k]; return; }
    if (k === 'brand_text') { const v = (d[k] || '').trim(); if (v) c[k] = v; return; }
    if (k === 'temperatures') { const t = Object.assign({}, d[k] || {}); if ('house_t' in t) { t.house = t.house_t; delete t.house_t; } const v = clean(t); if (v) c[k] = v; return; }
    if (k === 'entities' || k === 'solcast' || k === 'tariffs') { const v = clean(d[k]); if (v) c[k] = v; return; }
    if (k === 'images') { const f = d[k] || {}, o = {}; PHOTOS.forEach(p => { const v = String(f['img_' + p] || '').trim(); if (v) o[p] = v; }); if (Object.keys(o).length) c.images = o; return; }
    if (k === 'vehicle') {
      const f = d[k] || {}, v = {}; if (f.v_show === false) v.show = false; const im = String(f.v_image || '').trim(); if (im) v.image = im;
      if (f.v_size != null && +f.v_size !== 100) v.size = +f.v_size; if (+f.v_x) v.x = +f.v_x; if (+f.v_y) v.y = +f.v_y; if (f.v_flip) v.flip = true;
      const e = keep(prev.vehicle && prev.vehicle.entities, f.v_entities); if (e.length) v.entities = e; if (Object.keys(v).length) c.vehicle = v; return;
    }
    if (k === 'car2') {
      const f = d[k] || {}, w = {}; CAR2.forEach(x => { const v = String(f['c2_' + x] || '').trim(); if (v) w[x] = v; });
      const e = keep(prev.car2 && prev.car2.entities, f.c2_entities); if (e.length) w.entities = e; if (Object.keys(w).length) c.car2 = w; return;
    }
    if (k === 'car3') {
      const f = d[k] || {}, w = {}; CAR2.forEach(x => { const v = String(f['c3_' + x] || '').trim(); if (v) w[x] = v; });
      const e = keep(prev.car3 && prev.car3.entities, f.c3_entities); if (e.length) w.entities = e; if (Object.keys(w).length) c.car3 = w; return;
    }
    if (k === 'heating') {
      const f = d[k] || {}, he = (Array.isArray(f.hp_entity) ? f.hp_entity : f.hp_entity ? [f.hp_entity] : []).filter(Boolean);
      const w = clean({ name: (f.hp_name || '').trim(), entity: he.length > 1 ? he : he[0], power: f.hp_power, temperature: f.hp_temp }) || {};
      const e = keep(prev.heating && prev.heating.entities, f.hp_entities); if (e.length) w.entities = e; if (Object.keys(w).length) c.heating = w; return;
    }
    if (k === 'water_heater') {
      const f = d[k] || {}, w = Object.assign({}, prev.water_heater || {}); ['name', 'power', 'temperature', 'entities'].forEach(x => delete w[x]); Object.assign(w, clean({ name: (f.wh_name || '').trim(), power: f.wh_power, temperature: f.wh_temp }) || {});
      const e = keep(prev.water_heater && prev.water_heater.entities, f.wh_entities); if (e.length) w.entities = e; if (Object.keys(w).length) c.water_heater = w; return;
    }
    if (k === 'solar_info') {
      const f = d[k] || {}, g = clean({ today: f.si_today, month: f.si_month, year: f.si_year, total: f.si_total, savings: f.si_savings, price: f.si_price }) || {};
      const e = keep(prev.solar_info && prev.solar_info.entities, f.si_entities); if (e.length) g.entities = e; if (Object.keys(g).length) c.solar_info = g; return;
    }
    if (k === 'grid_info') {
      const f = d[k] || {}, g = clean({ day: f.gi_day, hp: f.gi_hp, hc: f.gi_hc, cost: f.gi_cost, export: f.gi_export, period: f.gi_period }) || {};
      if (+f.gi_limit >= 3) { g.limit = +f.gi_limit; if (f.gi_alert != null && +f.gi_alert !== 90) g.alert = +f.gi_alert; if (f.gi_sound === false) g.sound = false; }
      const e = keep(prev.grid_info && prev.grid_info.entities, f.gi_entities); if (e.length) g.entities = e; if (Object.keys(g).length) c.grid_info = g; return;
    }
    if (d[k] !== '' && d[k] != null && d[k] !== false) c[k] = d[k];
  });
  const f1 = d.car1 || {}, n1 = String(f1.c1_name || '').trim(); if (n1) c.car_name = n1;
  Object.keys(CAR1).forEach(x => { const v = String(f1[x] || '').trim(); if (v) c.entities = Object.assign({}, c.entities, { [CAR1[x]]: v }); });
  if (bats.some(Boolean)) c.batteries = bats.filter(Boolean);
  ['charger', 'pool', 'battery_panel'].forEach(k => { if (prev[k]) c[k] = prev[k]; });
  return c;
}
/* ── Éditeur visuel des panneaux de commandes (batteries, chauffe-eau, borne, piscine) ── commun aux deux cartes */
const XCE_L = {
  entity: "Entité", name: "Nom affiché", state_entity: "Valeur affichée sur le bouton (ex. durée du forçage)", unit: "Unité", step: "Pas", min: "Minimum", max: "Maximum",
  voltage: "Tension (230 = afficher en ampères)", presets: "Boutons rapides (ex. 0, 2400, 4800)", confirm: "Demander confirmation (texte)", readonly: "Simple voyant (non cliquable)", sub: "Petit texte sous le nom",
  title: "Titre de la rubrique", toggle: "Interrupteur de la rubrique (ex. planning activé)", start: "Début (input_datetime)", end: "Fin (input_datetime)",
  status_entity: "État de la borne", power_entity: "Puissance de la borne (W)", info: "Valeurs affichées en haut", state_entity_p: "En marche (pompe, facultatif)",
  soc: "Batterie (%)", range: "Autonomie (km)", charging: "En charge", plug: "Branchement", time_left: "Temps de charge restant", opt: "Options"
};
const XCE_H = { presets: "Séparés par des virgules", voltage: "Pour une borne : la valeur en W est montrée en A", state_entity: "0 = OFF, sinon la valeur (ex. 30 min)", toggle: "Bouton Activé / Désactivé à côté du titre" };
const xceE = (dom) => ({ entity: dom ? { domain: dom } : {} });
const XCE_CTL = [
  { type: "grid", name: "", schema: [{ name: "entity", selector: xceE() }, { name: "name", selector: { text: {} } }] },
  { type: "expandable", name: "opt", title: "Options", schema: [
    { type: "grid", name: "", schema: [{ name: "state_entity", selector: xceE() }, { name: "unit", selector: { text: {} } },
      { name: "step", selector: { number: { mode: "box", step: "any" } } }, { name: "voltage", selector: { number: { mode: "box", min: 0, max: 400 } } },
      { name: "min", selector: { number: { mode: "box", step: "any" } } }, { name: "max", selector: { number: { mode: "box", step: "any" } } }] },
    { name: "presets", selector: { text: {} } }, { type: "grid", name: "", schema: [{ name: "confirm", selector: { text: {} } }, { name: "sub", selector: { text: {} } }] },
    { name: "readonly", selector: { boolean: {} } }] }];
const XCE_SLOT = [{ type: "grid", name: "", schema: [{ name: "name", selector: { text: {} } }, { name: "start", selector: xceE("input_datetime") }, { name: "end", selector: xceE("input_datetime") }] }];
const XCE_CAR = [{ type: "grid", name: "", schema: [{ name: "name", selector: { text: {} } }, { name: "soc", selector: xceE("sensor") }, { name: "range", selector: xceE("sensor") },
  { name: "charging", selector: xceE() }, { name: "plug", selector: xceE() }, { name: "time_left", selector: xceE("sensor") }] }];
const XCE_OPT = ["state_entity", "unit", "step", "voltage", "min", "max", "presets", "confirm", "sub", "readonly"];
/* modèle interne : { head: {...}, sections: [{ title, toggle, controls: [...], slots: [...] }], cars: [...] } */
function xceIn(v, kind) {
  v = v || {}; const head = {}, M = { head, sections: [], cars: (Array.isArray(v.cars) ? v.cars : []).map((c) => Object.assign({}, c)) };
  ["name", "status_entity", "power_entity", "state_entity"].forEach((k) => { if (v[k]) head[k] = v[k]; });
  if (kind === "charger") { head.info = (Array.isArray(v.info) ? v.info : []).map((x) => (typeof x === "string" ? x : x.entity)).filter(Boolean); M.infoOld = (Array.isArray(v.info) ? v.info : []).filter((x) => x && typeof x === "object"); M.status_map = v.status_map; M.charging_min = v.charging_min; }
  const ctl = (a) => (Array.isArray(a) ? a : []).map((x) => (typeof x === "string" ? { entity: x } : Object.assign({}, x)));
  if (Array.isArray(v.controls) && v.controls.length) M.sections.push({ title: "", toggle: "", controls: ctl(v.controls), slots: [] });
  (Array.isArray(v.sections) ? v.sections : []).forEach((s) => M.sections.push({ title: s.title || "", toggle: s.toggle || "", controls: ctl(s.controls), slots: (Array.isArray(s.slots) ? s.slots : []).map((x) => Object.assign({}, x)) }));
  M.keep = {}; Object.keys(v).forEach((k) => { if (["name", "status_entity", "power_entity", "state_entity", "info", "controls", "sections", "cars", "status_map", "charging_min"].indexOf(k) < 0) M.keep[k] = v[k]; });
  return M;
}
function xceOut(M, kind) {
  const o = Object.assign({}, M.keep || {}), h = M.head || {};
  ["name", "status_entity", "power_entity", "state_entity"].forEach((k) => { if (h[k]) o[k] = h[k]; });
  if (kind === "charger") {
    if (Array.isArray(h.info) && h.info.length) o.info = h.info.map((e) => Object.assign({ entity: e }, (M.infoOld || []).find((x) => x.entity === e) || {}));
    if (M.status_map) o.status_map = M.status_map; if (M.charging_min) o.charging_min = M.charging_min;
  }
  const clean = (x) => { const r = {}; Object.keys(x).forEach((k) => { const v = x[k]; if (v === "" || v == null || v === false || (Array.isArray(v) && !v.length)) return; r[k] = v; }); return r; };
  const S = M.sections.map((s) => { const r = clean({ title: s.title, toggle: s.toggle, controls: s.controls.map(clean).filter((x) => x.entity), slots: s.slots.map(clean).filter((x) => x.start || x.end) }); return r; })
    .filter((s) => (s.controls && s.controls.length) || (s.slots && s.slots.length) || s.toggle);
  if (S.length === 1 && !S[0].title && !S[0].toggle && !S[0].slots && kind === "water_heater") o.controls = S[0].controls;
  else if (S.length) o.sections = S;
  const C = M.cars.map(clean).filter((c) => c.soc || c.range || c.name); if (C.length) o.cars = C;
  return Object.keys(o).length ? o : null;
}
class XcPanelEditor extends HTMLElement {
  set hass(h) { this._h = h; this.querySelectorAll("ha-form").forEach((f) => { f.hass = h; }); }
  setup(kind, value, onChange) { this._k = kind; this._M = xceIn(value, kind); this._cb = onChange; this._draw(); }
  _emit() { if (this._cb) this._cb(xceOut(this._M, this._k)); }
  _form(schema, data, set) {
    const f = document.createElement("ha-form"); f.hass = this._h; f.schema = schema; f.data = data;
    f.computeLabel = (s) => XCE_L[s.name] || s.title || s.name; f.computeHelper = (s) => XCE_H[s.name] || "";
    f.addEventListener("value-changed", (e) => { e.stopPropagation(); f.data = e.detail.value; set(e.detail.value); this._emit(); });
    return f;
  }
  _btns(list, i, redraw) {
    const d = document.createElement("div"); d.className = "xce-b";
    [["↑", () => { if (i > 0) { const t = list[i - 1]; list[i - 1] = list[i]; list[i] = t; } }], ["↓", () => { if (i < list.length - 1) { const t = list[i + 1]; list[i + 1] = list[i]; list[i] = t; } }], ["✕", () => list.splice(i, 1)]]
      .forEach(([t, fn]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.title = t === "✕" ? "Supprimer" : "Déplacer"; b.onclick = () => { fn(); this._emit(); redraw(); }; d.appendChild(b); });
    return d;
  }
  _add(label, fn) { const b = document.createElement("button"); b.type = "button"; b.className = "xce-add"; b.textContent = "+ " + label; b.onclick = () => { fn(); this._emit(); this._draw(); }; return b; }
  _draw() {
    const M = this._M, k = this._k; this.innerHTML = "";
    const st = document.createElement("style");
    st.textContent = ".xce-box{border:1px solid var(--divider-color,#444);border-radius:10px;padding:8px 10px;margin:8px 0}.xce-box.sec{background:rgba(127,127,127,.06)}"
      + ".xce-row{display:flex;gap:6px;align-items:flex-start;border-top:1px dashed var(--divider-color,#444);padding-top:6px;margin-top:6px}.xce-row>ha-form{flex:1;min-width:0}"
      + ".xce-b{display:flex;gap:4px;flex:none;padding-top:6px}.xce-b button,.xce-add{cursor:pointer;border:1px solid var(--divider-color,#555);background:var(--secondary-background-color,#2a2a2a);color:var(--primary-text-color);border-radius:8px;padding:4px 9px;font:inherit}"
      + ".xce-add{margin:6px 6px 0 0}.xce-t{font-weight:600;margin:6px 0 2px;display:flex;justify-content:space-between;align-items:center}.xce-n{font-size:12px;color:var(--secondary-text-color);margin:2px 0 6px}";
    this.appendChild(st);
    const headS = k === "charger" ? [{ name: "name", selector: { text: {} } }, { type: "grid", name: "", schema: [{ name: "status_entity", selector: xceE() }, { name: "power_entity", selector: xceE("sensor") }] }, { name: "info", selector: { entity: { multiple: true } } }]
      : k === "pool" ? [{ type: "grid", name: "", schema: [{ name: "name", selector: { text: {} } }, { name: "state_entity", selector: xceE() }] }] : [{ name: "name", selector: { text: {} } }];
    const hl = (s) => s.name === "state_entity" && k === "pool" ? XCE_L.state_entity_p : XCE_L[s.name] || s.name;
    if (k !== "water_heater") { const hf = this._form(headS, M.head, (v) => { M.head = v; }); hf.computeLabel = hl; this.appendChild(hf); }
    const n = document.createElement("div"); n.className = "xce-n";
    n.textContent = "Chaque commande s'adapte à son entité : script = bouton Lancer, interrupteur = bascule, nombre = − / +, liste = boutons, input_datetime = heure, timer = temps restant.";
    this.appendChild(n);
    M.sections.forEach((s, si) => {
      const box = document.createElement("div"); box.className = "xce-box sec";
      const t = document.createElement("div"); t.className = "xce-t"; t.textContent = "Rubrique " + (si + 1) + (s.title ? " · " + s.title : ""); t.appendChild(this._btns(M.sections, si, () => this._draw())); box.appendChild(t);
      box.appendChild(this._form([{ type: "grid", name: "", schema: [{ name: "title", selector: { text: {} } }, { name: "toggle", selector: xceE() }] }], { title: s.title, toggle: s.toggle }, (v) => { s.title = v.title || ""; s.toggle = v.toggle || ""; }));
      s.controls.forEach((c, ci) => {
        const r = document.createElement("div"); r.className = "xce-row";
        const data = { entity: c.entity || "", name: c.name || "", opt: {} };
        XCE_OPT.forEach((o) => { if (c[o] != null) data.opt[o] = o === "presets" ? (Array.isArray(c[o]) ? c[o].join(", ") : String(c[o])) : c[o]; });
        r.appendChild(this._form(XCE_CTL, data, (v) => {
          const keep = {}; Object.keys(c).forEach((x) => { if (x !== "entity" && x !== "name" && XCE_OPT.indexOf(x) < 0) keep[x] = c[x]; });
          Object.keys(c).forEach((x) => delete c[x]); Object.assign(c, keep, { entity: v.entity || "", name: v.name || "" });
          const op = v.opt || {}; XCE_OPT.forEach((o) => { const val = op[o]; if (val === "" || val == null || val === false) return;
            c[o] = o === "presets" ? String(val).split(/[,;\s]+/).map(Number).filter((x) => isFinite(x)) : val; });
          if (Array.isArray(c.presets) && !c.presets.length) delete c.presets;
        }));
        r.appendChild(this._btns(s.controls, ci, () => this._draw())); box.appendChild(r);
      });
      s.slots.forEach((sl, li) => {
        const r = document.createElement("div"); r.className = "xce-row";
        r.appendChild(this._form(XCE_SLOT, { name: sl.name || "", start: sl.start || "", end: sl.end || "" }, (v) => { Object.assign(sl, { name: v.name || "", start: v.start || "", end: v.end || "" }); }));
        r.appendChild(this._btns(s.slots, li, () => this._draw())); box.appendChild(r);
      });
      box.appendChild(this._add("Commande", () => s.controls.push({ entity: "" })));
      box.appendChild(this._add("Plage horaire", () => s.slots.push({ name: "", start: "", end: "" })));
      this.appendChild(box);
    });
    this.appendChild(this._add("Rubrique", () => M.sections.push({ title: "", toggle: "", controls: [{ entity: "" }], slots: [] })));
    if (k === "charger") {
      const t = document.createElement("div"); t.className = "xce-t"; t.textContent = "Voitures"; this.appendChild(t);
      M.cars.forEach((c, i) => { const r = document.createElement("div"); r.className = "xce-row";
        r.appendChild(this._form(XCE_CAR, Object.assign({}, c), (v) => { Object.keys(c).forEach((x) => delete c[x]); Object.assign(c, v); }));
        r.appendChild(this._btns(M.cars, i, () => this._draw())); this.appendChild(r); });
      this.appendChild(this._add("Voiture", () => M.cars.push({ name: "" })));
    }
  }
}
if (!customElements.get("xc-panel-editor")) customElements.define("xc-panel-editor", XcPanelEditor);
const XC_PANELS = [["battery_panel", "Batteries : réglages (mode, puissances, seuils, planning)", "mdi:battery-sync"], ["water_heater", "Chauffe-eau : commandes (scripts, forçage)", "mdi:water-boiler"], ["pool", "Piscine", "mdi:pool"]];
/* fabrique un éditeur pour une clé de la configuration ; get() lit la config courante, put(valeur) l'écrit */
function xcEditorFor(hass, key, get, put) {
  const ed = document.createElement("xc-panel-editor"); ed.hass = hass;
  const cur = get() || {};
  const val = key === "water_heater" ? { name: cur.panel_name, controls: cur.controls, sections: cur.sections } : cur;
  ed.setup(key, val, (v) => {
    if (key === "water_heater") { const w = Object.assign({}, get() || {}); delete w.controls; delete w.sections; if (v) { if (v.controls) w.controls = v.controls; if (v.sections) w.sections = v.sections; } put(Object.keys(w).length ? w : null); }
    else put(v);
  });
  return ed;
}

class BiwaireMaisonCardEditor extends HTMLElement {
  connectedCallback() { if (!this._pd) { this._pd = e => { const c = Object.assign({}, this._cfg); if (e.detail) c.flow_places = e.detail; else delete c.flow_places; this._cfg = c; this._mine = true; this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: c }, bubbles: true, composed: true })); }; window.addEventListener('bmm-place-done', this._pd); } }
  disconnectedCallback() { if (this._pd) { window.removeEventListener('bmm-place-done', this._pd); this._pd = null; } }
  setConfig(c) { const ext = !this._mine; this._mine = false; this._cfg = c; if (ext && this._xw) { this._xw.remove(); this._xw = null; } this._render(); }
  set hass(h) { this._h = h; if (this._f) { this._f.hass = h; this.querySelectorAll('xc-panel-editor').forEach(e => { e.hass = h; }); } else this._render(); }
  _xce() {
    if (this._xw || !this._h) return; const w = this._xw = document.createElement('div');
    const t = document.createElement('div'); t.style.cssText = 'margin:18px 0 4px;font-weight:600'; t.textContent = 'Commandes dans les fenêtres (toucher une tuile)'; w.appendChild(t);
    XC_PANELS.forEach(([key, title]) => {
      const p = document.createElement('ha-expansion-panel'); p.outlined = true; p.header = title; p.style.cssText = 'display:block;margin-top:8px';
      const ed = xcEditorFor(this._h, key, () => this._cfg[key], v => { const c = Object.assign({}, this._cfg); if (v) c[key] = v; else delete c[key]; this._cfg = c; this._mine = true;
        this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: c }, bubbles: true, composed: true })); });
      const box = document.createElement('div'); box.style.padding = '0 12px 12px'; box.appendChild(ed); p.appendChild(box); w.appendChild(p);
    });
    this.appendChild(w);
  }
  _render() {
    if (!this._h || !this._cfg) return;
    if (!this._f) {
      this._f = document.createElement('ha-form'); this._f.computeLabel = s => LBL[s.name] || s.title || s.name; this._f.computeHelper = s => HELP[s.name] || '';
      this._f.addEventListener('value-changed', e => { e.stopPropagation(); this._cfg = fromForm(e.detail.value, this._cfg.type, this._cfg); this._mine = true; this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: this._cfg }, bubbles: true, composed: true })); });
      const n = document.createElement('div'); n.style.cssText = 'padding:4px 0 12px;font-size:13px;color:var(--secondary-text-color)';
      n.textContent = 'Solaire, réseau, batteries Zendure ou Izypower, météo et Solcast sont détectés automatiquement. La photo suit la météo et l\'heure. Ajoutez si besoin le chauffe-eau, le chauffage et la photo de votre véhicule. Commandes du chauffe-eau et de la piscine : en YAML (water_heater.controls, pool), voir le README. Pour la borne de recharge, ajoute ta carte Borne dans « Cartes liées ».';
      this.append(n, this._f);
    }
    if (!this._pb) {
      const b = this._pb = document.createElement('div');
      b.innerHTML = '<button type="button" style="display:block;width:100%;box-sizing:border-box;margin-top:14px;padding:12px;border:0;border-radius:10px;background:#de7b19;color:#fff;font:600 14px inherit;cursor:pointer">📍 Placer les flux sur ma photo</button><div style="padding:6px 0 0;font-size:13px;color:var(--secondary-text-color)">Dans l\'aperçu : choisis un flux, touche l\'appareil sur ta photo puis les coudes vers la maison. « Terminer », puis enregistre la carte. Aussi possible sur le tableau de bord : appui long sur la photo.</div>';
      b.querySelector('button').addEventListener('click', () => window.dispatchEvent(new CustomEvent('bmm-place'))); this.insertBefore(b, this._f);
    }
    { const own = !!(this._cfg.images && Object.keys(this._cfg.images).length), bt = this._pb.querySelector('button'); bt.disabled = !own; bt.style.opacity = own ? 1 : .45; bt.style.cursor = own ? 'pointer' : 'default';
      this._pb.querySelector('div>div').textContent = own ? 'Dans l\'aperçu : choisis un flux, touche l\'appareil sur ta photo puis les coudes vers la maison. « Terminer », puis enregistre la carte. Aussi possible sur le tableau de bord : appui long sur la photo.'
        : 'Pour placer les flux, ajoute d\'abord ta photo plus bas, rubrique « Vos propres photos » (ex. /local/ma-maison.jpg).'; }
    this._f.hass = this._h; this._f.schema = SCHEMA; this._f.data = toForm(this._cfg); this._xce();
  }
}
customElements.define('biwaire-maison-card-editor', BiwaireMaisonCardEditor);
window.customCards = window.customCards || [];
window.customCards.push({ type: 'biwaire-maison-card', name: 'Biwaire Maison Card', description: 'La maison en photo selon la météo et l\'heure, flux d\'énergie animés, tuiles Solaire, Maison, Batteries, Réseau, une ou deux voitures, ECS, chauffage et jusqu\'à 8 batteries.', preview: false });
console.info('%c BIWAIRE-MAISON-CARD %c ' + VERSION + ' ', 'background:#f59e0b;color:#000;font-weight:700', 'background:#1a2436;color:#fff');
