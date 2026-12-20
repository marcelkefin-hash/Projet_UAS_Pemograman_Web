const $ = (selektor, induk = document) => induk.querySelector(selektor);
const $$ = (selektor, induk = document) => [...induk.querySelectorAll(selektor)];

function rupiah(angka) {
  return 'Rp ' + Math.round(angka).toLocaleString('id-ID');
}

function ambil(kunci, nilaiAwal) {
  try {
    const data = JSON.parse(localStorage.getItem('ac_' + kunci));
    return data === null ? nilaiAwal : data;
  } catch (e) {
    return nilaiAwal;
  }
}

function simpan(kunci, nilai) {
  try { localStorage.setItem('ac_' + kunci, JSON.stringify(nilai)); } catch (e) {}
}

function notifikasi(pesan) {
  const kotak = $('#notifikasi');
  kotak.textContent = pesan;
  kotak.classList.add('tampil');
  clearTimeout(notifikasi.timer);
  notifikasi.timer = setTimeout(() => kotak.classList.remove('tampil'), 2400);
}

function aman(teks) {
  const div = document.createElement('div');
  div.textContent = teks;
  return div.innerHTML;
}

let promoAktif = ambil('promo', false);
let profil = ambil('profil', {
  nama: 'Jelita Situmeang',
  email: 'jelita@gmail.com',
  hp: '0812 3456 7890',
  alamat: 'Jl. Melati No. 12, Medan'
});
let jadwal = ambil('jadwal', null);

$('#tombol-tema').addEventListener('click', () => {
  const html = document.documentElement;
  const baru = html.dataset.theme === 'dark' ? 'light' : 'dark';
  html.dataset.theme = baru;
  localStorage.setItem('tema', baru);
});

$('#tombol-menu').addEventListener('click', () => {
  const terbuka = $('#menu').classList.toggle('buka');
  $('#tombol-menu').setAttribute('aria-expanded', terbuka);
});

$('#cari').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !$('#daftar-katalog')) {
    e.preventDefault();
    location.href = 'katalog.html?q=' + encodeURIComponent(e.target.value);
  }
});

const tombolPromo = $('#tombol-promo');
if (tombolPromo) {
  if (promoAktif) tombolPromo.textContent = 'Promo aktif ✓';
  tombolPromo.addEventListener('click', () => {
    promoAktif = true;
    simpan('promo', true);
    tombolPromo.textContent = 'Promo aktif ✓';
    notifikasi('Promo 20% aktif dan otomatis dipakai di Estimasi Perbaikan');
  });
}

if ($('#daftar-katalog')) {
  let kategoriDipilih = 'Semua';
  const kolomCari = $('#cari');

  function saringKatalog() {
    const kata = kolomCari.value.toLowerCase();
    let jumlahCocok = 0;

    $$('#daftar-katalog .kartu-produk').forEach(kartu => {
      const cocokKategori = kategoriDipilih === 'Semua' || kartu.dataset.kategori === kategoriDipilih;
      const cocokKata = kartu.dataset.nama.toLowerCase().includes(kata);
      kartu.hidden = !(cocokKategori && cocokKata);
      if (!kartu.hidden) jumlahCocok++;
    });

    $('#katalog-kosong').hidden = jumlahCocok > 0;
    const info = $('#info-hasil');
    info.hidden = kata === '';
    info.textContent = 'Hasil untuk “' + kolomCari.value + '”: ' + jumlahCocok + ' item';
  }

  $$('#tombol-kategori button').forEach(tombol => {
    tombol.addEventListener('click', () => {
      kategoriDipilih = tombol.dataset.kategori;
      $$('#tombol-kategori button').forEach(t => t.classList.toggle('aktif', t === tombol));
      saringKatalog();
    });
  });

  kolomCari.addEventListener('input', saringKatalog);

  const kataAwal = new URLSearchParams(location.search).get('q');
  if (kataAwal) kolomCari.value = kataAwal;
  saringKatalog();
}

if ($('#halaman-detail')) {
  const idDipilih = new URLSearchParams(location.search).get('id') || '1';
  let bagian = $('#layanan-' + idDipilih) || $('#layanan-1');
  $$('.detail-layanan').forEach(b => b.hidden = (b !== bagian));
  document.title = 'AutoCare — ' + bagian.dataset.nama;

  $$('.stok-foto button').forEach(tombol => {
    tombol.addEventListener('click', () => {
      const detail = tombol.closest('.detail-layanan');
      const fotoBesar = $('.foto-besar', detail);
      fotoBesar.src = tombol.dataset.foto;
      fotoBesar.alt = tombol.dataset.alt;
      $$('.stok-foto button', detail).forEach(t => t.classList.toggle('aktif', t === tombol));
    });
  });
}

