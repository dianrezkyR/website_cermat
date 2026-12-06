document.addEventListener('DOMContentLoaded', () => {
    // 1. LOGIKA TOMBOL LIHAT / SEMBUNYIKAN PASSWORD (ICON MATA)
    document.querySelectorAll('.toggle-password-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const inputField = document.getElementById(targetId);
            if (!inputField) return;

            const eyeOpen = btn.querySelector('.icon-eye-open');
            const eyeClosed = btn.querySelector('.icon-eye-closed');

            if (inputField.type === 'password') {
                inputField.type = 'text';
                if (eyeOpen) eyeOpen.style.display = 'none';
                if (eyeClosed) eyeClosed.style.display = 'block';
            } else {
                inputField.type = 'password';
                if (eyeOpen) eyeOpen.style.display = 'block';
                if (eyeClosed) eyeClosed.style.display = 'none';
            }
        });
    });

    // 2. LOGIKA SUBMIT FORM PENDAFTARAN KE BACKEND PHP (api/register.php)
    const registerForm = document.getElementById('register-form');
    if (!registerForm) return;

    registerForm.addEventListener('submit', async function (event) {
        event.preventDefault();

        const name = document.getElementById('reg-name').value.trim();
        const email = document.getElementById('reg-email').value.trim();
        const password = document.getElementById('reg-password').value.trim();
        const confirm = document.getElementById('reg-confirm').value.trim();
        const terms = document.getElementById('reg-terms').checked;

        if (!name || !email || !password || !confirm) {
            alert('Harap isi semua kolom pendaftaran terlebih dahulu!');
            return;
        }

        if (password.length < 6) {
            alert('Password minimal harus terdiri dari 6 karakter!');
            return;
        }

        if (password !== confirm) {
            alert('Konfirmasi password tidak cocok!');
            return;
        }

        if (!terms) {
            alert('Anda harus menyetujui syarat & ketentuan!');
            return;
        }

        try {
            const res = await fetch(`${API_URL}/register.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nama: name,
                    email: email,
                    password: password
                })
            });
            const data = await res.json();

            if (data.status === 'success') {
                localStorage.setItem('cermat_user_name', data.user.nama);
                localStorage.setItem('cermat_user_email', data.user.email);
                localStorage.setItem('cermat_learning_stage', '1');
                localStorage.setItem('cermat_user_xp', '0');
                localStorage.removeItem('cermat_ach_langkah_pertama');
                localStorage.removeItem('cermat_level_1_completed');
                localStorage.removeItem('cermat_level_2_completed');
                localStorage.removeItem('cermat_level_3_completed');
                localStorage.removeItem('cermat_level_4_completed');
                localStorage.setItem('cermat_activities', '[]');

                window.location.href = 'beranda.html';
            } else {
                alert(data.message || 'Gagal mendaftar. Silakan coba lagi.');
            }
        } catch (err) {
            alert('Tidak dapat terhubung ke server PHP. Pastikan Apache & MySQL aktif.');
        }
    });
});