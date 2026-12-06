// ==========================================================================
// MANAJEMEN HALAMAN PROGRES SAYA (progress.html)
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    const stage = parseInt(localStorage.getItem('cermat_learning_stage') || '1', 10);
    const hasLangkahPertama = localStorage.getItem('cermat_ach_langkah_pertama') === 'true';

    // 1. Hitung jumlah materi & level selesai
    const matL1 = Math.min(4, Math.max(0, stage - 1));
    const matL2 = Math.min(3, Math.max(0, stage - 6));
    const matL3 = Math.min(3, Math.max(0, stage - 10));
    const matL4 = Math.min(3, Math.max(0, stage - 14));

    let levelSelesai = 0;
    if (stage >= 6) levelSelesai++;   // Level 1 tuntas
    if (stage >= 10) levelSelesai++;  // Level 2 tuntas
    if (stage >= 14) levelSelesai++;  // Level 3 tuntas
    if (stage >= 18) levelSelesai++;  // Level 4 tuntas

    // 2. Total XP: Awalnya 0, setiap menyelesaikan 1 level bertambah +25 XP
    const totalXP = levelSelesai * 25;
    const totalAchievement = hasLangkahPertama ? 1 : 0;

    // Update 3 Kotak Metrik Atas
    const elTotalXP = document.getElementById('progres-total-xp');
    const elLevelSelesai = document.getElementById('progres-level-selesai');
    const elAchievement = document.getElementById('progres-achievement');

    if (elTotalXP) elTotalXP.textContent = totalXP;
    if (elLevelSelesai) elLevelSelesai.textContent = `${levelSelesai}/4`;
    if (elAchievement) elAchievement.textContent = totalAchievement;

    // 3. Update Bar Progres Ke-4 Level (0% - 100%)
    const levelsData = [
        { num: 1, selesai: matL1, total: 4, tuntas: stage >= 6 },
        { num: 2, selesai: matL2, total: 3, tuntas: stage >= 10 },
        { num: 3, selesai: matL3, total: 3, tuntas: stage >= 14 },
        { num: 4, selesai: matL4, total: 3, tuntas: stage >= 18 }
    ];

    levelsData.forEach((lvl) => {
        const barFill = document.getElementById(`progres-bar-level-${lvl.num}`);
        const pctLabel = document.getElementById(`progres-pct-level-${lvl.num}`);
        if (!barFill) return;

        const persen = lvl.tuntas ? 100 : Math.round((lvl.selesai / lvl.total) * 100);
        barFill.style.width = `${persen}%`;
        if (pctLabel) pctLabel.textContent = `${persen}%`;
    });

    // 4. Render Daftar "Aktivitas Terakhir"
    const activityContainer = document.getElementById('progres-activity-list');
    if (!activityContainer) return;

    const activities = JSON.parse(localStorage.getItem('cermat_activities') || '[]');

    if (activities.length === 0) {
        activityContainer.innerHTML = `
            <div style="padding: 2.25rem 1.5rem; text-align: center; color: #64748B;">
                <p style="font-weight: 700; color: #0F172A; margin-bottom: 0.3rem;">Belum ada aktivitas belajar</p>
                <p style="font-size: 0.85rem; margin: 0;">Selesaikan level di halaman Belajar untuk melihat riwayat aktivitasmu di sini.</p>
            </div>
        `;
        return;
    }

    // Helper format waktu relatif (Baru saja, X menit lalu, dst.)
    function formatWaktuRelatif(timestamp) {
        const selisihDetik = Math.floor((Date.now() - timestamp) / 1000);
        if (selisihDetik < 60) return 'Baru saja';
        const menit = Math.floor(selisihDetik / 60);
        if (menit < 60) return `${menit} menit lalu`;
        const jam = Math.floor(menit / 60);
        if (jam < 24) return `${jam} jam lalu`;
        const hari = Math.floor(jam / 24);
        return `${hari} hari lalu`;
    }

    activityContainer.innerHTML = activities.map((act) => `
        <div class="activity-item">
            <div class="activity-left">
                <img src="${act.icon || 'assets/image/Belajar_1.png'}" alt="Aktivitas" class="activity-icon">
                <div>
                    <h4 class="activity-title">${act.title}</h4>
                    <p class="activity-time">${formatWaktuRelatif(act.timestamp)}</p>
                </div>
            </div>
            <span class="activity-xp">+${act.xp} XP</span>
        </div>
    `).join('');
});