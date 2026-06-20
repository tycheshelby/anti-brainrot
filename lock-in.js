const urlParams = new URLSearchParams(window.location.search);
const source = urlParams.get('source');

document.getElementById('back-btn').addEventListener('click', (e) => {
    e.preventDefault();
    if (window.history.length <= 1) {
        if (source === 'youtube') window.location.href = 'https://www.youtube.com/feed/subscriptions';
        else if (source === 'instagram') window.location.href = 'https://www.instagram.com/direct/';
        else if (source === 'tiktok') window.location.href = 'https://www.tiktok.com/messages';
        else if (source === 'facebook') window.location.href = 'https://www.facebook.com/messages';
        else window.close();
    } else {
        window.history.back();
    }
});

const images = [
    'images/terry-davis-cigarette.gif'
];
const randomImg = images[Math.floor(Math.random() * images.length)];
const imgElement = document.getElementById('lock-in-img');

if (imgElement) {
    imgElement.addEventListener('error', function() {
        this.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="100%" height="100%" fill="%23111"/><text x="50%" y="50%" font-size="24" fill="%23888" text-anchor="middle" dominant-baseline="middle">Add images to folder</text></svg>';
    });
    imgElement.src = randomImg;
}

const backBtn = document.getElementById('back-btn');
if (source) {
    let sourceName = source.charAt(0).toUpperCase() + source.slice(1);
    if (source === 'youtube') sourceName = 'YouTube';
    if (source === 'tiktok') sourceName = 'TikTok';
    backBtn.innerText = `⬅ Return to ${sourceName}`;
} else {
    backBtn.innerText = `⬅ Return to Previous Page`;
}
