/* Checks the questions, the mock papers and the links of the site.

     node tools/check_site.mjs

   It changes nothing. GitHub runs it on every push (.github/workflows/checks.yml). */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const faults = [];
const check = (ok, text) => { if (!ok) faults.push(text); };
const AREAS = ['mathematics', 'programming', 'ai-ml-dl', 'problem-solving'];

function load(name, result) {
  const box = { window: {} };
  vm.runInNewContext(read(name) + (result ? `\n;window.${result} = ${result};` : ''), box);
  return JSON.parse(JSON.stringify(box.window));
}

function sound(name, options, key, explanation) {
  check(options.length === 4, `${name}: has ${options.length} options, not 4`);
  check(new Set(options.map(o => o.trim())).size === options.length, `${name}: two options are the same`);
  check(Number.isInteger(key) && key >= 0 && key < options.length, `${name}: the correct option does not exist`);
  check(explanation && explanation.trim(), `${name}: has no explanation`);
}

/* ---------- topic quizzes ---------- */
const inQuizzes = new Map();
const quizzes = fs.readdirSync(path.join(ROOT, 'static/pages')).filter(f => f.endsWith('-mcq.js'));
check(quizzes.length === 16, `there are ${quizzes.length} topic quizzes, not 16`);
for (const file of quizzes) {
  const { questions } = load('static/pages/' + file, 'questions');
  check(questions.length === 31, `${file}: has ${questions.length} questions, not 31`);
  check(new Set(questions.map(q => q.question)).size === questions.length, `${file}: a question appears twice`);
  questions.forEach((q, i) => {
    sound(`${file} question ${i + 1}`, q.options, q.correct, q.explanation);
    check([1, 2, 3, 4].includes(q.level || 1), `${file} question ${i + 1}: has no such level`);
    inQuizzes.set(file.replace('-mcq.js', '') + '\n' + q.question, q);
  });
}

/* ---------- Round A ---------- */
const { QUIZ_BANK: BANK, QUIZ_TOPICS: TOPICS } = load('static/quiz-bank.js');
check(new Set(BANK.map(q => q.id)).size === BANK.length, 'quiz-bank.js: two questions have the same ID');
check(new Set(BANK.map(q => q.t + '\n' + q.q)).size === BANK.length, 'quiz-bank.js: a question appears twice');
for (const q of BANK) {
  sound('quiz-bank.js ' + q.id, q.o, q.c, q.e);
  check(q.l >= 2 && q.l <= 4, `quiz-bank.js ${q.id}: a mock question must be Apply, Solve or Transfer`);
  const page = inQuizzes.get(q.t + '\n' + q.q);
  if (q.id.startsWith('m-')) check(!page, `quiz-bank.js ${q.id}: is called mock-only but is in a topic quiz`);
  else if (!page) check(false, `quiz-bank.js ${q.id}: is not in its topic quiz any more. Rebuild the bank`);
  else check(page.options[page.correct] === q.o[q.c] && [...page.options].sort().join('\n') === [...q.o].sort().join('\n') && page.explanation === q.e,
    `quiz-bank.js ${q.id}: differs from its topic quiz. Rebuild the bank`);
}

