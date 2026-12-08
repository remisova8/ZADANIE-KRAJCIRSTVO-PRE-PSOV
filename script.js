const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
const profileModal = document.querySelector("#profil");
const profileBackdrop = document.querySelector(".profile-backdrop");
const profileClose = document.querySelector(".profile-close");
const profileLink = document.querySelector(".profile-link");
const accountMenu = document.querySelector("#account-menu");
const accountMenuName = document.querySelector("#account-menu-name");
const accountMenuEmail = document.querySelector("#account-menu-email");
const accountOrdersList = document.querySelector("#account-orders-list");
const accountOrdersMessage = document.querySelector("#account-orders-message");
const accountLogout = document.querySelector("#account-logout");
const profileForms = [...document.querySelectorAll(".profile-grid form")];
const accountSuccessModal = document.querySelector("#account-success");
const accountSuccessTitle = document.querySelector("#account-success-title");
const accountSuccessCopy = document.querySelector("#account-success-copy");
const contactInfoModal = document.querySelector("#contact-info-modal");
const contactInfoTitle = document.querySelector("#contact-info-title");
const contactInfoValue = document.querySelector("#contact-info-value");
const passwordHelpModal = document.querySelector("#password-help-modal");
const orderEmailInput = document.querySelector('#order-form input[name="email"]');
const orderConfirmationNumber = document.querySelector("#order-confirmation-number");
const orderAccountStatus = document.querySelector("#order-account-status");
const accountStorageKey = "veliza-account";
const accountOrdersStoragePrefix = "veliza-orders:";

const routes = new Set([
  "domov",
  "produkty",
  "objednavka",
  "cennik",
  "faq",
  "dakujeme",
  "profil"
]);

function readAuthenticatedAccount() {
  try {
    const account = JSON.parse(localStorage.getItem(accountStorageKey) || "null");
    if (!account || typeof account.email !== "string") return null;
    return {
      name: typeof account.name === "string" && account.name.trim() ? account.name : "Zákazník",
      email: account.email
    };
  } catch {
    return null;
  }
}

function getAccountOrdersStorageKey(email) {
  return `${accountOrdersStoragePrefix}${encodeURIComponent(email.trim().toLowerCase())}`;
}

function readAccountOrders(email) {
  const storedOrders = JSON.parse(localStorage.getItem(getAccountOrdersStorageKey(email)) || "[]");
  if (!Array.isArray(storedOrders) || storedOrders.some((order) => (
    !order
    || typeof order.orderNumber !== "string"
    || typeof order.createdAt !== "string"
    || Number.isNaN(Date.parse(order.createdAt))
  ))) {
    throw new TypeError("Uložené objednávky majú neplatný formát.");
  }
  return storedOrders;
}

function saveAccountOrder(email, order) {
  const orders = readAccountOrders(email);
  orders.push(order);
  localStorage.setItem(getAccountOrdersStorageKey(email), JSON.stringify(orders));
}

function setOrderEmail(email) {
  if (!orderEmailInput) return;
  orderEmailInput.value = email;
  orderEmailInput.dispatchEvent(new Event("input", { bubbles: true }));
}

let authenticatedAccount = readAuthenticatedAccount();

function createFictionalOrderNumber() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const suffix = Math.random().toString(36).slice(2, 7).padEnd(5, "0").toUpperCase();
  return `VEL-${timestamp}-${suffix}`;
}

function showOrderConfirmation(orderNumber, savedToAccount) {
  if (orderConfirmationNumber) orderConfirmationNumber.textContent = orderNumber;
  if (!orderAccountStatus) return;

  if (!authenticatedAccount) {
    orderAccountStatus.textContent = "Nie ste prihlásený, preto sa číslo neukladá pod profil.";
  } else if (savedToAccount) {
    orderAccountStatus.textContent = `Fiktívne číslo je uložené v profile ${authenticatedAccount.email} v tomto prehliadači.`;
  } else {
    orderAccountStatus.textContent = "Číslo sa nepodarilo uložiť do profilu; toto demo objednávku nikam neodoslalo.";
  }
}

function setMenuOpen(open) {
  if (!mainNav || !menuToggle) return;
  mainNav.classList.toggle("open", open);
  menuToggle.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
}

