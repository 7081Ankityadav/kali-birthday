document.body.classList.add("has-js");

const birthdayData = window.birthdayData;
const pageName = document.body.dataset.page;
const photos = birthdayData.photos;
const photoCaptions = birthdayData.photoCaptions;
const activitiesKey = "birthdayBonusActivities";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function updateBonusActivity(name) {
  const completed = new Set(JSON.parse(sessionStorage.getItem(activitiesKey) || "[]"));
  completed.add(name);
  sessionStorage.setItem(activitiesKey, JSON.stringify(Array.from(completed)));
}

function celebrate(amount = 130) {
  const layer = document.getElementById("confettiLayer");
  if (!layer) return;
  const pieces = ["♡", "✦", "✧", "✿", "●"];
  const colors = ["#f3cf86", "#f18bb9", "#c89bea", "#fff0d0", "#ce79a8"];

  for (let index = 0; index < amount; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.textContent = pieces[Math.floor(Math.random() * pieces.length)];
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.color = colors[index % colors.length];
    piece.style.fontSize = `${10 + Math.random() * 15}px`;
    piece.style.animationDelay = `${Math.random() * 1.2}s`;
    piece.style.setProperty("--sway", `${Math.random() * 150 - 75}px`);
    layer.appendChild(piece);
    window.setTimeout(() => piece.remove(), 5200);
  }
}

function launchBalloons(count, burst = false) {
  const layer = document.getElementById("partyBalloons");
  if (!layer) return;
  const colors = ["#f18bb9", "#f3cf86", "#a874dc", "#78c8bb", "#ef837a", "#8ba8ed"];

  for (let index = 0; index < count; index += 1) {
    const balloon = document.createElement("span");
    balloon.className = `party-balloon${burst ? " burst-balloon" : ""}`;
    balloon.style.setProperty("--balloon-color", colors[index % colors.length]);
    balloon.style.setProperty("--balloon-size", `${18 + Math.random() * (burst ? 27 : 15)}px`);
    balloon.style.setProperty("--float-duration", `${burst ? 6 + Math.random() * 7 : 22 + Math.random() * 18}s`);
    balloon.style.setProperty("--float-delay", `${burst ? Math.random() * 2.4 : -Math.random() * 35}s`);
    balloon.style.setProperty("--float-drift", `${Math.random() * 160 - 80}px`);
    balloon.style.left = burst
      ? `${Math.random() * 100}%`
      : `${Math.random() < 0.5 ? 2 + Math.random() * 9 : 89 + Math.random() * 9}%`;
    if (index % 3 !== 0) balloon.classList.add("has-ribbon");
    layer.appendChild(balloon);
    if (burst) window.setTimeout(() => balloon.remove(), 16000);
  }
}

function launchFireworks(count) {
  const layer = document.getElementById("fireworksLayer");
  if (!layer) return;
  for (let index = 0; index < count; index += 1) {
    const firework = document.createElement("span");
    firework.className = "firework";
    firework.style.left = `${14 + Math.random() * 72}%`;
    firework.style.top = `${12 + Math.random() * 56}%`;
    firework.style.setProperty("--firework-color", ["#f3cf86", "#f18bb9", "#b992e9", "#fff0d0"][index % 4]);
    firework.style.animationDelay = `${Math.random() * 1.8}s`;
    layer.appendChild(firework);
    window.setTimeout(() => firework.remove(), 3600);
  }
}

window.birthdayEffects = { celebrate, launchBalloons, launchFireworks };

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCaption = document.getElementById("lightboxCaption");
let currentPhoto = 0;

function renderLightboxPhoto() {
  if (!lightboxImage || !lightboxCaption || !photos[currentPhoto]) return;
  lightboxImage.src = photos[currentPhoto];
  lightboxImage.alt = photoCaptions[currentPhoto] || `Birthday memory ${currentPhoto + 1}`;
  lightboxCaption.textContent = `${lightboxImage.alt} · ${currentPhoto + 1} of ${photos.length}`;
}

function showPhoto(index) {
  if (!photos.length) return;
  currentPhoto = (index + photos.length) % photos.length;
  renderLightboxPhoto();
}

window.openBirthdayPhoto = (index) => {
  if (!lightbox || !Number.isInteger(index) || !photos[index]) return;
  showPhoto(index);
  lightbox.classList.remove("hidden");
  document.getElementById("closeLightbox").focus();
};