if ($('#form-profil')) {
  const form = $('#form-profil');
  const kolomIsian = $$('input', form);

  function isiProfil() {
    form.elements.nama.value = profil.nama;
    form.elements.email.value = profil.email;
    form.elements.hp.value = profil.hp;
    form.elements.alamat.value = profil.alamat;
    $('#nama-profil').textContent = profil.nama;
    $('#email-profil').textContent = profil.email;
  }

  function modeEdit(aktif) {
    kolomIsian.forEach(k => k.disabled = !aktif);
    $('#tombol-edit').hidden = aktif;
    $('#tombol-simpan').hidden = !aktif;
  }

  $('#tombol-edit').addEventListener('click', () => modeEdit(true));

  form.addEventListener('submit', e => {
    e.preventDefault();
    profil = {
      nama: form.elements.nama.value,
      email: form.elements.email.value,
      hp: form.elements.hp.value,
      alamat: form.elements.alamat.value
    };
    simpan('profil', profil);
    isiProfil();
    modeEdit(false);
    notifikasi('Profil disimpan');
  });

  $('#tombol-keluar').addEventListener('click', () => notifikasi('Anda telah keluar (demo)'));

  isiProfil();
  modeEdit(false);
}

if ($('#halaman-galeri')) {
  const popup = $('#popup-foto');
  let kategoriGaleri = 'Semua';
  let fotoDibuka = null;

  const fotoTampil = () => $$('.galeri button').filter(t => !t.hidden);

  $$('.filter-galeri button').forEach(tombol => {
    tombol.addEventListener('click', () => {
      kategoriGaleri = tombol.dataset.kategori;
      $$('.filter-galeri button').forEach(t => t.classList.toggle('aktif', t === tombol));
      $$('.galeri button').forEach(foto => {
        foto.hidden = !(kategoriGaleri === 'Semua' || foto.dataset.kategori === kategoriGaleri);
      });
      $('#jumlah-foto').textContent = fotoTampil().length + ' foto';
    });
  });

  function tampilkanBesar(foto) {
    fotoDibuka = foto;
    const daftar = fotoTampil();
    $('#foto-besar').src = foto.dataset.besar;
    $('#foto-besar').alt = foto.dataset.judul;
    $('#judul-foto').textContent = foto.dataset.judul;
    $('#urutan-foto').textContent = '(' + (daftar.indexOf(foto) + 1) + '/' + daftar.length + ')';
    if (!popup.open) popup.showModal();
  }

  function pindahFoto(arah) {
    const daftar = fotoTampil();
    const posisi = daftar.indexOf(fotoDibuka);
    tampilkanBesar(daftar[(posisi + arah + daftar.length) % daftar.length]);
  }

  $$('.galeri button').forEach(foto => foto.addEventListener('click', () => tampilkanBesar(foto)));
  $('#foto-sebelumnya').addEventListener('click', () => pindahFoto(-1));
  $('#foto-berikutnya').addEventListener('click', () => pindahFoto(1));
  $('#tutup-foto').addEventListener('click', () => popup.close());

  document.addEventListener('keydown', e => {
    if (!popup.open) return;
    if (e.key === 'ArrowLeft') pindahFoto(-1);
    if (e.key === 'ArrowRight') pindahFoto(1);
  });
}

