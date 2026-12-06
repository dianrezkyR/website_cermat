const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(angka);
};

// 1. LOGIKA KALKULATOR TABUNGAN
document.getElementById('form-tabungan').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const target = parseFloat(document.getElementById('tab-target').value);
    const saatIni = parseFloat(document.getElementById('tab-saat-ini').value);
    const bulan = parseFloat(document.getElementById('tab-waktu').value);
    const boxHasil = document.getElementById('hasil-tabungan');

    if (bulan <= 0) {
        alert('Waktu target minimal 1 bulan!');
        return;
    }

    const kekurangan = target - saatIni;
    boxHasil.classList.add('active');

    if (kekurangan <= 0) {
        boxHasil.innerHTML = `Selamat! Tabunganmu sudah mencapai atau melebihi target.`;
        return;
    }

    const perBulan = kekurangan / bulan;
    boxHasil.innerHTML = `
        Kamu perlu menabung sebesar:
        <span class="calc-result-highlight">${formatRupiah(perBulan)} / bulan</span>
        selama ${bulan} bulan ke depan.
    `;
});

// 2. LOGIKA KALKULATOR PERSENTASE PENGELUARAN
document.getElementById('form-pengeluaran').addEventListener('submit', function(e) {
    e.preventDefault();

    const pemasukan = parseFloat(document.getElementById('peng-pemasukan').value);
    const pengeluaran = parseFloat(document.getElementById('peng-pengeluaran').value);
    const boxHasil = document.getElementById('hasil-pengeluaran');

    if (pemasukan <= 0) {
        alert('Total pemasukan harus lebih dari 0!');
        return;
    }

    const persentase = (pengeluaran / pemasukan) * 100;
    const sisa = pemasukan - pengeluaran;
    let status = persentase <= 50 ? 'Sangat Sehat' : persentase <= 80 ? 'Cukup Waspada' : 'Boros / Overbudget';

    boxHasil.classList.add('active');
    boxHasil.innerHTML = `
        Pengeluaranmu memakan <strong>${persentase.toFixed(1)}%</strong> dari pemasukan (${status}).
        <span class="calc-result-highlight">Sisa Uang: ${formatRupiah(sisa)}</span>
    `;
});

// 3. LOGIKA KALKULATOR TARGET
document.getElementById('form-target').addEventListener('submit', function(e) {
    e.preventDefault();

    const target = parseFloat(document.getElementById('trg-nominal').value);
    const dimiliki = parseFloat(document.getElementById('trg-dimiliki').value);
    const bulan = parseFloat(document.getElementById('trg-waktu').value);
    const boxHasil = document.getElementById('hasil-target');

    if (target <= 0 || bulan <= 0) {
        alert('Target nominal dan waktu harus lebih dari 0!');
        return;
    }

    const progresPersen = Math.min((dimiliki / target) * 100, 100);
    const sisaTarget = Math.max(target - dimiliki, 0);
    const cicilanBulanan = sisaTarget / bulan;

    boxHasil.classList.add('active');
    boxHasil.innerHTML = `
        Progres terkumpul: <strong>${progresPersen.toFixed(1)}%</strong><br>
        Kekurangan: <strong>${formatRupiah(sisaTarget)}</strong>
        <span class="calc-result-highlight">Butuh: ${formatRupiah(cicilanBulanan)} / bulan</span>
    `;
});