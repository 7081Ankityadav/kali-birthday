const bonusConfig = window.birthdayData;

(() => {
  const effects = document.getElementById("bonusEffects");
  const memoryDeck = document.getElementById("bonusMemoryDeck");
  const memoryReset = document.getElementById("bonusMemoryReset");
  const memoryCards = document.getElementById("bonusMemoryCards");
  const activityNames = ["gift", "letter", "timeline", "virtualGift", "puzzle", "voice", "fireworks"];
  const completedActivities = new Set(
    JSON.parse(sessionStorage.getItem("birthdayBonusActivities") || "[]")
      .filter((name) => activityNames.includes(name))
  );
  const photoCache = new Map();
  let photoListPromise = null;
  let countdownTimer = null;
  let birthdayCelebrated = false;
  let voiceIsPlaying = false;
  let selectedPuzzleTile = null;

  function updateBonusProgress() {
    const complete = completedActivities.size === activityNames.length;
    document.getElementById("bonusProgress").textContent = complete
      ? "Every surprise opened — your grand finale is ready! ♡"
      : `Surprises opened: ${completedActivities.size} / ${activityNames.length}`;
    document.getElementById("bonusFinaleButton").disabled = !complete;
  }

  function markActivityComplete(name) {
    if (!activityNames.includes(name) || completedActivities.has(name)) return;
    completedActivities.add(name);
    sessionStorage.setItem("birthdayBonusActivities", JSON.stringify(Array.from(completedActivities)));
    updateBonusProgress();
    if (completedActivities.size === activityNames.length) {
      playBonusFireworks(8);
      releaseBonusBalloons(45);
    }
  }

  updateBonusProgress();

  function getPhotoList() {
    if (photoListPromise) return photoListPromise;
    photoListPromise = Promise.all(bonusConfig.photos.map((src, index) => {
      if (photoCache.has(src)) return photoCache.get(src);
      const loaded = new Promise((resolve) => {
        const image = new Image();
        image.onload = () => resolve({ src, image, alt: bonusConfig.photoCaptions[index] || `Birthday memory ${index + 1}` });
        image.onerror = () => {
          console.warn(`Could not load bonus feature photo: ${src}`);
          resolve(null);
        };
        image.src = src;
      });
      photoCache.set(src, loaded);
      return loaded;
    })).then((items) => items.filter(Boolean));
    return photoListPromise;
  }

  function createBonusConfetti(amount = 55) {
    const colors = ["#f3cf86", "#f18bb9", "#c89bea", "#fff0d0", "#78c8bb"];
    for (let index = 0; index < amount; index += 1) {
      const particle = document.createElement("span");
      particle.className = "bonus-particle";
      particle.textContent = ["♡", "✦", "✧", "✿"][index % 4];
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.top = `${48 + Math.random() * 48}%`;
      particle.style.setProperty("--particle-color", colors[index % colors.length]);
      particle.style.setProperty("--particle-drift", `${Math.random() * 130 - 65}px`);
      particle.style.animationDelay = `${Math.random() * .7}s`;
      effects.appendChild(particle);
      window.setTimeout(() => particle.remove(), 3600);
    }
  }

  function releaseBonusBalloons(amount = 30) {
    const colors = ["🎈", "🎈", "💖", "🎈", "✨"];
    for (let index = 0; index < amount; index += 1) {
      const balloon = document.createElement("span");
      balloon.textContent = colors[index % colors.length];
      balloon.style.left = `${Math.random() * 100}%`;
      balloon.style.setProperty("--duration", `${5 + Math.random() * 6}s`);
      balloon.style.setProperty("--delay", `${Math.random() * 1.4}s`);
      balloon.style.setProperty("--size", `${20 + Math.random() * 26}px`);
      balloon.style.setProperty("--drift", `${Math.random() * 180 - 90}px`);
      balloon.className = "bonus-balloon";
      effects.appendChild(balloon);
      window.setTimeout(() => balloon.remove(), 12000);
    }
  }

  function playBonusFireworks(amount = 5) {
    const colors = ["#f3cf86", "#f18bb9", "#c89bea", "#78c8bb", "#fff0d0"];
    for (let index = 0; index < amount; index += 1) {
      const firework = document.createElement("span");
      firework.className = "bonus-firework";
      firework.style.left = `${10 + Math.random() * 80}%`;
      firework.style.top = `${12 + Math.random() * 68}%`;
      firework.style.setProperty("--firework-color", colors[index % colors.length]);
      firework.style.animationDelay = `${Math.random() * 1.3}s`;
      effects.appendChild(firework);
      window.setTimeout(() => firework.remove(), 3200);
    }
  }

  function celebrateBonus(amount = 60) {
    createBonusConfetti(amount);
    releaseBonusBalloons(Math.max(16, Math.round(amount * .45)));
    playBonusFireworks(Math.max(3, Math.round(amount / 18)));
  }

  function appendMemoryPlaceholder(container) {
    const placeholder = document.createElement("span");
    placeholder.className = "bonus-memory-art";
    placeholder.textContent = "♡";
    container.appendChild(placeholder);
  }

  if (memoryDeck && memoryReset && memoryCards) {
    memoryDeck.addEventListener("click", () => {
      document.getElementById("bonusTimeline").classList.add("is-open");
      memoryDeck.setAttribute("aria-expanded", "true");
      memoryCards.setAttribute("aria-hidden", "false");
      memoryCards.inert = false;
      memoryReset.classList.remove("hidden");
      markActivityComplete("timeline");
    });
    memoryReset.addEventListener("click", () => {
      document.getElementById("bonusTimeline").classList.remove("is-open");
      memoryDeck.setAttribute("aria-expanded", "false");
      memoryCards.setAttribute("aria-hidden", "true");
      memoryCards.inert = true;
      memoryReset.classList.add("hidden");
      memoryDeck.focus();
    });
  }

  const letterButton = document.getElementById("bonusEnvelope");
  const letterText = document.getElementById("bonusLetterText");
  let typingTimer = null;
  let typedCharacters = 0;
  let letterOpened = false;
  letterButton.addEventListener("click", () => {
    const isOpen = letterButton.classList.toggle("is-open");
    letterButton.setAttribute("aria-expanded", String(isOpen));
    letterButton.querySelector(".bonus-envelope-label").textContent = isOpen ? "Your message ♡" : "Open your letter";
    if (!isOpen || letterOpened) return;

    letterOpened = true;
    markActivityComplete("letter");
    typingTimer = window.setInterval(() => {
      typedCharacters += 1;
      letterText.textContent = bonusConfig.letter.slice(0, typedCharacters);
      if (typedCharacters >= bonusConfig.letter.length) {
        window.clearInterval(typingTimer);
        typingTimer = null;
        createBonusConfetti(18);
      }
    }, 28);
  });

  function updateCountdown() {
    const target = new Date(bonusConfig.birthdayDate);
    const note = document.getElementById("bonusCountdownNote");
    if (Number.isNaN(target.getTime())) {
      note.textContent = "Set the birthday date near the top of bonus-features.js.";
      return;
    }

    const remaining = Math.max(0, target.getTime() - Date.now());
    const seconds = Math.floor(remaining / 1000);
    document.getElementById("bonusDays").textContent = String(Math.floor(seconds / 86400)).padStart(2, "0");
    document.getElementById("bonusHours").textContent = String(Math.floor((seconds % 86400) / 3600)).padStart(2, "0");
    document.getElementById("bonusMinutes").textContent = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    document.getElementById("bonusSeconds").textContent = String(seconds % 60).padStart(2, "0");

    if (remaining === 0 && !birthdayCelebrated) {
      birthdayCelebrated = true;
      note.textContent = "It's your birthday! Let the celebration begin! 🎉";
      celebrateBonus(150);
    }
  }

  updateCountdown();
  countdownTimer = window.setInterval(updateCountdown, 1000);

  document.getElementById("bonusVirtualGift").addEventListener("click", async (event) => {
    const button = event.currentTarget;
    const isOpen = button.classList.toggle("is-open");
    button.setAttribute("aria-expanded", String(isOpen));
    document.getElementById("bonusVirtualGiftMessage").hidden = !isOpen;
    if (!isOpen) return;

    markActivityComplete("virtualGift");
    const giftPhotoPath = bonusConfig.photos[bonusConfig.virtualGiftPhotoIndex];
    const giftPhoto = (await getPhotoList()).find((photo) => photo.src === giftPhotoPath);
    const image = document.getElementById("bonusVirtualPhoto");
    if (giftPhoto) {
      image.src = giftPhoto.src;
      image.hidden = false;
    }
    celebrateBonus(45);
  });

  async function setupPuzzle() {
    const puzzle = document.getElementById("bonusPuzzle");
    const instructions = document.getElementById("bonusPuzzleInstructions");
    const [photo] = await getPhotoList();
    if (!photo) {
      instructions.textContent = "Add at least one photo to your images folder, then update the photos list in bonus-features.js.";
      return;
    }

    const rows = 3;
    const columns = Math.max(2, Math.round(rows * photo.image.naturalWidth / photo.image.naturalHeight));
    const order = Array.from({ length: rows * columns }, (_, index) => index);
    for (let index = order.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [order[index], order[swapIndex]] = [order[swapIndex], order[index]];
    }
    if (order.every((tile, index) => tile === index)) [order[0], order[1]] = [order[1], order[0]];
    puzzle.style.aspectRatio = `${photo.image.naturalWidth} / ${photo.image.naturalHeight}`;
    puzzle.style.gridTemplateColumns = `repeat(${columns}, minmax(0, 1fr))`;
    puzzle.style.gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;

    function renderPuzzle() {
      puzzle.replaceChildren();
      order.forEach((imageIndex, position) => {
        const piece = document.createElement("button");
        piece.className = "bonus-puzzle-piece";
        piece.type = "button";
        piece.setAttribute("aria-label", `Puzzle tile ${imageIndex + 1}`);
        const x = imageIndex % columns;
        const y = Math.floor(imageIndex / columns);
        piece.style.backgroundImage = `url(${JSON.stringify(photo.src)})`;
        piece.style.backgroundSize = `${columns * 100}% ${rows * 100}%`;
        piece.style.backgroundPosition = `${columns === 1 ? 0 : x / (columns - 1) * 100}% ${y / (rows - 1) * 100}%`;
        piece.addEventListener("click", () => {
          if (document.getElementById("bonusPuzzleWin").hidden === false) return;
          if (selectedPuzzleTile === null) {
            selectedPuzzleTile = position;
            piece.classList.add("is-selected");
            return;
          }
          if (selectedPuzzleTile === position) {
            selectedPuzzleTile = null;
            piece.classList.remove("is-selected");
            return;
          }

          [order[selectedPuzzleTile], order[position]] = [order[position], order[selectedPuzzleTile]];
          selectedPuzzleTile = null;
          renderPuzzle();
          if (order.every((tile, index) => tile === index)) {
            document.getElementById("bonusPuzzleWin").hidden = false;
            instructions.textContent = "You did it! A favorite memory, put back together.";
            markActivityComplete("puzzle");
            celebrateBonus(75);
          }
        });
        puzzle.appendChild(piece);
      });
    }

    renderPuzzle();
  }

  const puzzleObserver = new IntersectionObserver((entries, observer) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      setupPuzzle();
      observer.disconnect();
    }
  }, { threshold: .12 });
  puzzleObserver.observe(document.getElementById("bonusPuzzleCard"));

  const voice = document.getElementById("bonusVoiceAudio");
  const voiceButton = document.getElementById("bonusVoiceButton");
  const voiceLabel = document.getElementById("bonusVoiceLabel");
  voice.src = bonusConfig.voiceMessage;

  function updateVoiceButton() {
    if (voice.error || voice.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
      showVoiceUnavailable();
      return;
    }
    voiceIsPlaying = !voice.paused;
    voiceLabel.textContent = voiceIsPlaying ? "Pause message" : "Play message";
    voiceButton.setAttribute("aria-label", voiceIsPlaying ? "Pause my special voice message" : "Play my special voice message");
  }

  function showVoiceUnavailable() {
    voiceIsPlaying = false;
    voiceLabel.textContent = "Voice file unavailable";
    voiceButton.setAttribute("aria-label", "Voice message unavailable");
  }

  voiceButton.addEventListener("click", () => {
    if (voice.error || voice.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
      showVoiceUnavailable();
      return;
    }
    if (voice.paused) {
      voice.play().then(() => {
        if (voice.error || voice.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
          showVoiceUnavailable();
          return;
        }
        updateVoiceButton();
        markActivityComplete("voice");
      }).catch(() => {
        if (voice.error || voice.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
          showVoiceUnavailable();
        } else {
          voiceLabel.textContent = "Add voice file";
        }
      });
    } else {
      voice.pause();
      updateVoiceButton();
    }
  });
  voice.addEventListener("play", updateVoiceButton);
  voice.addEventListener("pause", updateVoiceButton);
  voice.addEventListener("ended", updateVoiceButton);
  voice.addEventListener("error", showVoiceUnavailable);
  if (voice.error || voice.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) showVoiceUnavailable();

  document.getElementById("bonusFireworksButton").addEventListener("click", () => {
    markActivityComplete("fireworks");
    celebrateBonus(85);
  });

  async function showFinalSurprise() {
    const screen = document.getElementById("bonusFinalScreen");
    const photoContainer = document.getElementById("bonusFinalPhotos");
    screen.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("bonusFinalClose").focus();

    const finalPhotos = await getPhotoList();
    photoContainer.replaceChildren();
    finalPhotos.forEach((photo, index) => {
      const image = document.createElement("img");
      image.src = photo.src;
      image.alt = photo.alt;
      image.style.animationDelay = `${index * 80}ms`;
      photoContainer.appendChild(image);
    });
    createBonusConfetti(150);
    releaseBonusBalloons(120);
    playBonusFireworks(12);
  }

  function closeFinalSurprise() {
    document.getElementById("bonusFinalScreen").hidden = true;
    document.body.style.overflow = "";
  }

  document.getElementById("bonusFinaleButton").addEventListener("click", showFinalSurprise);
  document.getElementById("bonusFinalClose").addEventListener("click", closeFinalSurprise);
  document.getElementById("bonusFinalCelebrate").addEventListener("click", () => {
    createBonusConfetti(150);
    releaseBonusBalloons(120);
    playBonusFireworks(12);
  });
  document.getElementById("bonusFinalScreen").addEventListener("click", (event) => {
    if (event.target.id === "bonusFinalScreen") closeFinalSurprise();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !document.getElementById("bonusFinalScreen").hidden) closeFinalSurprise();
  });

  const bonusSection = document.getElementById("bonusSurprises");
  let lastSparkleAt = 0;
  let activeSparkles = 0;
  bonusSection.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        Date.now() - lastSparkleAt < 100 || activeSparkles >= 18) return;
    lastSparkleAt = Date.now();
    activeSparkles += 1;
    const sparkle = document.createElement("span");
    sparkle.className = "bonus-particle bonus-cursor-sparkle";
    sparkle.textContent = Math.random() > .5 ? "✦" : "·";
    sparkle.style.left = `${event.clientX}px`;
    sparkle.style.top = `${event.clientY}px`;
    sparkle.style.setProperty("--particle-drift", `${Math.random() * 32 - 16}px`);
    effects.appendChild(sparkle);
    window.setTimeout(() => {
      sparkle.remove();
      activeSparkles -= 1;
    }, 1500);
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("bonus-in-view");
    });
  }, { threshold: .12 });
  document.querySelectorAll("#bonusSurprises .bonus-card, #bonusSurprises .bonus-countdown-card, #bonusSurprises .bonus-finale-card").forEach((card) => {
    revealObserver.observe(card);
  });

  window.addEventListener("pagehide", () => {
    if (countdownTimer) window.clearInterval(countdownTimer);
    if (typingTimer) window.clearInterval(typingTimer);
  }, { once: true });
})();
