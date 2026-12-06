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
    const meals = new Set((state.cookedMeals || []).map(meal => meal.date));
    return { move, morning, evening, meals };
  }

  const link = (view, label) => `<button type="button" class="subtle-button" data-action="open" data-view="${view}">${label}</button>`;
  const control = (id, label, attributes = '') => `<button type="button" class="subtle-button" data-wedding="${id}" ${attributes}>${label}</button>`;
  function noteForm(day) {
    if (!root.isSecureContext || !root.WeddingQuestNotes) return '';
    const date = `<label>Event date <input name="date" type="date" min="${Q.START}" max="${Q.END}" value="${day}" required></label>`;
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

  function render({ quest, day, records, details, next, lighter, canGoLighter }) {
    const active = Q.seasonal(day);
    const ended = day > Q.END;
    const available = !ended || quest;
    if (!available) return '';
    const progress = quest || Q.fresh();
    const header = (title, line) => `<h2 id="wedding-heading">${title}</h2><p class="small">${line}</p>`;
    const section = inner => `<section class="lut-card wedding-quest" aria-labelledby="wedding-heading" data-day="${day}">${inner}</section>`;
    const steps = items => items.map(text => `<p class="small">${escape(text)}</p>`).join('');
    const recommendation = next ? `<div class="wedding-next">${active ? '<h3>Today’s quest</h3>' : ''}
      ${next.artwork || ''}${next.title ? `<h4>${escape(next.title)}</h4>` : ''}
      ${next.copy ? `<p class="small">${escape(next.copy)}</p>` : ''}
      ${next.ingredients?.length ? `<p class="wedding-ingredients">${next.ingredients.map(escape).join(' · ')}</p>` : ''}
      ${next.shortage ? `<p class="small">${escape(next.shortage)}</p>` : ''}
      ${next.pantryNote ? `<p class="small">${escape(next.pantryNote)}</p>` : ''}
      ${next.firstStep ? `<p class="small"><strong>Start here</strong> · ${escape(next.firstStep)}</p>` : ''}
      ${next.steps ? steps(next.steps) : ''}
      ${next.recovery ? control('recovery', 'Choose recovery', 'data-value="true"') :
        next.report ? control(escape(next.report.key), escape(next.report.label), 'data-value="true"') : link(escape(next.view), escape(next.label))}
      ${next.extra ? `<details><summary>${escape(next.extra.label)}</summary>${steps(next.extra.steps)}</details>` : ''}
      ${canGoLighter ? `<button type="button" class="wedding-lighter" data-wedding-lighter aria-pressed="${lighter}">${lighter?'Show my usual quest':'Show a lighter quest'}</button>` : ''}
      </div>` : '<p class="small">You’re all set for now. Take the rest of the day at your own pace.</p>';
    if (!ended && (!active || !progress.joined)) {
      return section(header('Wedding Ready', active
        ? `${Q.daysLeft(day)} days left · Four chapters to the wedding`
        : '6 December–1 January · Four chapters to the wedding') +
        (active ? recommendation : '') + (progress.joined ? '<p class="small">You’re in. Check back on 6 December.</p>' : control('join', 'Join quest')));
    }
    const summaries = Q.chapters(progress, day, records);
    const earned = summaries.every(c => c.count >= c.target);
    const chapter = summaries.find(c => day >= c.start && day <= c.end);
    const chapterCount = summaries.filter(c => c.count >= c.target).length;
    const chapterProgress = chapter ? `<div class="wedding-chapter-progress">
      <div><strong>${chapter.name}</strong><span>${chapter.count}/${chapter.target} days</span></div>
      <progress max="${chapter.target}" value="${Math.min(chapter.count, chapter.target)}" aria-label="${chapter.name} chapter progress"></progress>
      <p class="small">${earned ? 'Wedding Ready achievement earned.' :
        chapterCount + '/4 chapters cleared · Clear all four to earn the Wedding Ready achievement.'}</p>
    </div>` : '';
    const archive = `<details class="wedding-chapters" data-wedding-detail="chapters"${details.has('chapters') ? ' open' : ''}>
      <summary>${ended ? 'Wedding Ready archive' : 'Chapters and achievement'}</summary>
      <div class="wedding-achievement"><img src="assets/companion/happy.webp" alt="" width="52" height="52">
      <p><strong>${earned ? 'Consistency achievement earned' : 'Consistency achievement'}</strong><br>
      <span class="small">A day counts when four actions are recorded. This includes morning care, a cooked meal, movement or recovery, and evening care. Earlier progress is kept.</span></p></div>
      <ol>${summaries.map(c => `<li><span><strong>${c.name}</strong><br><small>${c.label}</small></span>
        <span>${c.count} / ${c.target} days${c.count >= c.target ? ' ✓' : ''}</span></li>`).join('')}</ol>${active ? link('wedding-wind-down', 'Bedtime plan and sleep report') : ''}
      ${link('companion-rewards', 'View your rewards')}${noteForm(active ? day : '')}
      ${active ? control('leave', 'Leave Wedding Ready') : control('habits', progress.habits ? 'Hide guidance' : 'Show guidance',
        `data-value="${!progress.habits}"`)}</details>`;
    return section(header(active ? 'Wedding Ready' : 'Daily habits', active
      ? `Chapter ${summaries.indexOf(chapter) + 1} of ${summaries.length} · ${Q.daysLeft(day)} day${Q.daysLeft(day) === 1 ? '' : 's'} left`
      : 'Keep the routines that help you.') +
      ((active || progress.habits) ? recommendation : '') + chapterProgress + archive);

  }

  root.WeddingQuestUI = { render, evidence };
})(window);
