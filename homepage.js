const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");
let savedTheme;
try {
  savedTheme = localStorage.getItem("homepage-theme");
} catch {
  // The toggle remains usable when browser storage is unavailable.
}

function setTheme(theme) {
  root.dataset.theme = theme;
  try {
    localStorage.setItem("homepage-theme", theme);
  } catch {}
  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
  themeToggle.setAttribute("aria-label", label);
  themeToggle.setAttribute("title", label);
}

setTheme(savedTheme === "dark" ? "dark" : "light");
themeToggle.addEventListener("click", () => {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark");
});

const publicationTabs = document.querySelector(".publication-tabs");
const topicTabs = [...publicationTabs.querySelectorAll('[role="tab"]')];
const topicPanels = topicTabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));

// Keep the overview in sync with the highlighted papers in each topic.
const overviewList = document.querySelector("#papers-overview .publication-list");
const featuredPapers = [...document.querySelectorAll(".topic-panel .publication.featured")];
featuredPapers.sort((a, b) =>
  Number(a.hasAttribute("data-overview-last")) - Number(b.hasAttribute("data-overview-last")) ||
  Number(b.querySelector(".pub-meta time").textContent) - Number(a.querySelector(".pub-meta time").textContent)
);
overviewList.append(...featuredPapers.map(paper => paper.cloneNode(true)));

function selectTopic(index, focus = false) {
  topicTabs.forEach((tab, i) => {
    const selected = i === index;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    topicPanels[i].hidden = !selected;
  });
  if (focus) topicTabs[index].focus();
}

topicTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectTopic(index));
  tab.addEventListener("keydown", event => {
    let nextIndex;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % topicTabs.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + topicTabs.length) % topicTabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = topicTabs.length - 1;
    if (nextIndex !== undefined) {
      event.preventDefault();
      selectTopic(nextIndex, true);
    }
  });
});
selectTopic(0);
publicationTabs.hidden = false;

// Measure four actual rows, including wrapped text on smaller screens.
const news = document.querySelector(".news-list");
const recent = [...news.children].slice(0, 4);
function fitNews() {
  const height = recent.reduce((sum, row) => sum + row.getBoundingClientRect().height, 0);
  news.style.maxHeight = Math.ceil(height) + "px";
}
fitNews();
if (window.ResizeObserver) {
  const observer = new ResizeObserver(fitNews);
  recent.forEach(row => observer.observe(row));
} else {
  window.addEventListener("resize", fitNews);
  document.fonts.ready.then(fitNews);
}

const navLinks = [...document.querySelectorAll(".nav-links a")];
const navSections = navLinks.map(link => document.querySelector(link.getAttribute("href")));
let scrollPending = false;

function updateNavigation() {
  let current = navSections[0];
  const offset = document.querySelector(".site-header").offsetHeight + 72;
  for (const section of navSections) {
    if (section.getBoundingClientRect().top <= offset) current = section;
  }
  if (Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 2) {
    current = navSections[navSections.length - 1];
  }
  for (const link of navLinks) {
    if (link.getAttribute("href") === `#${current.id}`) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }
  scrollPending = false;
}

window.addEventListener("scroll", () => {
  if (!scrollPending) {
    scrollPending = true;
    requestAnimationFrame(updateNavigation);
  }
}, { passive: true });
window.addEventListener("resize", updateNavigation);
updateNavigation();


// Local previews must not count as visits or send local file paths to the map provider.
if (location.hostname === "thea-hsu.github.io") {
  const script = document.getElementById("visitor-script").content.querySelector("script");
  document.getElementById("map-container").prepend(document.importNode(script, true));
}
