const $ = (s) => document.querySelector(s);
const el = (tag, teks, kelas) => {
  const e = document.createElement(tag);
  if (teks) e.textContent = teks;
  if (kelas) e.className = kelas;
  return e;
};
const isi = (s, t) => document.querySelectorAll(s).forEach((e) => (e.textContent = t));
const simpanLokal = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const bacaLokal = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

let jedaToast;
function toast(pesan) {
  const t = $("#toast");
  t.textContent = pesan;
  t.classList.add("tampil");
  clearTimeout(jedaToast);
  jedaToast = setTimeout(() => t.classList.remove("tampil"), 2600);
}

/* ---------- Data dasar ---------- */
const { pria, wanita } = CONFIG;
isi("[data-pria]", pria.panggilan);
isi("[data-wanita]", wanita.panggilan);
isi("[data-pria-lengkap]", pria.lengkap || pria.panggilan);
isi("[data-wanita-lengkap]", wanita.lengkap || wanita.panggilan);
isi("[data-ortu-pria]", pria.ortu);
isi("[data-ortu-wanita]", wanita.ortu);
document.querySelectorAll("[data-ayat]").forEach((e) => (e.textContent = e.dataset.ayat));

// Nama tamu dari tautan: .../undangan-bihar-ila/bayu.sadewa&istri (lewat 404.html) atau ?to=Nama+Tamu
function rapikanNama(n) {
  n = n.replace(/\s*&\s*/g, " & ").replace(/\s+/g, " ").trim().slice(0, 60);
  // Ditulis huruf kecil semua di link: jadikan huruf besar di awal kata
  return n === n.toLowerCase() ? n.replace(/(^|\s)(\p{L})/gu, (_, s, h) => s + h.toUpperCase()) : n;
}
const tamu = rapikanNama(new URLSearchParams(location.search).get("to") || "");
if (tamu) {
  $("#namaTamu").textContent = tamu;
  document.querySelectorAll("input[name=nama]").forEach((i) => (i.value = tamu));
}

/* ---------- Sampul & nasheed ---------- */
$("#buka").onclick = () => {
  mainkanPembuka(() => {
    $("#isi").inert = false;
    document.body.classList.remove("terkunci");
    window.scrollTo({ top: 0, behavior: "instant" });
  });
};

/* ---------- Kisah ---------- */
let babAktif = 0;
const nav = $("#babNav");
["I", "II", "III", "IV", "V"].slice(0, STORY.length).forEach((angka, i) => {
  const b = el("button", angka);
  b.setAttribute("aria-label", `Bab ${i + 1}: ${STORY[i].judul}`);
  b.onclick = () => tampilBab(i, true);
  nav.append(b);
});

function tampilBab(i, gulir) {
  babAktif = i;
  const s = STORY[i];
  const art = $("#bab");
  const badan = el("div", "", "isi");
  s.isi.forEach((p) => {
    if (p === "__DOA__") {
      if (CONFIG.doaUmrah) badan.append(el("p", `“${CONFIG.doaUmrah}”`, "ucap"));
      return;
    }
    badan.append(el("p", p, p.startsWith("“") ? "ucap" : ""));
  });
  const dalil = el("div", "", "dalil");
  const arab = el("p", s.dalil.arab, "arab");
  arab.lang = "ar";
  arab.dir = "rtl";
  dalil.append(arab, el("p", s.dalil.arti, "arti"), el("p", s.dalil.sumber, "sumber"));
  art.replaceChildren(
    el("p", s.sub, "sub"), el("h3", s.judul), el("div", "", "pemisah"),
    badan, el("blockquote", s.kutipan), dalil
  );
  art.querySelector(".pemisah").append(el("i"));
  art.style.animation = "none";
  void art.offsetWidth;
  art.style.animation = "";
  [...nav.children].forEach((b, n) => b.setAttribute("aria-current", n === i));
  $("#sebelum").disabled = i === 0;
  $("#lanjut").textContent = i === STORY.length - 1 ? "Lihat Acara" : "Lanjut";
  if (gulir) art.scrollIntoView({ behavior: "smooth" });
}
// Saat kisah dibaca, volume nasheed mengecil; keluar dari bagian kisah, volume kembali
new IntersectionObserver(([e]) => Musik.baca(e.isIntersecting && !$("#cerita").hidden), { rootMargin: "-45% 0px -45% 0px" })
  .observe($("#kisah"));

$("#bukaKisah").onclick = () => {
  Musik.baca(true);
  $("#ajakKisah").hidden = true;
  $("#cerita").hidden = false;
  tampilBab(0, true);
};
$("#sebelum").onclick = () => tampilBab(babAktif - 1, true);
$("#lanjut").onclick = () =>
  babAktif < STORY.length - 1 ? tampilBab(babAktif + 1, true) : $("#acara").scrollIntoView({ behavior: "smooth" });