function updateAccountMenu() {
  const signedIn = Boolean(authenticatedAccount);
  profileLink?.classList.toggle("is-authenticated", signedIn);
  profileLink?.setAttribute("aria-label", signedIn ? "Môj účet" : "Profil");
  profileLink?.setAttribute("aria-expanded", String(Boolean(signedIn && accountMenu && !accountMenu.hidden)));
  if (accountMenuName) accountMenuName.textContent = authenticatedAccount?.name ?? "";
  if (accountMenuEmail) {
    accountMenuEmail.textContent = authenticatedAccount?.email ?? "";
    accountMenuEmail.href = authenticatedAccount ? `mailto:${authenticatedAccount.email}` : "#";
  }

  if (!accountOrdersList || !accountOrdersMessage) return;
  accountOrdersList.replaceChildren();
  if (!authenticatedAccount) {
    accountOrdersMessage.textContent = "";
    return;
  }

  try {
    const orders = readAccountOrders(authenticatedAccount.email);
    if (!orders.length) {
      accountOrdersMessage.textContent = "Zatiaľ nemáte uložené žiadne fiktívne objednávky.";
      return;
    }

    accountOrdersMessage.textContent = "";
    orders.slice(-5).reverse().forEach((order) => {
      const item = document.createElement("li");
      const number = document.createElement("strong");
      const date = document.createElement("time");
      number.textContent = order.orderNumber;
      date.dateTime = order.createdAt;
      date.textContent = new Date(order.createdAt).toLocaleDateString("sk-SK");
      item.append(number, date);
      accountOrdersList.append(item);
    });
  } catch (error) {
    console.error("Nepodarilo sa načítať fiktívne objednávky z tohto prehliadača.", error);
    accountOrdersMessage.textContent = "Uložené objednávky sa nepodarilo načítať z tohto prehliadača.";
  }
}

function setAuthenticatedAccount(account) {
  authenticatedAccount = account;
  try {
    localStorage.setItem(accountStorageKey, JSON.stringify(account));
  } catch {}
  setOrderEmail(account.email);
  updateAccountMenu();
}

function clearAuthenticatedAccount() {
  const previousEmail = authenticatedAccount?.email;
  authenticatedAccount = null;
  try {
    localStorage.removeItem(accountStorageKey);
  } catch {}
  if (
    previousEmail
    && orderEmailInput?.value.trim().toLowerCase() === previousEmail.trim().toLowerCase()
  ) {
    setOrderEmail("");
  }
  updateAccountMenu();
}

function openAccountMenu() {
  if (!authenticatedAccount || !accountMenu) return;
  accountMenu.hidden = false;
  profileLink?.setAttribute("aria-expanded", "true");
}

function closeAccountMenu() {
  if (!accountMenu) return;
  accountMenu.hidden = true;
  profileLink?.setAttribute("aria-expanded", "false");
}

function toggleAccountMenu() {
  if (accountMenu?.hidden) openAccountMenu();
  else closeAccountMenu();
}

updateAccountMenu();

document.addEventListener("pointerdown", (event) => {
  if (!accountMenu || accountMenu.hidden || !(event.target instanceof Element)) return;
  if (!accountMenu.contains(event.target) && !profileLink?.contains(event.target)) closeAccountMenu();
});

function openProfile() {
  if (!profileModal) return;
  closeAccountMenu();
  profileModal.hidden = false;
  document.body.style.overflow = "hidden";
  setActiveProfileForm(document.querySelector("#login-form"));
  window.setTimeout(() => profileModal.querySelector("input")?.focus(), 0);
}

function closeProfile() {
  if (!profileModal) return;
  profileModal.hidden = true;
  document.body.style.overflow = "";
}

function closeAccountSuccess() {
  if (!accountSuccessModal) return;
  accountSuccessModal.hidden = true;
  document.body.style.overflow = "";
  document.querySelector(".profile-link")?.focus({ preventScroll: true });
}

let contactInfoReturnFocus = null;
let passwordHelpReturnFocus = null;

function openContactInfo(trigger) {
  if (!contactInfoModal || !contactInfoTitle || !contactInfoValue) return;

  const contactDetails = {
    phone: { title: "Telefón", value: "+421 907 777 777" },
    email: { title: "E-mail", value: "krajcirstvo@veliza.sk" },
    address: { title: "Adresa", value: "Lapákova 8, 054 93" }
  };
  const details = contactDetails[trigger.dataset.contactInfo];
  if (!details) return;

  contactInfoReturnFocus = trigger;
  contactInfoTitle.textContent = details.title;
  contactInfoValue.textContent = details.value;
  contactInfoModal.hidden = false;
  document.body.style.overflow = "hidden";
  contactInfoModal.querySelector(".contact-info-close")?.focus();
}

