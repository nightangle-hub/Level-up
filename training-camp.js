(function campModule(root) {
  'use strict';

  const target = 3;

  function completedDays(logs, routines, start, today) {
    const setsByDay = new Map();
    for (const log of logs) {
      const moves = Object.hasOwn(routines, log.homeRoutine) && routines[log.homeRoutine].moves;
      if (!moves || log.voided || log.kind !== 'set' || log.date < start || log.date > today) continue;
      const key = `${log.date}/${log.homeRoutine}`;
      if (!setsByDay.has(key)) setsByDay.set(key, { date: log.date, moves, sets: new Set() });
      setsByDay.get(key).sets.add(log.exercise);
    }
    return [...new Set([...setsByDay.values()].filter(({ moves, sets }) =>
      moves.every(([exercise]) => sets.has(exercise))
    ).map(({ date }) => date))].sort();
  }

  const escape = value => String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);

  function button(label, view, primary = false) {
    return `<button type="button" class="${primary ? 'camp-primary' : 'camp-link'}" data-action="open" data-view="${escape(view)}">${escape(label)}</button>`;
  }

  function hero({ count, earned, status, title, copy, view, label, canLighten, canReturn }) {
    return `<section class="training-camp" data-camp-state="${escape(status)}" aria-labelledby="camp-title">
      <div class="camp-scene" aria-hidden="true"><i class="camp-sun"${earned ? ' lang="ko">새벽' : '>'}</i><i class="camp-ridge"></i><img src="assets/companion/${earned ? 'happy' : 'awake'}.webp" alt="" width="92" height="92"></div>
      <div class="camp-content">
        <p class="camp-kicker"><span>TRAINING CAMP</span><span lang="ko">연습실</span></p>
        <h1 id="camp-title" tabindex="-1">${escape(title)}</h1>
        <p class="camp-copy">${escape(copy)}</p>
        <div class="camp-progress">
          <div><strong>Foundation</strong><span>${count} / ${target} sessions</span></div>
          <progress max="${target}" value="${count}" aria-label="Foundation chapter sessions"></progress>
          <p>${earned ? '<span lang="ko">새벽</span> · Dawn Mark earned' : 'Next unlock · Dawn Mark'}</p>
        </div>
        <div class="camp-actions">${view ? button(label, view, true) : ''}
          ${canLighten || canReturn ? `<button class="camp-link" type="button" data-camp-lighter>${canReturn ? 'Usual session' : 'Go lighter'}</button>` : ''}
          ${view !== 'training-camp-journey' ? button('Journey', 'training-camp-journey') : ''}</div>
      </div>
    </section>`;
  }

  function journey({ count, earned }) {
    return `<section class="detail camp-journey" aria-labelledby="camp-chapter">
      <div class="camp-medal${earned ? ' camp-medal-earned' : ''}" aria-hidden="true" lang="ko">새벽</div>
      <div><h2 id="camp-chapter">Dawn Mark</h2><p><strong>${earned ? 'Earned · Foundation cleared' : `${count} / ${target} sessions`}</strong></p></div>
      <p>The practice room light comes on one session at a time. Finish Home A or Home B on three different days to earn this mark.</p>
      <p>Log one set of each exercise in the same home session. The routine’s starter reps count. Recovery and individual sets keep their usual records and rewards.</p>
    </section>`;
  }

  root.RaiKibaTrainingCamp = { target, completedDays, hero, journey };
})(window);