if ($('#halaman-interaktif')) {
  const kotakLayanan = $$('#daftar-estimasi input');
  const radioModel = $$('#pilih-model input');
  const radioKondisi = $$('#pilih-kondisi input');
  const kotakPromo = $('#pakai-promo');
  let totalTampil = 0;
  let ringkasanEstimasi = null;

  const params = new URLSearchParams(location.search);
  const layananAwal = params.get('layanan');
  const modelAwal = params.get('model');
  if (layananAwal) {
    kotakLayanan.forEach(k => k.checked = k.value === layananAwal);
  }
  if (modelAwal) {
    radioModel.forEach(r => r.checked = r.value === modelAwal);
  }
  kotakPromo.checked = promoAktif;

  const bulat = angka => Math.round(angka / 1000) * 1000;
  const tanda = angka => (angka >= 0 ? '+' : '−') + rupiah(Math.abs(angka));
  const desimal = angka => String(angka).replace('.', ',');

  function animasiAngka(tujuan) {
    const awal = totalTampil;
    totalTampil = tujuan;
    const elemen = $('#total-estimasi');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || awal === tujuan) {
      elemen.textContent = rupiah(tujuan);
      return;
    }
    const mulai = performance.now();
    const lama = 450;
    function langkah(sekarang) {
      const t = Math.min(1, (sekarang - mulai) / lama);
      const nilai = awal + (tujuan - awal) * (1 - Math.pow(1 - t, 3));
      elemen.textContent = rupiah(nilai);
      if (t < 1) requestAnimationFrame(langkah);
      else elemen.textContent = rupiah(tujuan);
    }
    requestAnimationFrame(langkah);
  }

  function hitungEstimasi() {
    const model = radioModel.find(r => r.checked);
    const kondisi = radioKondisi.find(r => r.checked);
    const faktorModel = Number(model.dataset.faktor);
    const faktorKondisi = Number(kondisi.dataset.faktor);
    const dipilih = kotakLayanan.filter(k => k.checked);

    const subtotal = dipilih.reduce((j, k) => j + Number(k.dataset.harga), 0);
    const subtotalServis = dipilih
      .filter(k => k.dataset.kategori === 'Servis')
      .reduce((j, k) => j + Number(k.dataset.harga), 0);
    const jam = dipilih.reduce((j, k) => j + Number(k.dataset.jam), 0);

    const setelahModel = bulat(subtotal * faktorModel);
    const setelahKondisi = bulat(setelahModel * faktorKondisi);
    const diskon = kotakPromo.checked ? bulat(subtotalServis * faktorModel * faktorKondisi * 0.2) : 0;
    const total = setelahKondisi - diskon;

    $('#gambar-hasil').src = 'img/mobil toyota/' + model.value + '.jpg';
    $('#nama-model').textContent = model.dataset.nama;
    $('#nama-kondisi').textContent = 'Kondisi: ' + kondisi.dataset.nama;

    $('#rincian-estimasi').innerHTML = dipilih.length === 0
      ? '<p class="pudar">Belum ada perbaikan dipilih.</p>'
      : dipilih.map(k => '<div class="baris-total"><span>' + k.dataset.nama + '</span><span>' + rupiah(k.dataset.harga) + '</span></div>').join('');

    $('#nilai-subtotal').textContent = rupiah(subtotal);
    $('#label-model').textContent = 'Penyesuaian model (×' + Number(faktorModel).toFixed(2).replace('.', ',') + ')';
    $('#nilai-model').textContent = tanda(setelahModel - subtotal);
    $('#label-kondisi').textContent = 'Penyesuaian kondisi (×' + Number(faktorKondisi).toFixed(2).replace('.', ',') + ')';
    $('#nilai-kondisi').textContent = tanda(setelahKondisi - setelahModel);
    $('#baris-diskon').hidden = diskon === 0;
    $('#nilai-diskon').textContent = '−' + rupiah(diskon);

    animasiAngka(total);

    if (total > 0) {
      $('#rentang-estimasi').textContent = 'Kisaran: ' + rupiah(bulat(total * 0.92)) + ' – ' + rupiah(bulat(total * 1.12));
      $('#durasi-estimasi').textContent = 'Perkiraan pengerjaan: ' + desimal(Math.round(jam * faktorKondisi * 10) / 10) + ' jam';
    } else {
      $('#rentang-estimasi').textContent = 'Pilih minimal satu perbaikan.';
      $('#durasi-estimasi').textContent = '';
    }

    ringkasanEstimasi = total > 0 ? model.dataset.nama + ' • ' + rupiah(total) : null;
  }

  [...kotakLayanan, ...radioModel, ...radioKondisi, kotakPromo].forEach(el => el.addEventListener('change', () => {
    if (el === kotakPromo) {
      promoAktif = kotakPromo.checked;
      simpan('promo', promoAktif);
    }
    hitungEstimasi();
  }));

  $('#reset-estimasi').addEventListener('click', () => {
    kotakLayanan.forEach(k => k.checked = ['1', '3'].includes(k.value));
    radioModel.forEach(r => r.checked = r.value === 'avanza');
    radioKondisi.forEach(r => r.checked = r.value === 'ringan');
    hitungEstimasi();
    notifikasi('Estimasi diatur ulang');
  });

  hitungEstimasi();

  const tombolHari = $$('#pilih-hari button');
  const hariDepan = [];
  let hariDipilih = null;
  let jamDipilih = null;

  tombolHari.forEach((tombol, i) => {
    const tanggal = new Date();
    tanggal.setDate(tanggal.getDate() + i + 1);
    hariDepan.push(tanggal);
    tombol.innerHTML = tanggal.toLocaleDateString('id-ID', { weekday: 'short' }) + '<b>' + tanggal.getDate() + '</b>';
    tombol.addEventListener('click', () => {
      hariDipilih = i;
      tombolHari.forEach(t => t.classList.toggle('aktif', t === tombol));
    });
  });
  $('#bulan-jadwal').textContent = hariDepan[0].toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

  $$('#pilih-jam button').forEach(tombol => {
    tombol.addEventListener('click', () => {
      jamDipilih = tombol.dataset.jam;
      $$('#pilih-jam button').forEach(t => t.classList.toggle('aktif', t === tombol));
    });
  });

  function tampilkanJadwal() {
    $('#hasil-jadwal').hidden = !jadwal;
    $('#teks-jadwal').textContent = jadwal;
  }
  $('#konfirmasi-jadwal').addEventListener('click', () => {
    if (hariDipilih === null || !jamDipilih) return notifikasi('Pilih tanggal dan jam terlebih dahulu');
    jadwal = hariDepan[hariDipilih].toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }) + ', ' + jamDipilih;
    simpan('jadwal', jadwal);
    tampilkanJadwal();
    $('#ringkas-jadwal').textContent = ringkasanEstimasi ? ' — ' + ringkasanEstimasi : '';
    notifikasi('Jadwal servis dikonfirmasi');
  });
  tampilkanJadwal();

  let langkahSekarang = 2;
  const langkah = $$('#langkah-lacak li');

  function tampilkanLacak() {
    langkah.forEach((li, i) => {
      const selesai = i < langkahSekarang;
      li.classList.toggle('selesai', selesai);
      $('i', li).textContent = selesai ? '✓' : i + 1;
    });
    $('#tombol-lacak').textContent = langkahSekarang >= 4 ? 'Ulangi simulasi' : 'Majukan status (demo)';
  }
  $('#tombol-lacak').addEventListener('click', () => {
    langkahSekarang = langkahSekarang >= 4 ? 1 : langkahSekarang + 1;
    tampilkanLacak();
  });
  tampilkanLacak();
}

