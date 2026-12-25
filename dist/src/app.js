import { countProjects, getProject, pickProject, projects, selectProjects } from "./projects.js";
import { parseProgress, completionText, PROGRESS_KEY } from "./progress.js";

const grid = document.querySelector("#project-grid");
const dialog = document.querySelector("#project-dialog");
const filters = document.querySelector(".filters");
let lastPreview = null;
let returningToList = false;
let selectedCategory = "all";
let lastPick = null;
const search = document.querySelector("#catalog-search");
const choose = document.querySelector("#choose-project");
const difficulty = document.querySelector("#difficulty-filter");
let progress = readProgress();

function readProgress() {
  try { return parseProgress(localStorage.getItem(PROGRESS_KEY), projects.map(project => project.id)); }
  catch { return null; }
}

function sessionText(project) {
  const completion = progress ? completionText(project.id, progress[project.id]) : "";
  return `${project.difficulty} · 예상 ${project.duration}` + (completion ? ` · ${completion}` : "");
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function externalLink(label, url, className) {
  const link = element("a", className, label);
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

function currentFilters() {
  return {category:selectedCategory, query:search.value, difficulty:difficulty.value};
}
function openPreview(project, opener) {
  history.pushState({ galleryPreview:project.id, fromChoose:opener===choose, filtersAtOpen:currentFilters() }, "", `#${project.id}`);
  showPreview(project, opener);
}

function showPreview(project, opener) {
  lastPreview = opener ?? null;
  document.querySelector("#dialog-category").textContent = `${project.number} / ${project.categoryLabel}`;
  document.querySelector("#dialog-title").textContent = project.name;
  document.querySelector("#dialog-subtitle").textContent = project.subtitle;
  document.querySelector("#dialog-purpose").textContent = project.purpose;
  document.querySelector("#dialog-session").textContent = sessionText(project);
  const image = document.querySelector("#dialog-image");
  image.src = project.image;
  image.alt = `${project.name} 실제 실행 화면`;
  document.querySelector("#dialog-image-link").href = project.image;
  document.querySelector("#dialog-run").href = project.url;
  document.querySelector("#dialog-source").href = project.source;
  document.querySelector("#dialog-features").replaceChildren(...project.features.map(text => element("li", "", text)));
  document.querySelector("#dialog-tags").replaceChildren(...project.tags.map(text => element("span", "", text)));
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  document.querySelector("#dialog-close").focus({ preventScroll: true });
}

function render(category) {
  selectedCategory = category;
  const selected = selectProjects(category, search.value, difficulty.value);
  grid.replaceChildren(...selected.map((project, index) => {
    const article = element("article", "project-card");
    article.dataset.project = project.id;
    const preview = element("button", "project-preview");
    preview.type = "button";
    preview.setAttribute("aria-label", `${project.name} 소개와 미리보기`);
    preview.setAttribute("aria-haspopup", "dialog");
    const image = element("img");
    image.src = project.image;
    image.alt = `${project.name} 실행 화면`;
    image.loading = index < 3 ? "eager" : "lazy";
    image.decoding = "async";
    preview.append(image, element("span", "preview-label", "소개 · 미리보기"));
    preview.addEventListener("click", () => openPreview(project, preview));
    const content = element("div", "card-content");
    const meta = element("div", "project-meta");
    meta.append(element("span", "project-number", project.number), element("span", "", project.categoryLabel));
    const tags = element("div", "project-tags");
    tags.append(...project.tags.map(text => element("span", "", text)));
    const actions = element("div", "card-actions");
    const run = externalLink("실행", project.url, "run-link");
    run.setAttribute("aria-label", `${project.name} 사이트 실행 (새 탭)`);
    const source = externalLink("소스 코드", project.source, "source-link");
    source.setAttribute("aria-label", `${project.name} 소스 코드 (새 탭)`);
    actions.append(run, source);
    content.append(meta, element("h3", "", project.name), element("p", "project-subtitle", project.subtitle), element("p", "project-description", project.description), element("p", "session-meta", sessionText(project)), tags, actions);
    article.append(preview, content);
    return article;
  }));
  document.querySelector("#result-count").textContent = `${selected.length}개 프로젝트`;
  document.querySelector("#empty-state").hidden = selected.length !== 0;
  choose.disabled = selected.length === 0;
  for (const button of filters.querySelectorAll("button")) button.setAttribute("aria-pressed", String(button.dataset.filter === category));
}

filters.addEventListener("click", event => {
  const button = event.target.closest("button[data-filter]");
  if (button && filters.contains(button)) render(button.dataset.filter);
});

search.addEventListener("input", () => render(selectedCategory));
difficulty.addEventListener("change", () => render(selectedCategory));
search.addEventListener("keydown", event => {
  if (event.isComposing || event.keyCode === 229) return;
  if (event.key === "Enter") {
    event.preventDefault();
    const count = document.querySelector("#result-count");
    count.focus({ preventScroll: true });
    count.scrollIntoView({ block: "start", behavior: "instant" });
  } else if (event.key === "Escape") {
    search.value = "";
    render(selectedCategory);
  }
});
document.querySelector("#clear-search").addEventListener("click", () => {
  search.value = ""; difficulty.value = "all"; render("all"); search.focus();
});
choose.addEventListener("click", () => {
  const random = new Uint32Array(1);
  crypto.getRandomValues(random);
  const project = pickProject(selectProjects(selectedCategory, search.value, difficulty.value), random[0] / 4294967296, lastPick);
  if (!project) return;
  lastPick = project.id;
  openPreview(project, choose);
});
function hidePreview() {
  if (!dialog.open) return;
  dialog.close();
  if (lastPreview?.isConnected) lastPreview.focus();
  lastPreview = null;
}

function dismissPreview() {
  if (returningToList) return;
  const project = getProject(location.hash.slice(1));
  if (project && history.state?.galleryPreview === project.id && history.length > 1) {
    returningToList = true;
    history.back();
    return;
  }
  if (project) history.replaceState(history.state, "", location.pathname + location.search);
  hidePreview();
}

document.querySelector("#dialog-close").addEventListener("click", dismissPreview);
dialog.addEventListener("cancel", event => {
  event.preventDefault();
  dismissPreview();
});
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dismissPreview();
});