if (lightbox) {
  document.getElementById("lightboxPrevious").addEventListener("click", () => showPhoto(currentPhoto - 1));
  document.getElementById("lightboxNext").addEventListener("click", () => showPhoto(currentPhoto + 1));
  document.getElementById("closeLightbox").addEventListener("click", () => {
    lightbox.classList.add("hidden");
    lightboxImage.removeAttribute("src");
  });
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.classList.add("hidden");
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") lightbox.classList.add("hidden");
    if (!lightbox.classList.contains("hidden") && event.key === "ArrowLeft") showPhoto(currentPhoto - 1);
    if (!lightbox.classList.contains("hidden") && event.key === "ArrowRight") showPhoto(currentPhoto + 1);
  });
}

const welcomeButton = document.getElementById("openSurprise");
if (welcomeButton) {
  welcomeButton.addEventListener("click", () => {
    document.getElementById("welcomeScreen").classList.add("is-hidden");
    document.body.classList.remove("welcome-open");
  });
}

const noButton = document.getElementById("noButton");
if (noButton) {
  const noDodgeZone = document.getElementById("noDodgeZone");
  let lastDodge = 0;
  let dodgeCount = 0;
  noButton.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse" || reducedMotion || dodgeCount >= 4 || Date.now() - lastDodge < 300) return;
    lastDodge = Date.now();
    dodgeCount += 1;
    const maxLeft = Math.max(0, noDodgeZone.clientWidth - noButton.offsetWidth);
    const maxTop = Math.max(0, noDodgeZone.clientHeight - noButton.offsetHeight);
    noButton.style.left = `${Math.random() * maxLeft}px`;
    noButton.style.top = `${Math.random() * maxTop}px`;
  });
  noButton.addEventListener("click", () => {
    document.getElementById("invitationStatus").textContent =
      "No worries at all! Your answer is yours to choose. The birthday hugs are still yours either way. ♡";
  });
}

const yesButton = document.getElementById("yesButton");
if (yesButton) {
  yesButton.addEventListener("click", (event) => {
    sessionStorage.setItem("birthdayPartyAccepted", "true");
    const partyConfirmed = document.getElementById("partyConfirmed");
    if (partyConfirmed) {
      event.preventDefault();
      partyConfirmed.classList.remove("hidden");
      window.setTimeout(() => window.location.assign(yesButton.href), 850);
    }
  });
}

const letterButton = document.getElementById("letterButton");
if (letterButton) {
  const letter = document.getElementById("letterContent");
  const envelopeLabel = document.getElementById("envelopeLabel");
  letterButton.addEventListener("click", () => {
    const isOpening = letterButton.getAttribute("aria-expanded") !== "true";
    letterButton.setAttribute("aria-expanded", String(isOpening));
    letterButton.classList.toggle("is-open", isOpening);
    letter.setAttribute("aria-hidden", String(!isOpening));
    envelopeLabel.textContent = isOpening ? "Close your letter" : "Open your letter";
    letter.classList.toggle("is-open", isOpening);
  });
}

const bonusGift = document.getElementById("bonusGift");
if (bonusGift) {
  const giftMessage = document.getElementById("bonusGiftMessage");
  bonusGift.addEventListener("click", () => {
    const isOpen = bonusGift.classList.toggle("is-open");
    bonusGift.setAttribute("aria-expanded", String(isOpen));
    giftMessage.hidden = !isOpen;
    if (isOpen) {
      updateBonusActivity("gift");
      celebrate(90);
    }
  });
}

