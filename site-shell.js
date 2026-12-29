(() => {
  if (sessionStorage.getItem("birthdayPasswordUnlocked") !== "true") {
    window.location.replace("index.html");
    return;
  }

  const header = document.getElementById("siteHeader");
  if (header) {
    header.innerHTML = `
      <header class="topbar">
        <a class="brand" href="welcome.html" aria-label="For Kali, return to the welcome page">for kali<span>♡</span></a>
        <div class="music-controls">
          <button class="music-button" id="musicButton" type="button" aria-label="Play birthday music">♫ <span id="musicLabel">Play music</span></button>
          <button class="music-button mute-button" id="muteButton" type="button" aria-label="Mute music" aria-pressed="false">♪ <span id="muteLabel">Mute</span></button>
          <audio id="bgMusic" loop preload="none">
            <source src="music/birthday-song.mp3" type="audio/mpeg">
          </audio>
        </div>
      </header>`;
  }

  const effects = document.getElementById("birthdayEffects");
  if (effects) {
    effects.innerHTML = `
      <div class="ambient ambient-one" aria-hidden="true"></div>
      <div class="ambient ambient-two" aria-hidden="true"></div>
      <div class="floating-decor" aria-hidden="true"><span>♡</span><span>✦</span><span>✧</span><span>♡</span><span>✷</span><span>♡</span></div>
      <div class="party-balloons" id="partyBalloons" aria-hidden="true"></div>
      <div class="confetti-layer" id="confettiLayer" aria-hidden="true"></div>
      <div class="fireworks-layer" id="fireworksLayer" aria-hidden="true"></div>
      <div class="bonus-effects" id="bonusEffects" aria-hidden="true"></div>
      <div class="lightbox hidden" id="lightbox" role="dialog" aria-modal="true" aria-label="Photo preview">
        <button class="close-lightbox" id="closeLightbox" type="button" aria-label="Close photo preview">×</button>
        <button class="lightbox-nav lightbox-previous" id="lightboxPrevious" type="button" aria-label="Previous photo">←</button>
        <img id="lightboxImage" alt="Selected friendship memory">
        <button class="lightbox-nav lightbox-next" id="lightboxNext" type="button" aria-label="Next photo">→</button>
        <p id="lightboxCaption"></p>
      </div>`;
  }

  const audio = document.getElementById("bgMusic");
  const musicButton = document.getElementById("musicButton");
  const musicLabel = document.getElementById("musicLabel");
  const muteButton = document.getElementById("muteButton");
  const muteLabel = document.getElementById("muteLabel");
  if (!audio || !musicButton || !musicLabel || !muteButton || !muteLabel) return;

  const storageKey = "birthdayMusicState";
  const savedState = JSON.parse(sessionStorage.getItem(storageKey) || "{}");
  let musicStarted = savedState.started === true;
  let shouldPlay = musicStarted && savedState.playing !== false;

  function saveMusicState() {
    sessionStorage.setItem(storageKey, JSON.stringify({
      currentTime: Number.isFinite(audio.currentTime) ? audio.currentTime : 0,
      started: musicStarted,
      playing: shouldPlay,
      muted: audio.muted
    }));
  }

  function updateMusicControls() {
    if (audio.error || audio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
      shouldPlay = false;
      if (!audio.paused) audio.pause();
      musicLabel.textContent = musicStarted ? "Song unavailable" : "Music off";
      musicButton.setAttribute("aria-label", musicStarted ? "Birthday song unavailable" : "Music starts after the first photo");
      saveMusicState();
      return;
    }
    if (!musicStarted) {
      musicLabel.textContent = "Music off";
      musicButton.setAttribute("aria-label", "Music starts after the first photo card");
    } else {
      musicLabel.textContent = audio.paused ? "Music off" : "Music on";
      musicButton.setAttribute("aria-label", audio.paused ? "Turn background music on" : "Turn background music off");
    }
    muteLabel.textContent = audio.muted ? "Unmute" : "Mute";
    muteButton.setAttribute("aria-label", audio.muted ? "Unmute music" : "Mute music");
    muteButton.setAttribute("aria-pressed", String(audio.muted));
    saveMusicState();
  }

  function startMusic() {
    musicStarted = true;
    shouldPlay = true;
    audio.play().then(() => {
      if (audio.readyState === HTMLMediaElement.HAVE_NOTHING &&
          audio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
        shouldPlay = false;
        audio.pause();
      }
      updateMusicControls();
    }).catch(() => {
      if (audio.error || audio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
        updateMusicControls();
      } else {
        musicLabel.textContent = "Tap to play";
        musicButton.setAttribute("aria-label", "Tap to play birthday music");
      }
    });
  }

  window.birthdayMusic = {
    start: startMusic,
    pause: () => {
      musicStarted = true;
      shouldPlay = false;
      audio.pause();
      saveMusicState();
    },
    isStarted: () => musicStarted,
    isPlaying: () => !audio.paused
  };

  audio.muted = savedState.muted === true;
  audio.addEventListener("loadedmetadata", () => {
    if (Number.isFinite(savedState.currentTime) && savedState.currentTime > 0) {
      audio.currentTime = savedState.currentTime;
    }
    if (shouldPlay) startMusic();
  }, { once: true });
  audio.addEventListener("play", () => {
    shouldPlay = true;
    updateMusicControls();
  });
  audio.addEventListener("pause", updateMusicControls);
  audio.addEventListener("timeupdate", saveMusicState);
  audio.addEventListener("error", () => {
    shouldPlay = false;
    updateMusicControls();
  });
  musicButton.addEventListener("click", () => {
    if (!musicStarted) {
      return;
    }
    if (audio.paused) startMusic();
    else {
      shouldPlay = false;
      audio.pause();
    }
  });
  muteButton.addEventListener("click", () => {
    audio.muted = !audio.muted;
    updateMusicControls();
  });
  if (shouldPlay) audio.load();
  window.addEventListener("pagehide", saveMusicState);
  updateMusicControls();
})();
