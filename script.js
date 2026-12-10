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
const menuToggle = header.querySelector(".menu-toggle");
const headerMenu = header.querySelector("#header-menu");
const headerContact = header.querySelector(".nav-contact");
const wideHeader = window.matchMedia("(min-width: 64rem)");

function setMenuExpanded(expanded) {
  menuToggle.setAttribute("aria-expanded", String(expanded));
  headerMenu.hidden = !wideHeader.matches && !expanded;
}

function syncHeaderLayout() {
  const focusWasOnToggle = document.activeElement === menuToggle;
  const focusWasInMenu = headerMenu.contains(document.activeElement);

  menuToggle.hidden = wideHeader.matches;
  setMenuExpanded(false);

  if (wideHeader.matches && focusWasOnToggle) headerContact.focus();
  if (!wideHeader.matches && focusWasInMenu) menuToggle.focus();
}

menuToggle.addEventListener("click", () => {
  setMenuExpanded(headerMenu.hidden);
});

header.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuExpanded(false);
    menuToggle.focus();
  }
});

header.addEventListener("focusout", (event) => {
  if (!wideHeader.matches && event.relatedTarget && !header.contains(event.relatedTarget)) {
    setMenuExpanded(false);
  }
});

document.addEventListener("click", (event) => {
  if (menuToggle.getAttribute("aria-expanded") !== "true") return;
  if (!header.contains(event.target) || event.target.closest("a")) setMenuExpanded(false);
});

wideHeader.addEventListener("change", syncHeaderLayout);
syncHeaderLayout();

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
