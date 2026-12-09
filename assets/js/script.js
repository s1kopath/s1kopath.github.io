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