// Initialize AOS
AOS.init({
    duration: 1000,
    once: true,
    offset: 100
});

// Smooth scrolling: eased wheel/trackpad scrolling and gliding in-page links.
// Lenis falls back to normal scrolling when the OS asks for reduced motion.
const lenis = new Lenis({
    anchors: true,
    autoRaf: true
});

// Project screenshots: click a card to see its screenshot large (its link icon still opens the site)
const viewer = document.querySelector('.image-viewer');
const viewerImage = viewer.querySelector('img');
const viewerCaption = viewer.querySelector('.image-viewer-caption');

document.querySelectorAll('.projects-article-card').forEach(card => {
    card.addEventListener('click', event => {
        if (event.target.closest('a')) return;
        const image = card.querySelector('img');
        viewerImage.src = image.src;
        viewerImage.alt = image.alt;
        viewerCaption.textContent = card.querySelector('.title').firstChild.textContent.trim();
        viewer.showModal();
        lenis.stop();
    });
});

viewer.querySelector('.image-viewer-close').addEventListener('click', () => viewer.close());

// Clicking the dark backdrop closes the viewer
viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
});

viewer.addEventListener('close', () => lenis.start());

// Copy email address: icon turns into a check for 2s, screen readers hear "copied".
// If the clipboard is unavailable, select the address so it can be copied by hand.
const copyButton = document.querySelector('.copy-email');

copyButton.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(copyButton.dataset.email);
    } catch {
        window.getSelection().selectAllChildren(document.querySelector('.contact-email a'));
        return;
    }
    const icon = copyButton.querySelector('i');
    const status = document.querySelector('.copy-status');
    icon.className = 'fas fa-check';
    status.textContent = 'Email address copied';
    setTimeout(() => {
        icon.className = 'far fa-copy';
        status.textContent = '';
    }, 2000);
});