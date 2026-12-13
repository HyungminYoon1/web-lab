import test from "node:test";
import assert from "node:assert/strict";
import { categories, countProjects, getProject, pickProject, projects, selectProjects } from "../dist/src/projects.js";
import { readFile } from "node:fs/promises";

test('MUSIC ROOM uses renamed repository and keeps the old gallery fragment as an alias',async()=>{
  const app=getProject('music-room');assert.equal(app.name,'MUSIC ROOM');
  assert.match(app.features.join(' '),/16트랙.*30개 음색/);
  assert.equal(selectProjects('creative','오케스트라')[0]?.id,'music-room');
  assert.equal(getProject('score-lab'),app);
  assert.equal(app.url,'https://hyungminyoon1.github.io/music-room/');
  assert.match(app.features.join(' '),/MIDI 가져오기.*템포·박자/);
  assert.match(await readFile(new URL('../dist/index.html',import.meta.url),'utf8'),/music-room\/">MUSIC ROOM/);
});

test("Internet Security guided learning is searchable with real source and preview links", async () => {
  const app = getProject("internet-security-study");
  assert(app, "new learning app is explicitly registered");
  assert.equal(app.name, "인터넷보안 학습실"); assert.equal(app.category, "learning");
  assert.match(app.features.join(" "), /144개.*631문항.*60분/);
  assert.equal(selectProjects("learning", "인터넷보안")[0]?.id, app.id);
  assert.equal(app.url, "https://hyungminyoon1.github.io/internet-security-study/");
  const shell = await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
  assert.match(shell, /internet-security-study\/">인터넷보안 학습실/);
  const jpeg = await readFile(new URL(`../dist/${app.image}`, import.meta.url));
  assert.equal(jpeg[0], 0xff); assert.equal(jpeg[1], 0xd8); assert(jpeg.length > 10000);
});

test("project names can be typed together, as a repository id or with a former name", () => {
  for (const [query, id] of [
    ["그림공방", "draw-desk"], ["DRAW-DESK", "draw-desk"],
    ["정보처리기사실기", "engineer-practice"], ["빛의미궁", "light-route"],
    ["#music-room", "music-room"], ["SCORE LAB MIDI", "music-room"],
    ["원소도감", "element-atlas"], ["길찾기전략실험실", "route-race"],
    ["연결을복구하라", "packet-journey"], ["이미지가공실", "pixel-kitchen"],
    ["수학컴퓨터과학트레이닝", "think-forge"],
  ]) {
    assert.deepEqual(selectProjects("all", query).map(project => project.id), [id], query);
  }
  assert.deepEqual(selectProjects("game", "그림공방"), []);
  assert.deepEqual(selectProjects("creative", "없는이름"), []);
});

test("catalog projects have unique ids and complete introductions", () => {
  assert(projects.length > 0);
  assert.equal(new Set(projects.map(project => project.id)).size, projects.length);
  for (const project of projects) {
    assert(project.name && project.description && project.purpose && project.build);
    assert.equal(project.features.length, 3);
    assert.equal(project.tags.length, 3);
    assert(project.difficulty && project.duration);
    assert(["intro", "advanced"].includes(project.entry));
    assert(Object.isFrozen(project));
  }
});

test("practical qualification learning and finite temporal experiment are accurately listed", async () => {
  const app=getProject("engineer-practice");assert.equal(app.name,"정보처리기사 실기 학습실");assert.equal(app.category,"learning");
  assert.match(app.features.join(" "),/134개.*583문항.*150분/);assert(selectProjects("learning","정보처리기사").some(item=>item.id===app.id));
  // Shared-account copy legitimately mentions the other learning app too.
  assert.deepEqual(selectProjects("learning","계정 동기화").map(item=>item.id),['internet-security-study','engineer-practice']);
  assert.match(getProject("sense-lab").features.join(" "),/시간 순서 구분 12라운드/);
  assert.match(getProject("sense-lab").features.join(" "),/6종 체험 완료/);
  assert.doesNotMatch(getProject("sense-lab").features.join(" "),/청력 나이|임계.*검사/);
  const shell=await readFile(new URL("../dist/index.html",import.meta.url),"utf8");assert.match(shell,/engineer-practice\/">정보처리기사 실기 학습실/);
});

test("entry difficulty composes with category and search", () => {
  assert(selectProjects("all", "", "intro").every(project => project.entry === "intro"));
  assert(selectProjects("game", "", "advanced").every(project => project.category === "game" && project.entry === "advanced"));
  assert.equal(selectProjects("all", "공장 자동화", "intro")[0]?.id, "parcel-panic");
  assert.equal(selectProjects("all", "공장 자동화", "advanced").length, 0);
  assert.throws(() => selectProjects("all", "", "impossible"), RangeError);
});
test("all execution and code links belong to the expected public repositories", () => {
  for (const project of projects) {
    assert.equal(project.url, `https://hyungminyoon1.github.io/${project.id}/`);
    assert.equal(project.source, `https://github.com/HyungminYoon1/${project.id}`);
    assert.equal(project.image, `assets/previews/${project.id}.jpg`);
  }
});

test("new concept paths and multi-object tools appear in their real categories", () => {
  const clay = getProject("clay-room"), chemistry = getProject("element-atlas"), statistics = getProject("data-mirage");
  assert.equal(clay.category, "creative");
  assert.match(clay.features.join(" "), /8객체.*부피.*131072/);
  assert.equal(chemistry.category, "learning");
  assert.match(chemistry.features.join(" "), /10개.*1–30.*97종.*100장/);
  assert.equal(statistics.category, "learning");
  assert.equal(statistics.subtitle, "통계 학습실");
  assert.match(statistics.features.join(" "), /18개.*24개.*6개/);
  assert.equal(getProject("parcel-panic").entry, "intro");
});
test("category filters agree with the catalog without mutating it", () => {
  const counts = countProjects();
  for (const category of categories) assert.equal(selectProjects(category.id).length, counts[category.id]);
  const originalLength = projects.length;
  const selection = selectProjects();
  selection.pop();
  assert.equal(projects.length, originalLength);
  assert.throws(() => selectProjects("unknown"), RangeError);
});
test("direct preview selection only accepts known project ids", () => {
  assert.equal(getProject("light-route")?.name, "LIGHT ROUTE");
  assert.equal(getProject("<script>"), null);
  assert.equal(getProject(""), null);
});

test("orbit introduction uses station arrival instead of shipping jargon", () => {
  const project = getProject("orbit-courier");
  assert.doesNotMatch([project.description, project.purpose, ...project.features].join(" "), /배송|섭동|플라이바이/);
  assert.match(project.purpose, /정거장에 도착/);
  assert.match(project.features[0], /6개 임무/);
});

test("new game entries are independent, searchable and included in game counts", () => {
  for (const id of ["echo-vault", "parcel-panic", "neon-tactics"]) {
    assert.equal(getProject(id)?.category, "game");
    assert(selectProjects("game").some(project => project.id === id));
  }
  assert.equal(selectProjects("game", "시간 루프")[0]?.id, "echo-vault");
  assert.equal(selectProjects("game", "공장 자동화")[0]?.id, "parcel-panic");
  assert.equal(selectProjects("game", "공격 예고")[0]?.id, "neon-tactics");
});

test("search combines category and all terms without mutating the catalog", () => {
  assert.equal(selectProjects("all", "  think forge ")[0]?.id, "think-forge");
  assert(selectProjects("all", "중력").some(project => project.id === "orbit-courier"));
  assert.equal(selectProjects("learning", "중력").length, 0);
  assert.equal(selectProjects("all", "<script>").length, 0);
  assert.equal(selectProjects("all", "").length, projects.length);
  assert.throws(() => selectProjects("all", "x".repeat(121)), TypeError);
  assert.throws(() => selectProjects("all", null), TypeError);
});

test("recommendations use only the filtered catalog and avoid immediate repeats", () => {
  const games = selectProjects("game");
  assert.equal(pickProject(games, 0), games[0]);
  assert.equal(pickProject(games, .9999), games.at(-1));
  assert.notEqual(pickProject(games, 0, games[0].id)?.id, games[0].id);
  assert.equal(pickProject([], .5), null);
  assert.equal(pickProject([games[0]], .5, games[0].id), games[0]);
  for (const bad of [-1, 1, Infinity, NaN]) assert.throws(() => pickProject(games, bad), TypeError);
});

test("totals adapt to added and removed projects without a fixed collection size", () => {
  const current = countProjects();
  const expanded = countProjects([...projects, { category: "experiment" }, { category: "learning" }]);
  assert.equal(expanded.all, projects.length + 2);
  assert.equal(expanded.experiment, current.experiment + 1);
  assert.equal(expanded.learning, current.learning + 1);
  assert.equal(expanded.game, current.game);
  assert.equal(countProjects(projects.slice(1)).all, projects.length - 1);
  assert.deepEqual(countProjects([]), { all: 0, experiment: 0, learning: 0, game: 0, creative: 0 });
  assert(Object.isFrozen(current));
  assert.throws(() => countProjects([{ category: "unknown" }]), RangeError);
  assert.throws(() => countProjects([{ category: "all" }]), RangeError);
});

test("the page shell does not bake in a project count", async () => {
  const shell = await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
  assert(shell.includes("WEB LAB — 브라우저 실험실"));
  assert(!/여섯|SIX SMALL WORLDS|[0-9]+개 프로젝트|<strong[^>]*>[0-9]+<\/strong>|<span>[0-9]+<\/span>/.test(shell));
  assert(shell.includes('id="project-total"'));
});

test("about anchor provides a labelled introduction and browsing instructions without JavaScript", async () => {
  const shell = await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
  assert.match(shell, /<a href="#about">실험실 소개<\/a>/);
  const about = shell.match(/<section class="about" id="about" aria-labelledby="about-title">([\s\S]*?)<\/section>/)?.[1];
  assert(about);
  assert.match(about, /<h2 id="about-title">실험실 소개<\/h2>/);
  assert.match(about, /브라우저에서 사용하는 게임, 실험, 학습, 창작 도구/);
  assert.match(about, /<dt>창작<\/dt><dd>그림·음악·3D 조각/);
  assert.match(about, /<dt>실험<\/dt><dd>조건을 바꾸며 결과와 원리/);
  assert.match(about, /<dt>학습<\/dt><dd>문제를 풀고 풀이를 확인/);
  assert.match(about, /<dt>게임<\/dt><dd>정해진 규칙 안에서 목표/);
  assert.match(about, /소개 · 미리보기/);
  assert.match(about, /앱이 새 탭에서 열립니다/);
  assert.doesNotMatch(about, /\bhidden\b|<script\b/);
});

test("category words match the buttons and preserve selected filters", () => {
  for (const { id, label } of categories) {
    assert.deepEqual(selectProjects("all", label), selectProjects(id));
    assert.deepEqual(selectProjects(id, label, "intro"), selectProjects(id, "", "intro"));
  }
  assert.deepEqual(selectProjects("creative", "게임"), []);
  assert.equal(selectProjects("all", "창작 조형")[0]?.id, "clay-room");
});

test("titles outrank secondary mentions while aliases stay searchable", () => {
  assert.deepEqual(selectProjects("all", "정보처리기사").map(p => p.id), ["engineer-practice", "internet-security-study"]);
  for (const alias of ["그림판", "그리기"]) assert.equal(selectProjects("all", alias)[0]?.id, "draw-desk");
  assert.deepEqual(selectProjects("game", "조형"), []);
});
