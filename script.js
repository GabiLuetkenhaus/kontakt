/* =========================================================
   Gabi Lütkenhaus – GML gamaarts | Kontaktformular
   ========================================================= */

/* HINWEIS: Aktuell ein TEST-Key von Web3Forms.
   Vor dem echten Betrieb hier den finalen Access-Key eintragen,
   der auf die Adresse gamaarts@gmx.de verifiziert wurde
   (kostenlos unter https://web3forms.com anfordern).
   Nur diese eine Zeile muss dafür getauscht werden. */
const ACCESS_KEY = "7ce3fc6d-ce40-4a78-b399-5e3aadf792e9";

const form        = document.getElementById("contactForm");
const formView    = document.getElementById("formView");
const successView = document.getElementById("successView");
const submitBtn   = document.getElementById("submitBtn");
const formError   = document.getElementById("err-form");

const fields = {
  vorname:      document.getElementById("vorname"),
  nachname:     document.getElementById("nachname"),
  email:        document.getElementById("email"),
  telefon:      document.getElementById("telefon"),
  einwilligung: document.getElementById("einwilligung")
};

/* ---------- Validierung ---------- */

function setError(name, message) {
  const box = document.getElementById("err-" + name);
  const input = fields[name];
  if (box) box.textContent = message || "";
  if (input && input.type !== "checkbox") input.classList.toggle("invalid", !!message);
}

function validateName(name, label) {
  if (!fields[name].value.trim()) {
    return setError(name, "Bitte geben Sie Ihren " + label + " an."), false;
  }
  return setError(name, ""), true;
}

function validateEmail() {
  const value = fields.email.value.trim();
  if (!value) return setError("email", "Bitte geben Sie Ihre E-Mail-Adresse an."), false;
  if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(value)) {
    return setError("email", "Diese E-Mail-Adresse sieht nicht ganz richtig aus."), false;
  }
  return setError("email", ""), true;
}

function validateTelefon() {
  const value = fields.telefon.value.trim();
  if (!value) return setError("telefon", "Bitte geben Sie Ihre Telefonnummer an."), false;
  if (value.replace(/\D/g, "").length < 6) {
    return setError("telefon", "Bitte geben Sie eine vollständige Telefonnummer an."), false;
  }
  return setError("telefon", ""), true;
}

function validateEinwilligung() {
  if (!fields.einwilligung.checked) {
    return setError("einwilligung", "Bitte bestätigen Sie die Einwilligung, damit ich Sie kontaktieren darf."), false;
  }
  return setError("einwilligung", ""), true;
}

/* Fehler verschwinden, sobald korrigiert wird */
fields.vorname.addEventListener("blur", () => validateName("vorname", "Vornamen"));
fields.vorname.addEventListener("input", () => { if (fields.vorname.classList.contains("invalid")) validateName("vorname", "Vornamen"); });
fields.nachname.addEventListener("blur", () => validateName("nachname", "Nachnamen"));
fields.nachname.addEventListener("input", () => { if (fields.nachname.classList.contains("invalid")) validateName("nachname", "Nachnamen"); });
fields.email.addEventListener("blur", validateEmail);
fields.email.addEventListener("input", () => { if (fields.email.classList.contains("invalid")) validateEmail(); });
fields.telefon.addEventListener("blur", validateTelefon);
fields.telefon.addEventListener("input", () => { if (fields.telefon.classList.contains("invalid")) validateTelefon(); });
fields.einwilligung.addEventListener("change", () => { if (fields.einwilligung.checked) setError("einwilligung", ""); });

/* ---------- Absenden ---------- */

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  formError.textContent = "";

  const okVorname  = validateName("vorname", "Vornamen");
  const okNachname = validateName("nachname", "Nachnamen");
  const okEmail    = validateEmail();
  const okTelefon  = validateTelefon();
  const okConsent  = validateEinwilligung();

  if (!okVorname || !okNachname || !okEmail || !okTelefon || !okConsent) {
    const first =
      !okVorname  ? fields.vorname  :
      !okNachname ? fields.nachname :
      !okEmail    ? fields.email    :
      !okTelefon  ? fields.telefon  : fields.einwilligung;
    first.focus({ preventScroll: false });
    return;
  }

  /* Honeypot: still ignorieren, Bot bekommt "Erfolg" zu sehen */
  if (document.getElementById("botcheck").checked) {
    showSuccess();
    return;
  }

  const vorname  = fields.vorname.value.trim();
  const nachname = fields.nachname.value.trim();
  const email    = fields.email.value.trim();
  const telefon  = fields.telefon.value.trim();
  const gesendet = new Date().toLocaleString("de-DE");

  const payload = {
    access_key: ACCESS_KEY,
    subject: "Interesse an abstrakter Kunst – Gabi Lütkenhaus",
    from_name: "Gabi Lütkenhaus – Kontaktformular",
    vorname: vorname,
    nachname: nachname,
    email: email,
    telefon: telefon,
    replyto: email,
    message:
      "Neue Kontaktanfrage über die QR-Landingpage\n" +
      "-------------------------------------------\n" +
      "Vorname:   " + vorname + "\n" +
      "Nachname:  " + nachname + "\n" +
      "E-Mail:    " + email + "\n" +
      "Telefon:   " + telefon + "\n" +
      "Einwilligung: erteilt\n" +
      "Gesendet am:  " + gesendet
  };

  setLoading(true);

  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json().catch(() => ({}));

    if (response.ok && result.success) {
      showSuccess();
    } else {
      showFailure();
    }
  } catch (error) {
    showFailure();
  }
});

function setLoading(state) {
  submitBtn.disabled = state;
  submitBtn.classList.toggle("loading", state);
}

function showFailure() {
  setLoading(false);
  formError.textContent =
    "Etwas ist schiefgelaufen. Bitte versuchen Sie es später erneut oder schreiben Sie direkt an gamaarts@gmx.de.";
}

function showSuccess() {
  setLoading(false);
  formView.hidden = true;
  successView.hidden = false;
  document.getElementById("card").scrollIntoView({ behavior: "smooth", block: "center" });
}

/* ---------- Custom-Buttons in die Erfolgs-Ansicht klonen ---------- */
(function mountSocialButtons() {
  const source = document.getElementById("socialSource");
  const target = document.getElementById("successSocial");
  if (!source || !target) return;
  target.innerHTML = source.innerHTML;
})();

/* ---------- Sanftes Einblenden beim Scrollen ---------- */
(function revealOnScroll() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("visible"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });

  items.forEach((el) => observer.observe(el));
})();
