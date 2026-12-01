// =====================================================
// WATER WISE - NESABA
// Perhitungan penggunaan air sekolah
// =====================================================

// ---------- ELEMEN HALAMAN ----------
const formData = document.getElementById('formKalkulator');
const pilihTempat = document.getElementById('tempat');
const petunjukTempat = document.getElementById('petunjukTempat');
const inDebit = document.getElementById('debit');
const inDurasi = document.getElementById('durasi');
const inFrekuensi = document.getElementById('frekuensi');
const inPengguna = document.getElementById('pengguna');
const inVolume = document.getElementById('volumeHarian');
const volumeLiter = document.getElementById('volumeLiter');
const lblDebit = document.getElementById('lblDebit');
const lblDurasi = document.getElementById('lblDurasi');
const lblFrekuensi = document.getElementById('lblFrekuensi');
const lblPengguna = document.getElementById('lblPengguna');
const pesanForm = document.getElementById('pesanForm');
const daftarData = document.getElementById('daftarData');
const btnHitung = document.getElementById('btnHitung');

const inHari = document.getElementById('hariBulan');
const inTarif = document.getElementById('tarifAir');
const inKonstanta = document.getElementById('konstantaC');

const hasil = document.getElementById('hasil');
const boxSimulasi = document.getElementById('simulasi');
const slider = document.getElementById('sliderHemat');
const nilaiSlider = document.getElementById('nilaiSlider');
const hasilSimulasi = document.getElementById('hasilSimulasi');
const tipsGrid = document.getElementById('tipsGrid');
const tipsInfo = document.getElementById('tipsInfo');
const tombolFilter = document.querySelectorAll('.filter-btn');

// ---------- DATA ----------
// data pengamatan yang sudah ditambahkan (maksimal satu data per tempat)
let daftar = [];

// menyimpan hasil perhitungan terakhir (dipakai oleh simulasi)
let dataHasil = null;

// pengaturan label & contoh isian untuk tiap tempat
const KONFIG = {
    taman: {
        nama: 'Penyiraman Taman',
        debit: 'Debit air (liter/menit)',
        durasi: 'Durasi penyiraman (menit)',
        frekuensi: 'Frekuensi penyiraman per hari',
        pengguna: 'Jumlah petugas penyiram',
        contoh: ['5', '15', '2', '1'],
        petunjuk: 'Isi jumlah petugas yang menyiram (contoh: 1 petugas).',
        durasiTetap: false
    },
    toilet: {
        nama: 'Toilet',
        debit: 'Debit air (liter/menit)',
        durasi: 'Durasi air mengalir per flush (menit)',
        frekuensi: 'Rata-rata flush per pengguna per hari',
        pengguna: 'Jumlah pengguna per hari',
        contoh: ['6', '1', '2', '500'],
        petunjuk: 'Contoh: debit 6 liter/menit selama 1 menit = 6 liter per flush. Durasi boleh diisi desimal, misalnya 0,5.',
        durasiTetap: false
    },
    wastafel: {
        nama: 'Wastafel',
        debit: 'Debit air (liter/menit)',
        durasi: 'Durasi mencuci tangan (menit)',
        frekuensi: 'Frekuensi mencuci tangan per pengguna',
        pengguna: 'Jumlah pengguna per hari',
        contoh: ['3', '0,5', '2', '500'],
        petunjuk: '',
        durasiTetap: false
    },
    wudhu: {
        nama: 'Tempat Wudu',
        debit: 'Debit air (liter/menit)',
        durasi: 'Durasi wudu (menit)',
        frekuensi: 'Frekuensi wudu per pengguna',
        pengguna: 'Jumlah pengguna per hari',
        contoh: ['4', '2', '1', '300'],
        petunjuk: '',
        durasiTetap: false
    }
};

const LABEL_KATEGORI = {
    umum: 'Umum',
    taman: 'Taman',
    toilet: 'Toilet',
    wastafel: 'Wastafel',
    wudhu: 'Tempat Wudu'
};