/* ---------- Acara ---------- */
const waktu = CONFIG.tanggalAcara ? new Date(CONFIG.tanggalAcara) : null;
$("#tanggal").textContent = waktu
  ? waktu.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" })
  : "Tanggal menyusul";
const { tempat } = CONFIG;
$("#tempat").textContent = [tempat.nama, tempat.alamat].filter(Boolean).join(", ") || "Tempat menyusul";
if (tempat.linkMaps) { $("#maps").href = tempat.linkMaps; $("#maps").hidden = false; }

if (waktu) {
  const kotak = $("#hitung");
  const hitung = () => {
    const sisa = Math.max(0, waktu - Date.now()) / 1000;
    kotak.replaceChildren(...[
      [sisa / 86400, "Hari"], [(sisa / 3600) % 24, "Jam"], [(sisa / 60) % 60, "Menit"], [sisa % 60, "Detik"]
    ].map(([n, label]) => { const d = el("div"); d.append(el("b", String(Math.floor(n))), label); return d; }));
  };
  kotak.hidden = false;
  hitung();
  setInterval(hitung, 1000);

  const format = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: `Akad Nikah ${pria.panggilan} & ${wanita.panggilan}`,
    // acara sehari penuh: jam akad tidak dicantumkan
    dates: `${format(waktu).slice(0, 8)}/${format(new Date(+waktu + 864e5)).slice(0, 8)}`,
    location: [tempat.nama, tempat.alamat].filter(Boolean).join(", ")
  });
  $("#kalender").href = `https://calendar.google.com/calendar/render?${q}`;
  $("#kalender").hidden = false;
}
if (waktu) $("#babakTanggal").textContent = $("#tanggal").textContent;
if (tempat.alamat) $("#babakTempat").textContent = `${tempat.nama} · ${tempat.alamat}`;

/* ---------- Penyimpanan (Google Sheets, atau lokal untuk contoh) ---------- */
async function panggil(data) {
  const res = data
    ? await fetch(CONFIG.apiUrl, { method: "POST", body: JSON.stringify(data) })
    : await fetch(CONFIG.apiUrl);
  if (!res.ok) throw new Error(res.status);
  const hasil = await res.json();
  if (!hasil.ok) throw new Error(hasil.error);
  return hasil;
}

let idTamu = bacaLokal("idTamu", "");
if (!idTamu) {
  idTamu = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  simpanLokal("idTamu", idTamu);
}

function pasangForm(sel, jenis, sesudah) {
  const form = $(sel);
  form.onsubmit = async (ev) => {
    ev.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    for (const k in data) data[k] = data[k].trim();
    const status = form.querySelector(".status");
    const tombol = form.querySelector("button");
    if (!data.nama || (jenis === "ucapan" && !data.pesan)) {
      status.textContent = "Mohon isi dengan lengkap.";
      return;
    }
    tombol.disabled = true;
    status.textContent = "Mengirim…";
    try {
      const hasil = CONFIG.apiUrl ? await panggil({ jenis, id: idTamu, ...data }) : {};
      status.textContent = CONFIG.apiUrl ? "Terkirim. Terima kasih!" : "Mode contoh: hanya tersimpan di perangkat ini.";
      sesudah(data, hasil, form);
    } catch {
      status.textContent = "Gagal mengirim. Periksa koneksi lalu coba lagi.";
    } finally {
      tombol.disabled = false;
    }
  };
}

/* ---------- Hadiah ---------- */
$("#atasNama").textContent = CONFIG.atasNama;
CONFIG.rekening.forEach((r) => {
  const li = el("li");
  const info = el("div");
  const logo = el("div", "", "logo");
  (r.logo || []).forEach(([file, teks, warna]) => {
    const img = el("img");
    img.alt = teks;
    img.onerror = () => {
      const label = el("span", teks);
      label.style.background = warna;
      img.replaceWith(label);
    };
    img.src = `assets/bank/${file}`;
    logo.append(img);
  });
  info.append(logo, el("small", r.bank), el("b", r.nomor));
  const salin = el("button", "Salin", "tombol garis");
  salin.type = "button";
  salin.setAttribute("aria-label", `Salin nomor ${r.bank}`);
  salin.onclick = async () => {
    try {
      await navigator.clipboard.writeText(r.nomor);
      toast(`Nomor ${r.bank} tersalin`);
    } catch {
      toast("Tekan lama pada nomor untuk menyalin");
    }
    $("#pilihBank").value = r.bank;
  };
  li.append(info, salin);
  $("#rekening").append(li);
  $("#pilihBank").append(el("option", r.bank));
});

pasangForm("#formHadiah", "hadiah", (data, hasil, form) => {
  $("#namaPengirim").textContent = data.nama;
  $("#konfirmasi").open = false;
  $("#terimaKasih").hidden = false;
  form.elements.catatan.value = "";
  $("#terimaKasih").scrollIntoView({ behavior: "smooth", block: "center" });
});

