(() => {
  const correctPassword = "2027";
  const gate = document.getElementById("passwordGate");
  const form = document.getElementById("passwordForm");
  const input = document.getElementById("secretPassword");
  const card = form;
  const error = document.getElementById("passwordError");
  const success = document.getElementById("passwordSuccess");
  const unlockButton = document.getElementById("passwordUnlock");

  if (sessionStorage.getItem("birthdayPasswordUnlocked") === "true") {
    window.location.replace("welcome.html");
    return;
  }

  input.focus();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    error.hidden = true;
    card.classList.remove("is-shaking");

    if (input.value === correctPassword) {
      sessionStorage.setItem("birthdayPasswordUnlocked", "true");
      input.disabled = true;
      unlockButton.disabled = true;
      success.hidden = false;
      gate.classList.add("is-unlocking");

      window.setTimeout(() => {
        window.location.assign("welcome.html");
      }, 850);
      return;
    }

    error.hidden = false;
    input.value = "";
    card.classList.add("is-shaking");
    input.focus();
  });

  card.addEventListener("animationend", (event) => {
    if (event.animationName === "password-shake") card.classList.remove("is-shaking");
  });
})();
