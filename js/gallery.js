/**
 * CMR International School — Gallery Page JavaScript
 * Gallery filter, lightbox with keyboard navigation
 */

'use strict';

/* ============================================================
   1. GALLERY FILTER
   ============================================================ */
(function initGalleryFilter() {
  const filterBtns  = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item[data-category]');
  if (!filterBtns.length || !galleryItems.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active button
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      galleryItems.forEach(item => {
        if (filter === 'all' || item.dataset.category === filter) {
          item.style.display = '';
          // Re-trigger animation
          item.classList.remove('revealed');
          requestAnimationFrame(() => item.classList.add('revealed'));
        } else {
          item.style.display = 'none';
        }
      });
    });
  });
})();


/* ============================================================
   2. LIGHTBOX (gallery page version)
   ============================================================ */
(function initGalleryLightbox() {
  const lightbox     = document.getElementById('lightbox');
  const lightImg     = document.getElementById('lightboxImage');
  const caption      = document.getElementById('lightboxCaption');
  const closeBtn     = document.getElementById('lightboxClose');
  const prevBtn      = document.getElementById('lightboxPrev');
  const nextBtn      = document.getElementById('lightboxNext');
  const galleryItems = () => Array.from(document.querySelectorAll('.gallery-item:not([style*="display: none"])'));

  if (!lightbox || !lightImg) return;

  let currentIndex = 0;

  function openLightbox(index) {
    const items  = galleryItems();
    currentIndex = ((index % items.length) + items.length) % items.length;
    const item   = items[currentIndex];
    const imgSrc = item.dataset.full || item.querySelector('img')?.src;
    if (!imgSrc) return;

    lightImg.src      = imgSrc;
    lightImg.alt      = item.dataset.caption || 'CMR School Photo';
    if (caption) caption.textContent = item.dataset.caption || '';

    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn?.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lightImg.src = '';
    if (caption) caption.textContent = '';
  }

  function navigate(direction) {
    openLightbox(currentIndex + direction);
  }

  // Open on click
  document.querySelectorAll('.gallery-item').forEach((item, i) => {
    item.addEventListener('click', e => {
      e.preventDefault();
      const visibleItems = galleryItems();
      const visibleIndex = visibleItems.indexOf(item);
      openLightbox(visibleIndex >= 0 ? visibleIndex : 0);
    });
    // Keyboard: Enter / Space
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        item.click();
      }
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (prevBtn)  prevBtn.addEventListener('click',  () => navigate(-1));
  if (nextBtn)  nextBtn.addEventListener('click',  () => navigate(1));

  // Backdrop click
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });

  // Keyboard navigation
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    switch (e.key) {
      case 'ArrowLeft':  navigate(-1); break;
      case 'ArrowRight': navigate(1);  break;
      case 'Escape':     closeLightbox(); break;
    }
  });

  // Touch swipe
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) navigate(diff > 0 ? 1 : -1);
  }, { passive: true });
})();
