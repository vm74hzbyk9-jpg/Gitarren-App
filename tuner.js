// Oberfläche: Saiten, Nadel, Bewertung
const SAITEN = [ // von tief (6.) nach hoch (1.)
  { name: "E2", freq: 82.41 }, { name: "A2", freq: 110.0 }, { name: "D3", freq: 146.83 },
  { name: "G3", freq: 196.0 }, { name: "B3 (H)", freq: 246.94 }, { name: "E4", freq: 329.63 }
];
const NOTEN = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
const TOLERANZ = 5;    // Cent
const NOETIG = 8;      // Messungen in Folge (ca. 0,5 s)
const $ = id => document.getElementById(id);
const cent = (f, ziel) => 1200 * Math.log2(f / ziel);

let fest = null, werte = [], treffer = 0, letzte = null, stille = 0;
const fertig = new Set();

const knoepfe = SAITEN.map((s, i) => {
  const k = document.createElement("button");
  k.className = "saite";
  k.innerHTML = `<b>${s.name}</b><i style="height:${7 - i}px"></i><span></span>`;
  k.onclick = () => {
    fest = fest === i ? null : i;
    treffer = 0;
    knoepfe.forEach((x, j) => x.classList.toggle("fest", j === fest));
  };
  $("saiten").appendChild(k);
  return k;
});

function zeigeFortschritt() {
  knoepfe.forEach((k, i) => {
    k.classList.toggle("ok", fertig.has(i));
    k.querySelector("span").textContent = fertig.has(i) ? "✓" : "";
  });
  $("fortschritt").textContent = fertig.size === 6
    ? "Alle 6 Saiten gestimmt – Etappe 0 geschafft!"
    : `${fertig.size} von 6 Saiten gestimmt`;
}

function auswerten(freq) {
  if (!freq) {
    if (++stille > 8) { werte = []; treffer = 0; }
    return;
  }
  stille = 0;
  werte.push(freq);
  if (werte.length > 5) werte.shift();
  const f = [...werte].sort((a, b) => a - b)[Math.floor(werte.length / 2)];

  let i = fest;
  if (i === null) {
    i = 0;
    SAITEN.forEach((s, j) => {
      if (Math.abs(cent(f, s.freq)) < Math.abs(cent(f, SAITEN[i].freq))) i = j;
    });
  }
  if (i !== letzte) { treffer = 0; letzte = i; }

  const c = cent(f, SAITEN[i].freq);
  const midi = Math.round(69 + 12 * Math.log2(f / 440));
  $("note").textContent = NOTEN[midi % 12] + (Math.floor(midi / 12) - 1);
  $("nadel").style.left = 50 + Math.max(-50, Math.min(50, c)) + "%";
  $("details").textContent = `${f.toFixed(1)} Hz, Ziel ${SAITEN[i].freq} Hz, ${Math.round(c)} Cent`;
  knoepfe.forEach((k, j) => k.classList.toggle("aktiv", j === i));

  if (Math.abs(c) <= TOLERANZ) {
    $("hinweis").textContent = "Passt ✓";
    if (++treffer >= NOETIG) { fertig.add(i); zeigeFortschritt(); }
  } else {
    treffer = 0;
    $("hinweis").textContent = c < 0 ? "Zu tief – höher drehen" : "Zu hoch – tiefer drehen";
  }
}

$("start").onclick = async () => {
  $("start").disabled = true;
  try {
    const mikro = await Audio_.start();
    $("start").textContent = "Mikrofon läuft";
    $("hinweis").textContent = "Schlag eine Saite an.";
    setInterval(() => {
      if (mikro.ctx.state !== "running") mikro.ctx.resume();
      const { pegel, freq } = mikro.lesen();
      $("pegel").value = pegel;
      auswerten(freq);
    }, 60);
  } catch (e) {
    $("start").disabled = false;
    $("hinweis").textContent = "Kein Mikrofon: Erlaube den Zugriff in den Browser-Einstellungen und tippe erneut. (" + e.name + ")";
  }
};

$("reset").onclick = () => { fertig.clear(); treffer = 0; zeigeFortschritt(); };
