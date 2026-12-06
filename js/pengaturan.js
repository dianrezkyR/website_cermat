document.addEventListener('DOMContentLoaded', async () => {
    // 1. CEK & TERAPKAN TEMA GELAP DARI LOCALSTORAGE SAAT HALAMAN DIMUAT
    const isDarkMode = localStorage.getItem('cermat_dark_mode') === 'true';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
    }

    // 2. CEK SESI LOGIN DARI LOCALSTORAGE
    const sessionEmail = (localStorage.getItem('cermat_user_email') || '').trim();
    if (!sessionEmail) {
        window.location.href = 'login.html';
        return;
    }

    // 3. SINKRONISASI DATA PENGGUNA DARI BACKEND PHP (api/get_user_data.php)
    try {
        const res = await fetch(`${API_URL}/get_user_data.php?email=${encodeURIComponent(sessionEmail)}`);
        if (res.status === 401) {
            localStorage.removeItem('cermat_user_email');
            window.location.href = 'login.html';
            return;
        }
        if (res.ok) {
            const data = await res.json();
            if (data.status === 'success' && data.user) {
                const u = data.user;
                localStorage.setItem('cermat_user_name', u.nama);
                localStorage.setItem('cermat_user_email', u.email);
                localStorage.setItem('cermat_learning_stage', u.learning_stage.toString());
                localStorage.setItem('cermat_user_xp', u.xp.toString());
                localStorage.setItem('cermat_ach_langkah_pertama', u.achievements.includes('langkah_pertama') ? 'true' : 'false');
                localStorage.setItem('cermat_activities', JSON.stringify(u.activities || []));
            }
        }
    } catch (err) {
        // Fallback aman menggunakan localStorage jika server sedang tidak terjangkau
    }

    // 4. MUAT DATA PENGGUNA, HURUF AVATAR, LEVEL & STATISTIK PROFIL
    const savedName = (localStorage.getItem('cermat_user_name') || 'Pengguna').trim();
    const savedEmail = sessionEmail;
    const initialLetter = savedName ? savedName.charAt(0).toUpperCase() : 'U';

    const stage = parseInt(localStorage.getItem('cermat_learning_stage') || '1', 10);
    const hasLangkahPertama = localStorage.getItem('cermat_ach_langkah_pertama') === 'true';

    const matL1 = Math.min(4, Math.max(0, stage - 1));
    const matL2 = Math.min(3, Math.max(0, stage - 6));
    const matL3 = Math.min(3, Math.max(0, stage - 10));
    const matL4 = Math.min(3, Math.max(0, stage - 14));
    const totalMateriSelesai = matL1 + matL2 + matL3 + matL4;

    let levelSelesai = 0;
    if (stage >= 6) levelSelesai++;
    if (stage >= 10) levelSelesai++;
    if (stage >= 14) levelSelesai++;
    if (stage >= 18) levelSelesai++;

    let currentLevel = 1;
    if (stage >= 14) currentLevel = 4;
    else if (stage >= 10) currentLevel = 3;
    else if (stage >= 6) currentLevel = 2;

    const totalAchievement = hasLangkahPertama ? 1 : 0;

    document.querySelectorAll('.user-avatar').forEach((el) => {
        el.textContent = initialLetter;
    });
    document.querySelectorAll('.user-name').forEach((el) => {
        el.textContent = savedName;
    });
    document.querySelectorAll('.user-level').forEach((el) => {
        el.textContent = `Level ${currentLevel}`;
    });

    const inputNama = document.getElementById('input-nama');
    if (inputNama) inputNama.value = savedName;

    const profilAvatar = document.getElementById('profil-avatar');
    const profilName = document.getElementById('profil-name');
    const profilEmail = document.getElementById('profil-email');
    const profilBadgeLevel = document.getElementById('profil-badge-level');
    const profilBadgeMateri = document.getElementById('profil-badge-materi');

    if (profilAvatar) profilAvatar.textContent = initialLetter;
    if (profilName) profilName.textContent = savedName;
    if (profilEmail) profilEmail.textContent = savedEmail;
    if (profilBadgeLevel) profilBadgeLevel.textContent = `Level Belajar ${levelSelesai}/4`;
    if (profilBadgeMateri) profilBadgeMateri.textContent = `Materi Selesai ${totalMateriSelesai}/13`;

    const statProgresBelajar = document.getElementById('profil-stat-progres');
    const statMateriSelesai = document.getElementById('profil-stat-materi');
    const statAchievement = document.getElementById('profil-stat-achievement');

    if (statProgresBelajar) statProgresBelajar.textContent = `${levelSelesai}/4`;
    if (statMateriSelesai) statMateriSelesai.textContent = `${totalMateriSelesai}/13`;
    if (statAchievement) statAchievement.textContent = `${totalAchievement}`;

    // 5. LOGIKA SWITCH TAMPILAN (MODE GELAP ON/OFF)
    const toggleDark = document.getElementById('toggle-dark-mode');
    if (toggleDark) {
        toggleDark.checked = isDarkMode;
        toggleDark.addEventListener('change', function () {
            if (this.checked) {
                document.body.classList.add('dark-mode');
                localStorage.setItem('cermat_dark_mode', 'true');
            } else {
                document.body.classList.remove('dark-mode');
                localStorage.setItem('cermat_dark_mode', 'false');
            }
        });
    }

    // 6. LOGIKA SIMPAN PERUBAHAN NAMA KE MYSQL (api/update_profile.php)
    const formProfil = document.getElementById('form-ubah-profil');
    if (formProfil) {
        formProfil.addEventListener('submit', async function (e) {
            e.preventDefault();
            const namaBaru = document.getElementById('input-nama').value.trim();
            if (!namaBaru) {
                alert('Nama tidak boleh kosong!');
                return;
            }

            try {
                const res = await fetch(`${API_URL}/update_profile.php`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: sessionEmail, nama: namaBaru })
                });
                const data = await res.json();

                if (data.status === 'success') {
                    localStorage.setItem('cermat_user_name', namaBaru);
                    const hurufBaru = namaBaru.charAt(0).toUpperCase();

                    document.querySelectorAll('.user-avatar').forEach((el) => {
                        el.textContent = hurufBaru;
                    });
                    document.querySelectorAll('.user-name').forEach((el) => {
                        el.textContent = namaBaru;
                    });

                    alert('Nama berhasil diperbarui menjadi ' + namaBaru + '!');
                } else {
                    alert(data.message || 'Gagal memperbarui nama.');
                }
            } catch (err) {
                localStorage.setItem('cermat_user_name', namaBaru);
                const hurufBaru = namaBaru.charAt(0).toUpperCase();
                document.querySelectorAll('.user-avatar').forEach((el) => (el.textContent = hurufBaru));
                document.querySelectorAll('.user-name').forEach((el) => (el.textContent = namaBaru));
                alert('Nama berhasil diperbarui menjadi ' + namaBaru + '!');
            }
        });
    }

    // 7. LOGIKA POP-UP MODAL KELUAR DARI AKUN
    const modalKeluar = document.getElementById('modal-keluar');
    const btnBukaModal = document.getElementById('btn-buka-modal-keluar');
    const btnBatal = document.getElementById('btn-batal-keluar');
    const btnKeluar = document.getElementById('btn-konfirmasi-keluar');

    if (btnBukaModal && modalKeluar) {
        btnBukaModal.addEventListener('click', () => {
            modalKeluar.classList.add('show');
        });
    }

    if (btnBatal && modalKeluar) {
        btnBatal.addEventListener('click', () => {
            modalKeluar.classList.remove('show');
        });
    }

    if (btnKeluar) {
        btnKeluar.addEventListener('click', async () => {
            try {
                await fetch(`${API_URL}/logout.php`, { method: 'POST' });
            } catch (err) {
                // Abaikan jika offline
            }

            const keepDark = localStorage.getItem('cermat_dark_mode');
            localStorage.clear();
            if (keepDark) {
                localStorage.setItem('cermat_dark_mode', keepDark);
            }

            window.location.href = 'login.html';
        });
    }
});