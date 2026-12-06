// ==========================================================================
// MANAJEMEN PROGRES, ACHIEVEMENT, AKTIVITAS & KUIS LEVEL 1 - LEVEL 4 CERMAT
// (TERINTEGRASI DENGAN BACKEND PHP & MYSQL)
// ==========================================================================

function getUnlockedStage() {
    return parseInt(localStorage.getItem('cermat_learning_stage') || '1', 10);
}

// Helper: Kirim progres ke backend PHP (api/update_progress.php)
async function syncProgressToServer(payload) {
    const email = localStorage.getItem('cermat_user_email') || '';
    try {
        const res = await fetch(`${API_URL}/update_progress.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...payload, email })
        });
        if (res.ok) {
            return await res.json();
        }
    } catch (err) {
        // Fallback aman
    }
    return null;
}

// Dipanggil saat klik "Masteri sudah diselesaikan"
async function selesaikanMateri(tahapBerikutnya, halamanTujuan) {
    const currentStage = getUnlockedStage();
    if (tahapBerikutnya > currentStage) {
        localStorage.setItem('cermat_learning_stage', tahapBerikutnya.toString());
        await syncProgressToServer({
            next_stage: tahapBerikutnya
        });
    }
    window.location.href = halamanTujuan;
}

// Catat aktivitas, tambah +25 XP setiap 1 level selesai, dan kirim ke MySQL
async function catatLevelSelesai(levelNum, judulLevel, nextStage, achievementCode = '') {
    const keyDone = `cermat_level_${levelNum}_completed`;
    const isAlreadyDone = localStorage.getItem(keyDone) === 'true';
    const activityTitle = `Level ${levelNum} "${judulLevel}" selesai`;

    if (!isAlreadyDone) {
        localStorage.setItem(keyDone, 'true');

        // Tambah +25 XP di localStorage
        const currentXP = parseInt(localStorage.getItem('cermat_user_xp') || '0', 10);
        localStorage.setItem('cermat_user_xp', (currentXP + 25).toString());

        // Simpan ke daftar Aktivitas Terakhir di localStorage
        const activities = JSON.parse(localStorage.getItem('cermat_activities') || '[]');
        activities.unshift({
            title: activityTitle,
            xp: 25,
            icon: 'assets/image/Belajar_1.png',
            timestamp: Date.now()
        });
        localStorage.setItem('cermat_activities', JSON.stringify(activities));
    }

    // Kirim pembaruan stage, +25 XP, aktivitas & achievement ke database MySQL
    return await syncProgressToServer({
        next_stage: nextStage,
        activity_title: activityTitle,
        xp_reward: 25,
        achievement_code: achievementCode
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    // Sinkronkan stage terbaru dari database MySQL saat membuka halaman
    try {
        const sessionEmail = localStorage.getItem('cermat_user_email') || '';
        const res = await fetch(`${API_URL}/get_user_data.php?email=${encodeURIComponent(sessionEmail)}`);
        if (res.ok) {
            const data = await res.json();
            if (data.status === 'success' && data.user) {
                localStorage.setItem('cermat_learning_stage', data.user.learning_stage.toString());
                localStorage.setItem('cermat_user_xp', data.user.xp.toString());
                localStorage.setItem('cermat_ach_langkah_pertama', data.user.achievements.includes('langkah_pertama') ? 'true' : 'false');
                localStorage.setItem('cermat_activities', JSON.stringify(data.user.activities || []));
            }
        }
    } catch (e) {
        // Tetap gunakan localStorage jika offline/non-PHP
    }

    const unlockedStage = getUnlockedStage();

    // ======================================================================
    // 1. LOGIKA HALAMAN belajar.html (MEMBUKA LEVEL 1 - 4 SESUAI DESAIN ASLI)
    // ======================================================================
    if (window.location.pathname.includes('belajar.html')) {
        // Update subjudul jumlah materi selesai per level ("X/4 materi selesai", dll.)
        const matL1 = Math.min(4, Math.max(0, unlockedStage - 1));
        const matL2 = Math.min(3, Math.max(0, unlockedStage - 6));
        const matL3 = Math.min(3, Math.max(0, unlockedStage - 10));
        const matL4 = Math.min(3, Math.max(0, unlockedStage - 14));

        const levelHeaders = document.querySelectorAll('.level-badge-header');
        const progresSubtitles = [
            `${matL1}/4 materi selesai`,
            `${matL2}/3 materi selesai`,
            `${matL3}/3 materi selesai`,
            `${matL4}/3 materi selesai`
        ];
        levelHeaders.forEach((header, idx) => {
            const sub = header.querySelector('.level-header-subtitle');
            if (sub && progresSubtitles[idx] !== undefined) {
                sub.textContent = progresSubtitles[idx];
            }
        });

        const daftarSemuaMateri = [
            // --- LEVEL 1 (Stage 1 - 5) ---
            { stage: 1, titleMatch: '1 -pemasukan', url: 'level1-pemasukan.html', isFirstInLevel: true },
            { stage: 2, titleMatch: '2 - pengeluaran', url: 'level1-pengeluaran.html' },
            { stage: 3, titleMatch: '3 - saldo', url: 'level1-saldo.html' },
            { stage: 4, titleMatch: '4 - kebutuhan dan keinginan', url: 'level1-kebutuhan.html' },
            { stage: 5, titleMatch: 'latihan : kebutuhan vs keinginan', url: 'level1-latihan.html' },

            // --- LEVEL 2 (Stage 6 - 9) ---
            { stage: 6, titleMatch: '1 - mengatur pengeluaran', url: 'level2-pengeluaran.html', isFirstInLevel: true },
            { stage: 7, titleMatch: '2 - menentukan prioritas', url: 'level2-prioritas.html' },
            { stage: 8, titleMatch: '3 - kebiasaan keuangan', url: 'level2-kebiasaan.html' },
            { stage: 9, titleMatch: 'latihan : menentukan prioritas', url: 'level2-latihan.html' },

            // --- LEVEL 3 (Stage 10 - 13) ---
            { stage: 10, titleMatch: '1 - menabung', url: 'level3-menabung.html', isFirstInLevel: true },
            { stage: 11, titleMatch: '2 - target keuangan', url: 'level3-target.html' },
            { stage: 12, titleMatch: '3 - dana darurat', url: 'level3-darurat.html' },
            { stage: 13, titleMatch: 'latihan : mengatur', url: 'level3-latihan.html' },

            // --- LEVEL 4 (Stage 14 - 17) ---
            { stage: 14, titleMatch: '1 - pengeluaran impulsif', url: 'level4-impulsif.html', isFirstInLevel: true },
            { stage: 15, titleMatch: '2 - membandingkan pilihan', url: 'level4-membandingkan.html' },
            { stage: 16, titleMatch: '3 - konsekuensi keputusan', url: 'level4-konsekuensi.html' },
            { stage: 17, titleMatch: 'latihan :', url: 'level4-latihan.html', isLevel4Quiz: true }
        ];

        const allCards = document.querySelectorAll('.learn-card-active, .learn-card-locked, .learn-card-dashed');

        allCards.forEach((card) => {
            const titleEl = card.querySelector('h4');
            if (!titleEl) return;
            const titleText = titleEl.textContent.trim().toLowerCase();

            const materi = daftarSemuaMateri.find((m) => {
                if (m.isLevel4Quiz) {
                    return titleText.includes('latihan : perencanaan') || titleText.includes('latihan : pengambilan');
                }
                return titleText.includes(m.titleMatch);
            });

            if (!materi) return;

            const badge = card.querySelector('.badge-locked, .badge-percent');

            if (materi.stage <= unlockedStage) {
                card.style.cursor = 'pointer';

                if (materi.isFirstInLevel) {
                    if (badge) badge.textContent = 'Mulai';
                } else {
                    card.style.backgroundColor = '#ffffff';
                    card.style.borderColor = '#99CEC7';
                    card.style.opacity = '1';

                    if (badge) {
                        badge.outerHTML = `<span style="background-color:#146E65; color:#ffffff; padding:0.45rem 1.35rem; border-radius:9999px; font-size:0.75rem; font-weight:700; display:inline-block;">Mulai</span>`;
                    }
                }

                if (card.tagName.toLowerCase() === 'a') {
                    card.setAttribute('href', materi.url);
                } else {
                    card.onclick = () => {
                        window.location.href = materi.url;
                    };
                }
            } else {
                card.style.cursor = 'not-allowed';
                if (materi.isFirstInLevel) {
                    card.style.opacity = '0.55';
                    if (badge) badge.textContent = 'Terkunci';
                }
                card.onclick = (e) => {
                    e.preventDefault();
                };
            }
        });
    }

    // ======================================================================
    // 2. LOGIKA LATIHAN LEVEL 1 + POP-UP ACHIEVEMENT "LANGKAH PERTAMA"
    // ======================================================================
    const quizRows = document.querySelectorAll('.quiz-item-row');
    const btnPeriksa = document.getElementById('btn-periksa-jawaban');
    const modalAchievement = document.getElementById('modal-achievement-level1');

    if (quizRows.length > 0 && btnPeriksa) {
        quizRows.forEach((row) => {
            const buttons = row.querySelectorAll('.btn-quiz-opt');
            buttons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    buttons.forEach((b) => b.classList.remove('selected', 'correct', 'wrong'));
                    btn.classList.add('selected');
                });
            });
        });

        btnPeriksa.addEventListener('click', async () => {
            let semuaTerjawab = true;
            quizRows.forEach((row) => {
                if (!row.querySelector('.btn-quiz-opt.selected')) {
                    semuaTerjawab = false;
                }
            });

            if (!semuaTerjawab) {
                alert('Silakan pilih jawaban untuk semua soal terlebih dahulu!');
                return;
            }

            quizRows.forEach((row) => {
                const kunciJawaban = row.getAttribute('data-answer');
                const selectedBtn = row.querySelector('.btn-quiz-opt.selected');
                const pilihanUser = selectedBtn.getAttribute('data-choice');

                selectedBtn.classList.remove('selected');
                if (pilihanUser === kunciJawaban) {
                    selectedBtn.classList.add('correct');
                } else {
                    selectedBtn.classList.add('wrong');
                }
            });

            // Buka Level 2 pertama (Stage 6: 1 - Mengatur Pengeluaran)
            if (getUnlockedStage() < 6) {
                localStorage.setItem('cermat_learning_stage', '6');
            }

            const sudahDapatLangkahPertama = localStorage.getItem('cermat_ach_langkah_pertama') === 'true';

            // Simpan ke MySQL (stage 6, +25 XP, aktivitas & achievement 'langkah_pertama')
            const serverRes = await catatLevelSelesai(1, 'Dasar-Dasar Keuangan', 6, 'langkah_pertama');

            const isBaruDapat = serverRes ? serverRes.is_new_achievement : !sudahDapatLangkahPertama;

            if (isBaruDapat) {
                localStorage.setItem('cermat_ach_langkah_pertama', 'true');
                if (modalAchievement) {
                    setTimeout(() => {
                        modalAchievement.classList.add('show');
                    }, 700);
                }
            }
        });
    }

    // ======================================================================
    // 3. LOGIKA LATIHAN LEVEL 2 & LEVEL 4 (PILIHAN GANDA A, B, C)
    // ======================================================================
    const mcButtons = document.querySelectorAll('.mc-option-btn');
    if (mcButtons.length > 0) {
        const quizWrapper = document.querySelector('[data-next-stage]');
        const nextStage = quizWrapper ? parseInt(quizWrapper.getAttribute('data-next-stage'), 10) : 10;

        mcButtons.forEach((btn) => {
            btn.addEventListener('click', async () => {
                mcButtons.forEach((b) => b.classList.remove('correct', 'wrong'));

                const isCorrect = btn.getAttribute('data-correct') === 'true';
                if (isCorrect) {
                    btn.classList.add('correct');
                    if (getUnlockedStage() < nextStage) {
                        localStorage.setItem('cermat_learning_stage', nextStage.toString());
                    }

                    if (nextStage === 10) {
                        await catatLevelSelesai(2, 'Mengelola Keuangan', 10);
                    } else if (nextStage === 18) {
                        await catatLevelSelesai(4, 'Pengambilan Keputusan', 18);
                    }
                } else {
                    btn.classList.add('wrong');
                }
            });
        });
    }

    // ======================================================================
    // 4. LOGIKA LATIHAN LEVEL 3 (SIMULASI ALOKASI UANG RP600.000)
    // ======================================================================
    const inputSekolah = document.getElementById('input-kebutuhan-sekolah');
    const inputTabungan = document.getElementById('input-tabungan');
    const inputDarurat = document.getElementById('input-dana-darurat');
    const totalDisplay = document.getElementById('total-alokasi-display');
    const btnPeriksaAlokasi = document.getElementById('btn-periksa-alokasi');
    const feedbackAlokasi = document.getElementById('alloc-feedback');

    if (inputSekolah && inputTabungan && inputDarurat && btnPeriksaAlokasi) {
        const targetTotal = 600000;
        const formatRp = (angka) => 'Rp' + angka.toLocaleString('id-ID');

        const hitungLiveTotal = () => {
            const val1 = parseInt(inputSekolah.value.replace(/\D/g, ''), 10) || 0;
            const val2 = parseInt(inputTabungan.value.replace(/\D/g, ''), 10) || 0;
            const val3 = parseInt(inputDarurat.value.replace(/\D/g, ''), 10) || 0;
            const total = val1 + val2 + val3;

            totalDisplay.textContent = `Total dialokasikan: ${formatRp(total)} dari Rp600.000`;
            return { val1, val2, val3, total };
        };

        [inputSekolah, inputTabungan, inputDarurat].forEach((inp) => {
            inp.addEventListener('input', () => {
                feedbackAlokasi.className = 'alloc-feedback-box';
                hitungLiveTotal();
            });
        });

        btnPeriksaAlokasi.addEventListener('click', async () => {
            const { val1, val2, val3, total } = hitungLiveTotal();

            if (val1 <= 0 || val2 <= 0 || val3 <= 0) {
                feedbackAlokasi.className = 'alloc-feedback-box error';
                feedbackAlokasi.textContent = 'Ketiga pos (Kebutuhan Sekolah, Tabungan, dan Dana Darurat) harus diisi lebih dari Rp0!';
                return;
            }

            if (total === targetTotal) {
                feedbackAlokasi.className = 'alloc-feedback-box success';
                feedbackAlokasi.textContent = 'Tepat sekali! Total alokasi kamu pas Rp600.000 dan terbagi seimbang ke ketiga pos.';
                if (getUnlockedStage() < 14) {
                    localStorage.setItem('cermat_learning_stage', '14');
                }

                await catatLevelSelesai(3, 'Menabung dan Target Keuangan', 14);
            } else if (total < targetTotal) {
                const sisa = targetTotal - total;
                feedbackAlokasi.className = 'alloc-feedback-box error';
                feedbackAlokasi.textContent = `Total alokasi masih kurang ${formatRp(sisa)} dari Rp600.000. Sesuaikan kembali pembagianmu.`;
            } else {
                const lebih = total - targetTotal;
                feedbackAlokasi.className = 'alloc-feedback-box error';
                feedbackAlokasi.textContent = `Total alokasi melebihi anggaran sebesar ${formatRp(lebih)} dari Rp600.000. Kurangi salah satu pos.`;
            }
        });
    }
});