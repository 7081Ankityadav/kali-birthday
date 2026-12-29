(() => {
  const container = document.getElementById("timelineEntries");
  const { photos, photoCaptions, timeline } = window.birthdayData;
  const activitiesKey = "birthdayBonusActivities";
  const completed = new Set(JSON.parse(sessionStorage.getItem(activitiesKey) || "[]"));
  completed.add("timeline");
  sessionStorage.setItem(activitiesKey, JSON.stringify(Array.from(completed)));

  timeline.forEach((memory) => {
    const entry = document.createElement("article");
    entry.className = "timeline-entry";
    const imageButton = document.createElement("button");
    imageButton.type = "button";
    imageButton.className = "timeline-image-button";
    imageButton.setAttribute("aria-label", `View ${memory.title} fullscreen`);
    const image = document.createElement("img");
    image.src = photos[memory.photoIndex];
    image.alt = photoCaptions[memory.photoIndex] || `Birthday memory ${memory.photoIndex + 1}`;
    image.loading = "lazy";
    imageButton.appendChild(image);
    imageButton.addEventListener("click", () => window.openBirthdayPhoto(memory.photoIndex));

    const copy = document.createElement("div");
    const date = document.createElement("time");
    date.textContent = memory.date;
    const title = document.createElement("h2");
    title.textContent = memory.title;
    const caption = document.createElement("p");
    caption.textContent = memory.caption;
    copy.append(date, title, caption);
    entry.append(imageButton, copy);
    container.appendChild(entry);
  });
})();