// The page's own code for choosing a paper.
const source = read('static/mock.js');
const from = source.indexOf('    // Share `total` between the parts'), to = source.indexOf('    function available(');
check(from > 0 && to > from, 'mock.js: the code that chooses a paper has moved, so update tools/check_site.mjs');
const topicOf = Object.fromEntries(TOPICS.map(t => [t.t, t]));
const shuffle = list => {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const { pick, mix } = new Function('BANK', 'TOPICS', 'topicOf', 'shuffle', source.slice(from, to) + '; return { pick, mix };')(BANK, TOPICS, topicOf, shuffle);
const byId = new Map(BANK.map(q => [q.id, q]));
const areaIds = [...new Set(TOPICS.map(t => t.a))];
let papers = 0;
for (let some = 1; some < 2 ** areaIds.length; some++) {
  const areas = areaIds.filter((a, i) => some >> i & 1);
  const topics = TOPICS.filter(t => areas.includes(t.a)).length;
  for (const n of [25, 75, 150]) for (const only of [false, true]) {
    const name = `Round A, ${n} questions, ${areas.join(' + ')}${only ? ', mock-only' : ''}`;
    const have = BANK.filter(q => areas.includes(topicOf[q.t].a) && (!only || q.id.startsWith('m-'))).length;
    const size = Math.min(n, have), plan = mix(size, areas, only).join();
    if (n === 25) check(mix(size, areas, only).slice(1).every(c => c > 0), `${name}: the plan leaves out a level`);
    for (let k = 0; k < 10; k++) {
      const paper = pick(n, areas, only).map(q => byId.get(q.id));
      const levels = [1, 2, 3, 4].map(l => paper.filter(q => q.l === l).length).join();
      papers++;
      check(paper.length === size, `${name}: gave ${paper.length} questions`);
      check(new Set(paper.map(q => q.id)).size === paper.length, `${name}: a question came up twice`);
      check(new Set(paper.map(q => q.t)).size === topics, `${name}: a topic was left out`);
      check(levels === plan, `${name}: levels ${levels}, not the ${plan} shown to the student`);
      check(!only || paper.every(q => q.id.startsWith('m-')), `${name}: used a question from a topic quiz`);
    }
  }
}

/* ---------- Round B ---------- */
const { MOCKB } = load('static/mockb-data.js');
check(MOCKB.papers.length === 2, 'mockb-data.js: there should be two papers');
for (const p of MOCKB.papers) {
  check(p.mcq.length === 20 && p.tasks.length === 3, `Round B paper ${p.paper}: should have 20 questions and 3 tasks`);
  p.mcq.forEach((q, i) => sound(`Round B paper ${p.paper} question ${i + 1}`, q.o, q.c, q.e));
  for (const t of p.tasks) check(t.parts.reduce((a, x) => a + x.marks, 0) === t.marks, `Round B paper ${p.paper} ${t.title}: the marks of the parts do not add up`);
}
const idsB = MOCKB.papers.flatMap(p => [...p.mcq, ...p.tasks].map(x => x.id));
check(new Set(idsB).size === idsB.length, 'mockb-data.js: two items have the same ID');

/* ---------- pages, links and file versions ---------- */
const pages = ['.', ...AREAS].flatMap(d => fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.html')).map(f => path.posix.join(d, f)));
const terms = new Set([...read('static/glossary-data.js').matchAll(/"id": *"([^"]+)"/g)].map(m => m[1]));
const versions = new Map();
let links = 0;
const idsOf = new Map();
const ids = file => idsOf.get(file) || idsOf.set(file, new Set([...fs.readFileSync(file, 'utf8').matchAll(/\bid="([^"]+)"/g)].map(m => m[1]))).get(file);
for (const page of pages) {
  const text = read(page).replace(/<(textarea|pre|script)\b([^>]*)>[\s\S]*?<\/\1>/g, '<$1$2></$1>');
  for (const [, url] of text.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|data:|\/\/)/.test(url)) continue;
    const [, name, query, anchor] = /^([^?#]*)(?:\?([^#]*))?(?:#(.*))?$/.exec(url);
    const file = path.resolve(ROOT, path.dirname(page), name || path.basename(page));
    links++;
    if (!fs.existsSync(file)) { check(false, `${page}: links to ${url}, which does not exist`); continue; }
    // the glossary page builds its cards from glossary-data.js, as term-<id>
    const found = anchor && (ids(file).has(anchor) || (name.endsWith('glossary.html') && terms.has(anchor.replace(/^term-/, ''))));
    if (anchor && file.endsWith('.html')) check(found, `${page}: links to ${url}, but that place is not on the page`);
    if (/\.(js|css)$/.test(name)) {
      const key = path.relative(ROOT, file);
      if (!versions.has(key)) versions.set(key, new Map());
      versions.get(key).set(query || 'no version', page);
    }
  }
}
for (const [file, seen] of versions) check(seen.size === 1, `${file}: pages ask for different versions of it: ${[...seen].map(([v, p]) => `${v} in ${p}`).join(', ')}`);

if (faults.length) {
  const list = [...new Set(faults)];
  console.error(['Site check failed:', ...list.slice(0, 60), ...(list.length > 60 ? [`and ${list.length - 60} more`] : [])].join('\n'));
  process.exit(1);
}
console.log(`Site check passed: ${inQuizzes.size} quiz questions, ${BANK.length} mock questions, ${papers} generated papers, ${idsB.length} Round B items, ${links} links on ${pages.length} pages.`);
