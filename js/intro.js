/* Bintang di langit sampul */
(() => {
  const langit = document.getElementById("langit");
  for (let i = 0; i < 60; i++) {
    const b = document.createElement("i");
    const u = Math.random() < 0.12 ? 2.4 : 1.3;
    b.className = i % 3 ? "bintang diam" : "bintang";
    b.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 62}%;width:${u}px;height:${u}px;--d:${1.2 + Math.random() * 2.5}s;--t:-${Math.random() * 3}s`;
    langit.append(b);
  }
})();

/* Transisi: masuk ke pintu masjid → kilau putih → tulisan bergeser → isi undangan */
function mainkanPembuka(selesai) {
  const sampul = document.getElementById("sampul");
  const babak = document.getElementById("babak");
  const kilat = document.getElementById("kilat");
  const slide = [...babak.querySelectorAll(".slide")];
  const jadwal = [];
  const nanti = (ms, fn) => jadwal.push(setTimeout(fn, ms));
  let beres = false;

  function akhiri() {
    if (beres) return;
    beres = true;
    jadwal.forEach(clearTimeout);
    sampul.classList.add("pergi");
    kilat.classList.remove("nyala");
    babak.classList.add("pudar");
    selesai();
    setTimeout(() => (babak.hidden = true), 1100);
  }

  document.getElementById("buka").disabled = true;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return akhiri();

  sampul.classList.add("masuk");
  nanti(900, () => kilat.classList.add("nyala"));
  nanti(1600, () => {
    sampul.classList.add("pergi");
    babak.classList.remove("siaga");
    document.getElementById("lewati").onclick = akhiri;
  });
  nanti(1900, () => kilat.classList.remove("nyala"));
  const jeda = 3000;
  slide.forEach((s, i) => {
    nanti(2100 + i * jeda, () => {
      slide[i - 1]?.classList.replace("aktif", "lalu");
      s.classList.add("aktif");
    });
  });
  nanti(2100 + slide.length * jeda + 200, akhiri);
}