const cake = document.getElementById("cake");
if (cake) {
  const cakeScene = document.querySelector(".cake-scene");
  const cakeKnife = document.getElementById("cakeKnife");
  const cakeCutButton = document.getElementById("cakeCutButton");
  const candleButton = document.getElementById("candleButton");
  const cakeContinue = document.getElementById("cakeContinue");
  const cakeMessage = document.getElementById("cakeMessage");
  const cakeCutMessage = document.getElementById("cakeCutMessage");
  const knifeHint = document.getElementById("knifeHint");
  let cakeCut = false;
  let knifeDragging = false;
  let knifeMoved = false;
  let suppressKnifeClick = false;
  cakeKnife.disabled = false;
  cakeKnife.setAttribute("aria-label", "Drag or click the knife to cut the birthday cake");
  knifeHint.textContent = "Drag the knife across the cake — or tap it!";

  candleButton.addEventListener("click", () => {
    const isBlownOut = cake.classList.toggle("blown");
    candleButton.innerHTML = isBlownOut
      ? 'Light the candles again <span aria-hidden="true">♡</span>'
      : 'Blow the Candles <span aria-hidden="true">✦</span>';
    cake.setAttribute("aria-label", isBlownOut
      ? "A birthday cake with its candles blown out"
      : "A birthday cake with three lit candles");
    cakeMessage.textContent = isBlownOut
      ? "Your wish is on its way. Happy birthday, Kali! ♡"
      : "Go on — make your wish!";
    if (isBlownOut) celebrate();
  });

  function cutCake() {
    if (cakeCut) return;
    cakeCut = true;
    cake.classList.add("is-cut", "blown");
    cakeKnife.classList.add("is-cutting");
    cakeKnife.disabled = true;
    cakeCutButton.disabled = true;
    candleButton.disabled = true;
    cakeKnife.setAttribute("aria-label", "Birthday cake cut");
    cake.setAttribute("aria-label", "A birthday cake cut into two pieces with its candles blown out");
    knifeHint.textContent = "A wish come true! ♡";
    cakeMessage.textContent = "Your wish is on its way, Kali! ♡";
    cakeCutMessage.textContent = "The cake is cut — let the celebration begin! 🍰";
    celebrate(45);
    window.setTimeout(() => {
      cakeContinue.textContent = "Continue to Memories ✨";
      cakeContinue.setAttribute("aria-disabled", "false");
      cakeContinue.removeAttribute("tabindex");
      cakeContinue.focus({ preventScroll: true });
    }, reducedMotion ? 80 : 850);
  }

  cakeCutButton.addEventListener("click", cutCake);
  cakeContinue.addEventListener("click", (event) => {
    if (cakeContinue.getAttribute("aria-disabled") === "true") event.preventDefault();
  });
  cakeKnife.addEventListener("pointerdown", (event) => {
    if (cakeKnife.disabled) return;
    knifeDragging = true;
    knifeMoved = false;
    cakeKnife.setPointerCapture(event.pointerId);
  });
  cakeKnife.addEventListener("pointermove", (event) => {
    if (!knifeDragging || cakeCut) return;
    if (Math.abs(event.movementX) + Math.abs(event.movementY) > 2) knifeMoved = true;
    const sceneRect = cakeScene.getBoundingClientRect();
    cakeKnife.style.left = `${event.clientX - sceneRect.left - cakeKnife.offsetWidth / 2}px`;
    cakeKnife.style.top = `${event.clientY - sceneRect.top - cakeKnife.offsetHeight / 2}px`;
    cakeKnife.style.right = "auto";
    const cakeRect = cake.getBoundingClientRect();
    if (event.clientX >= cakeRect.left && event.clientX <= cakeRect.right &&
        event.clientY >= cakeRect.top && event.clientY <= cakeRect.bottom) cutCake();
  });
  cakeKnife.addEventListener("pointerup", () => {
    knifeDragging = false;
    if (knifeMoved && !cakeCut) {
      suppressKnifeClick = true;
      window.setTimeout(() => { suppressKnifeClick = false; }, 0);
    }
  });
  cakeKnife.addEventListener("pointercancel", () => { knifeDragging = false; });
  cakeKnife.addEventListener("click", () => {
    if (!suppressKnifeClick) cutCake();
  });
}

const memoryDeck = document.getElementById("memoryDeck");
if (memoryDeck) {
  const memoryReset = document.getElementById("memoryReset");
  const memoryCards = document.getElementById("memoryCards");
  const memoryGallery = document.getElementById("memoryGallery");
  memoryCards.inert = true;
  memoryDeck.addEventListener("click", () => {
    memoryGallery.classList.add("is-open");
    memoryDeck.setAttribute("aria-expanded", "true");
    memoryCards.setAttribute("aria-hidden", "false");
    memoryCards.inert = false;
    memoryReset.classList.remove("hidden");
  });
  memoryReset.addEventListener("click", () => {
    memoryGallery.classList.remove("is-open");
    memoryDeck.setAttribute("aria-expanded", "false");
    memoryCards.setAttribute("aria-hidden", "true");
    memoryCards.inert = true;
    memoryReset.classList.add("hidden");
    memoryDeck.focus();
  });
  memoryCards.querySelectorAll("[data-photo-index]").forEach((button) => {
    button.addEventListener("click", () => {
      if (Number(button.dataset.photoIndex) === 0 &&
          window.birthdayMusic &&
          !window.birthdayMusic.isStarted()) {
        window.birthdayMusic.start();
      }
      window.openBirthdayPhoto(Number(button.dataset.photoIndex));
    });
  });
}

const confettiButton = document.getElementById("confettiButton");
if (confettiButton) confettiButton.addEventListener("click", () => celebrate());

if (pageName === "welcome") launchBalloons(14);
if (pageName === "celebration") {
  celebrate(200);
  launchBalloons(200, true);
  launchFireworks(24);
  const fireworksTimer = window.setInterval(() => launchFireworks(5), 2600);
  window.addEventListener("pagehide", () => window.clearInterval(fireworksTimer), { once: true });
}
if (pageName === "final") {
  celebrate(155);
  launchBalloons(120, true);
  launchFireworks(18);
}
if (pageName !== "celebration" && pageName !== "final") launchBalloons(14);
