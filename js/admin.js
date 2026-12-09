const $ = (s) => document.querySelector(s);
const el = (tag, teks, kelas) => {
  const e = document.createElement(tag);
  if (teks !== undefined) e.textContent = teks;
  if (kelas) e.className = kelas;
  return e;
};
const tanggal = (w) => (w ? new Date(w).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "");
let kunci = "";
try { kunci = sessionStorage.getItem("kunci") || ""; } catch {}
let data = null;

// Link tamu: alamat/bayu.sadewa&istri (titik = spasi, dibaca 404.html). Titik asli ditulis %2E.
const tautan = (nama) => CONFIG.alamat + nama.trim().split(/\s+/)
  .map((k) => encodeURIComponent(k).replace(/\./g, "%2E").replace(/%26/g, "&")).join(".");

async function minta(jenis, isi = {}) {
  const res = await fetch(CONFIG.apiUrl, { method: "POST", body: JSON.stringify({ jenis, kunci, ...isi }) });
  const hasil = await res.json();
  if (!hasil.ok) throw new Error(hasil.error);
  return hasil;
}

async function jalankan(jenis, isi, status = $("#pesan")) {
  status.textContent = "Memproses…";
  try {
    data = await minta(jenis, isi);
    status.textContent = "";
    $("#pesan").textContent = "";
    try { sessionStorage.setItem("kunci", kunci); } catch {}
    $("#masuk").hidden = true;
    $("#dasbor").hidden = false;
    gambar();
    return true;
  } catch (e) {
    status.textContent = e.message === "Failed to fetch" ? "Tidak bisa terhubung. Periksa koneksi." : e.message;
    return false;
  }
}

function tombol(teks, aksi) {
  const b = el("button", teks, "tombol garis");
  b.type = "button";
  b.onclick = aksi;
  return b;
}

function isiDaftar(sel, baris, kosong) {
  $(sel).replaceChildren(...(baris.length ? baris : [el("li", kosong)]));
}

function kartu(judul, ...catatan) {
  const li = el("li");
  li.append(el("b", String(judul)), ...catatan.filter(Boolean).map((c) => el("small", String(c))));
  return li;
}

function gambarTamu() {
  const jawab = new Map(data.kehadiran.map((k) => [String(k.nama).toLowerCase(), k.status]));
  const q = $("#cari").value.trim().toLowerCase();
  const baris = data.tamu.filter((t) => String(t.nama).toLowerCase().includes(q)).map((t) => {
    const nama = String(t.nama);
    const url = tautan(nama);
    const li = kartu(nama, t.ket, `Konfirmasi: ${jawab.get(nama.toLowerCase()) || "belum mengisi"}`);
    const a = el("a", url, "link");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    const aksi = el("div", undefined, "baris");
    aksi.append(
      tombol("Salin Link", async (ev) => {
        const b = ev.currentTarget;
        try { await navigator.clipboard.writeText(url); b.textContent = "Tersalin"; }
        catch { b.textContent = "Tekan lama link"; }
      }),
      tombol("WhatsApp", () => {
        const pesan = `Assalamu’alaikum Warahmatullahi Wabarakatuh.\n\nKepada Yth. ${nama},\nTanpa mengurangi rasa hormat, kami mengundang untuk hadir dan mendoakan pernikahan kami.\n\n${url}\n\n${CONFIG.pria.panggilan} & ${CONFIG.wanita.panggilan}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(pesan)}`, "_blank", "noopener");
      }),
      tombol("Hapus", () => confirm(`Hapus ${nama} dari daftar tamu?`) && jalankan("admin-hapus", { id: t.id }))
    );
    li.append(a, aksi);
    return li;
  });
  isiDaftar("#daftar-tamu", baris, q ? "Tidak ada nama yang cocok." : "Belum ada tamu. Tambahkan di atas.");
}

function gambar() {
  const hadir = data.kehadiran.filter((k) => k.status === "Hadir");
  const angka = [
    [data.tamu.length, "Tamu diundang"],
    [hadir.length, "Konfirmasi hadir"],
    [data.kehadiran.length - hadir.length, "Tidak bisa hadir"],
    [hadir.reduce((n, k) => n + (Number(k.jumlah) || 0), 0), "Total orang datang"]
  ];
  $("#angka").replaceChildren(...angka.map(([n, label]) => {
    const d = el("div");
    d.append(el("b", String(n)), label);
    return d;
  }));
  gambarTamu();
  isiDaftar("#daftar-kehadiran", data.kehadiran.map((k) =>
    kartu(k.nama, k.status === "Hadir" ? `Hadir · ${k.jumlah} orang · kupon ${String(k.kupon).padStart(3, "0")}` : "Tidak bisa hadir", tanggal(k.waktu))
  ), "Belum ada konfirmasi.");
  isiDaftar("#daftar-ucapan", [...data.ucapan].reverse().map((u) => {
    const tampil = String(u.tampil).toLowerCase() !== "tidak";
    const li = kartu(u.nama, u.pesan, `${tanggal(u.waktu)} · ${tampil ? "ditampilkan" : "disembunyikan"}`);
    const aksi = el("div", undefined, "baris");
    aksi.append(tombol(tampil ? "Sembunyikan" : "Tampilkan", () =>
      jalankan("admin-ucapan", { waktu: u.waktu, nama: u.nama, tampil: !tampil })));
    li.append(aksi);
    return li;
  }), "Belum ada ucapan.");
  isiDaftar("#daftar-hadiah", [...data.hadiah].reverse().map((h) =>
    kartu(h.nama, `Melalui ${h.bank}`, h.catatan, tanggal(h.waktu))
  ), "Belum ada konfirmasi hadiah.");
}

function pilihTab(nama) {
  document.querySelectorAll("[data-isi]").forEach((s) => (s.hidden = s.dataset.isi !== nama));
  document.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-current", b.dataset.tab === nama));
}
document.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => pilihTab(b.dataset.tab)));
pilihTab("tamu");

$("#masuk").onsubmit = (ev) => {
  ev.preventDefault();
  kunci = ev.target.elements.kunci.value;
  jalankan("admin-data", {}, ev.target.querySelector(".status")).then((ok) => ok && ev.target.reset());
};
$("#tambah").onsubmit = async (ev) => {
  ev.preventDefault();
  const f = ev.target;
  const daftar = f.elements.daftar.value.split("\n").map((n) => n.trim()).filter(Boolean);
  if (await jalankan("admin-tambah", { daftar, ket: f.elements.ket.value.trim() })) f.reset();
};
$("#cari").oninput = () => data && gambarTamu();
$("#muat").onclick = () => jalankan("admin-data");
$("#keluar").onclick = () => {
  try { sessionStorage.removeItem("kunci"); } catch {}
  location.reload();
};
if (kunci) jalankan("admin-data", {}, $("#masuk .status"));