function closeContactInfo() {
  if (!contactInfoModal || contactInfoModal.hidden) return;
  contactInfoModal.hidden = true;
  document.body.style.overflow = profileModal && !profileModal.hidden ? "hidden" : "";
  contactInfoReturnFocus?.focus({ preventScroll: true });
  contactInfoReturnFocus = null;
}

function openPasswordHelp(trigger) {
  if (!passwordHelpModal) return;
  passwordHelpReturnFocus = trigger;
  passwordHelpModal.hidden = false;
  document.body.style.overflow = "hidden";
  passwordHelpModal.querySelector(".contact-info-close")?.focus();
}

function closePasswordHelp() {
  if (!passwordHelpModal || passwordHelpModal.hidden) return;
  passwordHelpModal.hidden = true;
  document.body.style.overflow = profileModal && !profileModal.hidden ? "hidden" : "";
  passwordHelpReturnFocus?.focus({ preventScroll: true });
  passwordHelpReturnFocus = null;
}

function showAccountSuccess(action) {
  if (!accountSuccessModal || !accountSuccessTitle || !accountSuccessCopy) return;

  const messages = {
    login: {
      title: "Vitajte späť!",
      copy: "Prihlásenie prebehlo úspešne. Tešíme sa, že ste opäť pri nás."
    },
    register: {
      title: "Vitajte v rodine Veliza!",
      copy: "Registrácia prebehla úspešne. Váš účet je pripravený na používanie."
    },
    logout: {
      title: "Úspešne ste sa odhlásili.",
      copy: "Váš účet je teraz odhlásený. Budeme sa tešiť na vašu ďalšiu návštevu."
    }
  };
  const message = messages[action];
  if (!message) return;

  accountSuccessTitle.textContent = message.title;
  accountSuccessCopy.textContent = message.copy;
  accountSuccessModal.hidden = false;
  document.body.style.overflow = "hidden";
  accountSuccessModal.querySelector(".account-success-close")?.focus();
}

function setActiveProfileForm(activeForm) {
  profileForms.forEach((form) => {
    const active = form === activeForm;
    form.classList.toggle("is-active", active);
    form.classList.toggle("is-inactive", !active);
  });
}

profileForms.forEach((form) => {
  form.addEventListener("focusin", () => setActiveProfileForm(form));
  form.addEventListener("pointerenter", () => setActiveProfileForm(form));
  form.addEventListener("pointerdown", () => setActiveProfileForm(form));
});

function showPage(route) {
  const currentRoute = routes.has(route) ? route : "domov";

  if (currentRoute === "profil") {
    if (authenticatedAccount) openAccountMenu();
    else openProfile();
    return;
  }

  closeAccountMenu();
  closeProfile();

  const homeSections = [
    document.querySelector(".hero"),
    document.querySelector(".materials-preview"),
    document.querySelector(".realization")
  ];
  const pageSections = {
    produkty: document.querySelector("#produkty-page"),
    objednavka: document.querySelector("#objednavka-page"),
    cennik: document.querySelector("#cennik-page"),
    faq: document.querySelector("#faq-page"),
    dakujeme: document.querySelector("#dakujeme-page")
  };

  const showHome = currentRoute === "domov";
  homeSections.forEach((section) => {
    if (section) section.hidden = !showHome;
  });

  Object.entries(pageSections).forEach(([name, section]) => {
    if (section) section.hidden = name !== currentRoute;
  });

  setMenuOpen(false);

  document.querySelectorAll(".main-nav a").forEach((link) => {
    const target = link.getAttribute("href").replace("#", "");
    link.classList.toggle("active", target === currentRoute);
  });

  window.scrollTo({ top: 0, behavior: "auto" });
}

function navigateTo(route) {
  const currentRoute = routes.has(route) ? route : "domov";

  if (currentRoute === "profil") {
    if (authenticatedAccount) toggleAccountMenu();
    else openProfile();
    return;
  }

  showPage(currentRoute);
  if (window.location.hash !== `#${currentRoute}`) {
    history.pushState({ route: currentRoute }, "", `#${currentRoute}`);
  }
}

