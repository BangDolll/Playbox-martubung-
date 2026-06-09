const pricelist = {
    ps2: [
        { hari: 1, harga: 25000, teks: "1 Hari - Rp 25.000" },
        { hari: 3, harga: 75000, teks: "3 Hari - Rp 75.000" },
        { hari: 5, harga: 120000, teks: "5 Hari - Rp 120.000" },
        { hari: 7, harga: 160000, teks: "7 Hari - Rp 160.000" }
    ],
    ps3: [
        { hari: 1, harga: 65000, teks: "1 Hari - Rp 65.000" },
        { hari: 3, harga: 190000, teks: "3 Hari - Rp 190.000" },
        { hari: 5, harga: 250000, teks: "5 Hari - Rp 250.000" },
        { hari: 7, harga: 440000, teks: "7 Hari - Rp 440.000" }
    ],
    ps4: [
        { hari: 1, harga: 100000, teks: "1 Hari - Rp 100.000" },
        { hari: 3, harga: 300000, teks: "3 Hari - Rp 300.000" },
        { hari: 5, harga: 480000, teks: "5 Hari - Rp 480.000" },
        { hari: 7, harga: 600000, teks: "7 Hari - Rp 600.000" }
    ]
};

// Ambil Elemen DOM
const modal = document.getElementById('booking-modal');
const closeBtn = document.querySelector('.close-btn');
const selectKonsol = document.getElementById('konsol');
const selectDurasi = document.getElementById('durasi');
const totalHargaTxt = document.getElementById('total-harga');
const formRental = document.getElementById('rental-form');

// Fungsi khusus untuk membuka modal lewat HTML (Jika dibutuhkan)
function bukaModal(jenisKonsol) {
    if (selectKonsol) {
        selectKonsol.value = jenisKonsol;
        selectKonsol.dispatchEvent(new Event('change'));
    }
    if (modal) {
        modal.style.display = "block";
    }
}

// 1. Logika Buka Tutup Modal Pop-Up via Class Button
document.querySelectorAll('.btn-sewa').forEach((tombol, index) => {
    tombol.addEventListener('click', () => {
        const jenisKonsol = ['ps2', 'ps3', 'ps4'];
        
        if (selectKonsol) {
            selectKonsol.value = jenisKonsol[index];
            selectKonsol.dispatchEvent(new Event('change'));
        }
        
        if (modal) {
            modal.style.display = "block";
        }
    });
});

// Tombol Close (X) di Klik
if (closeBtn) {
    closeBtn.addEventListener('click', () => {
        modal.style.display = "none";
    });
}

// Klik di Luar Kotak Putih Modal -> Otomatis Tutup
window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = "none";
    }
});

// 2. Mengubah Opsi Durasi Berdasarkan Konsol
if (selectKonsol) {
    selectKonsol.addEventListener('change', function() {
        const infoKonsol = this.value;
        selectDurasi.innerHTML = '<option value="">-- Pilih Durasi --</option>';
        selectDurasi.disabled = true;
        totalHargaTxt.innerText = "Rp 0";

        if (infoKonsol && pricelist[infoKonsol]) {
            selectDurasi.disabled = false;
            pricelist[infoKonsol].forEach(item => {
                const option = document.createElement('option');
                option.value = item.harga;
                option.setAttribute('data-hari', item.hari);
                option.textContent = item.teks;
                selectDurasi.appendChild(option);
            });
        }
    });
}

// Update Live Total Harga
if (selectDurasi) {
    selectDurasi.addEventListener('change', function() {
        const hargaDipilih = this.value;
        if (hargaDipilih) {
            totalHargaTxt.innerText = "Rp " + parseInt(hargaDipilih).toLocaleString('id-ID');
        } else {
            totalHargaTxt.innerText = "Rp 0";
        }
    });
}

// 3. Validasi & Pengiriman Formulir ke WhatsApp
if (formRental) {
    formRental.addEventListener('submit', function(e) {
        e.preventDefault();

        // Validasi Pilihan Jaminan (Minimal 2 Berkas)
        const checkboxesJaminan = document.querySelectorAll('.jaminan-cb:checked');
        const errorText = document.getElementById('error-jaminan');
        
        if (checkboxesJaminan.length < 2) {
            if (errorText) {
                errorText.style.display = 'block';
                errorText.scrollIntoView({ behavior: 'smooth' });
            } else {
                alert("Silakan pilih minimal 2 jaminan identitas asli!");
            }
            return;
        } else {
            if (errorText) errorText.style.display = 'none';
        }

        // Ambil Data Inputan
        const nama = document.getElementById('nama').value;
        const whatsapp = document.getElementById('whatsapp').value;
        const namaKonsol = selectKonsol.options[selectKonsol.selectedIndex].text;
        const opsiDurasi = selectDurasi.options[selectDurasi.selectedIndex];
        const totalBayar = totalHargaTxt.innerText;
        const jumlahHari = opsiDurasi.getAttribute('data-hari');

        // Menggabungkan pilihan jaminan
        let daftarJaminan = [];
        checkboxesJaminan.forEach(cb => daftarJaminan.push(cb.value));
        const teksJaminan = daftarJaminan.join(' & ');

        // Nomor WhatsApp Playbox Martubung (Sudah Bersih dari Simbol)
        const nomorAdmin = "6285169107421"; 

        // Draft Format Chat
        const teksPesanan = `*NOTIFIKASI SEWA - PLAYBOX MARTUBUNG*\n` +
                            `-----------------------------------------\n` +
                            `*Nama Penyewa:* ${nama}\n` +
                            `*No. WhatsApp:* ${whatsapp}\n` +
                            `*Unit Sewa:* ${namaKonsol}\n` +
                            `*Durasi Sewa:* ${jumlahHari} Hari\n` +
                            `*Jaminan (2 Dokumen):* ${teksJaminan}\n` +
                            `*Total Pembayaran:* ${totalBayar}\n` +
                            `-----------------------------------------\n` +
                            `_Penyewa telah membaca dan menyetujui seluruh Peraturan & Perjanjian Sewa Playbox Martubung._`;

        // Memanggil variabel nomorAdmin yang benar ke dalam URL WhatsApp
        const urlWhatsApp = `https://api.whatsapp.com/send?phone=${nomorAdmin}&text=${encodeURIComponent(teksPesanan)}`;
        
        window.open(urlWhatsApp, '_blank');
    });
}
