(() => {
  const marker = "data-hide-watch-play";
  const title = "watch and play";
  const playLabel = "play";
  const known = [
    "ytd-rich-section-renderer", "ytd-rich-shelf-renderer",
    "ytd-reel-shelf-renderer", "ytd-shelf-renderer",
    "ytd-horizontal-card-list-renderer", "ytm-rich-section-renderer",
    "ytm-reel-shelf-renderer", "ytm-shelf-renderer"
  ].join(",");
  const clean = text => text.trim().replace(/\s+/g, " ").toLowerCase();

  const style = document.createElement("style");
  style.textContent = `[${marker}] { display: none !important; }`;
  (document.head || document.documentElement).appendChild(style);

  function findByButtons(heading) {
    let el = heading.parentElement;
    for (let i = 0; el && el !== document.body && i < 12; i++, el = el.parentElement) {
      const plays = [...el.querySelectorAll("button, a")]
        .filter(b => clean(b.textContent) === playLabel);
      if (plays.length >= 2) return el;
    }
    return null;
  }

  function scan() {
    const found = new Set();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      if (clean(walker.currentNode.nodeValue) !== title) continue;
      const heading = walker.currentNode.parentElement;
      // Skip video titles and comments that happen to say the same thing.
      if (heading.closest("#video-title, #content-text, a#video-title-link")) continue;
      const shelf = heading.closest(known) || findByButtons(heading);
      if (shelf) found.add(shelf);
    }
    for (const el of document.querySelectorAll(`[${marker}]`)) {
      if (!found.has(el)) el.removeAttribute(marker);
    }
    for (const el of found) el.setAttribute(marker, "");
  }

  let pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    setTimeout(() => { pending = false; scan(); }, 300);
  }
  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true, subtree: true, characterData: true
  });
  document.addEventListener("yt-navigate-finish", schedule);
  scan();
})();