menuToggle?.addEventListener("click", () => {
  setMenuOpen(!mainNav.classList.contains("open"));
});

document.querySelectorAll('a[href="#domov"], a[href="#produkty"], a[href="#objednavka"], a[href="#cennik"], a[href="#faq"], a[href="#profil"], a[href="#dakujeme"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    navigateTo(link.getAttribute("href").replace("#", ""));
  });
});

const orderHeroCta = document.querySelector(".order-hero-cta");
const orderFormTarget = document.querySelector("#order-form");

if (orderHeroCta && orderFormTarget) {
  orderHeroCta.addEventListener("click", (event) => {
    event.preventDefault();
    orderFormTarget.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

const pricingFactorsButton = document.querySelector("[data-pricing-factors]");
const pricingFactorsTarget = document.querySelector("#pricing-factors");

if (pricingFactorsButton && pricingFactorsTarget) {
  pricingFactorsButton.addEventListener("click", () => {
    pricingFactorsTarget.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "center"
    });
    pricingFactorsTarget.focus({ preventScroll: true });
  });
}

const productHeroCta = document.querySelector(".product-hero-cta");
const productGalleryTarget = document.querySelector("#product-gallery");

if (productHeroCta && productGalleryTarget) {
  productHeroCta.addEventListener("click", (event) => {
    event.preventDefault();
    navigateTo("produkty");
    window.requestAnimationFrame(() => {
      productGalleryTarget.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start"
      });
    });
  });
}

const galleryCards = [...document.querySelectorAll(".gallery-card")];
const galleryLightbox = document.querySelector("#gallery-lightbox");
const galleryLightboxImage = galleryLightbox?.querySelector(".gallery-lightbox-image");
const galleryLightboxCaption = galleryLightbox?.querySelector("#gallery-lightbox-caption");
const galleryLightboxCount = galleryLightbox?.querySelector("#gallery-lightbox-count");
const galleryLightboxClose = galleryLightbox?.querySelector(".gallery-lightbox-close");
const galleryLightboxPrevious = galleryLightbox?.querySelector(".gallery-lightbox-previous");
const galleryLightboxNext = galleryLightbox?.querySelector(".gallery-lightbox-next");
const galleryLightboxBackdrop = galleryLightbox?.querySelector(".gallery-lightbox-backdrop");
let activeGalleryIndex = 0;
let galleryReturnFocus = null;

function showGalleryImage(index) {
  const card = galleryCards[index];
  const source = card?.querySelector("img");
  if (!card || !source || !galleryLightboxImage || !galleryLightboxCaption || !galleryLightboxCount) return;

  activeGalleryIndex = index;
  galleryLightboxImage.src = card.href;
  galleryLightboxImage.alt = source.alt;
  galleryLightboxCaption.textContent = card.querySelector(".gallery-art span")?.textContent.trim() || source.alt;
  galleryLightboxCount.textContent = `${index + 1} / ${galleryCards.length}`;
}

function closeProductGallery() {
  if (!galleryLightbox) return;
  galleryLightbox.hidden = true;
  document.body.style.overflow = "";
  galleryReturnFocus?.focus({ preventScroll: true });
  galleryReturnFocus = null;
}

function openGalleryImage(index) {
  if (!galleryLightbox || !galleryCards.length) return;
  galleryReturnFocus = galleryCards[index];
  showGalleryImage(index);
  galleryLightbox.hidden = false;
  document.body.style.overflow = "hidden";
  galleryLightboxClose?.focus();
}

function stepGalleryImage(step) {
  const nextIndex = (activeGalleryIndex + step + galleryCards.length) % galleryCards.length;
  showGalleryImage(nextIndex);
}

galleryCards.forEach((card, index) => {
  card.addEventListener("click", (event) => {
    event.preventDefault();
    openGalleryImage(index);
  });
});

galleryLightboxClose?.addEventListener("click", closeProductGallery);
galleryLightboxBackdrop?.addEventListener("click", closeProductGallery);
galleryLightboxPrevious?.addEventListener("click", () => stepGalleryImage(-1));
galleryLightboxNext?.addEventListener("click", () => stepGalleryImage(1));

