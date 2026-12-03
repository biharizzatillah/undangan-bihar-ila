/* Musik: nasheed sebagai lagu utama, instrumen lembut saat tamu membaca kisah. */
const Musik = (() => {
  const nasheed = document.getElementById("audio");
  const instrumen = new Audio(CONFIG.instrumen);
  const tombol = document.getElementById("musik");
  instrumen.loop = true;
  nasheed.src = CONFIG.musik;
  let aktif = nasheed;
  const volume = new Map([[nasheed, 0.6], [instrumen, 0.45]]);

  // Pergantian halus. Di iPhone volume diatur tombol HP, jadi langsung berganti.
  function pudar(a, tujuan, sesudah) {
    clearInterval(a.pudar);
    const awal = a.volume;
    let n = 0;
    a.pudar = setInterval(() => {
      n += 1;
      a.volume = Math.min(1, Math.max(0, awal + ((tujuan - awal) * n) / 20));
      if (n >= 20) { clearInterval(a.pudar); sesudah?.(); }
    }, 60);
  }

  const tanda = () => {
    if (!aktif.paused) tombol.hidden = false;
    tombol.classList.toggle("main", !aktif.paused);
  };
  [nasheed, instrumen].forEach((a) => {
    a.volume = volume.get(a);
    a.onplaying = a.onpause = tanda;
  });

  // Putar otomatis; bila ditahan browser, mulai pada sentuhan pertama di mana pun
  const pemicu = ["pointerdown", "touchend", "keydown", "click"];
  const lepas = () => pemicu.forEach((p) => document.removeEventListener(p, coba, true));
  function coba(ev) {
    if (ev && tombol.contains(ev.target)) return;
    aktif.play().then(lepas).catch(() => {});
  }
  pemicu.forEach((p) => document.addEventListener(p, coba, true));
  coba();

  tombol.onclick = () => (aktif.paused ? aktif.play() : aktif.pause());

  return {
    // true = suasana membaca (instrumen), false = kembali ke nasheed
    baca(ya) {
      const tujuan = ya ? instrumen : nasheed;
      if (tujuan === aktif) return;
      const lama = aktif;
      const sedangMain = !lama.paused;
      aktif = tujuan;
      if (!sedangMain) return tanda(); // tamu sedang menjeda: tetap hening
      tujuan.volume = 0;
      tujuan.play().then(() => pudar(tujuan, volume.get(tujuan))).catch(() => {});
      pudar(lama, 0, () => { lama.pause(); lama.volume = volume.get(lama); });
    }
  };
})();
