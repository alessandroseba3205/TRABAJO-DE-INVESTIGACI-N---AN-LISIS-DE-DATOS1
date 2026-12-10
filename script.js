// Construye la página a partir de datos.js. Las figuras se dibujan con SVG desde aquí.
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// ---------- Ayudas para dibujar SVG ----------
const ACC = "var(--acento)";
const svg = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}" role="img">${inner}</svg>`;
const T = (x, y, txt, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 14}" text-anchor="${o.a || "middle"}"${o.b ? ' font-weight="700"' : ""} fill="${o.c || "currentColor"}"${o.mono ? ' font-family="ui-monospace,Consolas,monospace"' : ""}>${txt}</text>`;
const R = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 8}" fill="${o.f || ACC}" fill-opacity="${o.op ?? 1}"/>`;
const box = (x, y, w, h, txt, op = 1, fs = 14) => R(x, y, w, h, { op }) + T(x + w / 2, y + h / 2 + fs / 3, txt, { fs, b: 1, c: "#fff" });
const line = (x1, y1, x2, y2, op = .4, extra = "") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-opacity="${op}" ${extra}/>`;
function arrow(x1, y1, x2, y2) {
  const a = Math.atan2(y2 - y1, x2 - x1), s = 10;
  const p = [[x2, y2], [x2 - s * Math.cos(a - .4), y2 - s * Math.sin(a - .4)], [x2 - s * Math.cos(a + .4), y2 - s * Math.sin(a + .4)]];
  return line(x1, y1, x2, y2, .6, 'stroke-width="2"') + `<polygon points="${p.map(q => q.join(",")).join(" ")}" fill="currentColor" fill-opacity=".6"/>`;
}
function ejes(x, y, w, h, max, ticks = 4) {
  let o = line(x, y + h, x + w, y + h) + line(x, y, x, y + h);
  for (let k = 0; k <= ticks; k++) { const yy = y + h - h * k / ticks; o += (k ? line(x, yy, x + w, yy, .1) : "") + T(x - 8, yy + 4, Math.round(max * k / ticks), { fs: 11, a: "end" }); }
  return o;
}
function barras(x, y, w, h, labels, vals, max, ops) {
  let o = ejes(x, y, w, h, max); const bw = w / vals.length;
  vals.forEach((v, i) => { const bh = h * v / max; o += R(x + bw * i + bw * .15, y + h - bh, bw * .7, bh, { rx: 3, op: ops ? ops[i] : 1 }) + T(x + bw * i + bw / 2, y + h + 18, labels[i], { fs: 12 }); });
  return o;
}
function lineas(x, y, w, h, labels, vals, min, max) {
  let o = ejes(x, y, w, h, max), bw = w / vals.length, pts = [];
  vals.forEach((v, i) => { pts.push([x + bw * i + bw / 2, y + h - h * (v - 0) / max]); o += T(x + bw * i + bw / 2, y + h + 18, labels[i], { fs: 12 }); });
  o += `<polyline points="${pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="${ACC}" stroke-width="3"/>`;
  pts.forEach(p => o += `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${ACC}"/>`);
  return o;
}
function sector(cx, cy, r, r0, a0, a1, op) {
  const P = (rr, a) => [cx + rr * Math.cos(a), cy + rr * Math.sin(a)], big = a1 - a0 > Math.PI ? 1 : 0;
  const [x0, y0] = P(r, a0), [x1, y1] = P(r, a1), [x2, y2] = P(r0, a1), [x3, y3] = P(r0, a0);
  const d = r0 ? `M${x0},${y0} A${r},${r} 0 ${big} 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 ${big} 0 ${x3},${y3} Z` : `M${cx},${cy} L${x0},${y0} A${r},${r} 0 ${big} 1 ${x1},${y1} Z`;
  return `<path d="${d}" fill="${ACC}" fill-opacity="${op}" stroke="var(--card)" stroke-width="2"/>`;
}
function torta(cx, cy, r, r0, vals, labels, pct) {
  const tot = vals.reduce((a, b) => a + b, 0), ops = [1, .65, .38, .2]; let a = -Math.PI / 2, o = "";
  vals.forEach((v, i) => {
    const da = v / tot * Math.PI * 2; o += sector(cx, cy, r, r0, a, a + da, ops[i] ?? .2);
    const m = a + da / 2, rr = r + 22; o += T(cx + Math.cos(m) * rr, cy + Math.sin(m) * rr + 4, labels[i] + (pct ? ` ${Math.round(v / tot * 100)}%` : ""), { fs: 12 }); a += da;
  });
  return o;
}
function cajas(x, y, w, h, min, max, datos, labels) {
  let o = ejes(x, y, w, h, 0).replace(/<text[^>]*>0<\/text>/, "");
  const Y = v => y + h - h * (v - min) / (max - min), bw = w / datos.length;
  for (let k = 0; k <= 4; k++) { const v = min + (max - min) * k / 4; o += T(x - 8, Y(v) + 4, Math.round(v), { fs: 11, a: "end" }); }
  datos.forEach((d, i) => {
    const cx = x + bw * i + bw / 2, bwid = bw * .4;
    o += line(cx, Y(d.lo), cx, Y(d.hi), .7) + line(cx - 12, Y(d.lo), cx + 12, Y(d.lo), .7) + line(cx - 12, Y(d.hi), cx + 12, Y(d.hi), .7);
    o += R(cx - bwid / 2, Y(d.q3), bwid, Y(d.q1) - Y(d.q3), { rx: 2, op: .55 }) + line(cx - bwid / 2, Y(d.med), cx + bwid / 2, Y(d.med), 1, 'stroke-width="2.5"');
    (d.out || []).forEach(v => o += `<circle cx="${cx}" cy="${Y(v)}" r="4" fill="#d6453d"/>`);
    o += T(cx, y + h + 18, labels[i], { fs: 12 });
  });
  return o;
}
const meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun"];

