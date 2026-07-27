(() => {
    'use strict';

    const $ = (selector, context = document) => context.querySelector(selector);
    const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
    const params = new URLSearchParams(window.location.search);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const visualTest = params.get('visualTest') === '1';

    if (visualTest) {
        document.body.classList.add('visual-test');
    }

    function setModalState(open) {
        document.body.classList.toggle('has-modal', open);
    }

    function initImageFallbacks() {
        $$('img').forEach((image) => {
            const markBroken = () => image.closest('.media-fallback')?.classList.add('is-broken');
            image.addEventListener('error', markBroken, { once: true });
            if (image.complete && image.naturalWidth === 0) {
                markBroken();
            }
        });
    }

    function initHeader() {
        const header = $('#site-header');
        const scrollTop = $('.scroll-top');
        let queued = false;

        const update = () => {
            queued = false;
            const desktop = window.innerWidth > 991;
            header?.classList.toggle('is-sticky', desktop && window.scrollY > 1);
            scrollTop?.classList.toggle('is-visible', window.scrollY > (header?.offsetHeight || 90));

            if (!reduceMotion && desktop) {
                document.documentElement.style.setProperty('--hero-parallax', `${Math.min(window.scrollY * 0.12, 100)}px`);
            }
        };

        const queueUpdate = () => {
            if (!queued) {
                queued = true;
                window.requestAnimationFrame(update);
            }
        };

        window.addEventListener('scroll', queueUpdate, { passive: true });
        window.addEventListener('resize', queueUpdate);
        update();
    }

    function initMobileMenu() {
        const toggle = $('.menu-toggle');
        const menu = $('#mobile-menu');
        const backdrop = $('.mobile-menu-backdrop');
        if (!toggle || !menu || !backdrop) return;

        const close = (restoreFocus = true) => {
            toggle.setAttribute('aria-expanded', 'false');
            toggle.setAttribute('aria-label', 'Mở menu');
            menu.setAttribute('aria-hidden', 'true');
            menu.classList.remove('is-open');
            backdrop.classList.remove('is-open');
            document.body.classList.remove('menu-open');
            if (restoreFocus) toggle.focus();
        };

        const open = () => {
            toggle.setAttribute('aria-expanded', 'true');
            toggle.setAttribute('aria-label', 'Đóng menu');
            menu.setAttribute('aria-hidden', 'false');
            menu.classList.add('is-open');
            backdrop.classList.add('is-open');
            document.body.classList.add('menu-open');
            $('a', menu)?.focus();
        };

        toggle.addEventListener('click', () => {
            if (toggle.getAttribute('aria-expanded') === 'true') {
                close(false);
            } else {
                open();
            }
        });
        backdrop.addEventListener('click', () => close());
        $$('a', menu).forEach((link) => link.addEventListener('click', () => close(false)));
        window.addEventListener('resize', () => {
            if (window.innerWidth > 991 && toggle.getAttribute('aria-expanded') === 'true') {
                close(false);
            }
        });

        return { close };
    }

    function initHero() {
        const root = $('[data-carousel="hero"]');
        if (!root) return;
        const slides = $$('[data-slide]', root);
        const dots = $$('[data-slide-to]', root);
        let index = 0;
        let timer = null;
        let touchStartX = 0;

        const show = (next) => {
            index = (next + slides.length) % slides.length;
            slides.forEach((slide, slideIndex) => {
                const active = slideIndex === index;
                slide.classList.toggle('is-active', active);
                slide.setAttribute('aria-hidden', active ? 'false' : 'true');
            });
            dots.forEach((dot, dotIndex) => dot.setAttribute('aria-current', dotIndex === index ? 'true' : 'false'));
        };

        const start = () => {
            if (!visualTest && !reduceMotion) {
                window.clearInterval(timer);
                timer = window.setInterval(() => show(index + 1), 8000);
            }
        };

        dots.forEach((dot) => dot.addEventListener('click', () => {
            show(Number(dot.dataset.slideTo));
            start();
        }));

        root.addEventListener('touchstart', (event) => {
            touchStartX = event.changedTouches[0].clientX;
        }, { passive: true });
        root.addEventListener('touchend', (event) => {
            const delta = event.changedTouches[0].clientX - touchStartX;
            if (Math.abs(delta) > 45) {
                show(index + (delta < 0 ? 1 : -1));
                start();
            }
        }, { passive: true });

        show(0);
        start();
    }

    function initFacilities() {
        const tabs = $$('[data-facility-tab]');
        if (!tabs.length) return;

        const activate = (index, focus = false) => {
            tabs.forEach((tab, tabIndex) => {
                const selected = tabIndex === index;
                tab.setAttribute('aria-selected', selected ? 'true' : 'false');
                tab.tabIndex = selected ? 0 : -1;
                const panel = document.getElementById(`facility-panel-${tabIndex}`);
                panel?.classList.toggle('is-active', selected);
                if (panel) panel.hidden = !selected;
            });
            if (focus) tabs[index].focus();
        };

        tabs.forEach((tab, index) => {
            tab.addEventListener('click', () => activate(index));
            tab.addEventListener('keydown', (event) => {
                if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
                event.preventDefault();
                let next = index;
                if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
                if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
                if (event.key === 'Home') next = 0;
                if (event.key === 'End') next = tabs.length - 1;
                activate(next, true);
            });
        });
    }

    function initTestimonials() {
        const slides = $$('[data-testimonial]');
        if (!slides.length) return;
        let index = 0;

        const show = (next) => {
            index = next % slides.length;
            slides.forEach((slide, slideIndex) => {
                const active = slideIndex === index;
                slide.classList.toggle('is-active', active);
                slide.setAttribute('aria-hidden', active ? 'false' : 'true');
            });
        };

        show(0);
        if (!visualTest && !reduceMotion) {
            window.setInterval(() => show(index + 1), 2000);
        }
    }

    function initLightbox() {
        const lightbox = $('#gallery-lightbox');
        const image = $('img', lightbox);
        const closeButton = $('.lightbox-close', lightbox);
        let trigger = null;
        if (!lightbox || !image || !closeButton) return;

        const close = () => {
            lightbox.classList.remove('is-open');
            lightbox.setAttribute('aria-hidden', 'true');
            setModalState(false);
            image.src = '';
            trigger?.focus();
        };

        $$('[data-lightbox-src]').forEach((button) => {
            button.addEventListener('click', () => {
                trigger = button;
                image.src = button.dataset.lightboxSrc || '';
                image.alt = button.dataset.lightboxAlt || '';
                lightbox.classList.add('is-open');
                lightbox.setAttribute('aria-hidden', 'false');
                setModalState(true);
                closeButton.focus();
            });
        });
        closeButton.addEventListener('click', close);
        lightbox.addEventListener('click', (event) => {
            if (event.target === lightbox) close();
        });

        return { close, isOpen: () => lightbox.classList.contains('is-open') };
    }

    function initPopup() {
        const popup = $('#featured-popup');
        if (!popup || params.get('disablePopup') === '1' || visualTest) return;
        const endpoint = document.body.dataset.popupApi;
        const closeButton = $('.popup-close', popup);
        const link = $('.popup-link', popup);
        const image = $('.popup-image img', popup);
        const title = $('#popup-title', popup);
        const description = $('.popup-info p', popup);
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 5000);

        const close = (id) => {
            popup.classList.remove('is-open');
            popup.setAttribute('aria-hidden', 'true');
            setModalState(false);
            if (id) {
                try {
                    window.sessionStorage.setItem(`zing_popup_closed_${id}`, 'true');
                } catch (_) {
                    // Session storage may be unavailable in privacy mode.
                }
            }
        };

        fetch(endpoint, { signal: controller.signal })
            .then((response) => {
                if (!response.ok) throw new Error('Popup request failed');
                return response.json();
            })
            .then((result) => {
                const data = result?.data || result;
                if (!data?.id || !data?.title) return;
                let closed = false;
                try {
                    closed = window.sessionStorage.getItem(`zing_popup_closed_${data.id}`) === 'true';
                } catch (_) {
                    closed = false;
                }
                if (closed) return;

                title.textContent = data.title;
                description.textContent = data.shortDescription || '';
                if (data.coverImageUrl) {
                    image.src = data.coverImageUrl;
                    image.alt = data.title;
                } else {
                    image.closest('.popup-image').classList.add('is-broken');
                }
                link.href = `${window.location.origin}${window.location.pathname.replace(/\/$/, '')}/tin-tuc/${data.slug}`;
                popup.classList.add('is-open');
                popup.setAttribute('aria-hidden', 'false');
                setModalState(true);
                closeButton.focus();

                closeButton.addEventListener('click', () => close(data.id), { once: true });
                popup.addEventListener('click', (event) => {
                    if (event.target === popup) close(data.id);
                });
                popup.dataset.popupId = String(data.id);
            })
            .catch(() => {
                // A popup failure must never affect the page.
            })
            .finally(() => window.clearTimeout(timeout));

        return {
            close: () => close(popup.dataset.popupId),
            isOpen: () => popup.classList.contains('is-open'),
        };
    }

    function easeInOutCubic(value) {
        return value < .5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2;
    }

    function initScrollTop() {
        const button = $('.scroll-top');
        if (!button) return;

        button.addEventListener('click', () => {
            if (reduceMotion) {
                window.scrollTo(0, 0);
                return;
            }
            const start = window.scrollY;
            const startedAt = performance.now();
            const duration = 1000;
            const frame = (now) => {
                const progress = Math.min((now - startedAt) / duration, 1);
                window.scrollTo(0, start * (1 - easeInOutCubic(progress)));
                if (progress < 1) window.requestAnimationFrame(frame);
            };
            window.requestAnimationFrame(frame);
        });
    }

    const mobileMenu = initMobileMenu();
    const lightbox = initLightbox();
    const popup = initPopup();
    initHeader();
    initHero();
    initFacilities();
    initTestimonials();
    initImageFallbacks();
    initScrollTop();

    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        if (popup?.isOpen()) popup.close();
        else if (lightbox?.isOpen()) lightbox.close();
        else if ($('.menu-toggle')?.getAttribute('aria-expanded') === 'true') mobileMenu?.close();
    });
})();