/* ---------- Ucapan ---------- */
let ucapan = CONFIG.apiUrl ? [] : bacaLokal("ucapan", []);
function gambarUcapan() {
  $("#jumlahUcapan").textContent = ucapan.length ? `${ucapan.length} ucapan` : "Jadilah yang pertama mengirim doa";
  $("#daftarUcapan").replaceChildren(...ucapan.map((u) => {
    const li = el("li");
    li.append(
      el("b", u.nama), el("p", u.pesan),
      el("time", new Date(u.waktu).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }))
    );
    return li;
  }));
}
async function muatUcapan() {
  if (CONFIG.apiUrl) {
    try { ucapan = (await panggil()).ucapan; }
    catch { $("#jumlahUcapan").textContent = "Ucapan belum bisa dimuat"; return; }
  }
  gambarUcapan();
}

// Gelembung kecil yang bergantian menampilkan siapa saja yang sudah mengirim ucapan.
// Tidak muncul saat tamu membaca kisah atau sedang melihat daftar ucapan.
const kabar = $("#kabar");
let urutKabar = 0;
const diTengahLayar = (sel) => {
  const r = $(sel).getBoundingClientRect();
  return r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4;
};
function tampilKabar() {
  if (!ucapan.length || $("#isi").inert || document.hidden || $("#ajakUcapan").open) return;
  if ((!$("#cerita").hidden && diTengahLayar("#kisah")) || diTengahLayar("#ucapan")) return;
  const u = ucapan[urutKabar++ % Math.min(ucapan.length, 30)];
  kabar.querySelector("b").textContent = `${u.nama} mengirim ucapan`;
  kabar.querySelector("p").textContent = u.pesan;
  kabar.classList.add("tampil");
  setTimeout(() => kabar.classList.remove("tampil"), 5000);
}
setInterval(tampilKabar, 9000);
kabar.onclick = () => $("#ucapan").scrollIntoView({ behavior: "smooth" });

// Pop-up berisi ucapan yang sudah masuk, sekaligus ajakan menulis: sekali per kunjungan,
// sekitar 12 detik setelah halaman dibuka. Ditunda saat tamu membaca kisah atau mengisi formulir.
const ajak = $("#ajakUcapan");
let detikTerbuka = 0;
const jedaAjak = setInterval(() => {
  if ($("#isi").inert || document.hidden || ++detikTerbuka < 12) return;
  if ((!$("#cerita").hidden && diTengahLayar("#kisah")) || diTengahLayar("#ucapan")) return;
  if (document.activeElement?.matches("input, textarea, select")) return;
  clearInterval(jedaAjak);
  // Belum ada ucapan dan tamu ini sudah pernah mengirim: tidak perlu diajak lagi
  if (!ucapan.length && bacaLokal("sudahUcap", false)) return;
  if (ucapan.length) {
    $("#ajakJudul").textContent = `${ucapan.length} ucapan & doa`;
    $("#ajakTeks").textContent = "Yuk, ikut titipkan doamu untuk kami.";
    $("#ajakDaftar").replaceChildren(...ucapan.slice(0, 20).map((u) => {
      const li = el("li");
      li.append(el("b", u.nama), el("p", u.pesan));
      return li;
    }));
    $("#ajakDaftar").hidden = false;
  }
  kabar.classList.remove("tampil");
  ajak.showModal();
}, 1000);
$("#ajakNanti").onclick = () => ajak.close();
$("#ajakYa").onclick = () => {
  ajak.close();
  $("#ucapan").scrollIntoView({ behavior: "smooth" });
  $("#formUcapan").elements[tamu ? "pesan" : "nama"].focus({ preventScroll: true });
};

pasangForm("#formUcapan", "ucapan", (data, hasil, form) => {
  simpanLokal("sudahUcap", true);
  ucapan.unshift({ nama: data.nama, pesan: data.pesan, waktu: new Date().toISOString() });
  if (!CONFIG.apiUrl) simpanLokal("ucapan", ucapan);
  gambarUcapan();
  form.elements.pesan.value = "";
});

// Muat ucapan saat halaman dibuka, lalu segarkan saat bagiannya terlihat (paling cepat tiap 30 detik)
let terakhirMuat = Date.now();
muatUcapan();
new IntersectionObserver(([e]) => {
  if (!e.isIntersecting || Date.now() - terakhirMuat < 30000) return;
  terakhirMuat = Date.now();
  muatUcapan();
}).observe($("#ucapan"));

$("#bukaHadiah").onclick = () => {
  $("#ajakHadiah").hidden = true;
  $("#panelHadiah").hidden = false;
  $("#hadiah").scrollIntoView({ behavior: "smooth" });
};
