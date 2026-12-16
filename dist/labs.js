(() => {
  'use strict';

  // Same fictional records and counting rule as the downloadable practice workbook.
  const delays = [14,15,5,0,6,22,0,9,18,8,0,3,7,25,10,35,0,16,28,8,15,4,21,11];
  const reasons = ['Gate','Gate','Crew','None','Weather','Weather','None','Crew','Crew','Gate','None','Gate','Crew','Gate','Gate','Weather','None','Gate','Gate','Weather','Crew','Gate','Gate','Crew'];
  const flights = delays.map((minutes, i) => ({
    id: 'F' + String(i + 1).padStart(2, '0'), period: i < 12 ? 'AM' : 'PM',
    minutes, reason: reasons[i], delayed: minutes >= 15
  }));
  const seatCount = 60, goal = 45;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[c]);
  const percentage = (numerator, denominator) => denominator ? (numerator / denominator) * 100 : null;
  const pct = value => value === null ? 'N/A' : Math.round(value * 10) / 10 + '%';
  const bar = (width, blue = false) =>
    `<div class="lb-track" aria-hidden="true"><span class="${blue ? 'lb-blue' : ''}" style="width:${width ?? 0}%"></span></div>`;
  const reflection = (state, name, label, help, placeholder) => `
    <label class="lb-reflection">
      <span class="lb-heading">${label}</span>
      <span class="lb-muted">${help}</span>
      <textarea rows="3" data-note="${name}" placeholder="${esc(placeholder)}">${esc(state[name])}</textarea>
    </label>`;
  const get = (el, selector) => el.querySelector(selector);
  const all = (el, selector) => [...el.querySelectorAll(selector)];

  // Keep the data available for manual copying when clipboard permissions are off.
  function copyData(root, title, data) {
    root.innerHTML = `<details class="lb-copy">
      <summary>${title}</summary>
      <p class="lb-muted">Paste these fictional records into a chat to check your own work.</p>
      <textarea rows="4" aria-label="Fictional data" readonly>${esc(data)}</textarea>
      <button class="lb-btn lb-soft" type="button">Copy data</button>
      <span class="lb-small" role="status"></span></details>`;
    const area = get(root, 'textarea');
    const hint = get(root, '[role=status]');
    get(root, 'button').onclick = async () => {
      try {
        await navigator.clipboard.writeText(data);
        hint.textContent = 'Copied';
      } catch {
        area.focus();
        area.select();
        hint.textContent = 'Select Copy on your device.';
      }
    };
  }

  const periods = ['AM', 'PM'];
  const summaries = periods.map(period => {
    const rows = flights.filter(f => f.period === period);
    const delayed = rows.filter(f => f.delayed).length;
    return {period, total: rows.length, delayed, rate: percentage(delayed, rows.length)};
  });
  function flightLab(root, s, save) {
    root.innerHTML = `
      <div class="lb-intro">
        <h2>Which departures need a closer look?</h2>
        <p>In this sample of 24 fictional flights, a departure counts as delayed if it left <strong>15 minutes or more</strong> behind schedule. Compare the morning (AM) and afternoon or evening (PM) groups.</p>
      </div>
      <div class="lb-flight-grid">
        <section class="lb-card">
          <div class="lb-row">
            <h3>Flight records</h3>
            <div role="group" aria-label="Filter by period" class="lb-toggle">
              ${['All', ...periods].map(p => `<button type="button" data-period="${p}">${p}</button>`).join('')}
            </div>
          </div>
          <div class="lb-row lb-filters">
            <label><input type="checkbox" data-late> Delayed only</label>
            <span class="lb-small" role="status" data-count></span>
          </div>
          <div class="lb-scroll" tabindex="0" role="region" aria-label="Flight records, scroll for more">
            <table aria-label="Fictional departure delays">
              <thead><tr><th scope="col">Flight</th><th scope="col">Period</th><th scope="col">Minutes late</th><th scope="col">Reason</th></tr></thead>
              <tbody></tbody>
            </table>
          </div>
          <div data-copy></div>
        </section>
        <section class="lb-card">
          <h3>Calculate the delay rates</h3>
          <p>Select AM. Count all AM flights first. Turn on “Delayed only” and count again. Repeat for PM.</p>
          <p class="lb-formula">Delayed flights ÷ all flights in the same period × 100</p>
          <form novalidate>
            <div class="lb-pair">
              ${periods.map(p => `<label>${p} delay rate
                <span class="lb-rate"><input type="text" inputmode="decimal" placeholder="0" autocomplete="off" aria-label="${p} delay rate in percent" data-rate="${p}" value="${esc(s[p])}"><span>%</span></span>
              </label>`).join('')}
            </div>
            <div class="lb-actions">
              <button class="lb-btn" type="submit">Check answers</button>
              <button class="lb-link" type="button" data-solve aria-expanded="false">Show solution</button>
            </div>
          </form>
          <div role="status" data-feedback></div>
          <div data-solution hidden>
            ${summaries.map(({period, total, delayed, rate}, i) => `
              <div class="lb-row lb-chart-label"><span>${period} · ${delayed} of ${total} delayed</span><strong>${pct(rate)}</strong></div>${bar(rate, i)}
            `).join('')}
            <p>Overall, 9 of 24 departures were delayed (37.5%). PM had a <strong>25 percentage point</strong> higher delay rate than AM.</p>
            <p>Four of the six delayed PM flights list “Gate.” That label can guide your next question, but it cannot establish the cause.</p>
          </div>
        </section>
      </div>
      <section class="lb-card">${reflection(s, 'finding', 'Draft your finding', 'Choose one period to review first. Use the numbers, mention a limit of this sample and suggest one check.', 'I would start with…')}</section>`;

    const late = get(root, '[data-late]');
    late.checked = s.onlyDelayed === true;
    function filter() {
      const period = periods.includes(s.period) ? s.period : 'All';
      all(root, '[data-period]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.period === period)));
      const chosen = flights.filter(f => period === 'All' || f.period === period);
      const shown = chosen.filter(f => !late.checked || f.delayed);
      get(root, '[data-count]').textContent = `${shown.length} of ${chosen.length} ${period === 'All' ? '' : period + ' '}flights`;
      get(root, 'tbody').innerHTML = shown.map(f => `<tr>
        <th scope="row">${f.id}</th><td>${f.period}</td><td>${f.minutes}</td><td>${f.reason}</td></tr>`).join('');
      get(root, '.lb-scroll').scrollTop = 0;
    }
    all(root, '[data-period]').forEach(el => el.onclick = () => { s.period = el.dataset.period; filter(); save(); });
    late.onchange = () => { s.onlyDelayed = late.checked; filter(); save(); };
    filter();
    copyData(get(root, '[data-copy]'), 'Use all 24 flights in a prompt', [
      ['Flight','Period','Minutes late','Recorded reason'], ...flights.map(f => [f.id, f.period, f.minutes, f.reason])
    ].map(row => row.join('\t')).join('\n'));

    const feedback = get(root, '[data-feedback]');
    const show = get(root, '[data-solve]');
    const rates = all(root, '[data-rate]');
    function solution(open) {
      s.showSolution = open;
      show.setAttribute('aria-expanded', String(open));
      show.textContent = open ? 'Hide solution' : 'Show solution';
      get(root, '[data-solution]').hidden = !open;
    }
    function check() {
      const missing = [], incorrect = [];
      rates.forEach((el, i) => {
        const value = el.value.trim().replace(/%$/, '').trim().replace(',', '.');
        if (!/^\d+(\.\d+)?$/.test(value) || Number(value) > 100) missing.push(el.dataset.rate);
        else if (Number(value) !== summaries[i].rate) incorrect.push(el.dataset.rate);
        el.setAttribute('aria-invalid', String([...missing, ...incorrect].includes(el.dataset.rate)));
      });
      const ok = !missing.length && !incorrect.length;
      feedback.className = 'lb-notice' + (ok ? ' lb-good' : '');
      feedback.textContent = missing.length
        ? `Enter a percentage from 0 to 100 for ${missing.join(' and ')}.`
        : incorrect.length
          ? `Recheck ${incorrect.join(' and ')}. A 15-minute delay counts. Divide by all 12 flights in the group, then multiply by 100.`
          : 'Both rates are right. You can now explain the gap.';
      if (ok) solution(true);
      s.checked = true;
    }
    show.onclick = () => { solution(!s.showSolution); save(); };
    rates.forEach(el => el.oninput = () => {
      s[el.dataset.rate] = el.value;
      s.checked = false;
      feedback.textContent = '';
      feedback.className = '';
      rates.forEach(field => field.removeAttribute('aria-invalid'));
      save();
    });
    get(root, 'form').onsubmit = e => { e.preventDefault(); check(); save(); };
    const open = s.showSolution === true;
    if (s.checked) check();
    solution(open);
  }

  const statuses = ['To do', 'In progress', 'Blocked', 'On hold', 'Done'];
  const seeds = [
    {task:'Confirm room', owner:'Venue lead', due:'21 days before', depends:'Capacity check', risk:'No confirmation', status:'Blocked', backup:'Request a 60-seat backup room.'},
    {task:'Send invitations', owner:'Outreach lead', due:'20 days before', depends:'Confirmed room', risk:'Wrong address', status:'On hold', backup:'Pause sends until confirmed.'}
  ];
  const taskFields = [
    ['task','Task','Confirm speaker'], ['owner','Owner','Program lead'],
    ['due','Due','18 days before'], ['depends','Depends on','Speaker availability'],
    ['risk','Risk','Speaker cancels'], ['backup','Backup plan','Ask a second speaker to stand by']
  ];

  function projectLab(root, s, save) {
    if (!Array.isArray(s.tasks) || s.tasks.length < 2) s.tasks = seeds.map(t => ({...t}));
    const tasks = s.tasks;
    tasks.forEach((t, i) => {
      if (!t || typeof t !== 'object') tasks[i] = {...(seeds[i] || {status:'To do'})};
      if (!statuses.includes(tasks[i].status)) tasks[i].status = 'To do';
    });
    if (tasks[0].status !== 'Done') tasks[1].status = 'On hold';
    root.innerHTML = `
      <div class="lb-intro">
        <h2>Plan a first-time homebuyer workshop</h2>
        <p>You have four weeks to organize a free event with 60 seats. Aim for at least 45 attendees. In this simulation, the venue missed its confirmation deadline with 21 days left.</p>
      </div>
      <section class="lb-card">
        <h3>Make the room decision</h3>
        <div class="lb-row lb-notice" data-room-panel>
          <span data-room role="status"></span>
          <button class="lb-btn lb-soft" type="button" data-confirm></button>
        </div>
        <label class="lb-reflection"><span>Backup decision</span>
          <span class="lb-muted">A second 60-seat room may be available. Set a cutoff, name the approver and decide what to do if both rooms fall through.</span>
          <textarea data-note="decision" rows="2" placeholder="If the venue has not replied by…">${esc(s.decision)}</textarea>
        </label>
      </section>
      <section class="lb-card">
        <div class="lb-row"><h3>Workshop schedule</h3><span class="lb-small" data-progress role="status"></span></div>
        <p>Open a task to edit it. Add six more tasks for the speaker, registration, accessibility, reminders, check-in and follow-up. “Depends on” means what needs to happen first.</p>
        <div data-tasks></div>
        <div class="lb-actions"><button class="lb-btn" type="button" data-add>Add task</button>
          <button type="button" class="lb-link" data-undo hidden>Undo removal</button></div>
      </section>
      <section class="lb-card">${reflection(s, 'handoff', 'Write a team update', 'Explain what is on hold, who will record the decision and when the team will hear back. Include the time zone.', 'Please hold invitations until…')}</section>`;
    const list = get(root, '[data-tasks]'), confirm = get(root, '[data-confirm]');
    const add = get(root, '[data-add]'), undo = get(root, '[data-undo]');
    let removed;

    function update() {
      const ready = tasks[0].status === 'Done';
      const invite = get(list, '[data-task="1"] select');
      const named = tasks.filter(t => String(t.task || '').trim());
      const done = named.filter(t => t.status === 'Done').length;
      get(root, '[data-progress]').textContent = `${done} of ${named.length} named tasks done`;
      get(root, '[data-room-panel]').classList.toggle('lb-good', ready);
      get(root, '[data-room]').textContent = ready
        ? 'Room confirmed in the simulation. Outreach can proceed.'
        : 'Room unconfirmed. Invitations stay on hold.';
      confirm.textContent = ready ? 'Reopen decision' : 'Simulate confirmation';
      invite.disabled = !ready;
      get(list, '[data-room-note]').hidden = ready;
      [...list.children].forEach((details, i) => {
        const t = tasks[i];
        get(details,'[data-name]').textContent = String(t.task || '').trim() || 'New task';
        get(details,'[data-meta]').textContent = [t.owner || 'Assign an owner', t.due || 'Set a deadline'].join(' · ');
        get(details,'select').value = t.status;
        const badge = get(details,'[data-badge]');
        badge.textContent = t.status;
        badge.className = 'lb-badge' + (t.status === 'Done' ? ' lb-good' : ['Blocked','On hold'].includes(t.status) ? ' lb-wait' : '');
      });
    }
    function setStatus(index, status) {
      const wasConfirmed = tasks[0].status === 'Done';
      tasks[index].status = status;
      if (tasks[0].status !== 'Done') tasks[1].status = 'On hold';
      else if (!wasConfirmed) tasks[1].status = 'To do';
      update();
      save();
    }
    function draw(focus) {
      list.innerHTML = tasks.map((t, i) => `<details class="lb-task" data-task="${i}">
        <summary>
          <span class="lb-task-title"><strong data-name></strong><span class="lb-small" data-meta></span></span>
          <span data-badge></span>
        </summary>
        <div class="lb-task-editor">
          ${taskFields.map(([key, label, hint]) => `<label>${label}<input type="text" data-field="${key}" value="${esc(t[key])}" placeholder="${hint}"></label>`).join('')}
          <label>Status<select>${statuses.map(status => `<option>${status}</option>`).join('')}</select></label>
          ${i === 1 ? '<div class="lb-small" data-room-note>Confirm the room before changing this status.</div>' : ''}
          ${i > 1 ? '<button class="lb-link lb-remove" type="button">Remove task</button>' : ''}
        </div>
      </details>`).join('');
      [...list.children].forEach((details, i) => {
        all(details, '[data-field]').forEach(el => el.oninput = () => {
          tasks[i][el.dataset.field] = el.value;
          update(); save();
        });
        get(details,'select').onchange = e => setStatus(i, e.target.value);
        if (i > 1) get(details,'.lb-remove').onclick = () => {
          removed = {index: i, task: tasks.splice(i, 1)[0]};
          undo.hidden = false;
          draw(); save(); undo.focus();
        };
      });
      update();
      if (focus !== undefined) {
        list.children[focus].open = true;
        get(list.children[focus],'input').focus();
      }
    }
    confirm.onclick = () => setStatus(0, tasks[0].status === 'Done' ? 'Blocked' : 'Done');
    add.onclick = () => { tasks.push({task:'', status:'To do'}); draw(tasks.length - 1); save(); };
    undo.onclick = () => {
      if (!removed) return;
      tasks.splice(removed.index, 0, removed.task);
      undo.hidden = true;
      draw(removed.index);
      removed = null; save();
    };
    draw();
  }

  const example = {email:['100','30','24'], social:['200','20','12']};
  const channels = ['email', 'social'], names = ['Email', 'Social'];
  const counts = ['Visitors','Sign-ups','Attendees'];
  function calculate(data) {
    const records = [];
    let error = '';
    const invalid = [];
    channels.forEach((channel, i) => {
      const cells = Array.from(data[channel], input => String(input ?? '').trim());
      const numbers = cells.map(Number);
      const [visits, registrations, attendees] = numbers;
      function flag(idx, reason) {
        invalid.push(i * 3 + idx);
        error ||= names[i] + ' · ' + reason;
      }
      cells.forEach((value, idx) => {
        if (!/^\d+$/.test(value) || numbers[idx] > 1000000)
          flag(idx, 'Enter a whole number from 0 to 1,000,000 for ' + counts[idx].toLowerCase() + '.');
      });
      if (registrations > visits) flag(1, 'Sign-ups cannot exceed visitors.');
      if (attendees > registrations) flag(2, 'Attendees cannot exceed sign-ups.');
      records.push(numbers);
    });
    if (error) return {error, invalid};
    const totals = counts.map((_, i) => records[0][i] + records[1][i]);
    if (totals[2] > seatCount) return {error: 'The room only seats 60 people. Reduce the attendance count.', invalid:[2,5]};
    const rates = [...records, totals].map(([v,r,a]) => [percentage(r, v), percentage(a, r)]);
    return {totals, rates, invalid};
  }

  function campaignLab(root, s, save) {
    channels.forEach(k => {
      if (!Array.isArray(s[k]) || s[k].length !== 3) s[k] = [...example[k]];
    });
    root.innerHTML = `
      <div class="lb-intro">
        <h2>Which channel brought more people?</h2>
        <p>Imagine the workshop is over. Each person visited through one channel and every attendee registered. Test how the numbers change if more people show up.</p>
      </div>
      <section class="lb-card">
        <div class="lb-row"><h3>Workshop counts</h3><button type="button" class="lb-link" data-reset>Restore example</button></div>
        ${channels.map((k, i) => `<fieldset>
          <legend>${names[i]}</legend>
          <div class="lb-trio">${counts.map((caption, n) => `<label>${caption}
            <input type="text" inputmode="numeric" autocomplete="off" aria-label="${names[i]} ${caption.toLowerCase()}" value="${esc(s[k][n])}" data-channel="${k}" data-index="${n}">
          </label>`).join('')}</div>
        </fieldset>`).join('')}
        <div data-error role="status"></div>
        <p class="lb-small">Try changing social attendance from 12 to 20. Can a full turnout from social alone close the gap?</p>
      </section>
      <section class="lb-card" data-results>
        <h3>Progress toward 45 attendees</h3>
        <div data-goal role="status"></div>
        <div data-chart></div>
        <div data-copy></div>
      </section>
      <section class="lb-card">${reflection(s, 'test', 'Propose one test', 'Choose one change, such as reminder timing. Name the channel, what you would change and how you would measure success.', 'For the next workshop, I would test…')}</section>`;
    const fields = all(root, '[data-channel]');
    function refresh() {
      const {totals, rates, error, invalid} = calculate(s);
      const warning = get(root, '[data-error]');
      warning.textContent = error || '';
      warning.className = error ? 'lb-notice' : '';
      fields.forEach((el, i) => el.setAttribute('aria-invalid', String(invalid.includes(i))));
      get(root, '[data-results]').hidden = !!error;
      if (error) return;

      const [visitors, registered, attended] = totals;
      const remaining = Math.max(0, goal - attended);
      const seatsUsed = percentage(attended, seatCount);
      get(root, '[data-goal]').innerHTML = `
        <div class="lb-notice${remaining ? '' : ' lb-good'}">
          <strong>${attended} attended.</strong> ${remaining ? `${remaining} more needed to reach the goal.` : 'Attendance goal met.'}
          ${pct(seatsUsed)} of the 60 seats were filled.
        </div>
        <p>Across both channels, ${registered} of ${visitors} visitors signed up. ${attended} of those ${registered} attended.</p>`;
      get(root, '[data-chart]').innerHTML = `
        <div class="lb-pair lb-charts">
          ${['Sign-up rate', 'Attendance rate'].map((title, i) => `<div>
            <h3>${title}</h3>
            <p class="lb-small">${i === 0 ? 'Sign-ups ÷ visitors' : 'Attendees ÷ sign-ups'}</p>
            ${names.map((name, j) => `
              <div class="lb-row lb-chart-label"><span>${name}</span><strong>${pct(rates[j][i])}</strong></div>
              ${bar(rates[j][i], j)}`).join('')}
            <div class="lb-row lb-total"><span>Combined</span><strong>${pct(rates[2][i])}</strong></div>
          </div>`).join('')}
        </div>
        ${rates.some(pair => pair.includes(null)) ? '<p class="lb-small">N/A means there were no visitors or sign-ups to divide by.</p>' : ''}`;
      copyData(get(root, '[data-copy]'), 'Use these counts in a prompt', [
        ['Channel', ...counts], ...channels.map((key, i) => [names[i], ...s[key]])
      ].map(row => row.join('\t')).join('\n'));
    }
    fields.forEach(el => el.oninput = () => {
      s[el.dataset.channel][Number(el.dataset.index)] = el.value;
      refresh(); save();
    });
    get(root, '[data-reset]').onclick = () => {
      fields.forEach(el => {
        const {channel, index} = el.dataset;
        el.value = s[channel][index] = example[channel][index];
      });
      refresh(); save();
    };
    refresh();
  }

  window.renderLab = function(root, id, state, save) {
    root.classList.add('lab');
    if (id === 'flights') flightLab(root, state, save);
    else if (id === 'project') projectLab(root, state, save);
    else if (id === 'campaign') campaignLab(root, state, save);
    else throw new Error('Unknown practice exercise');
    all(root, '[data-note]').forEach(el => el.oninput = () => {
      state[el.dataset.note] = el.value;
      save();
    });
  };
})();