profileClose?.addEventListener("click", closeProfile);
profileBackdrop?.addEventListener("click", closeProfile);
document.querySelectorAll("[data-contact-info]").forEach((trigger) => {
  trigger.addEventListener("click", () => openContactInfo(trigger));
});
contactInfoModal?.querySelectorAll("[data-close-contact-info]").forEach((button) => {
  button.addEventListener("click", closeContactInfo);
});
document.querySelector(".forgot-link")?.addEventListener("click", (event) => {
  event.preventDefault();
  openPasswordHelp(event.currentTarget);
});
passwordHelpModal?.querySelectorAll("[data-close-password-help]").forEach((button) => {
  button.addEventListener("click", closePasswordHelp);
});

document.addEventListener("keydown", (event) => {
  const activeInfoModal = [contactInfoModal, passwordHelpModal]
    .find((modal) => modal && !modal.hidden);
  if (activeInfoModal) {
    if (event.key === "Escape") {
      if (activeInfoModal === passwordHelpModal) closePasswordHelp();
      else closeContactInfo();
      return;
    }

    if (event.key === "Tab") {
      const controls = [...activeInfoModal.querySelectorAll('button:not([disabled]):not([tabindex="-1"])')];
      const firstControl = controls[0];
      const lastControl = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === firstControl) {
        event.preventDefault();
        lastControl.focus();
      } else if (!event.shiftKey && document.activeElement === lastControl) {
        event.preventDefault();
        firstControl.focus();
      }
    }
    return;
  }

  if (galleryLightbox && !galleryLightbox.hidden) {
    if (event.key === "Escape") {
      closeProductGallery();
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepGalleryImage(-1);
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      stepGalleryImage(1);
      return;
    }
    if (event.key === "Tab") {
      const focusableControls = [galleryLightboxClose, galleryLightboxPrevious, galleryLightboxNext].filter(Boolean);
      const firstControl = focusableControls[0];
      const lastControl = focusableControls[focusableControls.length - 1];
      if (event.shiftKey && document.activeElement === firstControl) {
        event.preventDefault();
        lastControl.focus();
      } else if (!event.shiftKey && document.activeElement === lastControl) {
        event.preventDefault();
        firstControl.focus();
      }
    }
  }

  if (event.key === "Escape") {
    if (accountMenu && !accountMenu.hidden) closeAccountMenu();
    if (accountSuccessModal && !accountSuccessModal.hidden) closeAccountSuccess();
    if (profileModal && !profileModal.hidden) closeProfile();
  }
});

accountSuccessModal?.querySelector(".account-success-backdrop")?.addEventListener("click", closeAccountSuccess);
accountSuccessModal?.querySelectorAll("[data-close-account-success]").forEach((button) => {
  button.addEventListener("click", closeAccountSuccess);
});

document.querySelector("[data-focus-register]")?.addEventListener("click", () => {
  document.querySelector("#register-form input")?.focus();
});

document.querySelectorAll("[data-password-toggle]").forEach((toggle) => {
  const input = document.getElementById(toggle.getAttribute("aria-controls"));
  if (!(input instanceof HTMLInputElement)) return;

  toggle.addEventListener("click", () => {
    const reveal = input.type === "password";
    input.type = reveal ? "text" : "password";
    toggle.classList.toggle("is-visible", reveal);
    toggle.setAttribute("aria-label", `${reveal ? "Skryť" : "Odkryť"} heslo`);
    toggle.setAttribute("aria-pressed", String(reveal));
  });
});

accountLogout?.addEventListener("click", () => {
  closeAccountMenu();
  clearAuthenticatedAccount();
  navigateTo("domov");
  showAccountSuccess("logout");
});

document.querySelector("#login-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const email = String(formData.get("email") ?? "").trim();
  const savedName = authenticatedAccount?.email.toLowerCase() === email.toLowerCase()
    ? authenticatedAccount.name
    : "Zákazník";
  setAuthenticatedAccount({ name: savedName, email });
  closeProfile();
  navigateTo("domov");
  showAccountSuccess("login");
});

document.querySelector("#register-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const name = [formData.get("name"), formData.get("surname")]
    .map((part) => String(part ?? "").trim())
    .filter(Boolean)
    .join(" ");
  const email = String(formData.get("email") ?? "").trim();
  setAuthenticatedAccount({ name: name || "Zákazník", email });
  closeProfile();
  navigateTo("domov");
  showAccountSuccess("register");
});