// daftar tips hemat air per kategori
const TIPS = [
    { kategori: 'umum', ikon: 'power', judul: 'Matikan Keran', isi: 'Tutup keran setelah mencuci tangan dan selesai berwudu.' },
    { kategori: 'umum', ikon: 'gauge', judul: 'Gunakan Air Secukupnya', isi: 'Hindari membiarkan air mengalir terlalu lama saat digunakan.' },
    { kategori: 'umum', ikon: 'wrench', judul: 'Periksa Kebocoran', isi: 'Laporkan keran atau saluran air yang mengalami kebocoran.' },
    { kategori: 'umum', ikon: 'recycle', judul: 'Gunakan Air dengan Bijak', isi: 'Biasakan menggunakan air sesuai kebutuhan dan tidak berlebihan.' },

    { kategori: 'taman', ikon: 'sunrise', judul: 'Siram Pagi atau Sore', isi: 'Menyiram saat suhu rendah mengurangi air yang menguap sia-sia.' },
    { kategori: 'taman', ikon: 'cloud-rain', judul: 'Tampung Air Hujan', isi: 'Manfaatkan air hujan yang ditampung untuk menyiram tanaman.' },

    { kategori: 'toilet', ikon: 'wrench', judul: 'Cek Flush yang Bocor', isi: 'Tangki yang terus mengalir bisa membuang banyak air tanpa disadari.' },
    { kategori: 'toilet', ikon: 'gauge', judul: 'Gunakan Flush Secukupnya', isi: 'Atur volume flush agar air yang keluar sesuai kebutuhan.' },

    { kategori: 'wastafel', ikon: 'power', judul: 'Matikan Saat Menyabuni', isi: 'Tutup keran ketika menggosok tangan dengan sabun.' },
    { kategori: 'wastafel', ikon: 'droplet', judul: 'Pasang Keran Hemat', isi: 'Keran otomatis atau aerator membantu mengurangi air yang keluar.' },

    { kategori: 'wudhu', ikon: 'droplet', judul: 'Berwudu Secukupnya', isi: 'Gunakan air sesuai kebutuhan dan hindari berlebihan.' },
    { kategori: 'wudhu', ikon: 'timer', judul: 'Kecilkan Aliran Keran', isi: 'Atur aliran keran agar tidak terlalu deras saat berwudu.' }
];

// ---------- FUNGSI BANTU ----------
// ubah teks input menjadi angka, mendukung koma sebagai desimal
// contoh: "0,5" -> 0.5 | "0.5" -> 0.5 | "1.500,5" -> 1500.5
// hasil NaN kalau kosong atau bukan angka
function ubahKeAngka(teks) {
    let t = String(teks).trim().replace(/\s/g, '');

    if (t === '') {
        return NaN;
    }

    // kalau ada koma, titik dianggap pemisah ribuan
    if (t.indexOf(',') !== -1) {
        t = t.replace(/\./g, '').replace(',', '.');
    }

    // hanya angka positif (boleh desimal)
    if (!/^(\d+(\.\d+)?|\.\d+)$/.test(t)) {
        return NaN;
    }

    return parseFloat(t);
}

// ambil angka dari elemen input
function ambilNilai(elemen) {
    return ubahKeAngka(elemen.value);
}

// format angka gaya Indonesia (contoh: 1.250,5)
function formatAngka(angka, desimal = 2) {
    return angka.toLocaleString('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: desimal
    });
}

// format Rupiah (contoh: Rp 1.250.000)
function formatRupiah(angka) {
    return 'Rp ' + Math.round(angka).toLocaleString('id-ID');
}

// bentuk persamaan linear f(x) = mx + c
function bentukPersamaan(m, c) {
    return 'f(x) = ' + formatAngka(m, 3) + 'x + ' + formatAngka(c, 2);
}

// render ulang ikon lucide setelah konten dibuat lewat JavaScript
function perbaruiIkon() {
    if (window.lucide) {
        lucide.createIcons();
    }
}

// rumus volume harian dalam liter
function hitungLiter(debit, durasi, frekuensi, pengguna) {
    return debit * durasi * frekuensi * pengguna;
}