if ($('#form-kontak')) {
  const form = $('#form-kontak');

  form.addEventListener('submit', e => {
    e.preventDefault();
    $$('.galat', form).forEach(g => g.remove());
    let valid = true;

    function tandaiSalah(namaIsian, pesan) {
      valid = false;
      form.elements[namaIsian].insertAdjacentHTML('afterend', '<span class="galat">' + pesan + '</span>');
    }

    if (form.elements.nama.value.trim() === '') tandaiSalah('nama', 'Nama wajib diisi');
    if (!/^\S+@\S+\.\S+$/.test(form.elements.email.value)) tandaiSalah('email', 'Masukkan email yang valid');
    if (form.elements.pesan.value.trim().length < 5) tandaiSalah('pesan', 'Pesan minimal 5 karakter');

    if (valid) {
      form.reset();
      notifikasi('Pesan terkirim. Terima kasih!');
    }
  });

  const popupChat = $('#popup-chat');
  $('#buka-chat').addEventListener('click', () => {
    popupChat.showModal();
    $('#isi-chat').focus();
  });
  $('#tutup-chat').addEventListener('click', () => popupChat.close());

  $('#form-chat').addEventListener('submit', e => {
    e.preventDefault();
    const kolom = $('#isi-chat');
    const teks = kolom.value.trim();
    if (!teks) return;

    const kotakChat = $('#kotak-chat');
    kotakChat.insertAdjacentHTML('beforeend', '<p class="saya">' + aman(teks) + '</p>');
    kolom.value = '';

    setTimeout(() => {
      kotakChat.insertAdjacentHTML('beforeend', '<p>Terima kasih! Tim AutoCare akan segera membalas.</p>');
      kotakChat.scrollTop = kotakChat.scrollHeight;
    }, 600);
  });
}