// ---------- Figuras (las mismas del PDF, ahora dibujadas por el código) ----------
const FIG = {};

FIG.fig1 = c => {
  let s = T(220, 22, "De dato a conocimiento", { fs: 16, b: 1 });
  s += box(20, 45, 400, 62, "DATO:  1000", 1, 15) + box(20, 140, 400, 62, "INFORMACIÓN:  ventas de enero = S/ 1000", .8, 15) + box(20, 235, 400, 62, "CONOCIMIENTO:  hay que reforzar febrero", .62, 15);
  s += arrow(220, 107, 220, 138) + arrow(220, 202, 220, 233);
  s += T(740, 22, "Flujo de calcular_total(monto, moneda)", { fs: 16, b: 1 });
  s += R(480, 60, 110, 50, { f: "#666" }) + T(535, 90, "Inicio", { fs: 14, b: 1, c: "#fff" });
  s += box(640, 60, 180, 50, "¿moneda == USD?", 1, 14) + box(860, 60, 130, 50, "monto × 3.75", .8, 14);
  s += box(640, 150, 180, 50, "igv = monto × 0.18", .8, 14) + box(640, 240, 180, 50, "return monto + igv", 1, 14);
  s += arrow(590, 85, 640, 85) + arrow(820, 85, 860, 85) + arrow(925, 110, 822, 170) + arrow(730, 110, 730, 150) + arrow(730, 200, 730, 240);
  s += T(840, 76, "sí", { fs: 13 }) + T(745, 132, "no", { fs: 13, a: "start" });
  c.innerHTML = svg(1000, 310, s);
};

FIG.fig2 = c => {
  const t = [["int", "1000", "enteros"], ["float", "1500.75", "decimales"], ["str", '"María"', "texto"], ["bool", "True", "verdadero / falso"], ["list", "[10, 20, 30]", "colección"]];
  c.innerHTML = `<div class="tipos">${t.map(([a, b, d]) => `<div class="tipo"><code>${a}</code><b>${esc(b)}</b><span>${d}</span></div>`).join("")}</div>`;
};

