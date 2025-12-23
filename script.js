document.addEventListener('DOMContentLoaded', () => {
  // Hero load animation
  const hero = document.querySelector('.hero.reveal-on-load');
  if (hero) {
    setTimeout(() => {
      hero.classList.add('loaded');
    }, 100);
  }

  // Scroll progress bar
  const progressBar = document.querySelector('.scroll-progress-bar');
  if (progressBar) {
    const updateProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const ratio = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;
      progressBar.style.width = `${ratio * 100}%`;
    };

    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // Scroll reveal for sections - FIXED: Lower threshold for mobile
  const scrollReveals = document.querySelectorAll('.reveal-on-scroll');
  if (scrollReveals.length) {
    // Use lower threshold on mobile for better triggering
    const isMobile = window.innerWidth <= 768;
    const thresholdValue = isMobile ? 0.05 : 0.18; // 5% on mobile, 18% on desktop
    
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            // Don't unobserve on mobile - keep observing for better reliability
            if (!isMobile) {
              observer.unobserve(entry.target);
            }
          }
        });
      },
      { threshold: thresholdValue, rootMargin: '0px 0px -50px 0px' }
    );

    scrollReveals.forEach((el) => {
      revealObserver.observe(el);
      // CRITICAL FIX: Force visibility on mobile immediately
      if (isMobile) {
        // Add a fallback - if not triggered within 500ms, force show
        setTimeout(() => {
          if (!el.classList.contains('is-visible')) {
            el.classList.add('is-visible');
          }
        }, 500);
      }
    });
  }

  // Feature "learn more" toggles (Home)
  document.querySelectorAll('.feature-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      const details = btn.nextElementSibling;
      const label = btn.querySelector('.feature-toggle-label');
      btn.setAttribute('aria-expanded', String(!expanded));
      if (label) {
        label.textContent = expanded ? 'Learn more' : 'Hide details';
      }

      if (!expanded) {
        details.hidden = false;
        details.style.maxHeight = details.scrollHeight + 'px';
        details.style.opacity = '1';
      } else {
        details.style.maxHeight = details.scrollHeight + 'px';
        requestAnimationFrame(() => {
          details.style.maxHeight = '0';
          details.style.opacity = '0';
        });
        setTimeout(() => {
          details.hidden = true;
          details.style.maxHeight = '';
          details.style.opacity = '';
        }, 230);
      }
    });
  });

  // How it works: step highlighting - SIMPLIFIED for mobile
  const stepBlocks = document.querySelectorAll('.step-block[data-step]');
  if (stepBlocks.length) {
    const isMobile = window.innerWidth <= 768;
    
    // MOBILE: Simplified - just highlight the first visible step
    if (isMobile) {
      const highlightFirstVisible = () => {
        let foundActive = false;
        stepBlocks.forEach((el) => {
          const rect = el.getBoundingClientRect();
          const isVisible = rect.top < window.innerHeight * 0.6 && rect.bottom > 100;
          
          if (isVisible && !foundActive) {
            el.classList.add('active-step');
            el.setAttribute('aria-current', 'true');
            foundActive = true;
          } else {
            el.classList.remove('active-step');
            el.removeAttribute('aria-current');
          }
        });
        
        // Fallback: if nothing active, activate first
        if (!foundActive && stepBlocks[0]) {
          stepBlocks[0].classList.add('active-step');
          stepBlocks[0].setAttribute('aria-current', 'true');
        }
      };
      
      highlightFirstVisible();
      let ticking = false;
      window.addEventListener('scroll', () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(() => {
            highlightFirstVisible();
            ticking = false;
          });
        }
      }, { passive: true });
      
    } else {
      // DESKTOP: Original center-based logic
      const setActiveByViewportCenter = () => {
        const viewportCenter = window.innerHeight / 2;
        const threshold = window.innerHeight * 0.45;
        let closest = null;
        let closestDist = Infinity;

        stepBlocks.forEach((el) => {
          const rect = el.getBoundingClientRect();
          const elCenter = rect.top + rect.height / 2;
          const dist = Math.abs(elCenter - viewportCenter);
          if (dist < closestDist) {
            closestDist = dist;
            closest = el;
          }
        });

        const currentlyActive = document.querySelector('.step-block.active-step');

        if (closest && closestDist <= threshold) {
          stepBlocks.forEach((el) => {
            const isActive = el === closest;
            el.classList.toggle('active-step', isActive);
            if (isActive) el.setAttribute('aria-current', 'true');
            else el.removeAttribute('aria-current');
          });
        } else if (!currentlyActive) {
          const first = stepBlocks[0];
          if (first) {
            stepBlocks.forEach((el) => el.classList.toggle('active-step', el === first));
            first.setAttribute('aria-current', 'true');
          }
        }
      };

      setActiveByViewportCenter();

      let ticking = false;
      const scheduleUpdate = () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(() => {
            setActiveByViewportCenter();
            ticking = false;
          });
        }
      };

      ['scroll', 'resize', 'orientationchange'].forEach((evt) =>
        window.addEventListener(evt, scheduleUpdate, { passive: true })
      );
    }
  }

  // Use cases: role tabs
  const usecaseTabs = document.querySelectorAll('.usecase-tab');
  const usecasePanels = document.querySelectorAll('.usecase-panel');
  if (usecaseTabs.length && usecasePanels.length) {
    usecaseTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const targetId = tab.getAttribute('aria-controls');

        usecaseTabs.forEach((t) => {
          const isActive = t === tab;
          t.classList.toggle('is-active', isActive);
          t.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });

        usecasePanels.forEach((panel) => {
          const isTarget = panel.id === targetId;
          panel.hidden = !isTarget;
          panel.classList.toggle('is-visible', isTarget);
        });
      });
    });
  }

  // Pricing: "What's included" accordion
  const pricingToggle = document.querySelector('.pricing-toggle');
  const pricingDetails = document.getElementById('pricing-details');
  if (pricingToggle && pricingDetails) {
    pricingToggle.addEventListener('click', () => {
      const expanded = pricingToggle.getAttribute('aria-expanded') === 'true';
      pricingToggle.setAttribute('aria-expanded', String(!expanded));

      if (!expanded) {
        pricingDetails.hidden = false;
        pricingDetails.style.maxHeight = pricingDetails.scrollHeight + 'px';
        pricingDetails.style.opacity = '1';
      } else {
        pricingDetails.style.maxHeight = pricingDetails.scrollHeight + 'px';
        requestAnimationFrame(() => {
          pricingDetails.style.maxHeight = '0';
          pricingDetails.style.opacity = '0';
        });
        setTimeout(() => {
          pricingDetails.hidden = true;
          pricingDetails.style.maxHeight = '';
          pricingDetails.style.opacity = '';
        }, 230);
      }
    });
  }

  // Contact form: inline validation and pre-launch feedback
  const contactForm = document.querySelector('.contact-form');
  if (contactForm) {
    const fields = [
      {
        id: 'name',
        required: true,
        type: 'text',
        message: 'Add your name so we know who to address.',
      },
      {
        id: 'email',
        required: true,
        type: 'email',
        message: "Let's add a work email so we can respond.",
      },
      {
        id: 'company',
        required: true,
        type: 'text',
        message: 'Please add your company name.',
      },
      {
        id: 'role',
        required: true,
        type: 'select',
        message: 'Choose the role that best describes you.',
      },
      {
        id: 'volume',
        required: true,
        type: 'select',
        message: 'Choose the option closest to your volume.',
      },
    ];

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    fields.forEach(({ id, required, type, message }) => {
      const el = document.getElementById(id);
      const errorEl = document.getElementById('error-' + id);
      if (!el || !errorEl) return;

      el.addEventListener('blur', () => {
        const value = el.value.trim();
        let error = '';

        if (required && !value) {
          error = message;
        } else if (type === 'email' && value && !emailRegex.test(value)) {
          error = 'That email format does not look right.';
        }

        if (error) {
          el.classList.add('is-invalid');
          el.classList.remove('is-valid');
          errorEl.textContent = error;
        } else {
          el.classList.remove('is-invalid');
          el.classList.add('is-valid');
          errorEl.textContent = '';
        }
      });
    });

    const disabledBtn = contactForm.querySelector('button[disabled]');
    if (disabledBtn) {
      disabledBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const note = contactForm.querySelector('.form-note.small');
        if (note) {
          note.textContent =
            'This is a pre-launch preview. When you are ready, connect this form to your preferred contact flow.';
        }
      });
    }
  }

  // Back to top button
  const backToTop = document.querySelector('.back-to-top');
  if (backToTop) {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const toggleBackToTop = () => {
      const show = window.scrollY > 320;
      backToTop.classList.toggle('visible', show);
    };

    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    toggleBackToTop();

    backToTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }
});

// Mobile: collapse long lists and add tap-to-expand "Show more" buttons
document.addEventListener('DOMContentLoaded', () => {
  const mobileWidth = 520;
  if (window.innerWidth > mobileWidth) return;

  document.querySelectorAll('.bullet-list').forEach((list) => {
    const items = Array.from(list.querySelectorAll('li'));
    if (items.length <= 3) return;

    // Create toggle button
    const btn = document.createElement('button');
    btn.className = 'show-more-btn';
    btn.setAttribute('aria-expanded', 'false');
    btn.type = 'button';
    btn.textContent = 'Show more';

    let expanded = false;

    btn.addEventListener('click', () => {
      expanded = !expanded;
      btn.setAttribute('aria-expanded', String(expanded));
      btn.textContent = expanded ? 'Show less' : 'Show more';

      items.forEach((li, idx) => {
        if (idx < 3) return; // keep first 3 always visible
        li.style.display = expanded ? '' : 'none';
      });
    });

    // Insert button after the list
    list.parentNode.insertBefore(btn, list.nextSibling);

    // Ensure initial state
    items.forEach((li, idx) => {
      if (idx < 3) return;
      li.style.display = 'none';
    });
  });
});