// ---------- FORM INPUT ----------
// sesuaikan label, contoh isian, dan isi form dengan tempat yang dipilih
function terapkanTempat() {
    const kunci = pilihTempat.value;
    const k = KONFIG[kunci];
    const dataLama = daftar.find(function (item) { return item.kunci === kunci; });

    lblDebit.textContent = k.debit;
    lblDurasi.textContent = k.durasi;
    lblFrekuensi.textContent = k.frekuensi;
    lblPengguna.textContent = k.pengguna;
    petunjukTempat.textContent = k.petunjuk;

    inDebit.placeholder = 'Contoh: ' + k.contoh[0];
    inDurasi.placeholder = 'Contoh: ' + k.contoh[1];
    inFrekuensi.placeholder = 'Contoh: ' + k.contoh[2];
    inPengguna.placeholder = 'Contoh: ' + k.contoh[3];

    // toilet: durasi dikunci 1 karena yang dihitung adalah volume per flush
    inDurasi.readOnly = k.durasiTetap;

    if (dataLama) {
        // tempat ini sudah punya data, tampilkan supaya bisa diperbarui
        inDebit.value = dataLama.debitTeks;
        inDurasi.value = dataLama.durasiTeks;
        inFrekuensi.value = dataLama.frekuensiTeks;
        inPengguna.value = dataLama.penggunaTeks;
    } else {
        inDebit.value = '';
        inDurasi.value = k.durasiTetap ? '1' : '';
        inFrekuensi.value = '';
        inPengguna.value = '';
    }

    pesanForm.textContent = '';
    perbaruiVolume();
}

// hitung volume harian otomatis saat mengetik
function perbaruiVolume() {
    const liter = hitungLiter(
        ambilNilai(inDebit) || 0,
        ambilNilai(inDurasi) || 0,
        ambilNilai(inFrekuensi) || 0,
        ambilNilai(inPengguna) || 0
    );

    inVolume.value = formatAngka(liter / 1000, 3) + ' m³';
    volumeLiter.textContent = '= ' + formatAngka(liter, 1) + ' liter per hari';
}

[inDebit, inDurasi, inFrekuensi, inPengguna].forEach(function (elemen) {
    elemen.addEventListener('input', perbaruiVolume);
});

pilihTempat.addEventListener('change', terapkanTempat);

// tambah atau perbarui data satu tempat
formData.addEventListener('submit', function (e) {
    e.preventDefault();

    const kunci = pilihTempat.value;
    const debit = ambilNilai(inDebit);
    const durasi = ambilNilai(inDurasi);
    const frekuensi = ambilNilai(inFrekuensi);
    const pengguna = ambilNilai(inPengguna);

    // validasi: semua kolom harus berupa angka
    if (isNaN(debit) || isNaN(durasi) || isNaN(frekuensi) || isNaN(pengguna)) {
        pesanForm.textContent = 'Lengkapi semua kolom dengan angka. Desimal boleh memakai koma, contoh: 0,5.';
        return;
    }

    const liter = hitungLiter(debit, durasi, frekuensi, pengguna);

    if (liter <= 0) {
        pesanForm.textContent = 'Semua nilai harus lebih dari 0 agar volume harian dapat dihitung.';
        return;
    }

    const dataBaru = {
        kunci: kunci,
        nama: KONFIG[kunci].nama,
        debit: debit,
        durasi: durasi,
        frekuensi: frekuensi,
        pengguna: pengguna,
        liter: liter,
        debitTeks: inDebit.value,
        durasiTeks: inDurasi.value,
        frekuensiTeks: inFrekuensi.value,
        penggunaTeks: inPengguna.value
    };

    // kalau tempat sudah ada, data lama diganti
    const indeks = daftar.findIndex(function (item) { return item.kunci === kunci; });
    if (indeks === -1) {
        daftar.push(dataBaru);
    } else {
        daftar[indeks] = dataBaru;
    }

    pesanForm.textContent = '';
    tampilkanDaftar();

    // pindah otomatis ke tempat berikutnya yang belum diisi
    const urutan = Object.keys(KONFIG);
    const berikutnya = urutan.find(function (k) {
        return !daftar.some(function (item) { return item.kunci === k; });
    });
    if (berikutnya) {
        pilihTempat.value = berikutnya;
    }
    terapkanTempat();

    // kalau hasil sudah pernah dihitung, perbarui otomatis
    if (dataHasil) {
        hitung(true);
    }
});

