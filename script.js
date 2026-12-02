const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
const profileModal = document.querySelector("#profil");
const profileBackdrop = document.querySelector(".profile-backdrop");
const profileClose = document.querySelector(".profile-close");
const profileLink = document.querySelector(".profile-link");
const accountMenu = document.querySelector("#account-menu");
const accountMenuName = document.querySelector("#account-menu-name");
const accountMenuEmail = document.querySelector("#account-menu-email");
const accountLogout = document.querySelector("#account-logout");
const profileForms = [...document.querySelectorAll(".profile-grid form")];
const accountSuccessModal = document.querySelector("#account-success");
const accountSuccessTitle = document.querySelector("#account-success-title");
const accountSuccessCopy = document.querySelector("#account-success-copy");
const accountStorageKey = "veliza-account";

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

let authenticatedAccount = readAuthenticatedAccount();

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
}

function setAuthenticatedAccount(account) {
  authenticatedAccount = account;
  try {
    localStorage.setItem(accountStorageKey, JSON.stringify(account));
  } catch {}
  updateAccountMenu();
}

function clearAuthenticatedAccount() {
  authenticatedAccount = null;
  try {
    localStorage.removeItem(accountStorageKey);
  } catch {}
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

profileClose?.addEventListener("click", closeProfile);
profileBackdrop?.addEventListener("click", closeProfile);

document.addEventListener("keydown", (event) => {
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
const colorPrompt = "Kliknite na farbu: vloží sa do objednávky.";

const ideaTransform = document.querySelector(".idea-transform");
const ideaColors = [...document.querySelectorAll(".idea-color")];
const ideaFeedback = document.querySelector(".idea-feedback");

if (ideaTransform) {
  ideaColors.forEach((button) => {
    button.addEventListener("click", () => {
      const color = button.dataset.ideaColor;
      const colorName = button.getAttribute("aria-label");

      ideaTransform.style.setProperty("--idea-color", color);
      ideaColors.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      if (ideaFeedback) ideaFeedback.textContent = `Náhľad: ${colorName.toLowerCase()}`;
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

function restoreColorFeedback() {
  const selected = colorSwatches.find((swatch) => swatch.classList.contains("is-selected"));
  updateColorFeedback(
    selected
      ? `Vybraná: ${selected.dataset.color}`
      : colorPrompt
  );
}

colorSwatches.forEach((swatch) => {
  const colorName = swatch.dataset.color;
  swatch.setAttribute("aria-label", `Vybrať farbu: ${colorName}`);
  swatch.setAttribute("aria-pressed", "false");
  swatch.title = colorName;

  swatch.addEventListener("pointerenter", () => {
    updateColorFeedback(`Farba: ${colorName}`);
  });
  swatch.addEventListener("pointerleave", restoreColorFeedback);
  swatch.addEventListener("focus", () => {
    updateColorFeedback(`Farba: ${colorName}`);
  });
  swatch.addEventListener("blur", restoreColorFeedback);
  swatch.addEventListener("click", () => {
    colorSwatches.forEach((item) => {
      const selected = item.dataset.color === colorName;
      item.classList.toggle("is-selected", selected);
      item.setAttribute("aria-pressed", String(selected));
    });

    if (colorInput) {
      colorInput.value = colorName;
      colorInput.dispatchEvent(new Event("input", { bubbles: true }));
    }

    updateColorFeedback(`„${colorName}“ pridaná do objednávky.`);
  });
});

const orderForm = document.querySelector("#order-form");
const orderProgress = document.querySelectorAll(".progress-step");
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
  document.body.appendChild(cursor);

  const cursorSurfaces = [orderForm, document.querySelector("#profil .profile-window")].filter(Boolean);
  let cursorPoint = { x: 0, y: 0 };
  let cursorFrame = 0;

  const moveCursor = (event) => {
    cursorPoint = { x: event.clientX, y: event.clientY };
    const control = event.target instanceof Element
      ? event.target.closest("input, select, textarea, button, a")
      : null;
    cursor.classList.toggle("interactive", Boolean(control));
    cursor.classList.toggle("text-entry", Boolean(control?.matches('input:not([type="checkbox"]), textarea')));

    if (cursorFrame) return;
    cursorFrame = window.requestAnimationFrame(() => {
      cursor.style.transform = `translate3d(${cursorPoint.x}px, ${cursorPoint.y}px, 0) translate(-50%, -50%)`;
      cursorFrame = 0;
    });
  };

  cursorSurfaces.forEach((surface) => {
    surface.addEventListener("pointerenter", () => cursor.classList.add("visible"));
    surface.addEventListener("pointerleave", () => {
      cursor.classList.remove("visible", "active", "interactive", "text-entry");
    });
    surface.addEventListener("pointermove", moveCursor);
    surface.addEventListener("pointerdown", (event) => {
      moveCursor(event);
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

function syncRouteFromLocation() {
  const route = window.location.hash.replace("#", "") || "domov";
  showPage(routes.has(route) ? route : "domov");
}

window.addEventListener("popstate", syncRouteFromLocation);
window.addEventListener("hashchange", syncRouteFromLocation);

syncRouteFromLocation();
