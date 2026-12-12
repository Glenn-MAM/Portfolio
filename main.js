/* ===============================================
   MAIN.JS — Portfolio Glenn
   1. Thème clair / sombre
   2. Fonctions globales (modales projet / PDF)
   3. Initialisation : cartes, âge, burger, modales,
      slider, roadmap, hobbies (tilt 3D), filtres projets
   =============================================== */

/* ===============================================
   1. THÈME CLAIR / SOMBRE
   - choix sauvegardé dans localStorage ('theme')
   - sans choix sauvegardé : respecte prefers-color-scheme
   Le script inline du <head> applique déjà le thème avant
   le premier rendu (évite le flash) ; ce code gère la bascule.
   =============================================== */
const THEME_KEY = 'theme';
const themeMedia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;

function getStoredTheme() {
    try {
        const stored = localStorage.getItem(THEME_KEY);
        return stored === 'light' || stored === 'dark' ? stored : null;
    } catch (e) { return null; }
}

function getPreferredTheme() {
    return getStoredTheme() || (themeMedia && themeMedia.matches ? 'light' : 'dark');
}

function applyTheme(theme, persist) {
    document.documentElement.setAttribute('data-theme', theme);

    /* Couleur de la barre du navigateur mobile */
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'theme-color');
        document.head.appendChild(meta);
    }
    meta.setAttribute('content', theme === 'light' ? '#f4f6fb' : '#090d16');

    document.querySelectorAll('.theme-toggle').forEach(btn => {
        btn.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
    });

    if (persist) {
        try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* stockage indisponible */ }
    }
}

applyTheme(getPreferredTheme(), false);

/* Suit le réglage système tant que l'utilisateur n'a pas choisi manuellement */
if (themeMedia) {
    const onSystemChange = () => { if (!getStoredTheme()) applyTheme(getPreferredTheme(), false); };
    if (themeMedia.addEventListener) themeMedia.addEventListener('change', onSystemChange);
    else if (themeMedia.addListener) themeMedia.addListener(onSystemChange);
}


/* ===============================================
   2. FONCTIONS GLOBALES (accessibles depuis le HTML)
   =============================================== */

// Fonction spéciale pour ouvrir 2 onglets (Projet Auto-École)
function ouvrirLesCartes() {
    // MODIFIEZ ICI SI VOS FICHIERS SONT AILLEURS
    const carte1 = 'projets/Info3_Carte1_Points_Corrigee.html';
    const carte2 = 'projets/Info3_Carte2_Departements_StyleImage.html';

    window.open(carte1, '_blank');
    setTimeout(() => {
        window.open(carte2, '_blank');
    }, 500);
}