// ---------- DAFTAR DATA ----------
function tampilkanDaftar() {
    if (daftar.length === 0) {
        daftarData.innerHTML = '<p class="data-empty">Belum ada data. Isi form di atas lalu klik "Tambah / Perbarui Data".</p>';
        return;
    }

    // urutkan sesuai urutan dropdown
    const urutan = Object.keys(KONFIG);
    const terurut = daftar.slice().sort(function (a, b) {
        return urutan.indexOf(a.kunci) - urutan.indexOf(b.kunci);
    });

    let baris = '';
    terurut.forEach(function (item) {
        baris += `
            <tr>
                <td><strong>${item.nama}</strong></td>
                <td>${formatAngka(item.debit, 3)}</td>
                <td>${formatAngka(item.durasi, 3)}</td>
                <td>${formatAngka(item.frekuensi, 3)}</td>
                <td>${formatAngka(item.pengguna, 0)}</td>
                <td><strong>${formatAngka(item.liter / 1000, 3)} m³</strong></td>
                <td>
                    <button type="button" class="btn-hapus" data-hapus="${item.kunci}" aria-label="Hapus data ${item.nama}">
                        <i data-lucide="trash-2"></i>
                    </button>
                </td>
            </tr>
        `;
    });

    daftarData.innerHTML = `
        <div class="data-table-wrap">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Tempat</th>
                        <th>Debit</th>
                        <th>Durasi</th>
                        <th>Frekuensi</th>
                        <th>Pengguna</th>
                        <th>Volume harian</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>${baris}</tbody>
            </table>
        </div>
    `;

    perbaruiIkon();
}

// hapus data lewat tombol tempat sampah
daftarData.addEventListener('click', function (e) {
    const tombol = e.target.closest('[data-hapus]');
    if (!tombol) {
        return;
    }

    const kunci = tombol.dataset.hapus;
    daftar = daftar.filter(function (item) { return item.kunci !== kunci; });
    tampilkanDaftar();
    terapkanTempat();

    if (daftar.length === 0) {
        resetHasil();
    } else if (dataHasil) {
        hitung(true);
    }
});

// kembalikan tampilan hasil ke kondisi awal
function resetHasil() {
    dataHasil = null;
    boxSimulasi.hidden = true;
    hasil.innerHTML = `
        <h3>Hasil Perhitungan</h3>
        <p>Hasil penggunaan air akan ditampilkan setelah data pengamatan dihitung.</p>
    `;
    tipsInfo.textContent = '';
    tampilkanTips('semua');
}

