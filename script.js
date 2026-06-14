function slowSmoothScroll(targetId, duration) {
    const target = document.querySelector(targetId);
    if (!target) return;

    const targetPosition = target.getBoundingClientRect().top + window.scrollY;
    const startPosition = window.scrollY;
    const distance = targetPosition - startPosition;
    let startTime = null;

    function animation(currentTime) {
        if (startTime === null) startTime = currentTime;
        const timeElapsed = currentTime - startTime;
        const run = easeInOutQuad(timeElapsed, startPosition, distance, duration);
        window.scrollTo(0, run);
        if (timeElapsed < duration) requestAnimationFrame(animation);
    }

    function easeInOutQuad(t, b, c, d) {
        t /= d / 2;
        if (t < 1) return c / 2 * t * t + b;
        t--;
        return -c / 2 * (t * (t - 2) - 1) + b;
    }

    requestAnimationFrame(animation);
}

function changeLang(lang) {
    const body = document.body;
    const btnFr = document.getElementById('btn-fr');
    const btnEn = document.getElementById('btn-en');
    const siteTitle = document.getElementById('siteTitle');
    const toggle = document.querySelector('.language-toggle');

    if (lang === 'en') {
        body.classList.add('en-mode');
        btnEn.classList.add('active');
        btnFr.classList.remove('active');
        siteTitle.textContent = "Luban Crochet & Beyond | Handmade Crochet";
    } else {
        body.classList.remove('en-mode');
        btnFr.classList.add('active');
        btnEn.classList.remove('active');
        siteTitle.textContent = "Luban Crochet & Beyond | Crochet Fait Main";
    }
    
    // Give the toggle a little "kick" animation when changed
    toggle.style.transform = "scale(0.95)";
    setTimeout(() => toggle.style.transform = "", 150);

    localStorage.setItem('luban_lang', lang);
}

function downloadVCard(btn) {
    const isEn = document.body.classList.contains('en-mode');
    const labels = btn.querySelectorAll('.link-btn__label');
    const originalTexts = Array.from(labels).map(l => l.textContent);
    btn.disabled = true;
    labels.forEach(l => l.textContent = isEn ? 'Saving...' : 'Enregistrement...');
    
    setTimeout(function () {
        const title = isEn ? 'Handmade Crochet & Custom Gifts' : 'Crochet Fait Main & Cadeaux Personnalisés';
        var vcf = [
            'BEGIN:VCARD','VERSION:3.0',
            'FN:Luban Crochet & Beyond','ORG:Luban Crochet & Beyond',
            'TITLE:' + title,
            'TEL;TYPE=WORK,VOICE:+212621725966',
            'EMAIL:info@lubancrochet.com',
            'URL:https://www.lubancrochet.com',
            'END:VCARD'
        ].join('\n');
        var blob = new Blob([vcf], { type: 'text/vcard' });
        var url  = URL.createObjectURL(blob);
        var a    = document.createElement('a');
        a.download = 'Luban_Crochet_Contact.vcf';
        a.href = url;
        a.click();
        URL.revokeObjectURL(url); // Clean up the object URL
        labels.forEach(l => l.textContent = isEn ? 'Saved ✓' : 'Enregistré ✓');
        btn.classList.add('link-btn--done');
        setTimeout(() => { 
            labels.forEach((l, i) => l.textContent = originalTexts[i]); 
            btn.disabled = false; 
        }, 2000);
    }, 350);
}

document.addEventListener('DOMContentLoaded', () => {
    // Load preferred language
    const savedLang = localStorage.getItem('luban_lang');
    if (savedLang) changeLang(savedLang);

    const saveBtn = document.getElementById('saveContactBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', function () { downloadVCard(this); });
    }

    const scrollHint = document.querySelector('.scroll-hint');
    if (scrollHint) {
        scrollHint.addEventListener('click', function(e) {
            e.preventDefault();
            const target = this.getAttribute('href');
            slowSmoothScroll(target, 800); // Faster 0.8s scroll
        });
    }

    // Auto-scroll for Services Grid on Mobile
    const servicesGrid = document.querySelector('.services-grid');
    if (servicesGrid) {
        let isAutoScrolling = true;
        let interval;

        const startAutoScroll = () => {
            interval = setInterval(() => {
                if (window.innerWidth <= 768 && isAutoScrolling) {
                    const firstItem = servicesGrid.querySelector('.service-item');
                    if (!firstItem) return;
                    const scrollStep = firstItem.getBoundingClientRect().width + 20; // Accurate width + gap
                    
                    if (servicesGrid.scrollLeft + servicesGrid.offsetWidth >= servicesGrid.scrollWidth - 10) {
                        servicesGrid.scrollTo({ left: 0, behavior: 'smooth' });
                    } else {
                        servicesGrid.scrollBy({ left: scrollStep, behavior: 'smooth' });
                    }
                }
            }, 2500); // Faster transitions every 2.5 seconds
        };

        startAutoScroll();

        // Pause scrolling when the user interacts with the cards
        const pauseAutoScroll = () => { isAutoScrolling = false; };
        const resumeAutoScroll = () => {
            clearTimeout(servicesGrid.resumeTimeout);
            servicesGrid.resumeTimeout = setTimeout(() => isAutoScrolling = true, 5000);
        };

        servicesGrid.addEventListener('touchstart', pauseAutoScroll, { passive: true });
        servicesGrid.addEventListener('touchend', resumeAutoScroll, { passive: true });
    }

    // Reveal Animation on Scroll
    const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal');
            }
        });
    }, observerOptions);
    document.querySelectorAll('.service-item, .work-card').forEach(el => observer.observe(el));

    // Scroll Logic: Back to Top & Language Toggle Visibility
    const backToTopBtn = document.getElementById('backToTop');
    const languageToggle = document.querySelector('.language-toggle');
    let lastScrollY = window.scrollY;

    window.addEventListener('scroll', () => {
        const currentScrollY = window.scrollY;

        // Back to Top button visibility
        if (backToTopBtn) {
            if (currentScrollY > 600) backToTopBtn.classList.add('show');
            else backToTopBtn.classList.remove('show');
        }

        // Language Switcher auto-hide logic
        if (languageToggle) {
            if (currentScrollY > lastScrollY && currentScrollY > 200) {
                // Scrolling down - hide
                languageToggle.classList.add('hide');
            } else {
                // Scrolling up or at top - show
                languageToggle.classList.remove('hide');
            }
        }
        lastScrollY = currentScrollY;
    }, { passive: true });

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            slowSmoothScroll('#top', 800);
        });
    }
});