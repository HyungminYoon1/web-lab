import test from "node:test";
import assert from "node:assert/strict";
import {selectProjects} from "../dist/src/projects.js";

test("Korean names match language tags and work with other words", () => {
  for (const [ko, en] of [["파이썬","Python"],["자바","Java"]]) {
    assert.deepEqual(selectProjects("all",ko),selectProjects("all",en));
    assert.equal(selectProjects("learning",ko+" 실기")[0]?.id,"engineer-practice");
    assert.equal(selectProjects("game",ko).length,0);
  }
});

test("standalone difficulty queries intersect with the current filters", () => {
  for(const [term,level] of [["입문","intro"],["심화","advanced"]]){
    for(const group of ["all","game","experiment","creative","learning"]){
      assert.deepEqual(selectProjects(group,term),selectProjects(group,"",level));
      assert.deepEqual(selectProjects(group,term,level),selectProjects(group,"",level));
    }
    assert.deepEqual(selectProjects("all",term, level==="intro"?"advanced":"intro"),[]);
  }
  assert.ok(selectProjects("all","대학원 입문").some(p=>p.id==="data-mirage"));
});

test("progress, certificate and clay aliases respect category and difficulty",()=>{
  const ids=(q,g="all",d="all")=>selectProjects(g,q,d).map(p=>p.id).sort();
  assert.deepEqual(ids("진도","learning"),["engineer-practice","internet-security-study"]);
  assert.deepEqual(ids("자격증 실기"),["engineer-practice"]);
  assert.deepEqual(ids("자격증","all","advanced"),[]);
  for(const term of ["클레이","찰흙"]){
    assert.deepEqual(ids(term),["clay-room"]);
    assert.deepEqual(ids(term,"learning"),[]);
  }
});

test("card numbers prioritize exact matches and respect filters", () => {
  const all = selectProjects();
  for (const project of all) {
    const exact = "#" + project.number;
    assert.deepEqual(selectProjects("all", exact), [project]);
    assert.equal(selectProjects("all", project.number)[0], project);
    assert.deepEqual(selectProjects(project.category, exact, project.entry), [project]);
    const opposite = project.entry === "advanced" ? "intro" : "advanced";
    assert.deepEqual(selectProjects("all", exact, opposite), []);
  }
  assert.deepEqual(selectProjects("game", "#21"), []);
  assert.equal(selectProjects("all", "학습 #21")[0].id, "internet-security-study");
  assert.deepEqual(selectProjects("all", "#99"), []);
  assert(selectProjects("all", "20").length > 1);
});