FIG.fig3 = c => {
  const cols = ["Producto", "Marca", "Cantidad", "Precio"];
  const antes = [["Laptop", "HP", "5", "2500"], ["Mouse", "Logitech", "NaN", "50"], ["Teclado", "Logitech", "8", "90"], ["Laptop", "HP", "5", "2500"], ["Monitor", "Dell", "3", "900"]];
  const desp = [["Laptop", "HP", "5", "2500"], ["Mouse", "Logitech", "0", "50"], ["Teclado", "Logitech", "8", "90"], ["Monitor", "Dell", "3", "900"]];
  const tabla = (f, mal) => `<div class="tabla-wrap"><table><tr>${cols.map(x => `<th>${x}</th>`).join("")}</tr>${f.map((r, i) => `<tr class="${mal && mal.includes(i) ? "malo" : ""}">${r.map(v => `<td>${v}</td>`).join("")}</tr>`).join("")}</table></div>`;
  const grafico = svg(300, 250, T(150, 18, 'groupby("Marca")["Ingreso"].sum()', { fs: 12, b: 1 }) + barras(55, 35, 225, 170, ["HP", "Dell", "Logitech"], [12500, 2700, 720], 16000, [1, .65, .4]) +
    T(55 + 37.5, 35 + 170 - 170 * 12500 / 16000 - 6, "12,500", { fs: 11 }) + T(55 + 112.5, 35 + 170 - 170 * 2700 / 16000 - 6, "2,700", { fs: 11 }) + T(55 + 187.5, 35 + 170 - 170 * 720 / 16000 - 6, "720", { fs: 11 }));
  c.innerHTML = `<div class="tres"><div><h4>Antes: con nulo y duplicado</h4>${tabla(antes, [1, 3])}</div><div><h4>Después: fillna(0) + drop_duplicates()</h4>${tabla(desp)}</div><div>${grafico}</div></div>`;
};

FIG.fig4 = c => {
  const o = [100, 200, 300, 400];
  c.innerHTML = `<p class="mono"><b>np.array([100, 200, 300, 400]) * 1.18</b> → una sola operación, sin bucle</p>
    <div class="num-fila"><div class="num-grupo">${o.map(v => `<div class="num">${v}</div>`).join("")}</div>
    <button class="btn" id="aplica">× 1.18</button>
    <div class="num-grupo">${o.map((v, i) => `<div class="num res" id="r${i}">?</div>`).join("")}</div></div>
    <p class="ayuda">Valores originales → valores con IGV (resultado)</p>`;
  let hecho = false;
  $("#aplica", c).onclick = () => { hecho = !hecho; o.forEach((v, i) => { const e = $("#r" + i, c); e.textContent = hecho ? Math.round(v * 1.18) : "?"; e.classList.toggle("on", hecho); }); $("#aplica", c).textContent = hecho ? "Reiniciar" : "× 1.18"; };
};

FIG.fig5 = c => {
  const cajasD = [{ lo: 6, q1: 9, med: 9.6, q3: 11, hi: 14, out: [4.3, 5, 16.7] }, { lo: 7.5, q1: 12.3, med: 15, q3: 16.8, hi: 19.7 }, { lo: 9.7, q1: 11.4, med: 12, q3: 12.7, hi: 14.5, out: [7, 18] }];
  let s = T(260, 22, "plt.bar → comparar", { fs: 15, b: 1 }) + barras(60, 40, 400, 190, meses, [12, 19, 14, 25, 22, 30], 35);
  s += T(760, 22, "plt.plot → tendencia", { fs: 15, b: 1 }) + lineas(560, 40, 400, 190, meses, [12, 19, 14, 25, 22, 30], 0, 35);
  s += T(260, 312, "plt.pie → partes del total", { fs: 15, b: 1 }) + torta(260, 420, 80, 0, [45, 30, 25], ["Laptops", "Monitores", "Mouse"], true);
  s += T(760, 312, "boxplot → valores atípicos", { fs: 15, b: 1 }) + cajas(560, 335, 400, 180, 4, 21, cajasD, ["A", "B", "C"]);
  c.innerHTML = svg(1000, 540, s);
};

