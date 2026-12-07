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

  const link = (view, label, className = 'subtle-button') => `<button type="button" class="${className}" data-action="open" data-view="${view}">${label}</button>`;
  const control = (id, label, attributes = '') => `<button type="button" class="subtle-button" data-wedding="${id}" ${attributes}>${label}</button>`;
  function savedNotes() {
    if (!root.isSecureContext || !root.WeddingQuestNotes) return '';
    const dates = root.WeddingQuestNotes.savedDates();
    if (!dates.length) return '';
    const options = dates.map(day => `<option value="${day}">${new Date(day+'T12:00:00Z').toLocaleDateString('en-AU',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}</option>`).join('');
    return `<details class="detail wedding-note"><summary>Saved wedding notes</summary>
      <form class="wedding-note-form" autocomplete="off">
        <label>Note date<select name="date">${options}</select></label>
        <label>Passphrase <input name="phrase" type="password" required minlength="12" maxlength="200" autocomplete="off"></label>
        <button type="submit" class="subtle-button">Unlock note</button>
        <label>Saved note<textarea name="note" rows="3" readonly></textarea></label>
        <p class="small" role="status"></p>
      </form></details>`;
  }

  async function submitNote(event) {
    const form = event.target;
    if (!form.matches('.wedding-note-form')) return;
    event.preventDefault();
    const buttons = [...form.querySelectorAll('button')];
    if (buttons.some(button => button.disabled)) return;
    const { date, phrase, note } = form.elements;
    const secret = phrase.value;
    const status = form.querySelector('[role="status"]');
    phrase.value = note.value = '';
    date.disabled = true;
    buttons.forEach(button => button.disabled = true);
    try {
      const result = await root.WeddingQuestNotes.edit(date.value, secret, 'open');
      if (!form.closest('details:not([open])')) note.value = result.note;
      status.textContent = result.status;
    } catch (error) {
      status.textContent = error.message;
    } finally {
      date.disabled = false;
      buttons.forEach(button => button.disabled = false);
    }
  }

  document.addEventListener('submit', submitNote);
  document.addEventListener('change', event => {
    if (!event.target.matches('.wedding-note-form select[name="date"]')) return;
    const form = event.target.form;
    form.elements.phrase.value = form.elements.note.value = '';
    form.querySelector('[role="status"]').textContent = '';
  });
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

  function recommendationFor(next, joining, camp) {
    const action = joining ? control('join', 'Join Wedding Ready') : next ? (next.recovery ? control('recovery', 'Choose recovery', 'data-value="true"') :
      next.report ? control(escape(next.report.key), escape(next.report.label), 'data-value="true"') :
      next.view ? link(escape(next.view), escape(next.label)) : '') : '';
    const headingId = joining ? 'wedding-join-heading' : 'wedding-next-heading';
    return next || joining ? `<section class="wedding-next" aria-labelledby="${headingId}"${next?.report?.day ? ` data-day="${escape(next.report.day)}"` : ''}>
      <div class="wedding-brief">
        <div><p class="wedding-quest-label">${joining ? 'Your first quest' : camp ? 'Today’s support' : 'Today’s quest'}</p>
        <h3 id="${headingId}" tabindex="-1">${escape(next?.title || next?.label || 'Ready when you are')}</h3>
        ${next?.copy ? `<p class="wedding-quest-copy">${escape(next.copy)}</p>` : ''}</div>
        ${next?.artwork || ''}
      </div>
      ${next?.cooking && !joining ? `<div class="wedding-first-step">
      <p>${escape(next.cooking.ingredients)}</p>
      ${next.cooking.firstStep ? `<p><strong>Start</strong> · ${escape(next.cooking.firstStep)}</p>` : ''}
      ${next.cooking.swap ? `<p><strong>Swap</strong> · ${escape(next.cooking.swap)}</p>` : ''}</div>` : ''}
      ${next?.canSkipSleep ? `<div class="wedding-sleep-actions">${action}<button class="wedding-sleep-skip" type="button"
        data-wedding-sleep-skip>Continue with today</button></div>` : action}
      </section>` : '<p class="small">You’re all set for now.</p>';
  }

  function campSupport(next) {
    return '<div class="camp-support">' + recommendationFor(next, false, true) + '</div>';
  }

  function render({ quest, day, summaries, chapterAwards, details, next, lighter, canGoLighter, xp, dayPlan, arrival, feedback, bedtimeCue, actionTotal, camp }) {
    const active = Q.seasonal(day);
    const ended = day > Q.END;
    const available = !ended || quest;
    if (!available) return '';
    const progress = quest || Q.fresh();
    const joining = active && !progress.joined;
    const header = (title, line) => `<header class="wedding-heading">
      <div><h2 id="wedding-heading" tabindex="-1">${title}</h2><p class="small">${line}</p></div>
      ${progress.joined && (active || ended && progress.habits) ? `<span class="wedding-level">Level ${xp.level}<small>${xp.towards}/100 XP</small></span>` : ''}
      </header>`;
    const section = inner => `<section class="lut-card wedding-quest" aria-labelledby="wedding-heading" data-day="${day}">${inner}</section>`;
    const recommendation = recommendationFor(next, joining, camp);
    const lighterControl = canGoLighter ? `<button type="button" class="wedding-lighter" data-wedding-lighter aria-pressed="${lighter}">${lighter?'Usual quest':'Lighter quest'}</button>` : '';
    const overview = dayPlan.length ? `<details class="wedding-day-plan" data-wedding-detail="day-plan"${details.has('day-plan') ? ' open' : ''}>
      <summary>Day ahead</summary>
      ${arrival ? `<p class="small">First opened ${escape(arrival)}</p>` : ''}
      <dl>${dayPlan.map(([title, description])=>`<dt>${escape(title)}</dt><dd>${escape(description)}</dd>`).join('')}</dl>
      ${ended ? `<div class="wedding-day-links">${link('wedding-wind-down', 'Bedtime plan and sleep report', 'wedding-settings-link')}</div>` : ''}</details>` : '';
    if (!ended && (!active || !progress.joined)) {
      return section(header('Wedding Ready', active
        ? `${Q.daysLeft(day)} days left · Four chapters to the wedding`
        : '6 December–1 January · Four chapters to the wedding') +
        (active ? recommendation + overview : progress.joined
          ? '<p class="small">You’re in. Check back on 6 December.</p>' : control('join', 'Join Wedding Ready')));
    }
    const earned = summaries.every(c => c.count >= c.target);
    const chapter = summaries.find(c => day >= c.start && day <= c.end);
    const chapterSummary = chapter ? `<span class="wedding-chapter-progress">
      <span><strong>${chapter.name}</strong><span>${chapter.count >= chapter.target ? 'Cleared' : `${chapter.count} of ${chapter.target} days`}</span></span>
      <progress max="${chapter.target}" value="${Math.min(chapter.count, chapter.target)}" aria-label="${chapter.name} chapter progress"></progress>
    </span>` : 'Wedding Ready archive';
    const todayStatus = active ? `<p class="small wedding-today-count">${actionTotal >= 4 ? 'Today secured' : `${actionTotal} of 4 actions today`}</p>` : '';
    const archive = `<details class="wedding-chapters" data-wedding-detail="chapters"${details.has('chapters') ? ' open' : ''}>
      <summary>${chapterSummary}</summary>
      ${camp ? todayStatus : ''}
      <div class="wedding-achievement"><img src="assets/companion/happy.webp" alt="" width="52" height="52">
      <p><strong>${earned ? 'Consistency achievement earned' : 'Consistency achievement'}</strong><br>
      <span class="small">Any four activities earn a chapter day. Morning care, a cooked meal, movement or recovery, evening care, sleep targets, career focus and wedding prep all count.</span></p></div>
      <p class="small">Clear a chapter to earn ${Q.CHAPTER_XP} XP.</p>
      <ol>${summaries.map(c => `<li><span><strong>${c.name}</strong><br><small>${c.label}</small></span>
        <span>${c.count} / ${c.target} days${chapterAwards.includes(c.start) ? `<br><small>+${Q.CHAPTER_XP} XP earned</small>` : ''}</span></li>`).join('')}</ol>${active ? link('wedding-wind-down', 'Bedtime plan and sleep report') : ''}
      ${link('companion-rewards', 'View your rewards')}
      ${active ? control('leave', 'Leave Wedding Ready') : control('habits', progress.habits ? 'Hide guidance' : 'Show guidance',
        `data-value="${!progress.habits}"`)}</details>`;
    const result = feedback ? `<div class="wedding-result${feedback.celebrate ? ' wedding-result-clear' : ''}" role="status" tabindex="-1">
      ${feedback.celebrate ? '<img src="assets/companion/happy.webp" alt="" width="40" height="40">' : ''}
      <div><strong>${escape(feedback.title)}</strong>${feedback.detail ? `<span>${escape(feedback.detail)}</span>` : ''}</div></div>` : '';
    return section(header(active ? 'Wedding Ready' : 'Daily habits', active
      ? `Chapter ${summaries.indexOf(chapter) + 1} of ${summaries.length} · ${Q.daysLeft(day)} day${Q.daysLeft(day) === 1 ? '' : 's'} left`
      : 'Keep the routines that help you.') +
      `<div class="wedding-layout">${(active || progress.habits) ? `<div class="wedding-current">${result}${recommendation}
      ${bedtimeCue ? `<p class="small wedding-bedtime-cue">${escape(bedtimeCue)}</p>` : ''}</div>` : ''}
      <div class="wedding-support"><div class="wedding-footer">${archive}${lighterControl}</div>${camp ? '' : todayStatus}${overview}</div></div>`);

  }

  root.WeddingQuestUI = { render, evidence, savedNotes, campSupport };
})(window);