// ---------- PERHITUNGAN UTAMA ----------
// diam = true berarti dipanggil otomatis (tanpa pesan error & tanpa scroll)
function hitung(diam) {
    if (daftar.length === 0) {
        if (!diam) {
            dataHasil = null;
            boxSimulasi.hidden = true;
            hasil.innerHTML = `
                <h3>Hasil Perhitungan</h3>
                <p>Belum ada data pengamatan. Tambahkan minimal satu data terlebih dahulu.</p>
            `;
        }
        return;
    }

    const hari = ambilNilai(inHari);
    const tarif = ambilNilai(inTarif);
    const c = ambilNilai(inKonstanta);

    // validasi pengaturan
    if (isNaN(hari) || hari < 1 || hari > 31 || isNaN(tarif) || isNaN(c)) {
        if (!diam) {
            hasil.innerHTML = `
                <h3>Hasil Perhitungan</h3>
                <p>Periksa pengaturan perhitungan: hari per bulan (1–31), tarif, dan konstanta c harus berupa angka.</p>
            `;
            boxSimulasi.hidden = true;
        }
        return;
    }

    // daftar semua fasilitas (yang belum diisi dianggap 0)
    const fasilitas = Object.keys(KONFIG).map(function (kunci) {
        const data = daftar.find(function (item) { return item.kunci === kunci; });
        return {
            kunci: kunci,
            nama: KONFIG[kunci].nama,
            nilai: data ? data.liter : 0,
            terisi: Boolean(data)
        };
    });

    const total = fasilitas.reduce(function (jumlah, item) { return jumlah + item.nilai; }, 0);

    // deteksi otomatis fasilitas paling boros
    const boros = fasilitas.reduce(function (maks, item) {
        return item.nilai > maks.nilai ? item : maks;
    });

    // konversi ke meter kubik (1 m³ = 1000 liter)
    const harianM3 = total / 1000;
    const bulananM3 = harianM3 * hari;

    // simpan supaya bisa dipakai oleh slider simulasi
    dataHasil = {
        fasilitas: fasilitas,
        boros: boros,
        total: total,
        harianM3: harianM3,
        bulananM3: bulananM3,
        hari: hari,
        tarif: tarif,
        c: c
    };

    tampilkanHasil();

    // tampilkan simulasi penghematan
    boxSimulasi.hidden = false;
    perbaruiSimulasi();

    // tips otomatis: langsung tampilkan tips untuk fasilitas paling boros
    tampilkanTips(boros.kunci);
    tipsInfo.textContent =
        'Tips otomatis untuk fasilitas paling boros: ' + boros.nama +
        '. Klik "Semua" untuk melihat semua tips.';

    // di HP, geser layar ke hasil supaya langsung kelihatan
    if (!diam && window.innerWidth <= 992) {
        hasil.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

btnHitung.addEventListener('click', function () {
    hitung(false);
});

// pengaturan diubah -> hasil ikut diperbarui kalau sudah pernah dihitung
[inHari, inTarif, inKonstanta].forEach(function (elemen) {
    elemen.addEventListener('input', function () {
        if (dataHasil) {
            hitung(true);
        }
    });
});

// ---------- TAMPILAN HASIL ----------
function tampilkanHasil() {
    const d = dataHasil;
    const persenBoros = d.total > 0 ? (d.boros.nilai / d.total) * 100 : 0;

    // nilai tertinggi dipakai sebagai patokan tinggi grafik batang
    const nilaiMaks = Math.max.apply(null, d.fasilitas.map(function (f) { return f.nilai; }));

    // grafik batang perbandingan antarfasilitas
    let batang = '';
    d.fasilitas.forEach(function (item) {
        let tinggi = nilaiMaks > 0 ? (item.nilai / nilaiMaks) * 100 : 0;
        if (item.nilai > 0 && tinggi < 4) {
            tinggi = 4;
        }

        const kelasBoros = item.kunci === d.boros.kunci ? ' boros' : '';

        batang += `
            <div class="bar-item${kelasBoros}">
                <span class="bar-value">${formatAngka(item.nilai / 1000, 2)} m³</span>
                <div class="bar-track">
                    <div class="bar-fill" style="height: ${tinggi}%"></div>
                </div>
                <span class="bar-name">${item.nama}</span>
            </div>
        `;
    });

    // catatan kalau ada tempat yang belum diisi
    const belumDiisi = d.fasilitas.filter(function (f) { return !f.terisi; });
    const catatan = belumDiisi.length > 0
        ? `<p class="result-note">Belum diisi (dihitung 0): ${belumDiisi.map(function (f) { return f.nama; }).join(', ')}.</p>`
        : '';

    hasil.innerHTML = `
        <h3>Hasil Perhitungan</h3>

        <div class="calculator-result">
            <span class="result-label">Total penggunaan air per hari</span>
            <span class="result-value">${formatAngka(d.harianM3, 2)} m³</span>
            <span class="result-unit">≈ ${formatAngka(d.total, 0)} liter per hari</span>
        </div>

        ${catatan}

        <div class="result-stats">
            <div class="result-stat">
                <small>Per bulan (${formatAngka(d.hari, 0)} hari)</small>
                <strong>${formatAngka(d.bulananM3, 2)} m³</strong>
            </div>
            <div class="result-stat">
                <small>Perkiraan biaya per bulan</small>
                <strong>${formatRupiah(d.bulananM3 * d.tarif)}</strong>
            </div>
        </div>

        <div class="equation-box">
            <span class="result-label">Persamaan linear penggunaan air</span>
            <div class="equation">${bentukPersamaan(d.harianM3, d.c)}</div>
            <small>
                x = jumlah hari, f(x) = total volume air (m³),
                m = penggunaan per hari (m³/hari), c = konstanta (m³).
            </small>
        </div>

        <div class="waste-alert">
            <i data-lucide="trending-up"></i>
            <div>
                <strong>Fasilitas paling boros: ${d.boros.nama}</strong>
                <p>
                    Menyumbang ${formatAngka(persenBoros, 1)}% dari total,
                    yaitu ${formatAngka(d.boros.nilai / 1000, 2)} m³ per hari.
                </p>
            </div>
        </div>

        <h4>Perbandingan antarfasilitas (m³ per hari)</h4>
        <div class="bar-chart">
            ${batang}
        </div>
    `;

    perbaruiIkon();
}

// ---------- SIMULASI PENGHEMATAN ----------
function perbaruiSimulasi() {
    const persen = parseFloat(slider.value) || 0;

    // label dan warna isi slider
    nilaiSlider.textContent = persen + '%';
    const isi = (persen / parseFloat(slider.max)) * 100;
    slider.style.background =
        'linear-gradient(90deg, var(--primary) ' + isi + '%, #d9eee2 ' + isi + '%)';

    if (!dataHasil) {
        return;
    }

    const d = dataHasil;
    const mBaru = d.harianM3 * (1 - persen / 100);
    const bulananBaru = mBaru * d.hari;
    const hematM3 = d.bulananM3 - bulananBaru;
    const hematRupiah = hematM3 * d.tarif;

    hasilSimulasi.innerHTML = `
        <div class="result-stats">
            <div class="result-stat">
                <small>Penggunaan baru per hari</small>
                <strong>${formatAngka(mBaru, 2)} m³</strong>
            </div>
            <div class="result-stat">
                <small>Penggunaan baru per bulan</small>
                <strong>${formatAngka(bulananBaru, 2)} m³</strong>
            </div>
            <div class="result-stat">
                <small>Air yang dihemat per bulan</small>
                <strong>${formatAngka(hematM3, 2)} m³</strong>
            </div>
            <div class="result-stat">
                <small>Biaya yang dihemat per bulan</small>
                <strong>${formatRupiah(hematRupiah)}</strong>
            </div>
        </div>

        <div class="equation-box">
            <span class="result-label">Persamaan setelah penghematan</span>
            <div class="equation">${bentukPersamaan(mBaru, d.c)}</div>
        </div>
    `;
}

// slider digeser -> hasil simulasi ikut berubah
slider.addEventListener('input', perbaruiSimulasi);

// ---------- TIPS HEMAT AIR ----------
function tampilkanTips(filter) {
    // tandai tombol filter yang aktif
    tombolFilter.forEach(function (tombol) {
        tombol.classList.toggle('active', tombol.dataset.filter === filter);
    });

    // saring tips sesuai kategori
    const daftarTips = TIPS.filter(function (tip) {
        return filter === 'semua' || tip.kategori === filter;
    });

    let kartu = '';
    daftarTips.forEach(function (tip) {
        const prioritas = dataHasil && dataHasil.boros.kunci === tip.kategori;
        const label = prioritas
            ? 'Prioritas · ' + LABEL_KATEGORI[tip.kategori]
            : LABEL_KATEGORI[tip.kategori];

        kartu += `
            <div class="tip-card${prioritas ? ' highlight' : ''}">
                <div class="tip-icon">
                    <i data-lucide="${tip.ikon}"></i>
                </div>
                <h3>${tip.judul}</h3>
                <p>${tip.isi}</p>
                <span class="tip-tag">${label}</span>
            </div>
        `;
    });

    tipsGrid.innerHTML = kartu;
    perbaruiIkon();
}

// klik tombol filter (selalu bisa diklik, dengan atau tanpa data)
tombolFilter.forEach(function (tombol) {
    tombol.addEventListener('click', function () {
        tampilkanTips(tombol.dataset.filter);

        // pesan otomatis hanya relevan untuk hasil perhitungan
        if (tombol.dataset.filter === 'semua' || !dataHasil) {
            tipsInfo.textContent = '';
        } else {
            tipsInfo.textContent = 'Menampilkan tips kategori: ' + LABEL_KATEGORI[tombol.dataset.filter] + '.';
        }
    });
});

// ---------- TAMPILAN AWAL ----------
terapkanTempat();
tampilkanDaftar();
tampilkanTips('semua');
perbaruiSimulasi();