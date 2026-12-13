const contactForm = document.querySelector("#contact-form");
const submitButton = contactForm.querySelector('button[type="submit"]');
const formStatus = document.querySelector("#form-status");

function updateFieldError(field) {
  const error = document.getElementById(`${field.id}-error`);
  if (!error) return;

  if (field.validity.valid) {
    error.hidden = true;
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
    return;
  }

  error.textContent = field.validity.valueMissing
    ? error.dataset.requiredMessage
    : (error.dataset.invalidMessage || field.validationMessage);
  error.hidden = false;
  field.setAttribute("aria-invalid", "true");
  field.setAttribute("aria-describedby", error.id);
}

contactForm.addEventListener("invalid", ({ target }) => {
  updateFieldError(target);
  const message = "Review the highlighted fields, then try again.";
  if (formStatus.textContent !== message) formStatus.textContent = message;
}, true);

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  contactForm.querySelectorAll('[aria-invalid="true"]').forEach(updateFieldError);
  formStatus.textContent = "Your entries passed validation. They stayed on this page.";
});

contactForm.addEventListener("input", ({ target }) => {
  if (target.getAttribute("aria-invalid") === "true") updateFieldError(target);
  if (!contactForm.querySelector('[aria-invalid="true"]')) formStatus.textContent = "";
});

submitButton.disabled = false;

const header = document.querySelector(".site-header");
const headerContent = header.querySelector(".header-content");
const menuToggle = header.querySelector(".menu-toggle");
const headerMenu = header.querySelector("#header-menu");
const headerContact = headerMenu.querySelector(".nav-contact");
const headerSocial = header.querySelector(".header-social");
const mobileMenu = document.querySelector("#mobile-menu");
const mobileMenuContent = mobileMenu.querySelector(".mobile-menu-content");
const menuClose = mobileMenu.querySelector(".menu-close");
const wideHeader = window.matchMedia("(min-width: 64rem)");
const reducedMenuMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let menuExit = null;

function canAnimateMenu() {
  return !reducedMenuMotion.matches && typeof mobileMenu.animate === "function";
}

async function closeMobileMenu(afterClose) {
  if (!mobileMenu.open || menuExit) return;

  if (canAnimateMenu()) {
    // Keep the dialog modal until the slide finishes, including in Safari and Firefox.
    menuExit = mobileMenu.animate(
      [{ transform: getComputedStyle(mobileMenu).transform }, { transform: "translateX(100%)" }],
      { duration: 240, easing: "ease-in", fill: "forwards" },
    );
    await menuExit.finished.catch(() => {});
    menuExit?.cancel();
    menuExit = null;
  }

  if (mobileMenu.open) mobileMenu.close();
  afterClose?.();
}

function syncHeaderLayout() {
  const focused = document.activeElement;
  menuToggle.hidden = wideHeader.matches;

  if (wideHeader.matches) {
    menuExit?.cancel();
    if (mobileMenu.open) mobileMenu.close();
    headerContent.append(headerMenu, headerSocial);
    if (focused === menuToggle || focused === menuClose || focused === headerContact) {
      headerContact.focus();
    } else if (headerSocial.contains(focused)) {
      focused.focus();
    }
  } else {
    mobileMenuContent.append(headerMenu, headerSocial);
    if (focused === headerContact || headerSocial.contains(focused)) menuToggle.focus();
  }

  menuToggle.setAttribute("aria-expanded", "false");
}

if (typeof mobileMenu.showModal === "function") {
  menuToggle.addEventListener("click", () => {
    menuToggle.focus({ preventScroll: true });
    mobileMenu.showModal();
    menuToggle.setAttribute("aria-expanded", "true");
  });
  menuClose.addEventListener("click", () => closeMobileMenu());
  mobileMenu.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeMobileMenu();
  });
  headerContact.addEventListener("click", (event) => {
    if (!mobileMenu.open || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    if (!canAnimateMenu()) {
      mobileMenu.close();
      return;
    }

    event.preventDefault();
    closeMobileMenu(() => headerContact.click());
  });
  mobileMenu.addEventListener("close", () => {
    menuToggle.setAttribute("aria-expanded", String(mobileMenu.open));
  });
  wideHeader.addEventListener("change", syncHeaderLayout);
  syncHeaderLayout();
}

const servicePreview = document.querySelector(".service-preview");
const previewSummary = servicePreview.querySelector("summary");
const canHoverPreview = window.matchMedia("(hover: hover) and (pointer: fine)");
let previewOpenedByHover = false;

function closePreview() {
  servicePreview.open = false;
  previewOpenedByHover = false;
}

previewSummary.addEventListener("pointerenter", (event) => {
  if (!canHoverPreview.matches || event.pointerType !== "mouse" || servicePreview.open) return;

  previewOpenedByHover = true;
  servicePreview.open = true;
});

previewSummary.addEventListener("pointerleave", () => {
  if (previewOpenedByHover) closePreview();
});

previewSummary.addEventListener("click", (event) => {
  if (canHoverPreview.matches && event.detail > 0 && event.pointerType !== "touch") {
    event.preventDefault();
    return;
  }

  previewOpenedByHover = false;
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !servicePreview.open) return;

  if (servicePreview.contains(document.activeElement)) previewSummary.focus();
  closePreview();
});

document.addEventListener("click", (event) => {
  if (servicePreview.open && !servicePreview.contains(event.target)) closePreview();
});

canHoverPreview.addEventListener("change", () => {
  if (previewOpenedByHover) closePreview();
});
