/* ==========================================================================
   CMR International School — home.js
   Home page specific: testimonial carousel, why items, bento interaction
   ========================================================================== */

(function () {
  'use strict';

  /* -------------------------------------------------------------------------
     TESTIMONIAL CAROUSEL
     ------------------------------------------------------------------------- */
  function initTestimonialCarousel() {
    var track  = document.getElementById('testimonialTrack');
    var prevBtn = document.getElementById('testimonialPrev');
    var nextBtn = document.getElementById('testimonialNext');
    if (!track || !prevBtn || !nextBtn) return;

    var cards  = track.querySelectorAll('.testimonial-card');
    var dotsWrap = document.getElementById('testimonialDots');
    var total  = cards.length;
    var current = 0;
    var timer;

    function goTo(idx) {
      current = (idx + total) % total;
      track.style.transform = 'translateX(-' + (current * 100) + '%)';
      // update all dot sets in each card
      track.querySelectorAll('.testimonial-dots').forEach(function(dotSet) {
        dotSet.querySelectorAll('.testimonial-dot').forEach(function(d, i) {
          d.classList.toggle('active', i === current);
        });
      });
      if (dotsWrap) {
        dotsWrap.querySelectorAll('.testimonial-dot').forEach(function(d, i) {
          d.classList.toggle('active', i === current);
        });
      }
    }

    prevBtn.addEventListener('click', function() { clearInterval(timer); goTo(current - 1); startAuto(); });
    nextBtn.addEventListener('click', function() { clearInterval(timer); goTo(current + 1); startAuto(); });

    function startAuto() {
      timer = setInterval(function() { goTo(current + 1); }, 6000);
    }
    startAuto();

    // Touch/swipe
    var startX = 0;
    track.addEventListener('touchstart', function(e) { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', function(e) {
      var diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) { clearInterval(timer); goTo(current + (diff > 0 ? 1 : -1)); startAuto(); }
    }, { passive: true });
  }

  /* -------------------------------------------------------------------------
     WHY CMR — ACCORDION ITEMS
     ------------------------------------------------------------------------- */
  function initWhyItems() {
    var items = document.querySelectorAll('.why-item');
    if (!items.length) return;

    items.forEach(function(item) {
      item.addEventListener('click', function() {
        items.forEach(function(el) { el.classList.remove('active'); });
        item.classList.add('active');
      });
    });
  }

  /* -------------------------------------------------------------------------
     ANIMATED STAT COUNTERS (via CMR.animateCount from main.js)
     Waits for stats section to enter viewport
     ------------------------------------------------------------------------- */
  function initHomeCounters() {
    var statSection = document.querySelector('.stats-section');
    if (!statSection) return;

    var done = false;
    var io = new IntersectionObserver(function(entries) {
      if (entries[0].isIntersecting && !done) {
        done = true;
        statSection.querySelectorAll('[data-count]').forEach(function(el) {
          var target   = parseInt(el.getAttribute('data-count'), 10);
          var duration = parseInt(el.getAttribute('data-duration') || '2000', 10);
          if (window.CMR && CMR.animateCount) {
            CMR.animateCount(el, target, duration);
          }
        });
        // Also trigger hero stats
        document.querySelectorAll('.hero-stat__num[data-count]').forEach(function(el) {
          var target = parseInt(el.getAttribute('data-count'), 10);
          if (window.CMR && CMR.animateCount) CMR.animateCount(el, target, 1800);
        });
        io.disconnect();
      }
    }, { threshold: 0.4 });
    io.observe(statSection);
  }

  /* -------------------------------------------------------------------------
     PROGRAM BENTO CARDS — subtle parallax tilt on desktop
     ------------------------------------------------------------------------- */
  function initBentoTilt() {
    if (window.matchMedia('(max-width: 768px)').matches) return;
    var cards = document.querySelectorAll('.program-bento-card');
    cards.forEach(function(card) {
      card.addEventListener('mousemove', function(e) {
        var rect   = card.getBoundingClientRect();
        var x      = (e.clientX - rect.left) / rect.width  - 0.5;
        var y      = (e.clientY - rect.top)  / rect.height - 0.5;
        card.style.transform = 'perspective(800px) rotateY(' + (x * 4) + 'deg) rotateX(' + (-y * 3) + 'deg) scale(1.02)';
      });
      card.addEventListener('mouseleave', function() {
        card.style.transform = '';
      });
    });
  }

  /* -------------------------------------------------------------------------
     HERO SCROLL INDICATOR — fade out on scroll
     ------------------------------------------------------------------------- */
  function initHeroScroll() {
    var scrollEl = document.querySelector('.hero-scroll');
    if (!scrollEl) return;
    window.addEventListener('scroll', function() {
      var op = Math.max(0, 1 - window.scrollY / 200);
      scrollEl.style.opacity = op;
    }, { passive: true });
  }

  /* -------------------------------------------------------------------------
     INIT ALL
     ------------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function() {
    initTestimonialCarousel();
    initWhyItems();
    initHomeCounters();
    initBentoTilt();
    initHeroScroll();
  });

})();
