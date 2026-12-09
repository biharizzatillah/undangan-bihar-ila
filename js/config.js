/* =========================================================
   PENGATURAN UNDANGAN — cukup ubah file ini.
   Bagian yang dikosongkan ("") akan tampil sebagai "Menyusul".
   ========================================================= */
const CONFIG = {
  pria:   { panggilan: "Bihar", lengkap: "Bihar Ijjatillah Almubarak", ortu: "" },
  wanita: { panggilan: "Ila",   lengkap: "Ila Sabila Habibah",         ortu: "" },
  // contoh ortu: "Putri dari Bapak ... & Ibu ..."

  // Format: "2027-01-17T08:00:00+07:00"
  tanggalAcara: "2026-12-23T08:00:00+07:00", // Akad nikah, Rabu 23 Desember 2026
  jamAcara: "08.00 – 11.00",
  tempat: { nama: "", alamat: "", linkMaps: "" },

  rundown: [
    { jam: "08.00", judul: "Penyambutan Tamu",      ket: "Tamu hadir dan mengisi daftar kehadiran." },
    { jam: "", judul: "Akad Nikah",            ket: "Prosesi ijab kabul dan doa." },
    { jam: "", judul: "Walimatul 'Ursy",       ket: "Ramah tamah dan santap hidangan." },
    { jam: "", judul: "Bagi-bagi Doorprize",   ket: "Siapkan nomor kupon Anda." },
    { jam: "11.00", judul: "Foto Bersama & Penutup", ket: "Mengabadikan momen bersama." }
  ],

  doorprize: "Di acara kami ada bagi-bagi doorprize. Isi kehadiran untuk mendapat nomor kupon, lalu simpan atau tangkap layar dan tunjukkan di acara.",

  // Doa asli yang dipanjatkan saat umrah (bab 2). Selama kosong, tidak ditampilkan.
  doaUmrah: "",

  // Nasheed sepanjang undangan (volumenya mengecil saat tamu membaca kisah)
  musik: "assets/nasheed.mp3",

  // Alamat undangan online, dipakai dashboard untuk membuat link tamu
  alamat: "https://biharizzatillah.github.io/undangan-bihar-ila/",

  // URL Web App Google Apps Script (lihat README). Kosong = mode contoh.
  apiUrl: "https://script.google.com/macros/s/AKfycbyhGfEXPuOF--liwCGPwdtWsPTkbgaSquOYjiYYToTp5l2tGt_MqAr_F851G4mZT_w56g/exec",

  atasNama: "Bihar Ijjatillah Almubarak",
  // Logo dibaca dari assets/bank/. Bila filenya belum ada, tampil label berwarna.
  rekening: [
    { bank: "BCA",          nomor: "8105881599",      logo: [["bca.svg", "BCA", "#0060af"]] },
    { bank: "BCA Syariah",  nomor: "8880298651",      logo: [["bca-syariah.svg", "BCA Syariah", "#00857c"]] },
    { bank: "BRI",          nomor: "326801066136533", logo: [["bri.svg", "BRI", "#00529c"]] },
    { bank: "BSI",          nomor: "7177782631",      logo: [["bsi.svg", "BSI", "#00857a"]] },
    { bank: "Jago Syariah", nomor: "509325415431",    logo: [["jago-syariah.svg", "Jago Syariah", "#6b3fa0"]] },
    { bank: "SeaBank",      nomor: "901394602920",    logo: [["seabank.svg", "SeaBank", "#d9531e"]] },
    { bank: "Aladin",       nomor: "20972913584",     logo: [["aladin.png", "Aladin", "#1f6f8b"]] },
    { bank: "ShopeePay · DANA · GoPay", nomor: "081362728284", logo: [
      ["shopeepay.svg", "ShopeePay", "#ee4d2d"], ["dana.svg", "DANA", "#118eea"], ["gopay.svg", "GoPay", "#00879a"]
    ] }
  ]
};
