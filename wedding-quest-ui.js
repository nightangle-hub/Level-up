(function (root) {
  'use strict';
  const Q = root.WeddingQuest;

  function evidence(state, care, appearance, rehabIds) {
    const move = new Set(care.filter(entry => entry.kind === 'walk').map(entry => entry.date));
    for (const log of state.trainingLogs || []) {
      if (log && !log.voided && ['session', 'set', 'cardio'].includes(log.kind)) move.add(log.date);
    }
    for (const [day, log] of Object.entries(state.physioPlan?.log || {})) {
      if (rehabIds.every(id => log.done?.includes(id))) move.add(day);
    }
    const morning = new Set();
    const evening = new Set();
    for (const [day, steps] of Object.entries(appearance?.days || {})) {
      if (steps['am-cleanse'] && steps['am-moisturise'] && steps['am-spf']) morning.add(day);
      if (steps['pm-foam-cleanse'] && (steps['pm-moisturise'] || steps['pm-sleeping-mask'])) evening.add(day);
    }
    return { move, morning, evening };
  }

  const link = (view, label) => `<button type="button" class="subtle-button" data-action="open" data-view="${view}">${label}</button>`;
  const control = (id, label, attributes = '') => `<button type="button" class="subtle-button" data-wedding="${id}" ${attributes}>${label}</button>`;
  function noteForm(day) {
    if (!root.isSecureContext || !root.WeddingQuestNotes) return '';
    const date = day ? `<input type="hidden" name="date" value="${day}">` :
      `<label>Event date <input name="date" type="date" min="${Q.START}" max="${Q.END}" required></label>`;
    return `<details class="wedding-note"><summary>Private task note</summary>
      <form class="wedding-note-form" autocomplete="off">${date}
        <p class="small">Encrypted on this device. Keep your passphrase to reopen the note. Notes stay outside sync and exports.</p>
        <label>Passphrase <input name="phrase" type="password" required minlength="12" maxlength="200" autocomplete="off"></label>
        <label>Task detail <textarea name="note" maxlength="500" rows="2"></textarea></label>
        <div class="wedding-tools">
          <button type="submit" class="subtle-button" value="open">Open note</button>
          <button type="submit" class="subtle-button" value="save">Save note</button>
          <button type="submit" class="subtle-button" value="delete">Delete note</button>
        </div><p class="small" role="status"></p>
      </form></details>`;
  }

  async function submitNote(event) {
    const form = event.target;
    if (!form.matches('.wedding-note-form')) return;
    event.preventDefault();
    const buttons = [...form.querySelectorAll('button')];
    if (buttons.some(button => button.disabled)) return;
    const operation = event.submitter?.value || 'open';
    const { date, phrase, note } = form.elements;
    const secret = phrase.value;
    const status = form.querySelector('[role="status"]');
    phrase.value = '';
    buttons.forEach(button => button.disabled = true);
    try {
      const result = await root.WeddingQuestNotes.edit(date.value, secret, operation, note.value);
      if (!form.closest('details:not([open])')) note.value = result.note;
      status.textContent = result.status;
    } catch (error) {
      status.textContent = error.message;
    } finally {
      buttons.forEach(button => button.disabled = false);
    }
  }

  document.addEventListener('submit', submitNote);
  document.addEventListener('toggle', event => {
    if (!event.target.matches?.('details') || event.target.open) return;
    for (const form of event.target.querySelectorAll('.wedding-note-form')) {
      form.elements.phrase.value = form.elements.note.value = '';
      form.querySelector('[role="status"]').textContent = '';
    }
  }, true);

  const escape = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  function render({ quest, day, records, details, next }) {
    const active = Q.seasonal(day);
    const ended = day > Q.END;
    const available = !ended || quest;
    if (!available) return '';
    const progress = quest || Q.fresh();
    const header = (title, line) => `<h2 id="wedding-heading">${title}</h2><p class="small">${line}</p>`;
    const section = inner => `<section class="lut-card wedding-quest" aria-labelledby="wedding-heading" data-day="${day}">${inner}</section>`;
    if (!ended && (!active || !progress.joined)) {
      return section(header('Wedding Ready', active
        ? `${Q.daysLeft(day)} days left · An optional daily quest`
        : '6 December–1 January · An optional daily quest') +
        (progress.joined ? '<p class="small">You’re in. Check back on 6 December.</p>' : control('join', 'Join quest')));
    }
    const log = progress.days[day] || {};
    const done = Q.actions(progress, day, records);
    const keys = active ? Q.KEYS : Q.KEYS.slice(0, -1);
    const task = log.task ?? 0;
    const cutoff = progress.cutoff ?? 30;
    const configs = {
      morning: ['Morning care', 'After waking, use gentle skincare and SPF. Follow prescribed care if applicable.', 'appearance-morning'],
      meals: ['Balanced meals', 'Choose satisfying meals with protein, carbs and vegetables. Include fruit, water and snacks as needed.', 'pantry-meals'],
      move: ['Move or recover', 'Walking, accessible movement, prescribed rehab or rest all count.', 'training'],
      evening: ['Evening care', 'Use gentle skincare and leave skin alone when you feel the urge to pick.', 'appearance-evening'],
      sleep: ['Wind down', `Finish essentials before gaming. Stop gaming ${cutoff} minutes before bed and shift sleep times gradually to allow enough rest.`, 'wedding-wind-down'],
      focus: ['Focus time', `Spend ${progress.focus} minutes on personal development.`],
      prep: ['Event preparation', 'Complete one concrete task.']
    };
    const renderedRows = keys.map(key => {
      const [name, hint, view] = configs[key];
      const manual = !!log[key];
      const external = !!done[key] && !manual && !(key === 'move' && log.recovery);
      const usesRoutine = key === 'morning' || key === 'evening';
      const mark = key !== 'move' && !external && (!usesRoutine || manual) ? control(key, manual ? 'Undo' : 'Check',
        `aria-label="${manual ? 'Undo' : 'Check'} ${name}" aria-pressed="${manual}" data-value="${!manual}"`) : '';
      const move = key === 'move' ? `<details data-wedding-detail="move"${details.has('move') ? ' open' : ''}>
        <summary>Movement options</summary>
        <div class="wedding-tools">${link('wedding-home', 'Home session')}${link('training-knee', 'Rehab')}</div></details>` : '';
      const choice = key === 'prep' ? `<label class="small">Choose a task <select data-wedding-choice="task">${Q.TASKS.map((name, i) =>
        `<option value="${i}"${i === task ? ' selected' : ''}>${name}</option>`).join('')}</select></label>` : '';
      return `<li><div><strong>${name}</strong>${done[key] ? '<span class="wedding-done"> · Done</span>' : ''}
        <p class="small">${hint}</p>${choice}${key === 'prep' ? noteForm(day) : ''}${move}</div><div class="wedding-tools">
        ${view ? link(view, key === 'meals' ? 'Meals' : key === 'move' ? 'Train' : key === 'sleep' ? 'Wind-down plan' : 'Routine') : ''}
        ${key === 'move' ? control('recovery', log.recovery ? 'Undo recovery' : 'Choose recovery',
          `aria-pressed="${!!log.recovery}" data-value="${!log.recovery}"`) : ''}${mark}</div></li>`;
    }).join('');
    const summaries = Q.chapters(progress, day, records);
    const earned = summaries.every(c => c.count >= c.target);
    const chapter = summaries.find(c => day >= c.start && day <= c.end);
    const archive = `<details class="wedding-chapters" data-wedding-detail="chapters"${details.has('chapters') ? ' open' : ''}>
      <summary>${ended ? 'Wedding Ready archive' : 'Chapters and achievement'}</summary>
      <div class="wedding-achievement"><img src="assets/companion/happy.webp" alt="" width="52" height="52">
      <p><strong>${earned ? 'Consistency achievement earned' : 'Consistency achievement'}</strong><br>
      <span class="small">A day counts when you finish four actions. Recovery counts as movement. Missed days leave previous credit in place.</span></p></div>
      <ol>${summaries.map(c => `<li><span><strong>${c.name}</strong><br><small>${c.label}</small></span>
        <span>${c.count} / ${c.target} days${c.count >= c.target ? ' ✓' : ''}</span></li>`).join('')}</ol>${ended ? noteForm() : ''}</details>`;
    const complete = keys.filter(key => done[key]).length;
    const options = `<details data-wedding-detail="options"${details.has('options') ? ' open' : ''}><summary>Habit options</summary>
      <label class="small">Focus goal <select data-wedding-choice="focus">${Q.FOCUS.map(n =>
        `<option value="${n}"${n === progress.focus ? ' selected' : ''}>${n} minutes</option>`).join('')}</select></label>
      <label class="small">Gaming cutoff <select data-wedding-choice="cutoff">${Q.CUTOFF.map(n =>
        `<option value="${n}"${n === cutoff ? ' selected' : ''}>${n} minutes before bed</option>`).join('')}</select></label>
      ${active ? control('leave', 'Hide quest') : control('habits', progress.habits ? 'Hide daily habits' : 'Show daily habits',
        `data-value="${!progress.habits}"`)}</details>`;
    const recommendation = next ? `<div class="wedding-next"><p class="small">${escape(next.copy)}</p>
      ${link(escape(next.view), escape(next.label))}</div>` : '<p class="small">You can pick up where you left off whenever you’re ready.</p>';
    return section(header(active ? 'Wedding Ready' : 'Daily habits', active
      ? `${chapter.name} · ${chapter.count} of ${chapter.target} days toward this chapter · ${Q.daysLeft(day)} day${Q.daysLeft(day) === 1 ? '' : 's'} left`
      : 'Keep the routines that help you.') +
      ((active || progress.habits) ? `${recommendation}<div class="wedding-progress"><span>${complete} of ${keys.length} actions today</span>
      <progress value="${complete}" max="${keys.length}" aria-label="Daily actions"></progress></div>
      <details data-wedding-detail="check-ins"${details.has('check-ins') ? ' open' : ''}>
       <summary>Daily check-ins</summary><ul>${renderedRows}</ul></details>` : '') + archive + options);
  }

  root.WeddingQuestUI = { render, evidence };
})(window);
