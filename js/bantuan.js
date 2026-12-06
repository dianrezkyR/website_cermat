document.addEventListener('DOMContentLoaded', () => {
    const faqButtons = document.querySelectorAll('.faq-question-btn');

    faqButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const currentItem = btn.parentElement;
            const isAlreadyOpen = currentItem.classList.contains('active');

            // Tutup semua item FAQ lain terlebih dahulu agar rapi
            document.querySelectorAll('.faq-item').forEach((item) => {
                item.classList.remove('active');
            });

            // Jika sebelumnya tertutup, buka item yang diklik
            if (!isAlreadyOpen) {
                currentItem.classList.add('active');
            }
        });
    });
});