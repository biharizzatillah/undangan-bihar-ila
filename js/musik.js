/* Musik: nasheed sepanjang undangan; volumenya mengecil saat tamu membaca kisah. */
const Musik = (() => {
  const nasheed = document.getElementById("audio");
  const tombol = document.getElementById("musik");
  nasheed.src = CONFIG.musik;

  const NORMAL = 0.6; // volume biasa
  const BACA = 0.12;  // volume saat membaca kisah: tetap terdengar, tidak mengganggu
  let target = NORMAL;
  nasheed.volume = NORMAL;

  // iPhone mengabaikan audio.volume, jadi volume diatur lewat Web Audio (GainNode).
  // Dibuat pada sentuhan pertama tamu, karena browser hanya mengizinkannya saat itu.
  let ctx = null, gain = null;
  function siapkanGain() {
    if (gain) return ctx.state === "suspended" && ctx.resume();
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      const sumber = ctx.createMediaElementSource(nasheed);
      gain = ctx.createGain();
      gain.gain.value = target;
      sumber.connect(gain).connect(ctx.destination);
      nasheed.volume = 1;
      ctx.resume();
    } catch { ctx = gain = null; }
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && ctx?.state === "suspended") ctx.resume();
  });

  // Pergantian volume yang halus (sekitar 1 detik)
  let pudar;
  function aturVolume(tujuan) {
    target = tujuan;
    if (gain) {
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
      gain.gain.setTargetAtTime(tujuan, ctx.currentTime, 0.3);
      return;
    }
    clearInterval(pudar);
    const awal = nasheed.volume;
    let n = 0;
    pudar = setInterval(() => {
      n += 1;
      nasheed.volume = Math.min(1, Math.max(0, awal + ((tujuan - awal) * n) / 20));
      if (n >= 20) clearInterval(pudar);
    }, 50);
  }

  const tanda = () => {
    if (!nasheed.paused) tombol.hidden = false;
    tombol.classList.toggle("main", !nasheed.paused);
  };
  nasheed.onplaying = nasheed.onpause = tanda;

  // Putar otomatis; bila ditahan browser, mulai pada sentuhan pertama di mana pun
  const pemicu = ["pointerdown", "touchend", "keydown", "click"];
  const lepas = () => pemicu.forEach((p) => document.removeEventListener(p, coba, true));
  function coba(ev) {
    if (ev) siapkanGain();
    if (ev && tombol.contains(ev.target)) return;
    nasheed.play().then(() => ev && lepas()).catch(() => {});
  }
  pemicu.forEach((p) => document.addEventListener(p, coba, true));
  coba();

  tombol.onclick = () => {
    siapkanGain();
    lepas(); // tamu sudah memilih sendiri: jangan diputar ulang oleh sentuhan lain
    nasheed.paused ? nasheed.play() : nasheed.pause();
  };

  return {
    // true = sedang membaca kisah (nasheed mengecil), false = kembali normal
    baca(ya) {
      const tujuan = ya ? BACA : NORMAL;
      if (tujuan !== target) aturVolume(tujuan);
    }
  };
})();
