document.addEventListener('DOMContentLoaded', () => {
    const imgElement = document.getElementById('mascot-frame-player');
    if (!imgElement) return;

    // Ambil lokasi folder otomatis dari atribut src gambar di HTML (misal: "assets/image/mascot/")
    const currentSrc = imgElement.getAttribute('src');
    const folderPath = currentSrc.substring(0, currentSrc.lastIndexOf('/') + 1);

    const totalFrames = 30;
    const fileExt = '.png';
    const fps = 12;

    const frames = [];

    // Preload 30 gambar ke memori
    for (let i = 1; i <= totalFrames; i++) {
        const path = `${folderPath}${i}${fileExt}`;
        const img = new Image();
        img.src = path;
        frames.push(path);
    }

    // Langsung jalankan loop animasi
    let currentFrame = 0;
    setInterval(() => {
        imgElement.src = frames[currentFrame];
        currentFrame = (currentFrame + 1) % totalFrames;
    }, 1000 / fps);
});