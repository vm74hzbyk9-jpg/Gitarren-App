// Mikrofon öffnen und Tonhöhe erkennen (YIN-Verfahren)
const Audio_ = {
  async start() {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      });
    } catch (e) { ctx.close(); throw e; }
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1000;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 4096;
    ctx.createMediaStreamSource(stream).connect(filter).connect(analyser);
    const puffer = new Float32Array(analyser.fftSize);
    return {
      ctx,
      lesen() {
        analyser.getFloatTimeDomainData(puffer);
        let summe = 0;
        for (const x of puffer) summe += x * x;
        const pegel = Math.sqrt(summe / puffer.length);
        const freq = pegel < 0.004 ? null : Audio_.yin(puffer, ctx.sampleRate);
        return { pegel, freq };
      }
    };
  },

  yin(puffer, rate) {
    const maxTau = Math.floor(rate / 60);   // tiefster Ton: 60 Hz
    const minTau = Math.floor(rate / 500);  // höchster Ton: 500 Hz
    const fenster = puffer.length - maxTau;
    const d = new Float32Array(maxTau);
    d[0] = 1;
    let laufend = 0;
    for (let tau = 1; tau < maxTau; tau++) {
      let s = 0;
      for (let i = 0; i < fenster; i++) {
        const diff = puffer[i] - puffer[i + tau];
        s += diff * diff;
      }
      laufend += s;
      d[tau] = laufend ? (s * tau) / laufend : 1;
    }
    for (let tau = minTau; tau < maxTau - 1; tau++) {
      if (d[tau] < 0.15) {
        while (tau + 1 < maxTau - 1 && d[tau + 1] < d[tau]) tau++;
        const a = d[tau - 1], b = d[tau], c = d[tau + 1];
        const nenner = a - 2 * b + c;
        const versatz = nenner ? (a - c) / (2 * nenner) : 0;
        return rate / (tau + versatz);
      }
    }
    return null; // kein klarer Ton
  }
};
