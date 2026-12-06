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

    // 2. LOGIKA SUBMIT FORM LOGIN KE BACKEND PHP (api/login.php)
    const loginForm = document.getElementById('login-form');
    if (!loginForm) return;

    loginForm.addEventListener('submit', async function (event) {
        event.preventDefault();

        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value.trim();

        if (!email || !password) {
            alert('Mohon isi email dan password terlebih dahulu!');
            return;
        }

    try {
            const response = await fetch(`${API_URL}/login.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });
            const data = await response.json();

            if (data.status === 'success') {
                localStorage.setItem('cermat_user_name', data.user.nama);
                localStorage.setItem('cermat_user_email', data.user.email);
                localStorage.setItem('cermat_learning_stage', data.user.learning_stage.toString());
                localStorage.setItem('cermat_user_xp', data.user.xp.toString());

                window.location.href = 'beranda.html';
            } else {
                alert(data.message || 'Email atau password salah.');
            }
        } catch (err) {
            console.error('Error login:', err);
            alert('Tidak dapat terhubung ke server PHP. Pastikan Apache & MySQL aktif.');
        }
    });
});