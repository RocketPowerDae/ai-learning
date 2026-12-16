import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const dir = fileURLToPath(new URL('../dist/', import.meta.url));
const text = name => readFileSync(join(dir, name), 'utf8');
const context = { window: {} };
for (const file of ['course.js','labs.js','portfolio.js']) {
  vm.runInNewContext(text(file), context, {filename:file});
}
new vm.Script(text('app.js'));
const course = context.window.course;
assert.equal(course.length, 8);
const lessons = course.flatMap(w => w.lessons);
assert.equal(new Set(lessons.map(x => x.title)).size, 24);
for (const week of course) {
  assert.equal(week.lessons.length, 3);
  for (const l of week.lessons) {
    for (const k of ['title','intro','prompt','question','why','reflection']) {
      assert.ok(l[k].trim(), l.title+' needs '+k);
    }
    assert.equal(l.steps.length, 3);
    assert.equal(new Set(l.options).size, 3);
    assert.ok([0,1,2].includes(l.correct));
    assert.ok(Number.isInteger(l.minutes) && l.minutes >= 10 && l.minutes <= 90, l.title+' needs a time estimate');
    // Every lesson teaches one idea about AI and defines at least two terms.
    assert.ok(l.learn.idea.trim().length > 150, l.title+' needs a Learn idea');
    assert.ok(l.learn.terms.length >= 2 && l.learn.terms.every(t => t.length === 2 && t.every(x => x.trim())), l.title+' needs terms');
    // Every lesson has a pre-written exchange with at least two planted problems, each explained.
    assert.ok(Array.isArray(l.sample) && l.sample.length, l.title+' needs a sample');
    const aiLines = l.sample.filter(t => t.who === 'ai').flatMap(t => t.lines);
    for (const t of l.sample) {
      assert.ok(['ai','you'].includes(t.who) && t.lines.length, l.title+' has an empty turn');
      for (const line of t.lines) {
        if (Array.isArray(line)) assert.ok(t.who === 'ai' && line.length === 2 && line.every(x => x.trim()), l.title+' has a bad flagged line');
        else assert.ok(line.trim(), l.title+' has an empty line');
      }
    }
    assert.ok(aiLines.filter(Array.isArray).length >= 2, l.title+' needs two planted problems');
    assert.ok(aiLines.some(x => !Array.isArray(x)), l.title+' needs a line that holds up');
  }
}
const terms = lessons.flatMap(l => l.learn.terms.map(t => t[0].toLowerCase()));
assert.equal(new Set(terms).size, terms.length, 'Each glossary term is defined once');
const markup = text('index.html');
for (const [,file] of markup.matchAll(/(?:href|src)="([^"#]+)"/g)) {
  assert.ok(existsSync(join(dir, file)), file);
}
for (const file of ['merlot.webp','mark.svg','DMSans_400Regular.ttf','DMSans_700Bold.ttf','Fraunces_400Regular.ttf','Fraunces_400Regular_Italic.ttf']) {
  assert.ok(existsSync(join(dir,'assets',file)), file);
}
for (const file of ['Work_Samples.docx','Practice_Lab.xlsx']) {
  assert.ok(existsSync(join(dir,'downloads','Mariah_'+file)), file);
}
for(const fn of ['renderLab','renderPortfolio']) assert.equal(typeof context.window[fn],'function');
console.log('Passed 8 weeks, 24 lesson and sample-reply checks, interactive module loading, script syntax and file checks.');
const css = ['style.css', 'labs.css', 'portfolio.css'].map(text).join('\n');
const defined = new Set(Array.from(css.matchAll(/(--[\w-]+)\s*:/g), m => m[1]));
for (const [,token] of css.matchAll(/var\((--[\w-]+)/g)) {
  assert.ok(defined.has(token), 'Undefined theme color '+token);
}
assert.match(css, /html\[data-theme="dark"\]/);
for (const [,path] of (text('app.js')+css).matchAll(/(assets\/[\w.-]+\.(?:webp|svg|ttf))/g)) {
  assert.ok(existsSync(join(dir, path)), path);
}
console.log('Passed theme and dashboard asset checks.');