FIG.fig6 = c => {
  const k = [["Ventas totales", "S/ 22 450"], ["Producto líder", "Laptops"], ["Clientes únicos", "148"], ["Margen", "31 %"]];
  let s = T(30, 24, "Ventas por mes", { fs: 15, b: 1, a: "start" }) + lineas(60, 40, 400, 190, meses, [3200, 4100, 3600, 4800, 3900, 2850], 0, 5000);
  s += T(520, 24, "Por producto", { fs: 15, b: 1, a: "start" });
  [["Laptops", 12000, 1], ["Monitores", 7000, .65], ["Mouse", 3450, .38]].forEach(([n, v, op], i) => { const y = 55 + i * 55; s += T(515, y + 22, n, { fs: 12, a: "end" }) + R(525, y, 200 * v / 12000, 34, { rx: 3, op }) + T(530 + 200 * v / 12000, y + 22, v.toLocaleString("es-PE"), { fs: 11, a: "start" }); });
  s += T(780, 24, "Por sucursal", { fs: 15, b: 1, a: "start" }) + torta(860, 135, 70, 38, [46, 30, 24], ["Lima", "Cusco", "Piura"], false);
  c.innerHTML = `<div class="dash"><div class="dash-top"><b>Dashboard de ventas (maqueta)</b><span class="filtro">Filtro: Todas ▾</span></div>
    <div class="kpis">${k.map(([a, b]) => `<div class="kpi"><span>${a}</span><b>${b}</b></div>`).join("")}</div>${svg(1000, 260, s)}</div>`;
};

FIG.fig7 = c => {
  const t = [["Python + Colab", "variables, if, for, def"], ["NumPy + Pandas", "limpiar y agrupar"], ["Matplotlib + Seaborn", "graficar y personalizar"], ["Looker Studio", "dashboards"]];
  let s = line(60, 110, 940, 110, .25, 'stroke-width="4"');
  t.forEach(([a, b], i) => {
    const x = 130 + i * 247, col = UNIDADES[i].color;
    s += `<circle cx="${x}" cy="110" r="26" fill="${col}"/>` + T(x, 118, i + 1, { fs: 22, b: 1, c: "#fff" }) + T(x, 62, a, { fs: 15, b: 1, c: col }) + T(x, 170, b, { fs: 13 });
    if (i < 3) s += arrow(x + 32, 110, x + 215, 110);
  });
  c.innerHTML = svg(1000, 210, s);
};

function figura(id) {
  const f = el("figure", "figura"), cont = el("div", "fig");
  f.appendChild(cont); f.appendChild(el("figcaption", "", FIGURAS[id]));
  FIG[id](cont);
  return f;
}

// ---------- Cabecera ----------
$("#autor").innerHTML = `${AUTOR}<br>Docente: ${DOCENTE} · ${CURSO} - ${SECCION}`;

// ---------- Pestañas ----------
const tabs = $("#tabs"), main = $("#contenido");
UNIDADES.forEach((u, i) => { const b = el("button", "tab", `Unidad ${u.id}`); b.onclick = () => mostrar(i); tabs.appendChild(b); });
const tabFin = el("button", "tab", "Resumen final"); tabFin.onclick = () => mostrar(4); tabs.appendChild(tabFin);

function banner(txt) { return el("h2", "banner", txt); }