const counts = countProjects();
const stamp = document.querySelector(".catalog-stamp");
document.querySelector("#project-total").textContent = String(counts.all).padStart(2, "0");
stamp.setAttribute("aria-label", `총 ${counts.all}개 프로젝트`);
stamp.hidden = false;
for (const button of filters.querySelectorAll("button")) button.querySelector("span").textContent = String(counts[button.dataset.filter]);

// Restore only this preview on reload. A shared fragment has no private search state.
const initial = history.state?.galleryPreview === location.hash.slice(1) ? history.state.filtersAtOpen : null;
if (initial && Object.hasOwn(counts,initial.category) &&
    typeof initial.query === "string" && initial.query.length <= search.maxLength &&
    [...difficulty.options].some(option => option.value === initial.difficulty)) {
  search.value = initial.query;
  difficulty.value = initial.difficulty;
  render(initial.category);
} else {
  render("all");
}
filters.hidden = false;
document.querySelector("#discovery").hidden = false;

function syncPreviewWithHash() {
  returningToList = false;
  const project = getProject(location.hash.slice(1));
  if (!project) {
    hidePreview();
    return;
  }
  // Forward can reopen a preview after the visitor has narrowed the list.
  const fromHistory = history.state?.galleryPreview === project.id;
  if (fromHistory) {
    // Keep the latest return filters on this entry only, even if it is reloaded.
    history.replaceState({ ...history.state, filtersAtOpen:currentFilters() }, "");
  }
  if (!fromHistory && !grid.querySelector(`[data-project="${project.id}"]`)) {
    search.value = ""; difficulty.value = "all"; render("all");
  }
  if (location.hash !== `#${project.id}`) history.replaceState(history.state, "", `#${project.id}`);
  const opener = history.state?.fromChoose ? choose : grid.querySelector(`[data-project="${project.id}"] .project-preview`);
  showPreview(project, opener && !opener.disabled ? opener : search);
}

window.addEventListener("hashchange", syncPreviewWithHash);
syncPreviewWithHash();

function refreshProgress() {
  const next = readProgress();
  if (JSON.stringify(next) === JSON.stringify(progress)) return;
  progress = next;
  for (const card of grid.querySelectorAll("[data-project]")) {
    const project = getProject(card.dataset.project);
    if (project) card.querySelector(".session-meta").textContent = sessionText(project);
  }
  const project = getProject(location.hash.slice(1));
  if (dialog.open && project) document.querySelector("#dialog-session").textContent = sessionText(project);
}
window.addEventListener("focus", refreshProgress);
window.addEventListener("pageshow", refreshProgress);
window.addEventListener("storage", event => { if (event.key === PROGRESS_KEY || event.key === null) refreshProgress(); });