const colorSwatches = [...document.querySelectorAll(".swatch[data-color], .large-swatch[data-color]")];
const colorInput = document.querySelector('#order-form input[name="color"]');
const colorFeedback = [...document.querySelectorAll(".swatch-feedback")];
const colorPrompt = "Vyberte jednu alebo viac farieb. Opätovným kliknutím farbu odoberiete.";
const selectedColors = new Set();
let syncingColorSelection = false;

const ideaTransform = document.querySelector(".idea-transform");
const ideaColors = [...document.querySelectorAll(".idea-color")];
const ideaFeedback = document.querySelector(".idea-feedback");

if (ideaTransform) {
  ideaColors.forEach((button) => {
    button.addEventListener("click", () => {
      const color = button.dataset.ideaColor;
      const colorName = button.getAttribute("aria-label");

      ideaTransform.style.setProperty("--idea-color", color);
      ideaTransform.style.setProperty("--idea-fabric-light", button.dataset.fabricLight);
      ideaTransform.style.setProperty("--idea-fabric-mid", button.dataset.fabricMid);
      ideaTransform.style.setProperty("--idea-fabric-dark", button.dataset.fabricDark);
      ideaColors.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      if (ideaFeedback) ideaFeedback.textContent = `Náhľad: ${colorName.toLowerCase()} látka a kabátik`;
    });
  });
}

const processCards = [...document.querySelectorAll(".home-process-card")];
const processFeedback = document.querySelector(".home-process-feedback");

