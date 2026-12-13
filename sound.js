// "Anhören": spielt das Riff mit einem nachgebildeten Gitarrenklang (Karplus-Strong)
(() => {
  const knopf = document.getElementById("hoeren");
  const start = document.getElementById("spiel");
  let ctx, an = false, zuletzt = -4;

  // Gezupfte Saite: kurzes Rauschen, das immer wieder geglättet wird
  function zupfen(freq, sekunden) {
    const rate = ctx.sampleRate, n = Math.round(rate / freq);
    const ton = ctx.createBuffer(1, Math.ceil(rate * sekunden), rate);
    const d = ton.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    for (let i = n; i < d.length; i++) d[i] = 0.498 * (d[i - n] + d[i - n + 1]);
    for (let i = 0; i < d.length; i++) {
      const ausklang = Math.min(1, (d.length - i) / (rate * 0.03));
      d[i] = Math.tanh(2.5 * d[i]) * 0.6 * ausklang; // leicht angezerrt
    }
    const quelle = ctx.createBufferSource();
    quelle.buffer = ton;
    quelle.connect(ctx.destination);
    quelle.start();
  }

  function pruefen() {
    if (!Tab.laeuft || !an) { // gestoppt
      an = false;
      knopf.textContent = "Anhören";
      if (navigator.audioSession) navigator.audioSession.type = "auto";
      return;
    }
    const pos = Tab.position, bpm = document.getElementById("tempo").value;
    if (pos < zuletzt) zuletzt = -1; // Wiederholung beginnt
    for (const note of Tab.riff.noten) {
      if (note.zeit > zuletzt && note.zeit <= pos)
        zupfen(82.41 * Math.pow(2, note.bund / 12), note.dauer * 60 / bpm); // nur tiefe E-Saite
    }
    zuletzt = pos;
    requestAnimationFrame(pruefen);
  }

  knopf.onclick = () => {
    if (Tab.laeuft) { start.click(); return; }
    if (!Tab.riff) return;
    // iPhone: Ton auch im Lautlos-Modus, ohne ein laufendes Mikrofon zu stören
    const mikro = document.getElementById("start").disabled;
    if (navigator.audioSession) navigator.audioSession.type = mikro ? "play-and-record" : "playback";
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    start.click();
    an = true;
    zuletzt = -4;
    knopf.textContent = "Anhören beenden";
    requestAnimationFrame(pruefen);
  };
  // "Start"/"Stopp" beendet auch das Vorspielen
  start.addEventListener("click", e => { if (e.isTrusted && an) { an = false; knopf.textContent = "Anhören"; } });
})();
