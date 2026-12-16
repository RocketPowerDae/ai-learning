/* Build the screen, print view and editable document from the same draft. */
(() => {
  'use strict';

  const str = value => typeof value === 'string' ? value : '';
  const esc = value => String(value).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
  const percent = (count, total) => Number((count / total * 100).toFixed(1)) + '%';
  const field = (key, label, hint, props = {}) => ({ key, label, hint, ...props });
  const byline = field('name', 'Display name', 'Use the name you want on the finished page, or clear it for an anonymous sample.', { line: true, max: 72, optional: true });
  const goal = 'A four-week launch for a free, 60-seat workshop for first-time homebuyers. The attendance goal is at least 45 people.';
  const schedule = [
    ['room', 'Confirm a room', '21 days before', 'When will you request the backup room?'],
    ['speaker', 'Confirm the speaker', '', 'Who could cover a cancellation?'],
    ['invite', 'Send invitations', '', 'What proof do you need before sending?'],
    ['signups', 'Review sign-ups', '', 'At what count will you step in, and how?'],
    ['count', 'Count attendees', 'Event day', 'How will you avoid counting someone twice?']
  ];
  const tasks = schedule.flatMap(([key, label, due, cue]) => [
    field(key + 'Owner', 'Owner', 'Role', { line: true, max: 50, group: key }),
    ...(due ? [] : [field(key + 'When', 'Due', 'e.g. 14 days before', { line: true, max: 48, group: key })]),
    field(key + 'Risk', 'Risk and response', cue, { group: key, max: 160, rows: 2 })
  ]);
  const templates = {
    guide: {
      type: 'AI field guide',
      title: 'How I work with AI',
      help: 'Build this page as you go. Each section belongs to a week of the course. Write in your own words. A reader should finish it believing you understand the tools you use.',
      week: 'Weeks 1 to 7',
      fields: [
        field('explain', 'How AI works, in my words', 'Week 1. Three sentences a friend with no tech background would understand.'),
        field('tokens', 'How I save tokens', 'Week 2. Five habits you actually use.', { rows: 5 }),
        field('models', 'Which model I use for what', 'Week 3. Your rule for three kinds of task.', { rows: 4 }),
        field('prompts', 'My reusable prompts', 'Week 4. Three templates with [brackets] for the details that change.', { rows: 6, max: 1600 }),
        field('first', 'One prompt I improved: the first version', 'Week 5. A prompt that did not get what you needed.'),
        field('missing', 'What was missing', 'Which part: role, context, task, format or constraints?', { rows: 2 }),
        field('final', 'The final version', 'The prompt that worked.'),
        field('rules', 'How I use AI responsibly', 'Week 7. Your three rules for privacy, checking and honesty.', { rows: 4 })
      ]
    },
    story: {
      type: 'Professional experience',
      title: 'Coordinating real estate events',
      help: 'Choose one event you remember from your real estate work. Separate the scale of the series from the outcome of that one event. Leave out client names and identifying details.',
      week: 8,
      fields: [
        field('company', 'Organization (optional)', 'Include it only if you want it displayed.', { line: true, optional: true, max: 70 }),
        field('scope', 'My role', 'Describe your responsibilities. Your résumé mentions events and seminars for 100+ attendees. Check that the scope is accurate.'),
        field('challenge', 'The challenge', 'What did attendees need? What got in the way?'),
        field('decision', 'The decision I made', 'What options did you have? Explain your choice and any approval you needed.'),
        field('before', 'Before the event', 'Which outreach, scheduling or vendor details did you handle?', { rows: 2 }),
        field('during', 'On the day', 'What did you check or change, and who needed to know?', { rows: 2 }),
        field('after', 'After the event', 'What follow-up did you handle and why?', { rows: 2 }),
        field('outcome', 'The outcome', 'Give a result you can verify and how you know it. A specific observation works too.'),
        field('repeat', 'What I would repeat', 'Which practice would you use again? How would it help another team?')
      ]
    },
    memo: {
      type: 'Simulated decision memo',
      title: 'Which departures need a closer look?',
      help: 'Use the original Flight delays exercise. Of the 12 departures in each group, count those at least 15 minutes late. The preview calculates the rates from your counts.',
      week: 6,
      fields: [
        field('am', 'AM delayed flights', 'Count from 0 to 12', { count: true }),
        field('pm', 'PM delayed flights', 'Count from 0 to 12', { count: true }),
        field('recommend', 'Recommendation', 'Which group should the operations lead review first? State the gap in percentage points.'),
        field('finding', 'What the records show', 'Which reason label appeared most often in that group’s delayed flights? Give the count.', { source: ['flights', 'finding'] }),
        field('limits', 'What remains uncertain', 'Why can’t the reason label establish a cause? Name another possible explanation.'),
        field('next', 'Proposed next step', 'Who should compare which records, and by when?'),
        field('rethink', 'When I would reconsider', 'What result would change your recommendation?')
      ]
    },
    plan: {
      type: 'Simulated project plan',
      title: 'Launch plan for a first-time homebuyer workshop',
      help: 'Use your Workshop plan exercise. This page describes the starting point: with 21 days to go, the venue missed its confirmation deadline, invitations are paused and the 60-seat backup room is unconfirmed. If you confirmed a room in Practice, say so in your room decision and handoff.',
      week: 6,
      fields: [
        field('decision', 'Room decision', 'Who approves a backup room? Choose a cutoff for escalating the decision.', { source: ['project', 'decision'] }),
        ...tasks,
        field('handoff', 'Written handoff to the outreach team', 'Name the owner, what is on hold, where the team will log approval, and the next update with a time zone.', { source: ['project', 'handoff'], rows: 5 })
      ]
    },
    marketing: {
      type: 'Simulated marketing campaign',
      title: 'Workshop invitations and campaign results',
      help: 'For this stage the team has confirmed a room. Write an invitation for each channel, then interpret the campaign figures in the preview. The table always shows the original results, with 36 attendees. If you tried other numbers in Practice, write about the original ones here.',
      week: 6,
      fields: [
        field('audience', 'Audience', 'What question does a first-time buyer want answered?'),
        field('subject', 'Email subject', 'Speak directly to that question.', { line: true, max: 110 }),
        field('email', 'Email invitation', 'In two sentences, explain one benefit and give one way to register. For this exercise, people register by replying to the email.'),
        field('post', 'Social post', 'Try a different opening. Finish with one action. For this exercise, people register by sending the page a message.'),
        field('test', 'What I would test next', 'Compare attendance with the goal and the two channels with each other. Change one thing and name a measure of success.', { source: ['campaign', 'test'], rows: 5 })
      ]
    }
  };

  function makeDocument(id, get, complete) {
    const { title, type } = templates[id];
    const blocks = [];
    const heading = s => blocks.push({ kind: 'heading', s });
    const paragraph = (s, style = 'text') => blocks.push({ kind: style, s });
    const section = (name, key) => { heading(name); paragraph(get(key)); };
    const table = (head, rows, widths, numeric = false) => blocks.push({ kind: 'table', head, rows, widths, numeric });
    const by = get('name');  // blank when she clears it, for an anonymous sample
    if (by) paragraph(by, 'author');
    paragraph(type + (complete ? '' : ' · Draft'), 'type');
    paragraph(title + (id === 'story' && get('company') ? ' at ' + get('company') : ''), 'title');
    if (id === 'guide') {
      section('How AI works', 'explain');
      section('How I save tokens', 'tokens');
      section('Which model I use for what', 'models');
      section('My reusable prompts', 'prompts');
      heading('One prompt I improved');
      table(['Version', 'Prompt'], [
        ['First version', get('first')], ['What was missing', get('missing')], ['Final version', get('final')]
      ], [26, 74]);
      section('How I use AI responsibly', 'rules');
    } else if (id === 'story') {
      paragraph(get('scope'));
      section('The challenge', 'challenge');
      section('The decision I made', 'decision');
      heading('How I coordinated the event');
      table(['Stage', 'My contribution'], [
        ['Before the event', get('before')], ['On the day', get('during')], ['After the event', get('after')]
      ], [26, 74]);
      section('The outcome', 'outcome');
      section('What I would repeat', 'repeat');
    } else if (id === 'memo') {
      const row = (period, n, count) => [period, n, count, count === '' ? '' : percent(+count, n)];
      const a = get('am'), p = get('pm');
      section('Recommendation', 'recommend');
      heading('Departure delays by time of day');
      paragraph('The sample includes 24 fictional operated flights. The delay rate measures departures at least 15 minutes late as a share of all departures in that period.');
      table(['Period', 'Operated', 'Delayed', 'Delay rate'], [
        row('AM', 12, a), row('PM', 12, p),
        row('All flights', 24, a !== '' && p !== '' ? +a + +p : '')
      ], [29, 23, 23, 25], true);
      paragraph('Source data from the simulated Flight delays exercise.', 'source');
      section('What the records show', 'finding');
      section('What remains uncertain', 'limits');
      section('Proposed next step', 'next');
      section('When I would reconsider', 'rethink');
    } else if (id === 'plan') {
      paragraph(goal);
      heading('Room decision');
      paragraph('Starting point: the venue missed its confirmation deadline 21 days before the event. Invitations were put on hold. The alternate room also seats 60, and its availability was uncertain.');
      paragraph(get('decision'));
      heading('Launch schedule');
      table(['Task', 'Owner', 'Due', 'Risk and response'],
        schedule.map(([key, label, due]) => [label, get(key+'Owner'), due || get(key+'When'), get(key+'Risk')]),
        [23, 19, 19, 39]);
      section('Written handoff to the outreach team', 'handoff');
    } else {
      paragraph(goal);
      section('Audience', 'audience');
      heading('Email invitation');
      paragraph(get('subject'), 'subject');
      paragraph(get('email'));
      section('Social post', 'post');
      heading('Results by channel');
      table(['Channel', 'Visitors', 'Sign-ups', 'Attendees', 'Sign-up rate', 'Attendance rate'],
        [['Email',100,30,24], ['Social',200,20,12], ['Total',300,50,36]].map(
          ([name,v,r,a]) => [name,v,r,a,percent(r,v),percent(a,r)]), [18,14,14,17,17,20], true);
      paragraph('Original simulated campaign. Sign-up rate is registrations divided by unique visitors. Attendance rate is attendees divided by registrations.', 'source');
      section('What I would test next', 'test');
    }
    return blocks;
  }

  // Plain-text version for copying where files cannot be saved.
  function plain(blocks) {
    return blocks.map(b => {
      if (b.kind === 'table') return [b.head, ...b.rows].map(row => row.map(v => String(v ?? '')).join(' | ')).join('\n');
      const text = String(b.s ?? '');
      return b.kind === 'heading' ? '\n' + text.toUpperCase() : text;
    }).join('\n').trim() + '\n';
  }

  function display(blocks, preview) {
    const empty = preview ? '<span class="pf-blank" role="img" aria-label="Unfilled field"></span>' : '';
    return '<article class="pf-paper">' + blocks.map(block => {
      if (block.kind === 'table') {
        const renderRow = (row, head) => '<tr>' + row.map((v, i) => {
          const tag = head || i === 0 ? 'th' : 'td';
          const scope = tag === 'th' ? ' scope="' + (head ? 'col' : 'row') + '"' : '';
          return '<' + tag + scope + '>' + (v === '' ? empty : esc(v)) + '</' + tag + '>';
        }).join('') + '</tr>';
        return '<div class="pf-table-scroll" tabindex="0" role="region" aria-label="Table, scrolls sideways"><table class="' + (block.numeric ? 'pf-numeric ' : '') +
          (block.head.length > 4 ? 'pf-wide' : '') + '"><colgroup>' +
          block.widths.map(w => '<col style="width:' + w + '%">').join('') +
          '</colgroup><thead>' + renderRow(block.head,true) + '</thead><tbody>' +
          block.rows.map(row => renderRow(row, false)).join('') + '</tbody></table></div>';
      }
      const tag = block.kind === 'heading' ? 'h4' : block.kind === 'title' ? 'h3' : 'p';
      if (!block.s && !preview) return '';
      return '<' + tag + ' class="pf-' + block.kind + '">' + (block.s ? esc(block.s) : empty) + '</' + tag + '>';
    }).join('') + '</article>';
  }

  // RTF 1.9, with literal escaping and signed UTF-16 code units for non-ASCII text.
  function rtf(blocks) {
    const literal = value => String(value).replace(/\r\n?/g, '\n').replace(/[^\x20-\x7e]|[\\{}]/g, c => {
      if (c === '\n') return '\\line ';
      if (c === '\t') return '\\tab ';
      if ('\\{}'.includes(c)) return '\\' + c;
      const code = c.charCodeAt(0);
      return '\\u' + (code > 32767 ? code - 65536 : code) + '?';
    });
    const style = {
      author: '\\f0\\b\\fs22\\cf1\\sa40',
      type: '\\f0\\fs17\\cf2\\sa120',
      title: '\\f1\\b\\fs38\\cf1\\sa160',
      heading: '\\f0\\b\\fs23\\cf1\\sb130\\sa55',
      subject: '\\f0\\b\\fs21\\sa50',
      text: '\\f0\\fs21\\sa90',
      source: '\\f0\\i\\fs18\\cf2\\sb60\\sa100'
    };
    const start = '{\\rtf1\\ansi\\deff0\\uc1{\\fonttbl{\\f0 Arial;}{\\f1 Georgia;}}' +
      '{\\colortbl ;\\red105\\green30\\blue59;\\red91\\green73\\blue86;\\red247\\green235\\blue239;}' +
      '\\paperw12240\\paperh15840\\margl1250\\margr1250\\margt1080\\margb1080\n';
    return start + blocks.map(b => {
      if (b.kind !== 'table') {
        if (!b.s) return '';
        return '\\pard\\plain' + style[b.kind] + (b.kind === 'heading' || b.kind === 'title' ? '\\keepn' : '') +
          ' ' + literal(b.kind === 'type' ? b.s.toUpperCase() : b.s) + '\\par\n';
      }
      return [b.head, ...b.rows].map((row, i) => {
        let offset = 0;
        const cells = b.widths.map(w => {
          offset += Math.round(w * 96);
          return (i === 0 ? '\\clcbpat3' : '') + '\\cellx' + offset;
        }).join('');
        return '\\trowd\\trgaph70\\trkeep' + cells + '\n' +
          row.map((v, j) => '\\pard\\plain\\intbl\\f0\\fs19\\sb55\\sa55' +
            (i === 0 || j === 0 ? '\\b\\cf1' : '') + (b.numeric && j > 0 ? '\\qr' : '') +
            ' ' + literal(v) + '\\cell ').join('') + '\\row\n';
      }).join('');
    }).join('') + '}';
  }

  window.renderPortfolio = (root, id, data, labs, save) => {
    if (!Object.hasOwn(templates, id)) id = 'story';
    const template = templates[id];
    const fields = [byline, ...template.fields];
    const get = key => {
      if (key === 'name' && !Object.hasOwn(data, key)) return 'Mariah';
      const v = str(data[key]).trim();
      return ['am','pm'].includes(key) && !/^(?:[0-9]|1[012])$/.test(v) ? '' : v;
    };
    const source = f => f.source ? str(labs?.[f.source[0]]?.[f.source[1]]).trim() : '';
    const practice = Array.isArray(labs?.project?.tasks) ? labs.project.tasks : [];
    const scheduleInputs = {};
    if (id === 'plan') {
      for (const [key, label, due] of schedule) {
        const names = [label, label.replace(' a ', ' ').replace(' the ', ' '), key === 'signups' ? 'Check sign-ups' : label];
        const task = practice.find(t => names.some(n => n.toLowerCase() === str(t?.task).trim().toLowerCase()));
        if (!task) continue;
        scheduleInputs[key+'Owner'] = str(task.owner);
        if (!due) scheduleInputs[key+'When'] = str(task.due);
        scheduleInputs[key+'Risk'] = [str(task.risk), str(task.backup)].filter(Boolean).join(' — ');
      }
    }
    const toImport = () => tasks.filter(f => scheduleInputs[f.key] && !get(f.key));
    const makeField = f => {
      const attr = 'id="pf-' + f.key + '" data-pf-key="' + f.key + '"';
      const value = str(data[f.key]) || (f.key === 'name' ? get('name') : '');
      const limit = ' maxlength="' + (f.max || 1100) + '"';
      let control;
      if (f.count) {
        control = '<input ' + attr + ' type="text" inputmode="numeric" maxlength="2" placeholder="' + esc(f.hint) + '" value="' + esc(value) + '">';
      } else if (f.line) {
        control = '<input ' + attr + limit + ' placeholder="' + esc(f.hint) + '" value="' + esc(value) + '">';
      } else {
        control = '<textarea ' + attr + limit + ' rows="' + (f.rows || 3) + '" placeholder="' + esc(f.hint) + '">' + esc(value) + '</textarea>';
      }
      return '<div class="pf-field"><label for="pf-' + f.key + '">' + esc(f.label) + '</label>' + control +
        (source(f) ? '<button type="button" class="pf-import" data-pf-import="' + f.key + '">Use my practice answer</button>' : '') + '</div>';
    };
    const editor = fields.map(f => {
      if (f.group) {
        const [key,label,due] = schedule.find(([k]) => k === f.group);
        if (f.key !== key+'Owner') return '';
        const copy = key === 'room' && toImport().length
          ? '<button type="button" class="pf-import" data-pf-schedule>Fill blank fields from matching practice tasks</button><p class="pf-hint">Only practice tasks named like these five milestones are matched. Type anything else in yourself.</p><p role="status" class="pf-hint" data-pf-message></p>' : '';
        return copy + '<fieldset class="pf-task"><legend>' + esc(label) + '</legend><div class="pf-pair">' +
          makeField(f) + (due ? '<div class="pf-due">Due<br><strong>' + esc(due) + '</strong></div>' :
          makeField(tasks.find(t => t.key === key+'When'))) + '</div>' +
          makeField(tasks.find(t => t.key === key+'Risk')) + '</fieldset>';
      }
      if (f.key === 'am') return '<div class="pf-pair">' + makeField(f) + makeField(fields.find(x => x.key === 'pm')) +
        '</div><p class="pf-hint" role="status"></p>';
      return f.key === 'pm' ? '' : makeField(f);
    }).join('');
    root.classList.add('portfolio');
    root.innerHTML = `
      <div class="pf-head">
        <div class="pf-category">${typeof template.week === 'number' ? 'Week ' + template.week : template.week} &nbsp; / &nbsp; ${esc(template.type)}</div>
        <h2>${esc(template.title)}</h2>
        <p>${esc(template.help)}</p>
      </div>
      <div class="pf-layout">
        <div class="pf-edit" tabindex="-1">
          <div class="pf-toolbar"><h3>Write your sample</h3><span class="pf-status"></span></div>
          <button type="button" data-pf-scroll="preview" class="pf-jump">View preview and export</button>
          ${editor}
        </div>
        <div class="pf-preview" tabindex="-1">
          <div class="pf-tools">
            <div class="pf-toolbar"><h3>Live preview</h3><button class="pf-jump" type="button" data-pf-scroll="edit">Edit draft</button></div>
            <div class="pf-actions">
              ${window.webBuild ? '<button class="pf-btn pf-primary" type="button" data-pf-copy>Copy as text</button>' :
              '<button class="pf-btn pf-primary" type="button" data-pf-print>Print or save PDF</button><button class="pf-btn" type="button" data-pf-rtf>Download RTF</button>'}
            </div>
            <p class="pf-export-note"></p>
          </div>
          <div class="pf-content"></div>
        </div>
      </div>`;
    const required = fields.filter(f => !f.optional);
    const query = s => root.querySelector(s);
    let blocks;
    function update() {
      const count = required.filter(f => get(f.key) !== '').length;
      const issues = [];
      if (id === 'memo') {
        for (const [key, expected] of [['am',3],['pm',6]]) {
          const typed = str(data[key]).trim();
          const bad = typed && Number(get(key)) !== expected;
          query('#pf-' + key).setAttribute('aria-invalid', bad ? 'true' : 'false');
          if (bad) issues.push('Check ' + key.toUpperCase() + ' against the 15-minute rule.');
        }
        query('.pf-hint').textContent = issues.join(' ') || (get('am') && get('pm') ?
          'Both counts match. Use the two rates in the preview to explain the gap.' : '');
      }
      const ready = count === required.length && !issues.length;
      query('.pf-status').textContent = count + ' of ' + required.length + ' filled';
      query('.pf-export-note').textContent = (ready ? 'Review every claim before sharing.' : 'Unfinished samples export as drafts.') +
        (window.webBuild ? ' Paste the copied text into a document to format it.' : ' Open the RTF in Word or Pages to edit.');
      blocks = makeDocument(id,get,ready);
      query('.pf-content').innerHTML = display(blocks,true);
    }
    root.querySelectorAll('[data-pf-key]').forEach(input => {
      input.addEventListener('input', () => {
        data[input.dataset.pfKey] = input.value;
        update();
        save();
      });
    });
    root.querySelectorAll('[data-pf-import]').forEach(button => {
      button.addEventListener('click', () => {
        const field = fields.find(f => f.key === button.dataset.pfImport);
        const input = query('#pf-' + field.key);
        // Ask with a second tap, since browser dialogs are unavailable on the hosted page.
        if (input.value.trim() && !button.dataset.armed) { button.dataset.armed = '1'; button.textContent = 'Tap again to replace your answer'; return; }
        delete button.dataset.armed; button.textContent = 'Use my practice answer';
        input.value = source(field);
        input.dispatchEvent(new Event('input'));
        input.focus();
      });
    });
    query('[data-pf-schedule]')?.addEventListener('click', event => {
      const blank = toImport();
      for (const field of blank) {
        const value = scheduleInputs[field.key];
        query('#pf-' + field.key).value = value;
        data[field.key] = value;
      }
      update();
      save();
      query('[data-pf-message]').textContent = blank.length ?
        'Added ' + blank.length + (blank.length === 1 ? ' field' : ' fields') + '. Check the details against your plan.' :
        'All matching fields already have answers.';
    });
    root.querySelectorAll('[data-pf-scroll]').forEach(button => {
      button.addEventListener('click', () => {
        const target = query('.pf-' + button.dataset.pfScroll);
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'start' });
      });
    });
    query('[data-pf-copy]')?.addEventListener('click', async event => {
      const button = event.currentTarget;
      try { await navigator.clipboard.writeText(plain(blocks)); button.textContent = 'Copied'; }
      catch { button.textContent = 'Copy is blocked in this browser'; }
      window.setTimeout(() => { button.textContent = 'Copy as text'; }, 1800);
    });
    query('[data-pf-print]')?.addEventListener('click', () => {
      const host = document.getElementById('printout');
      host.innerHTML = '<div class="portfolio pf-export">' + display(blocks,false) + '</div>';
      const clear = () => { host.replaceChildren(); };
      window.addEventListener('afterprint', clear, { once: true });
      window.print();
    });
    query('[data-pf-rtf]')?.addEventListener('click', () => {
      const blob = new Blob([rtf(blocks)], { type: 'application/rtf' });
      const a = document.createElement('a');
      const url = URL.createObjectURL(blob);
      a.href = url;
      a.download = 'Work-sample-' + id + '.rtf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    });
    update();
  };
})();
