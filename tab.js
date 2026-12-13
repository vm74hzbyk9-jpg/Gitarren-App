// Tab-Anzeige: lädt das Riff, lässt es im Tempo laufen, visuelles Metronom
(() => {
  const el = id => document.getElementById(id);
  const PX = 72;     // Pixel pro Schlag
  const LINIE = 90;  // Position der "Jetzt"-Linie (wie in style.css)
  const EINZAEHLER = 4;
  let riff, kacheln = [], pos = -EINZAEHLER, laeuft = false, vorher = 0, sperre = null;

  function zeichnen() {
    const spur = el("spur");
    spur.innerHTML = "";
    kacheln = [];
    // Zwei Durchläufe hintereinander, damit die Wiederholung nahtlos ist
    for (let lauf = 0; lauf < 2; lauf++) {
      const ab = lauf * riff.schlaege;
      for (let t = 0; t < riff.schlaege; t += 4) {
        const strich = document.createElement("i");
        strich.className = "takt" + (lauf ? " kopie" : "");
        strich.style.left = (ab + t) * PX - 20 + "px";
        spur.appendChild(strich);
      }
      riff.noten.forEach((n, i) => {
        const k = document.createElement("b");
        k.className = "note" + (lauf ? " kopie" : "");
        k.textContent = n.bund;
        k.style.left = (ab + n.zeit) * PX + "px";
        k.style.top = (n.saite - 0.5) * (100 / 6) + "%";
        spur.appendChild(k);
        if (!lauf) kacheln[i] = k;
      });
    }
  }

  function anzeigen() {
    el("spur").style.transform = `translateX(${LINIE - pos * PX}px)`;
    const schlag = Math.floor(pos);
    const imTakt = ((schlag % 4) + 4) % 4;
    [...el("metronom").children].forEach((p, i) => p.classList.toggle("an", laeuft && i === imTakt));
    el("zaehler").textContent = laeuft && pos < 0 ? imTakt + 1 : "";
    riff.noten.forEach((n, i) =>
      kacheln[i].classList.toggle("jetzt", laeuft && pos >= n.zeit && pos < n.zeit + n.dauer));
  }

  function takt(zeit) {
    if (!laeuft) return;
    pos += Math.max(0, zeit - vorher) * el("tempo").value / 60000;
    vorher = zeit;
    if (pos >= riff.schlaege) {
      if (el("wdh").checked) pos -= riff.schlaege;
      else return stopp();
    }
    anzeigen();
    requestAnimationFrame(takt);
  }

  async function starten() {
    laeuft = true;
    pos = -EINZAEHLER;
    vorher = performance.now();
    el("spiel").textContent = "Stopp";
    requestAnimationFrame(takt);
    try { sperre = await navigator.wakeLock?.request("screen"); } catch (e) {} // Bildschirm bleibt an
    if (!laeuft) sperre?.release();
  }

  function stopp() {
    laeuft = false;
    pos = -EINZAEHLER;
    sperre?.release();
    el("spiel").textContent = "Start";
    if (riff) anzeigen();
  }

  function ansicht(name) {
    if (name !== "riff") stopp();
    for (const n of ["stimmen", "riff"]) {
      el("ansicht-" + n).hidden = n !== name;
      el("nav-" + n).classList.toggle("gewaehlt", n === name);
    }
  }

  el("nav-stimmen").onclick = () => ansicht("stimmen");
  el("nav-riff").onclick = () => ansicht("riff");
  el("spiel").onclick = () => laeuft ? stopp() : starten();
  el("tempo").oninput = () => el("bpm").textContent = el("tempo").value;
  el("wdh").onchange = () => el("spur").classList.toggle("einmal", !el("wdh").checked);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopp(); });

  fetch("riffs.json", { cache: "no-cache" })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(daten => {
      riff = daten.riffs[0];
      el("titel").textContent = riff.titel;
      el("tempo").value = riff.bpm;
      el("bpm").textContent = riff.bpm;
      zeichnen();
      anzeigen();
      el("spiel").disabled = false;
    })
    .catch(e => el("titel").textContent = "riffs.json konnte nicht geladen werden (" + e.message + ")");

  // Anschluss für Teil 2 (Bewertung)
  window.Tab = {
    get riff() { return riff; },
    get position() { return pos; },          // in Schlägen, negativ = Einzähler
    get laeuft() { return laeuft; },
    markiere(i, klasse) { kacheln[i].classList.add(klasse); }
  };
})();