if (processCards.length) {
  processCards.forEach((card) => {
    card.addEventListener("click", () => {
      processCards.forEach((item) => {
        const active = item === card;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      const stepCopy = {
        measure: "1. Zmeranie: správne rozmery a pohodlie psíka.",
        order: "2. Objednanie: vyberiete farbu, látku a štýl.",
        sewing: "3. Šitie: precízne ušijeme váš jedinečný kúsok."
      };
      if (processFeedback) {
        processFeedback.textContent = stepCopy[card.dataset.processStep] || "";
      }

      const targetRoute = card.dataset.processTarget;
      if (targetRoute) {
        window.setTimeout(() => navigateTo(targetRoute), 220);
      }
    });
  });
}

function updateColorFeedback(message) {
  colorFeedback.forEach((feedback) => {
    feedback.textContent = message;
  });
}

function updateColorSwatches() {
  colorSwatches.forEach((swatch) => {
    const selected = selectedColors.has(swatch.dataset.color);
    swatch.classList.toggle("is-selected", selected);
    swatch.setAttribute("aria-pressed", String(selected));
    swatch.setAttribute(
      "aria-label",
      `${selected ? "Odobrať" : "Vybrať"} farbu: ${swatch.dataset.color}`
    );
    swatch.title = `${selected ? "Odobrať" : "Vybrať"} farbu: ${swatch.dataset.color}`;
  });
}

function restoreColorFeedback() {
  const selected = [...selectedColors];
  updateColorFeedback(
    selected.length
      ? `Vybrané farby: ${selected.join(", ")}. Kliknutím farbu odoberiete.`
      : colorPrompt
  );
}

colorInput?.addEventListener("input", () => {
  if (syncingColorSelection) return;
  selectedColors.clear();
  updateColorSwatches();
  restoreColorFeedback();
});

colorSwatches.forEach((swatch) => {
  const colorName = swatch.dataset.color;

  swatch.addEventListener("pointerenter", () => {
    updateColorFeedback(
      `Farba: ${colorName}. Kliknutím ju ${selectedColors.has(colorName) ? "odoberiete" : "pridáte"}.`
    );
  });
  swatch.addEventListener("pointerleave", restoreColorFeedback);
  swatch.addEventListener("focus", () => {
    updateColorFeedback(
      `Farba: ${colorName}. Kliknutím ju ${selectedColors.has(colorName) ? "odoberiete" : "pridáte"}.`
    );
  });
  swatch.addEventListener("blur", restoreColorFeedback);
  swatch.addEventListener("click", () => {
    if (selectedColors.has(colorName)) selectedColors.delete(colorName);
    else selectedColors.add(colorName);
    updateColorSwatches();

    if (colorInput) {
      colorInput.value = [...selectedColors].join(", ");
      syncingColorSelection = true;
      colorInput.dispatchEvent(new Event("input", { bubbles: true }));
      syncingColorSelection = false;
    }

    restoreColorFeedback();
  });
});

updateColorSwatches();

const orderForm = document.querySelector("#order-form");
const orderProgress = document.querySelectorAll(".order-progress .progress-step");
const orderStepButtons = document.querySelectorAll(".order-step-button");

if (orderForm) {
  const fieldsets = [...orderForm.querySelectorAll("fieldset")];
  const consentControl = orderForm.querySelector('input[name="consent"]');
  const submitButton = orderForm.querySelector('button[type="submit"]');
  const submitButtonWrap = submitButton?.parentElement;
  let currentStep = 0;
  orderForm.noValidate = true;

  const updateSubmitAvailability = () => {
    if (!consentControl || !submitButton || !submitButtonWrap) return;

    const canSubmit = consentControl.checked;
    submitButton.disabled = !canSubmit;
    submitButtonWrap.classList.toggle("is-disabled", !canSubmit);
    submitButtonWrap.tabIndex = canSubmit ? -1 : 0;
    if (canSubmit) submitButtonWrap.removeAttribute("aria-describedby");
    else submitButtonWrap.setAttribute("aria-describedby", "order-submit-hint");
  };

  consentControl?.addEventListener("change", updateSubmitAvailability);
  updateSubmitAvailability();

  const cursor = document.createElement("span");
  cursor.className = "order-cursor";
  cursor.setAttribute("aria-hidden", "true");
  const cursorPaw = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  cursorPaw.setAttribute("viewBox", "0 0 48 48");
  cursorPaw.setAttribute("focusable", "false");
  const cursorPawUse = document.createElementNS("http://www.w3.org/2000/svg", "use");
  cursorPawUse.setAttribute("href", "#icon-paw");
  cursorPaw.append(cursorPawUse);
  cursor.append(cursorPaw);
  document.body.appendChild(cursor);

  const cursorSurfaces = [orderForm, document.querySelector("#profil .profile-window")].filter(Boolean);
  const supportsRawPointer = "onpointerrawupdate" in window;

  const updateCursorPosition = (event) => {
    cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
  };

  const moveCursor = (event) => {
    const control = event.target instanceof Element
      ? event.target.closest("input, select, textarea, button, a")
      : null;
    cursor.classList.toggle("interactive", Boolean(control));
    cursor.classList.toggle("text-entry", Boolean(control?.matches('input:not([type="checkbox"]), textarea')));
    if (!supportsRawPointer) updateCursorPosition(event);
  };

  cursorSurfaces.forEach((surface) => {
    surface.addEventListener("pointerenter", () => cursor.classList.add("visible"));
    surface.addEventListener("pointerleave", () => {
      cursor.classList.remove("visible", "active", "interactive", "text-entry");
    });
    surface.addEventListener("pointermove", moveCursor);
    if (supportsRawPointer) surface.addEventListener("pointerrawupdate", updateCursorPosition);
    surface.addEventListener("pointerdown", (event) => {
      moveCursor(event);
      updateCursorPosition(event);
      cursor.classList.add("active");
    });
    surface.addEventListener("pointerup", () => cursor.classList.remove("active"));
  });

  const updateOrderProgress = (activeIndex) => {
    orderProgress.forEach((step, stepIndex) => {
      const active = stepIndex === activeIndex;
      step.classList.toggle("active", active);
      step.classList.toggle("completed", stepIndex < activeIndex);
      if (active) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
    });

    orderStepButtons.forEach((button, stepIndex) => {
      const active = stepIndex === activeIndex;
      button.classList.toggle("is-active", active);
      if (active) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
  };

  fieldsets.forEach((fieldset, index) => {
    fieldset.hidden = index !== currentStep;
    fieldset.addEventListener("focusin", () => updateOrderProgress(index));
  });

  const showOrderStep = (stepIndex) => {
    const fieldset = fieldsets[stepIndex];
    if (!fieldset) return;

    fieldsets.forEach((step, index) => {
      step.hidden = index !== stepIndex;
    });
    currentStep = stepIndex;
    orderForm.dataset.step = String(stepIndex + 1);
    updateOrderProgress(stepIndex);
    fieldset.scrollIntoView({ behavior: "smooth", block: "center" });

    const firstControl = fieldset.querySelector('input:not([type="radio"]), select, textarea')
      ?? fieldset.querySelector('input[type="radio"]');
    firstControl?.focus({ preventScroll: true });
  };

  const resetOrderForm = () => {
    orderForm.reset();
    selectedColors.clear();
    updateColorSwatches();
    restoreColorFeedback();
    orderForm.querySelectorAll(".is-valid").forEach((control) => {
      control.classList.remove("is-valid");
    });

    currentStep = 0;
    fieldsets.forEach((fieldset, index) => {
      fieldset.hidden = index !== 0;
    });
    orderForm.dataset.step = "1";
    updateOrderProgress(currentStep);
    updateSubmitAvailability();
    if (authenticatedAccount) setOrderEmail(authenticatedAccount.email);
  };

  document.querySelectorAll("[data-preview-order-colors]").forEach((button) => {
    button.addEventListener("click", () => {
      navigateTo("objednavka");
      window.requestAnimationFrame(() => showOrderStep(2));
    });
  });

  const goToOrderStep = (stepIndex) => {
    if (!Number.isInteger(stepIndex) || stepIndex < 0 || stepIndex >= fieldsets.length) return;

    for (let index = currentStep; index < stepIndex; index += 1) {
      if (!fieldsets[index].checkValidity()) {
        showOrderStep(index);
        fieldsets[index].reportValidity();
        return;
      }
    }

    showOrderStep(stepIndex);
  };

  orderProgress.forEach((button) => {
    button.addEventListener("click", () => {
      goToOrderStep(Number(button.dataset.orderStep));
    });
  });

  orderForm.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
    if (!(event.target instanceof HTMLInputElement)) return;
    if (["button", "checkbox", "file", "radio", "reset", "submit"].includes(event.target.type)) return;

    const fieldset = fieldsets[currentStep];
    if (!fieldset?.contains(event.target)) return;

    const controls = [...fieldset.querySelectorAll(
      'input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"]), select, textarea'
    )].filter((control) => !control.disabled);
    const currentIndex = controls.indexOf(event.target);
    if (currentIndex === -1) return;

    event.preventDefault();
    const nextControl = controls[currentIndex + 1];
    if (nextControl) {
      nextControl.focus();
      return;
    }

    if (currentStep < fieldsets.length - 1) goToOrderStep(currentStep + 1);
  });

  orderStepButtons.forEach((button) => {
    button.addEventListener("click", () => {
      goToOrderStep(Number(button.dataset.orderStep));
    });
  });

  orderForm.querySelectorAll("[data-order-next]").forEach((button) => {
    button.addEventListener("click", () => goToOrderStep(currentStep + 1));
  });

  orderForm.querySelectorAll("[data-order-previous]").forEach((button) => {
    button.addEventListener("click", () => goToOrderStep(currentStep - 1));
  });

  orderForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const invalidIndex = fieldsets.findIndex((fieldset) => !fieldset.checkValidity());
    if (invalidIndex !== -1) {
      showOrderStep(invalidIndex);
      fieldsets[invalidIndex].reportValidity();
      return;
    }

    const orderNumber = createFictionalOrderNumber();
    let savedToAccount = false;
    if (authenticatedAccount) {
      try {
        saveAccountOrder(authenticatedAccount.email, {
          orderNumber,
          createdAt: new Date().toISOString()
        });
        savedToAccount = true;
      } catch (error) {
        console.error("Nepodarilo sa uložiť fiktívnu objednávku do profilu.", error);
      }
      updateAccountMenu();
    }

    showOrderConfirmation(orderNumber, savedToAccount);
    resetOrderForm();
    navigateTo("dakujeme");
  });

  updateOrderProgress(currentStep);
  orderForm.dataset.step = String(currentStep + 1);

  orderForm.querySelectorAll("input, select, textarea").forEach((control) => {
    const updateValidity = () => {
      control.classList.toggle("is-valid", control.checkValidity() && control.value);
    };
    control.addEventListener("input", updateValidity);
    control.addEventListener("change", updateValidity);
  });
}

if (authenticatedAccount) setOrderEmail(authenticatedAccount.email);

function syncRouteFromLocation() {
  const route = window.location.hash.replace("#", "") || "domov";
  showPage(routes.has(route) ? route : "domov");
}

window.addEventListener("popstate", syncRouteFromLocation);
window.addEventListener("hashchange", syncRouteFromLocation);

syncRouteFromLocation();