// Fonction principale qui remplit et ouvre la modale
function openModal(card) {
    const modal = document.getElementById('projectModal');
    if (!modal) return;

    // A. Récupération des données
    const title    = card.getAttribute('data-title');
    const year     = card.getAttribute('data-year');
    const duration = card.getAttribute('data-duration');
    const tech     = card.getAttribute('data-tech');
    const desc     = card.getAttribute('data-desc');
    const type     = card.getAttribute('data-type');
    const linkCode = card.getAttribute('data-link-code');
    const downloadLink = card.getAttribute('data-download');
    const demoLink = card.getAttribute('data-demo');
    const pdfUrl   = card.getAttribute('data-pdf-url');
    const pdfTitle = card.getAttribute('data-pdf-title');

    // B. Injection des textes
    document.getElementById('modal-title').innerText    = title;
    document.getElementById('modal-year').innerText     = year;
    document.getElementById('modal-duration').innerText = duration;
    document.getElementById('modal-tech').innerText     = tech;
    document.getElementById('modal-desc').innerText     = desc;

    // C. Récupération des boutons
    const btnDownload   = document.getElementById('btn-download');
    const btnDemo       = document.getElementById('btn-demo');
    const btnPdf        = document.getElementById('btn-pdf');
    const renderBlock   = document.getElementById('render-placeholder-block');

    // Reset
    btnDownload.style.display = 'none';
    btnDemo.style.display     = 'none';
    if (btnPdf)      btnPdf.style.display      = 'none';
    if (renderBlock) renderBlock.style.display  = 'none';
    btnDemo.onclick = null;
    if (btnPdf) btnPdf.onclick = null;

    // ---- CAS 1 : Cartes interactives (Auto-Écoles) ----
    if (type === 'special-cartes') {
        btnDownload.style.display = 'inline-flex';
        btnDownload.innerHTML     = '<i class="fa-solid fa-code"></i> Voir le code';
        btnDownload.href          = linkCode;
        btnDownload.target        = '_blank';

        btnDemo.style.display = 'inline-flex';
        btnDemo.innerHTML     = '<i class="fa-solid fa-map"></i> Lancer la démo';
        btnDemo.href          = '#';
        btnDemo.onclick = function(e) { e.preventDefault(); ouvrirLesCartes(); };
    }
    // ---- CAS 2 : PDF Viewer (KNIME, Power BI) ----
    else if (type === 'pdf-viewer') {
        if (downloadLink && downloadLink !== '#') {
            btnDownload.style.display = 'inline-flex';
            btnDownload.innerHTML     = '<i class="fa-brands fa-github"></i> Voir le code';
            btnDownload.href          = downloadLink;
            btnDownload.target        = '_blank';
        }
        if (btnPdf && pdfUrl) {
            btnPdf.style.display = 'inline-flex';
            btnPdf.onclick = function() {
                modal.style.display = 'none';
                openPdfModal(pdfUrl, pdfTitle || title);
            };
        }
    }
    // ---- CAS 3 : Placeholder Render (Gradio) ----
    else if (type === 'render-placeholder') {
        if (renderBlock) renderBlock.style.display = 'flex';
        if (downloadLink && downloadLink !== '#') {
            btnDownload.style.display = 'inline-flex';
            btnDownload.innerHTML     = '<i class="fa-brands fa-github"></i> Voir le code';
            btnDownload.href          = downloadLink;
            btnDownload.target        = '_blank';
        }
    }
    // ---- CAS 4 : PDF + GitHub (Talend) ----
    else if (type === 'pdf-and-github') {
        if (downloadLink && downloadLink !== '#') {
            btnDownload.style.display = 'inline-flex';
            btnDownload.innerHTML     = '<i class="fa-brands fa-github"></i> Voir le code';
            btnDownload.href          = downloadLink;
            btnDownload.target        = '_blank';
        }
        if (btnPdf && pdfUrl) {
            btnPdf.style.display = 'inline-flex';
            btnPdf.onclick = function() {
                modal.style.display = 'none';
                openPdfModal(pdfUrl, pdfTitle || title);
            };
        }
    }
    // ---- CAS CLASSIQUE ----
    else {
        if (downloadLink && downloadLink !== '#') {
            btnDownload.style.display = 'inline-flex';
            btnDownload.innerHTML     = '<i class="fa-brands fa-github"></i> Voir le code';
            btnDownload.href          = downloadLink;
            btnDownload.target        = '_blank';
        }
        if (demoLink && demoLink !== '#' && demoLink !== '') {
            btnDemo.href          = demoLink;
            btnDemo.style.display = 'inline-flex';
            if (demoLink.toLowerCase().endsWith('.zip')) {
                btnDemo.innerHTML = '<i class="fa-solid fa-file-zipper"></i> Télécharger le dossier';
                btnDemo.setAttribute('download', '');
                btnDemo.removeAttribute('target');
            } else {
                btnDemo.innerHTML = '<i class="fa-solid fa-desktop"></i> Voir un aperçu';
                btnDemo.target    = '_blank';
                btnDemo.removeAttribute('download');
            }
        }
    }

    // D. Afficher la modale principale
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// Ouvre la modale PDF
function openPdfModal(pdfUrl, title) {
    const pdfModal      = document.getElementById('pdfModal');
    const pdfViewer     = document.getElementById('pdfViewer');
    const pdfModalTitle = document.getElementById('pdfModalTitle');
    const pdfOpenNewTab = document.getElementById('pdfOpenNewTab');
    if (!pdfModal) return;
    pdfViewer.src           = pdfUrl;
    pdfModalTitle.textContent = title;
    pdfOpenNewTab.href      = pdfUrl;
    pdfModal.style.display  = 'block';
    document.body.style.overflow = 'hidden';
}


/* ===============================================
   3. UTILITAIRES PARTAGÉS
   =============================================== */

const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Glisser-déposer à la souris sur un conteneur défilant.
 * Le tactile reste géré nativement par le navigateur (swipe fluide).
 * Retourne une fonction indiquant si un glissement est en cours.
 */
function enableDragScroll(el) {
    let down = false;
    let moved = false;
    let startX = 0;
    let startLeft = 0;

    el.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        down = true;
        moved = false;
        startX = e.clientX;
        startLeft = el.scrollLeft;
    });

    window.addEventListener('pointermove', (e) => {
        if (!down) return;
        const dx = e.clientX - startX;
        if (!moved && Math.abs(dx) > 4) {
            moved = true;
            el.classList.add('is-dragging');
        }
        if (moved) el.scrollLeft = startLeft - dx;
    });

    const stop = () => {
        if (!down) return;
        down = false;
        if (moved) {
            el.classList.remove('is-dragging');
            setTimeout(() => { moved = false; }, 0); // laisse passer le click qui suit
        }
    };
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);

    /* Un glissement ne doit pas déclencher le lien de la carte */
    el.addEventListener('click', (e) => {
        if (moved) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    el.addEventListener('dragstart', (e) => e.preventDefault());

    return () => down && moved;
}


/* ===============================================
   4. INITIALISATION AU CHARGEMENT DE LA PAGE
   =============================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* === A. CLICS SUR LES CARTES PROJET === */
    const projectCards = document.querySelectorAll('.project-card');
    projectCards.forEach(card => {
        card.addEventListener('click', () => {
            openModal(card);
        });
    });

    /* === B. CALCUL DE L'AGE === */
    const ageSpan = document.getElementById('age-span');
    if (ageSpan) {
        const birthDate = new Date('2003-12-31');
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        ageSpan.textContent = age;
    }

    /* === C. MENU BURGER === */
    const burger = document.querySelector('.burger');
    const nav = document.querySelector('.nav-links');
    if (burger && nav) {
        burger.addEventListener('click', () => {
            nav.classList.toggle('nav-active');
            burger.classList.toggle('toggle');
        });
        /* Referme le menu mobile après un clic sur un lien */
        nav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                nav.classList.remove('nav-active');
                burger.classList.remove('toggle');
            });
        });
    }

    /* === C2. BOUTON THÈME CLAIR / SOMBRE === */
    document.querySelectorAll('.theme-toggle').forEach(btn => {
        btn.setAttribute('aria-pressed', document.documentElement.getAttribute('data-theme') === 'light' ? 'true' : 'false');
        btn.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
            applyTheme(current === 'light' ? 'dark' : 'light', true);
        });
    });

    /* === D. FERMETURE DES MODALES === */
    const modal = document.getElementById('projectModal');
    const pdfModal = document.getElementById('pdfModal');

    const closeProjectModal = () => {
        if (!modal) return;
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    };
    const closePdfModal = () => {
        if (!pdfModal) return;
        pdfModal.style.display = 'none';
        const viewer = document.getElementById('pdfViewer');
        if (viewer) viewer.src = '';
        document.body.style.overflow = 'auto';
    };

    if (modal) {
        const closeBtn = document.querySelector('.close-modal');
        if (closeBtn) closeBtn.addEventListener('click', closeProjectModal);
        window.addEventListener('click', (e) => { if (e.target === modal) closeProjectModal(); });
    }
    if (pdfModal) {
        const closePdfBtn = document.getElementById('closePdfModal');
        if (closePdfBtn) closePdfBtn.addEventListener('click', closePdfModal);
        pdfModal.addEventListener('click', (e) => { if (e.target === pdfModal) closePdfModal(); });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (pdfModal && pdfModal.style.display === 'block') closePdfModal();
        else if (modal && modal.style.display === 'block') closeProjectModal();
    });

    /* === E. CARROUSEL « PROJETS À LA UNE » (auto-slide) === */
    const slides = document.querySelectorAll('.slide');
    const nextBtn = document.getElementById('nextBtn');
    const prevBtn = document.getElementById('prevBtn');

    if (slides.length > 0 && nextBtn && prevBtn) {
        let currentSlide = 0;
        const totalSlides = slides.length;
        const SLIDE_INTERVAL = 3000; // ms
        let autoSlideTimer = null;
        const dotsContainer = document.getElementById('dotsContainer');

        function showSlide(index) {
            slides.forEach(slide => {
                slide.classList.remove('active');
                slide.style.opacity = '0';
                slide.style.pointerEvents = 'none';
            });

            if (index >= totalSlides) currentSlide = 0;
            else if (index < 0) currentSlide = totalSlides - 1;
            else currentSlide = index;

            const activeSlide = slides[currentSlide];
            activeSlide.classList.add('active');
            activeSlide.style.opacity = '1';
            activeSlide.style.pointerEvents = 'all';

            if (dotsContainer) {
                dotsContainer.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === currentSlide));
            }
        }

        function stopAutoSlide() {
            if (autoSlideTimer) { clearInterval(autoSlideTimer); autoSlideTimer = null; }
        }

        function startAutoSlide() {
            stopAutoSlide();
            if (prefersReducedMotion()) return;
            autoSlideTimer = setInterval(() => showSlide(currentSlide + 1), SLIDE_INTERVAL);
        }

        nextBtn.addEventListener('click', () => { showSlide(currentSlide + 1); startAutoSlide(); });
        prevBtn.addEventListener('click', () => { showSlide(currentSlide - 1); startAutoSlide(); });

        if (dotsContainer) {
            slides.forEach((_, i) => {
                const dot = document.createElement('div');
                dot.classList.add('dot');
                if (i === 0) dot.classList.add('active');
                dot.addEventListener('click', () => { showSlide(i); startAutoSlide(); });
                dotsContainer.appendChild(dot);
            });
        }

        startAutoSlide();
    }

    /* === F. MINI ROADMAP HORIZONTALE DU PARCOURS === */
    const roadmap = document.getElementById('roadmapScroller');
    if (roadmap) {
        const rmPrev = document.getElementById('roadmapPrev');
        const rmNext = document.getElementById('roadmapNext');
        const rmTrack = roadmap.querySelector('.roadmap-track');

        const stepWidth = () => {
            const first = roadmap.querySelector('.rm-step');
            const gap = rmTrack ? parseFloat(getComputedStyle(rmTrack).columnGap) || 0 : 0;
            return first ? first.getBoundingClientRect().width + gap : 300;
        };

        const updateRoadmap = () => {
            const max = roadmap.scrollWidth - roadmap.clientWidth;
            const atStart = roadmap.scrollLeft <= 2;
            const atEnd = roadmap.scrollLeft >= max - 2;
            if (rmPrev) rmPrev.disabled = atStart;
            if (rmNext) rmNext.disabled = atEnd;
            /* Fondu sur les bords uniquement quand il reste du contenu à découvrir */
            roadmap.style.setProperty('--fade-l', atStart ? '0px' : '48px');
            roadmap.style.setProperty('--fade-r', atEnd ? '0px' : '48px');
        };

        if (rmPrev) rmPrev.addEventListener('click', () => roadmap.scrollBy({ left: -stepWidth(), behavior: 'smooth' }));
        if (rmNext) rmNext.addEventListener('click', () => roadmap.scrollBy({ left: stepWidth(), behavior: 'smooth' }));

        roadmap.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') { e.preventDefault(); roadmap.scrollBy({ left: stepWidth(), behavior: 'smooth' }); }
            if (e.key === 'ArrowLeft')  { e.preventDefault(); roadmap.scrollBy({ left: -stepWidth(), behavior: 'smooth' }); }
        });

        roadmap.addEventListener('scroll', updateRoadmap, { passive: true });
        window.addEventListener('resize', updateRoadmap);
        enableDragScroll(roadmap);
        updateRoadmap();
    }

    /* === G. HOBBIES : PISTE DÉFILANTE + TILT 3D + REFLET === */
    const hobbyScroller = document.getElementById('hobbyScroller');
    const hobbyTrack = document.getElementById('hobbyTrack');

    if (hobbyScroller && hobbyTrack) {
        const originals = Array.from(hobbyTrack.children);
        const SPEED = 34;          // px / seconde
        const RESUME_DELAY = 2200; // ms avant de reprendre après une interaction
        const reduced = prefersReducedMotion();

        let period = 0;            // largeur d'un jeu complet de cartes (cartes + espaces)
        let pos = 0;               // position flottante de l'auto-scroll
        let lastSet = 0;           // dernière valeur de scrollLeft posée par le script
        let lastTs = 0;
        let userPaused = reduced;  // bouton pause (actif d'office si mouvement réduit)
        let hovering = false;
        let focused = false;
        let inView = true;
        let resumeAt = 0;
        let idleTimer = null;
        let pointerActive = false;

        const prevBtn = document.getElementById('hobbyPrev');
        const nextBtn = document.getElementById('hobbyNext');
        const toggleBtn = document.getElementById('hobbyToggle');

        /* --- Construction : [clones][originaux][clones…] pour une boucle sans couture --- */
        function build() {
            hobbyTrack.querySelectorAll('[data-clone]').forEach(n => n.remove());

            const gap = parseFloat(getComputedStyle(hobbyTrack).columnGap) || 0;
            const first = originals[0].getBoundingClientRect();
            const last = originals[originals.length - 1].getBoundingClientRect();
            period = last.right - first.left + gap;

            const makeClone = (node) => {
                const c = node.cloneNode(true);
                c.setAttribute('data-clone', '');
                c.setAttribute('aria-hidden', 'true');
                c.setAttribute('tabindex', '-1');
                c.querySelectorAll('a, button').forEach(x => x.setAttribute('tabindex', '-1'));
                return c;
            };

            /* un jeu avant */
            const before = document.createDocumentFragment();
            originals.forEach(n => before.appendChild(makeClone(n)));
            hobbyTrack.insertBefore(before, hobbyTrack.firstChild);

            /* assez de jeux après pour couvrir la largeur visible */
            const after = Math.ceil(hobbyScroller.clientWidth / period) + 1;
            for (let i = 0; i < after; i++) {
                const frag = document.createDocumentFragment();
                originals.forEach(n => frag.appendChild(makeClone(n)));
                hobbyTrack.appendChild(frag);
            }

            hobbyScroller.scrollLeft = period;
            pos = hobbyScroller.scrollLeft;
            lastSet = pos;
        }

        /* Ramène scrollLeft dans [period, 2*period[ (contenu identique : invisible) */
        function wrap() {
            const x = hobbyScroller.scrollLeft;
            const wrapped = period + (((x - period) % period) + period) % period;
            if (Math.abs(wrapped - x) > 0.5) {
                hobbyScroller.scrollLeft = wrapped;
                pos = wrapped;
                lastSet = hobbyScroller.scrollLeft;
            }
        }

        const canAuto = () =>
            !userPaused && !hovering && !focused && !pointerActive && inView &&
            !document.hidden && performance.now() >= resumeAt;

        function frame(ts) {
            if (!lastTs) lastTs = ts;
            const dt = Math.min(64, ts - lastTs) / 1000;
            lastTs = ts;

            if (canAuto()) {
                pos += SPEED * dt;
                if (pos >= 2 * period) pos -= period;
                hobbyScroller.scrollLeft = pos;
                lastSet = hobbyScroller.scrollLeft;
            }
            requestAnimationFrame(frame);
        }

        /* Défilement manuel : on resynchronise la position et on rebouclera à l'arrêt */
        hobbyScroller.addEventListener('scroll', () => {
            if (Math.abs(hobbyScroller.scrollLeft - lastSet) > 2) {
                pos = hobbyScroller.scrollLeft;
                clearTimeout(idleTimer);
                idleTimer = setTimeout(() => { if (!pointerActive) wrap(); }, 140);
            }
        }, { passive: true });

        /* Pauses : survol (souris), focus clavier, doigt / souris posé */
        hobbyScroller.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hovering = true; });
        hobbyScroller.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hovering = false; });
        hobbyScroller.addEventListener('focusin', () => { focused = true; });
        hobbyScroller.addEventListener('focusout', () => { focused = false; });

        const pointerDown = () => { pointerActive = true; };
        const pointerUp = () => {
            if (!pointerActive) return;
            pointerActive = false;
            resumeAt = performance.now() + RESUME_DELAY;
            clearTimeout(idleTimer);
            idleTimer = setTimeout(wrap, 200);
        };
        hobbyScroller.addEventListener('pointerdown', pointerDown);
        hobbyScroller.addEventListener('touchstart', pointerDown, { passive: true });
        window.addEventListener('pointerup', pointerUp);
        window.addEventListener('pointercancel', pointerUp);
        window.addEventListener('touchend', pointerUp, { passive: true });
        window.addEventListener('touchcancel', pointerUp, { passive: true });

        /* Ne tourne que lorsque la section est visible */
        if ('IntersectionObserver' in window) {
            new IntersectionObserver((entries) => {
                inView = entries[0].isIntersecting;
            }, { threshold: 0.05 }).observe(hobbyScroller);
        }

        /* Flèches */
        const cardStep = () => {
            const gap = parseFloat(getComputedStyle(hobbyTrack).columnGap) || 0;
            return originals[0].getBoundingClientRect().width + gap;
        };
        const nudge = (dir) => {
            resumeAt = performance.now() + RESUME_DELAY + 600;
            hobbyScroller.scrollBy({ left: dir * cardStep(), behavior: 'smooth' });
            clearTimeout(idleTimer);
            idleTimer = setTimeout(wrap, 900);
        };
        if (prevBtn) prevBtn.addEventListener('click', () => nudge(-1));
        if (nextBtn) nextBtn.addEventListener('click', () => nudge(1));

        /* Bouton pause / lecture (accessibilité) */
        function renderToggle() {
            if (!toggleBtn) return;
            const key = userPaused ? 'hobbies.play' : 'hobbies.pause';
            toggleBtn.setAttribute('data-i18n-aria', key);
            const label = typeof i18nT === 'function' ? i18nT(key) : '';
            if (label) { toggleBtn.setAttribute('aria-label', label); toggleBtn.setAttribute('title', label); }
            toggleBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
            const icon = toggleBtn.querySelector('i');
            if (icon) icon.className = userPaused ? 'fa-solid fa-play' : 'fa-solid fa-pause';
        }
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => { userPaused = !userPaused; renderToggle(); });
        }
        document.addEventListener('i18n:applied', renderToggle);

        enableDragScroll(hobbyScroller);

        /* --- Tilt 3D + reflet (souris uniquement, jamais sur tactile) --- */
        const canTilt = window.matchMedia &&
            window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced;

        if (canTilt) {
            const MAX_TILT = 10; // degrés
            let active = null;

            const resetCard = (card) => {
                if (!card) return;
                card.classList.remove('is-tilting');
                card.style.setProperty('--rx', '0deg');
                card.style.setProperty('--ry', '0deg');
                card.style.setProperty('--go', '0');
            };

            hobbyTrack.addEventListener('pointermove', (e) => {
                if (e.pointerType !== 'mouse') return;
                const card = e.target.closest('.hobby-tilt');
                if (active && active !== card) resetCard(active);
                active = card;
                if (!card) return;

                const r = card.getBoundingClientRect();
                const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
                const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));

                card.classList.add('is-tilting');
                card.style.setProperty('--ry', ((px - 0.5) * 2 * MAX_TILT).toFixed(2) + 'deg');
                card.style.setProperty('--rx', (-(py - 0.5) * 2 * MAX_TILT).toFixed(2) + 'deg');
                card.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
                card.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
                card.style.setProperty('--go', '1');
            });
            hobbyTrack.addEventListener('pointerleave', () => { resetCard(active); active = null; });
            hobbyScroller.addEventListener('pointerdown', () => { resetCard(active); active = null; });
        }

        build();
        renderToggle();
        requestAnimationFrame(frame);

        /* Reconstruit si la largeur change (rotation d'écran, redimensionnement) */
        let resizeTimer = null;
        let lastWidth = hobbyScroller.clientWidth;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                if (hobbyScroller.clientWidth !== lastWidth) {
                    lastWidth = hobbyScroller.clientWidth;
                    build();
                }
            }, 200);
        });
        window.addEventListener('load', build); // recalcule une fois les images chargées
    }

    /* === H. FILTRAGE DYNAMIQUE DES PROJETS (projets.html) ===
       Contrat HTML :
         barre      : [data-filter-bar]
         pastilles  : <button class="chip" data-filter-type="tool|category" data-value="all|python|bi|…">
         cartes     : .project-card[data-tools="python django"][data-category="web"]
         compteur   : #resultsCount · message vide : #noResults · reset : #filterReset */
    const filterBar = document.querySelector('[data-filter-bar]');
    if (filterBar && projectCards.length) {
        const yearSections = Array.from(document.querySelectorAll('.year-section'));
        const countEl = document.getElementById('resultsCount');
        const emptyEl = document.getElementById('noResults');
        const resetBtn = document.getElementById('filterReset');
        const state = { tool: 'all', category: 'all' };
        const DURATION = prefersReducedMotion() ? 0 : 260;
        let visibleTotal = projectCards.length;

        const matches = (card) => {
            const tools = (card.dataset.tools || '').split(/\s+/).filter(Boolean);
            const category = card.dataset.category || '';
            return (state.tool === 'all' || tools.includes(state.tool)) &&
                   (state.category === 'all' || category === state.category);
        };

        /* Affiche / masque avec fondu, puis retire du flux (hidden) */
        const setVisible = (el, show, delay) => {
            clearTimeout(el._hideTimer);
            if (show) {
                if (el.hidden) {
                    el.hidden = false;
                    el.classList.add('is-leaving');
                    void el.offsetWidth; // force le reflow pour déclencher la transition
                }
                el.style.transitionDelay = delay ? delay + 'ms' : '';
                el.classList.remove('is-leaving');
            } else if (!el.hidden) {
                el.style.transitionDelay = '';
                el.classList.add('is-leaving');
                el._hideTimer = setTimeout(() => { el.hidden = true; }, DURATION);
            }
        };

        const renderCount = () => {
            if (countEl) {
                const key = visibleTotal === 1 ? 'projects.count.one' : 'projects.count.many';
                countEl.textContent = i18nT(key, { n: visibleTotal });
            }
            if (emptyEl) emptyEl.hidden = visibleTotal > 0;
            if (resetBtn) resetBtn.disabled = state.tool === 'all' && state.category === 'all';
        };

        const applyFilters = () => {
            let shown = 0;
            let order = 0;
            projectCards.forEach(card => {
                const ok = matches(card);
                if (ok) shown++;
                setVisible(card, ok, ok ? Math.min(order++, 8) * 35 : 0);
            });
            yearSections.forEach(section => {
                const hasVisible = Array.from(section.querySelectorAll('.project-card')).some(matches);
                setVisible(section, hasVisible, 0);
            });
            visibleTotal = shown;
            renderCount();
        };

        const syncChips = () => {
            filterBar.querySelectorAll('.chip').forEach(chip => {
                const on = state[chip.dataset.filterType] === chip.dataset.value;
                chip.classList.toggle('active', on);
                chip.setAttribute('aria-pressed', on ? 'true' : 'false');
            });
        };

        filterBar.addEventListener('click', (e) => {
            const chip = e.target.closest('.chip');
            if (!chip) return;
            state[chip.dataset.filterType] = chip.dataset.value;
            syncChips();
            applyFilters();
        });

        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                state.tool = 'all';
                state.category = 'all';
                syncChips();
                applyFilters();
            });
        }

        document.addEventListener('i18n:applied', renderCount);
        syncChips();
        applyFilters();
    }
});
