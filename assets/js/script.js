// Initialize AOS
AOS.init({
    duration: 1000,
    once: true,
    offset: 100
});

// Smooth scrolling: eased wheel/trackpad scrolling and gliding in-page links.
// Lenis falls back to normal scrolling when the OS asks for reduced motion.
new Lenis({
    anchors: true,
    autoRaf: true
});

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