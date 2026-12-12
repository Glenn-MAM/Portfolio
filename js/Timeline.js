/* Timeline.js
   - Apparition réversible via IntersectionObserver
   - Ouverture directe d'une étape ciblée par une ancre (#abb, #m2, #dsh, #seolis, #but, #bac)
   - Gestion « masquer le footer au scroll vers le bas » (si un #page-footer existe)
   - Vanilla JS, sans dépendance
*/

/* =============== PARTIE 1 : IntersectionObserver pour l'animation réversible =============== */
/* On observe chaque .timeline-item et on ajoute / retire la classe 'in-view'
   selon que l'élément est visible dans le viewport (comportement réversible). */

document.addEventListener('DOMContentLoaded', function () {
  const items = document.querySelectorAll('.timeline ul li');

  if ('IntersectionObserver' in window) {
    const obsOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.30            // déclenchement quand 30 % de l'élément est visible
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const el = entry.target;
        if (entry.intersectionRatio >= 0.30) {
          el.classList.add('in-view');
        } else {
          el.classList.remove('in-view');
        }
      });
    }, obsOptions);

    items.forEach(item => observer.observe(item));

  } else {
    // Fallback : tout afficher (non réversible)
    items.forEach(item => item.classList.add('in-view'));
  }

  /* =============== PARTIE 2 : Footer hide / show (direction du scroll) =============== */
  const footer = document.getElementById('page-footer');
  let lastScrollY = window.scrollY || 0;
  let ticking = false;

  function onScroll() {
    if (!footer) return;
    const currentY = window.scrollY || 0;
    if (Math.abs(currentY - lastScrollY) < 10) {
      ticking = false;
      return;
    }
    footer.style.transform = currentY > lastScrollY ? 'translateY(110%)' : 'translateY(0)';
    lastScrollY = currentY;
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  });

  /* Affiche d'emblée les éléments déjà visibles au chargement */
  setTimeout(() => {
    items.forEach(item => {
      const rect = item.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.7) item.classList.add('in-view');
    });
  }, 120);

  /* =============== PARTIE 3 : ancre vers une étape (depuis la roadmap de l'accueil) =============== */
  function revealHashTarget() {
    if (!location.hash) return;
    const target = document.querySelector('.timeline ul li' + location.hash.replace(/[^#\w-]/g, ''));
    if (target) target.classList.add('in-view');
  }
  revealHashTarget();
  window.addEventListener('hashchange', revealHashTarget);
});
