const REVISION_FALLBACK = "local";
const MOBILE_BREAKPOINT = 720;
const MOBILE_NAV_BREAKPOINT = 1050;

const page = document.documentElement;
const form = document.querySelector(".apply-form");
const menuToggle = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector(".mobile-menu");
const mobileMenuLinks = mobileMenu ? [...mobileMenu.querySelectorAll("a")] : [];
const programDetails = [...document.querySelectorAll(".program-card-details")];
const reviewGrid = document.querySelector(".review-grid");
const reviewCards = [...document.querySelectorAll(".review-card")];
const reviewDots = [...document.querySelectorAll(".review-dot")];

function setRevisionMarker() {
  const siteRevision = document.querySelector("meta[name='site-revision']")?.content || REVISION_FALLBACK;
  page.dataset.revision = siteRevision;
}

function initApplyForm() {
  if (!form) {
    return;
  }

  const status = form.querySelector(".form-status");
  const submitButton = form.querySelector('button[type="submit"]');
  const captchaWrap = form.querySelector(".captcha-wrap");
  const submitLabel = submitButton?.innerHTML;
  const errorMessage = "Something went wrong. Please try again or email us directly.";
  let isSubmitting = false;

  function getCaptchaResponse() {
    return form.querySelector('textarea[name="h-captcha-response"]')?.value || "";
  }

  function showCaptcha() {
    if (captchaWrap) {
      captchaWrap.hidden = false;
    }

    if (status) {
      status.textContent = "Please complete the captcha.";
    }
  }

  function hideCaptcha() {
    if (captchaWrap) {
      captchaWrap.hidden = true;
    }

  }

  async function submitApplyForm() {
    if (isSubmitting) {
      return;
    }

    let submittedSuccessfully = false;
    isSubmitting = true;

    hideCaptcha();

    if (status) {
      status.textContent = "Sending...";
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.hidden = false;
      submitButton.textContent = "Sending...";
    }

    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Form submission failed.");
      }

      form.reset();
      submittedSuccessfully = true;

      if (status) {
        status.textContent = "";
      }

      if (submitButton) {
        submitButton.textContent = "Thank you!";
      }
    } catch (error) {
      if (status) {
        status.textContent = errorMessage;
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;

        if (!submittedSuccessfully) {
          submitButton.innerHTML = submitLabel;
        }
      }

      isSubmitting = false;
    }
  }

  window.onApplyCaptchaVerified = () => {
    if (form.checkValidity()) {
      submitApplyForm();
    }
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    if (!getCaptchaResponse()) {
      showCaptcha();
      return;
    }

    submitApplyForm();
  });
}

function initMobileMenu() {
  if (!menuToggle || !mobileMenu) {
    return;
  }

  const mobileNavigationQuery = window.matchMedia(`(max-width: ${MOBILE_NAV_BREAKPOINT}px)`);

  function setMenuOpen(isOpen) {
    document.body.classList.toggle("menu-open", isOpen);
    mobileMenu.classList.toggle("is-open", isOpen);
    mobileMenu.inert = !isOpen;
    mobileMenu.toggleAttribute("inert", !isOpen);
    mobileMenu.setAttribute("aria-hidden", String(!isOpen));
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  menuToggle.addEventListener("click", () => {
    setMenuOpen(!document.body.classList.contains("menu-open"));
  });

  mobileMenuLinks.forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.body.classList.contains("menu-open")) {
      closeMenu();
      menuToggle.focus();
    }
  });

  mobileNavigationQuery.addEventListener("change", (event) => {
    if (!event.matches) {
      closeMenu();
    }
  });

  setMenuOpen(false);
}

function initProgramAccordions() {
  if (!programDetails.length) {
    return;
  }

  const mobileProgramQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
  let lastIsMobile;

  function syncProgramAccordions() {
    const isMobile = mobileProgramQuery.matches;

    if (isMobile === lastIsMobile) {
      return;
    }

    lastIsMobile = isMobile;
    programDetails.forEach((details) => {
      details.toggleAttribute("open", !isMobile);
    });
  }

  syncProgramAccordions();
  mobileProgramQuery.addEventListener("change", syncProgramAccordions);
}

function initReviewDots() {
  if (!reviewGrid || !reviewCards.length || !reviewDots.length) {
    return;
  }

  function setActiveReviewDot(activeIndex) {
    reviewDots.forEach((dot, index) => {
      if (index === activeIndex) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  }

  function updateReviewDots(activeIndex) {
    if (Number.isInteger(activeIndex)) {
      setActiveReviewDot(activeIndex);
      return;
    }

    const gridCenter = reviewGrid.scrollLeft + reviewGrid.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    reviewCards.forEach((card, index) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const distance = Math.abs(cardCenter - gridCenter);

      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    setActiveReviewDot(closestIndex);
  }

  reviewDots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      reviewCards[index].scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "start",
      });
      updateReviewDots(index);
    });
  });

  updateReviewDots();
  reviewGrid.addEventListener("scroll", () => updateReviewDots(), { passive: true });
  window.addEventListener("resize", () => updateReviewDots());
}

setRevisionMarker();
initApplyForm();
initMobileMenu();
initProgramAccordions();
initReviewDots();
