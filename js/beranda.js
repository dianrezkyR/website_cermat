// ==========================================================================
// SINKRONISASI PROGRES BELAJAR KE HALAMAN BERANDA (beranda.html)
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    const stage = parseInt(localStorage.getItem('cermat_learning_stage') || '1', 10);

    // 1. Hitung jumlah materi selesai (Total 13 materi, latihan dikecualikan)
    const matL1 = Math.min(4, Math.max(0, stage - 1));  // Maks 4 materi
    const matL2 = Math.min(3, Math.max(0, stage - 6));  // Maks 3 materi
    const matL3 = Math.min(3, Math.max(0, stage - 10)); // Maks 3 materi
    const matL4 = Math.min(3, Math.max(0, stage - 14)); // Maks 3 materi

    const totalMateriSelesai = matL1 + matL2 + matL3 + matL4; // 0 s.d. 13
    const totalSemuaMateri = 13;

    // 2. Tentukan Level Aktif (1 - 4)
    let currentLevel = 1;
    if (stage >= 14) currentLevel = 4;
    else if (stage >= 10) currentLevel = 3;
    else if (stage >= 6) currentLevel = 2;

    const elLevelCount = document.getElementById('beranda-level-count');
    const elSidebarLevel = document.getElementById('sidebar-user-level');
    if (elLevelCount) elLevelCount.textContent = currentLevel;
    if (elSidebarLevel) elSidebarLevel.textContent = `Level ${currentLevel}`;

    // Update "0/13" -> "13/13"
    const elMateriCount = document.getElementById('beranda-materi-count');
    if (elMateriCount) {
        elMateriCount.textContent = `${totalMateriSelesai}/${totalSemuaMateri}`;
    }

    // 3. Update Progress Bar Ungu ("Menuju Level"): 0% kosong -> 100% penuh
    const elProgressBar = document.getElementById('beranda-progress-fill');
    if (elProgressBar) {
        const persenTotal = Math.round((totalMateriSelesai / totalSemuaMateri) * 100);
        elProgressBar.style.width = `${persenTotal}%`;
    }

    // 4. Update 4 Kartu Level di Section 3
    const daftarLevel = [
        { num: 1, unlocked: true, selesai: matL1, total: 4, latihanSelesai: stage >= 6 },
        { num: 2, unlocked: stage >= 6, selesai: matL2, total: 3, latihanSelesai: stage >= 10 },
        { num: 3, unlocked: stage >= 10, selesai: matL3, total: 3, latihanSelesai: stage >= 14 },
        { num: 4, unlocked: stage >= 14, selesai: matL4, total: 3, latihanSelesai: stage >= 18 }
    ];

    daftarLevel.forEach((lvl) => {
        const card = document.getElementById(`beranda-card-level-${lvl.num}`);
        const subText = document.getElementById(`beranda-sub-level-${lvl.num}`);
        const badge = document.getElementById(`beranda-badge-level-${lvl.num}`);
        if (!card || !subText || !badge) return;

        // Hitung persentase tiap level: 0% jika belum ada yang selesai, 100% jika selesai semua
        const persenLevel = lvl.latihanSelesai
            ? 100
            : Math.round((lvl.selesai / lvl.total) * 100);

        subText.textContent = `${lvl.selesai}/${lvl.total} materi selesai`;

        if (lvl.unlocked) {
            // Ubah class menjadi aktif seperti Level 1
            card.className = 'level-item-active';
            card.style.cursor = 'pointer';

            const icon = card.querySelector('img');
            const title = card.querySelector('h4');
            if (icon) icon.className = 'level-icon';
            if (title) title.className = 'level-title-active';
            subText.className = 'level-subtitle-active';

            badge.className = 'badge-percent';
            badge.textContent = `${persenLevel}%`;

            card.onclick = () => {
                window.location.href = 'belajar.html';
            };
        } else {
            // Tetap terkunci
            card.className = 'level-item-locked';
            badge.className = 'badge-locked';
            badge.textContent = 'Terkunci';
        }
    });
});