function mostrar(i) {
  [...tabs.children].forEach((b, j) => b.classList.toggle("activa", i === j));
  main.innerHTML = "";
  const sec = el("section", "unidad");
  main.appendChild(sec);
  if (i === 4) { document.documentElement.style.setProperty("--acento", "#2a4fc4"); cierre(sec); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
  const u = UNIDADES[i];
  document.documentElement.style.setProperty("--acento", u.color);
  sec.appendChild(banner(`Unidad ${u.id} · ${u.titulo}`));
  sec.appendChild(el("p", "resumen", u.intro));
  u.arriba.forEach(id => sec.appendChild(figura(id)));

  sec.appendChild(el("h3", "", "Conceptos clave"));
  const grid = el("div", "tarjetas");
  u.conceptos.forEach(([t, d]) => {
    const f = el("div", "flip", `<div class="flip-in"><div class="cara frente">${t}</div><div class="cara dorso">${esc(d)}</div></div>`);
    f.onclick = () => f.classList.toggle("volteada");
    grid.appendChild(f);
  });
  sec.appendChild(grid);
  sec.appendChild(el("p", "ayuda", "Toca una tarjeta para ver la explicación."));

  sec.appendChild(el("h3", "", "Herramientas"));
  const h = el("div", "herramientas"); u.herramientas.forEach(t => h.appendChild(el("span", "chip", t))); sec.appendChild(h);

  if (u.pasos) {
    sec.appendChild(el("h3", "", "Pasos para armar un dashboard"));
    const ol = el("ol", "pasos"); u.pasos.forEach(p => ol.appendChild(el("li", "", p))); sec.appendChild(ol);
  }
  sec.appendChild(el("h3", "", "Ejemplo de aplicación"));
  if (u.codigoNota) sec.appendChild(el("p", "", u.codigoNota));
  sec.appendChild(el("pre", "", `<code>${esc(u.codigo)}</code>`));
  sec.appendChild(el("p", "resultado", `<b>Resultado:</b> ${u.resultado}`));
  u.abajo.forEach(id => sec.appendChild(figura(id)));

  sec.appendChild(el("h3", "", "Pruébalo"));
  const d = el("div", "demo"); sec.appendChild(d); DEMOS[u.demo](d);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function cierre(sec) {
  sec.appendChild(banner("Resumen final y conclusión"));
  sec.appendChild(figura("fig7"));
  sec.appendChild(el("div", "tabla-wrap", `<table class="res-tabla"><tr><th>Unidad</th><th>Tema</th><th>Herramientas</th><th>Para qué sirve</th></tr>${RESUMEN_TABLA.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</table>`));
  sec.appendChild(el("h3", "", "Conclusión personal"));
  sec.appendChild(el("p", "", CONCLUSION));
  sec.appendChild(el("h3", "", "Fuentes"));
  sec.appendChild(el("p", "resumen", FUENTES));
  sec.appendChild(el("a", "boton", "Ver el resumen en PDF")).href = "resumen-curso.pdf";
}

// ---------- Demos ----------
const DEMOS = {};

// Unidad 1: función con if
DEMOS.igv = d => {
  d.innerHTML = `<div class="demo-fila">
    <label>Monto: <input id="m" type="number" value="1000" min="0" style="width:100px"></label>
    <label>Moneda: <select id="mo"><option value="PEN">Soles</option><option value="USD">Dólares</option></select></label>
    <button class="btn" id="go">Ejecutar</button></div>
    <div class="salida" id="out"></div>`;
  const run = () => {
    let m = parseFloat($("#m").value) || 0;
    const usd = $("#mo").value === "USD";
    if (usd) m *= 3.75;
    const total = m + m * 0.18;
    $("#out").textContent = `>>> calcular_total(${$("#m").value || 0}, "${$("#mo").value}")\n${total.toFixed(2)}`;
  };
  $("#go").onclick = run; run();
};

// Unidad 2: limpieza interactiva
DEMOS.pandas = d => {
  const base = [
    { Producto: "Laptop", Marca: "HP", Cantidad: 5, Precio: 2500 },
    { Producto: "Mouse", Marca: "Logitech", Cantidad: null, Precio: 50 },
    { Producto: "Teclado", Marca: "Logitech", Cantidad: 8, Precio: 90 },
    { Producto: "Laptop", Marca: "HP", Cantidad: 5, Precio: 2500 },
    { Producto: "Monitor", Marca: "Dell", Cantidad: 3, Precio: 900 }
  ];
  let datos = base.map(f => ({ ...f }));
  d.innerHTML = `<div class="demo-fila">
    <button class="btn sec" data-a="fillna">fillna(0)</button>
    <button class="btn sec" data-a="dups">drop_duplicates()</button>
    <button class="btn sec" data-a="col">Crear columna Ingreso</button>
    <button class="btn sec" data-a="grp">groupby("Marca")</button>
    <button class="btn" data-a="reset">Reiniciar</button></div>
    <div class="tabla-wrap" id="tb"></div><p class="ayuda" id="msg"></p>`;
  const pintar = (rows, msg) => {
    const cols = Object.keys(rows[0]);
    $("#tb").innerHTML = "<table><tr>" + cols.map(c => `<th>${c}</th>`).join("") + "</tr>" +
      rows.map(r => "<tr>" + cols.map(c => r[c] === null ? `<td class="nulo">NaN</td>` : `<td>${r[c]}</td>`).join("") + "</tr>").join("") + "</table>";
    $("#msg").textContent = msg || "Hay un valor nulo (NaN) y una fila repetida. Prueba los botones.";
  };
  d.querySelectorAll("button").forEach(b => b.onclick = () => {
    const a = b.dataset.a;
    if (a === "reset") { datos = base.map(f => ({ ...f })); pintar(datos); }
    if (a === "fillna") { datos.forEach(r => { if (r.Cantidad === null) r.Cantidad = 0; }); pintar(datos, "Los nulos de Cantidad ahora valen 0."); }
    if (a === "dups") { const v = new Set(); datos = datos.filter(r => { const k = JSON.stringify(r); if (v.has(k)) return false; v.add(k); return true; }); pintar(datos, "Se eliminó la fila duplicada."); }
    if (a === "col") { datos.forEach(r => r.Ingreso = r.Cantidad === null ? null : r.Cantidad * r.Precio); pintar(datos, 'df["Ingreso"] = df["Cantidad"] * df["Precio"]'); }
    if (a === "grp") {
      const s = {}; datos.forEach(r => s[r.Marca] = (s[r.Marca] || 0) + (r.Cantidad || 0));
      pintar(Object.entries(s).map(([Marca, Cantidad]) => ({ Marca, Cantidad })), "Cantidad total por marca.");
    }
  });
  pintar(datos);
};

// Unidad 3: gráficos dibujados en canvas
DEMOS.graficos = d => {
  const cats = ["Ene", "Feb", "Mar", "Abr", "May", "Jun"], vals = [12, 19, 14, 25, 22, 30];
  d.innerHTML = `<div class="demo-fila">
    <button class="btn sec" data-t="bar">plt.bar</button>
    <button class="btn sec" data-t="line">plt.plot</button>
    <button class="btn sec" data-t="pie">plt.pie</button></div>
    <canvas id="cv" width="640" height="320"></canvas>
    <p class="ayuda">Ventas de ejemplo (miles de soles). Cambia el tipo de gráfico y mira cuál cuenta mejor la historia.</p>`;
  const cv = $("#cv"), c = cv.getContext("2d");
  const acento = () => getComputedStyle(document.documentElement).getPropertyValue("--acento").trim();
  const txt = () => getComputedStyle(document.body).color;
  function dibujar(t) {
    c.clearRect(0, 0, 640, 320); c.font = "13px system-ui"; c.fillStyle = txt(); c.strokeStyle = txt();
    const L = 50, B = 280, W = 560, H = 240, max = 35, paso = W / vals.length;
    if (t !== "pie") {
      c.globalAlpha = .2; for (let i = 0; i <= 5; i++) { const y = B - H * i / 5; c.beginPath(); c.moveTo(L, y); c.lineTo(L + W, y); c.stroke(); c.globalAlpha = 1; c.fillText(i * 7, 15, y + 4); c.globalAlpha = .2; } c.globalAlpha = 1;
      cats.forEach((n, i) => c.fillText(n, L + paso * i + paso / 2 - 10, B + 18));
    }
    c.fillStyle = acento();
    if (t === "bar") vals.forEach((v, i) => c.fillRect(L + paso * i + 12, B - H * v / max, paso - 24, H * v / max));
    if (t === "line") {
      c.strokeStyle = acento(); c.lineWidth = 3; c.beginPath();
      vals.forEach((v, i) => { const x = L + paso * i + paso / 2, y = B - H * v / max; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
      vals.forEach((v, i) => { c.beginPath(); c.arc(L + paso * i + paso / 2, B - H * v / max, 5, 0, 7); c.fill(); });
    }
    if (t === "pie") {
      const tot = vals.reduce((a, b) => a + b, 0); let ang = -Math.PI / 2;
      vals.forEach((v, i) => {
        const a = v / tot * Math.PI * 2; c.fillStyle = `hsl(${(i * 55 + 210) % 360},65%,55%)`;
        c.beginPath(); c.moveTo(320, 160); c.arc(320, 160, 130, ang, ang + a); c.fill();
        const m = ang + a / 2; c.fillStyle = "#fff"; c.fillText(cats[i], 320 + Math.cos(m) * 88 - 9, 160 + Math.sin(m) * 88 + 4); ang += a;
      });
    }
  }
  d.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { d.querySelectorAll("[data-t]").forEach(x => x.classList.remove("activo")); b.classList.add("activo"); dibujar(b.dataset.t); });
  d.querySelector('[data-t="bar"]').click();
};

// Unidad 4: mini dashboard con filtro
DEMOS.dashboard = d => {
  const ventas = [
    { suc: "Lima", prod: "Laptops", v: 5200 }, { suc: "Lima", prod: "Mouse", v: 800 }, { suc: "Lima", prod: "Monitores", v: 2900 },
    { suc: "Cusco", prod: "Laptops", v: 3100 }, { suc: "Cusco", prod: "Mouse", v: 450 }, { suc: "Cusco", prod: "Monitores", v: 1700 },
    { suc: "Piura", prod: "Laptops", v: 2400 }, { suc: "Piura", prod: "Mouse", v: 600 }, { suc: "Piura", prod: "Monitores", v: 1300 }
  ];
  d.innerHTML = `<div class="demo-fila"><label>Filtro sucursal: <select id="f"><option>Todas</option><option>Lima</option><option>Cusco</option><option>Piura</option></select></label></div>
    <div class="kpis" id="k"></div><div id="b"></div>`;
  const pintar = () => {
    const s = $("#f").value, f = ventas.filter(x => s === "Todas" || x.suc === s);
    const tot = f.reduce((a, x) => a + x.v, 0), por = {};
    f.forEach(x => por[x.prod] = (por[x.prod] || 0) + x.v);
    const mejor = Object.entries(por).sort((a, b) => b[1] - a[1])[0];
    $("#k").innerHTML = `<div class="kpi"><span>Ventas totales</span><b>S/ ${tot.toLocaleString("es-PE")}</b></div>
      <div class="kpi"><span>Producto líder</span><b>${mejor[0]}</b></div>
      <div class="kpi"><span>Registros</span><b>${f.length}</b></div>`;
    const mx = Math.max(...Object.values(por));
    $("#b").innerHTML = Object.entries(por).map(([n, v]) => `<div class="barra-fila"><span class="nom">${n}</span><div class="barra" style="width:${v / mx * 60}%"></div><span class="val">${v.toLocaleString("es-PE")}</span></div>`).join("");
  };
  $("#f").onchange = pintar; pintar();
};

mostrar(0);
