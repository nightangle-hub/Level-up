/* Calendar and progress rules shared by Today, validation and tests. */
(function (root, factory) {
  const quest = factory();
  if (typeof module === 'object' && module.exports) module.exports = quest;
  else root.WeddingQuest = quest;
})(globalThis, function () {
  'use strict';
  const START = '2026-12-06';
  const END = '2027-01-01';
  const CHAPTERS = [
    { name: 'Foundation', start: START, end: '2026-12-12', label: '6–12 Dec', target: 4 },
    { name: 'Momentum', start: '2026-12-13', end: '2026-12-19', label: '13–19 Dec', target: 4 },
    { name: 'Refinement', start: '2026-12-20', end: '2026-12-26', label: '20–26 Dec', target: 4 },
    { name: 'Final preparation', start: '2026-12-27', end: END, label: '27 Dec–1 Jan', target: 3 }
  ];
  const KEYS = ['morning', 'meals', 'move', 'evening', 'sleep', 'focus', 'prep'];
  const MARKS = KEYS.filter(key => key !== 'move').concat('recovery');
  const FOCUS = [10, 20, 30, 45];
  const CUTOFF = [15, 30, 45, 60];
  const TASKS = ['Confirm one detail', 'Review the checklist', 'Prepare one item', 'Send one reminder', 'Check a booking'];
  const ordinal = day => Date.parse(day + 'T00:00:00Z') / 86400000;
  const isDate = day => /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(ordinal(day))
    && new Date(ordinal(day) * 86400000).toISOString().slice(0, 10) === day;
  const seasonal = day => day >= START && day <= END;
  const object = value => value && typeof value === 'object' && !Array.isArray(value);
  const only = (value, names) => object(value) && Object.keys(value).every(key => names.includes(key));
  const archiveValid = value => Array.isArray(value) && value.length === CHAPTERS.length
    && Array.from(value).every((n, i) => Number.isInteger(n) && n >= 0 &&
      n <= ordinal(CHAPTERS[i].end) - ordinal(CHAPTERS[i].start) + 1);

  function validate(quest) {
    if (quest === undefined) return;
    if (!only(quest, ['joined', 'habits', 'focus', 'cutoff', 'days', 'archive']) ||
        typeof quest.joined !== 'boolean' || typeof quest.habits !== 'boolean' ||
        !FOCUS.includes(quest.focus) || (quest.cutoff !== undefined && !CUTOFF.includes(quest.cutoff)) || !object(quest.days) || Object.keys(quest.days).length > 10000 ||
        (quest.archive !== undefined && !archiveValid(quest.archive))) throw Error('Invalid Wedding Ready progress');
    for (const [day, record] of Object.entries(quest.days)) {
      if (!isDate(day) || day < START || !only(record, [...MARKS, 'task']) ||
          MARKS.some(key => Object.hasOwn(record, key) && record[key] !== true) ||
          (record.task !== undefined && (!Number.isInteger(record.task) || !TASKS[record.task])) ||
          (!seasonal(day) && (record.prep || record.task !== undefined))) throw Error('Invalid Wedding Ready day');
    }
  }

  function fresh() {
    return { joined: false, habits: true, focus: 30, cutoff: 30, days: {} };
  }

  function editDay(quest, day, key, value) {
    if (!isDate(day) || day < START || ![...MARKS, 'task'].includes(key) ||
        ((key === 'prep' || key === 'task') && !seasonal(day))) return;
    const entry = quest.days[day] ??= {};
    if (seasonal(day)) delete quest.archive;
    if (key === 'task' && Number.isInteger(value) && TASKS[value]) {
      if (value !== (entry.task ?? 0)) delete entry.prep;
      entry.task = value;
    }
    else if (MARKS.includes(key) && value === true) entry[key] = true;
    else delete entry[key];
    if (!Object.keys(entry).length) delete quest.days[day];
  }

  function actions(quest, day, evidence) {
    const record = quest.days[day] || {};
    return {
      ...record,
      meals: !!(record.meals || evidence.meals?.has(day)),
      morning: !!(record.morning || evidence.morning?.has(day)),
      evening: !!(record.evening || evidence.evening?.has(day)),
      move: !!(record.recovery || evidence.move?.has(day))
    };
  }

  function chapters(quest, today, evidence) {
    return CHAPTERS.map((chapter, i) => {
      let count = today > END ? quest.archive?.[i] : undefined;
      if (count === undefined) {
        count = 0;
        for (let n = ordinal(chapter.start); n <= ordinal(chapter.end); n++) {
          const day = new Date(n * 86400000).toISOString().slice(0, 10);
          if (day > today) break;
          const done = actions(quest, day, evidence);
          if (KEYS.filter(key => done[key]).length >= 4) count++;
        }
      }
      return { ...chapter, count };
    });
  }

  return { START, END, KEYS, FOCUS, CUTOFF, TASKS, isDate, seasonal, validate, fresh, editDay, actions, chapters,
    daysLeft: day => Math.max(0, ordinal(END) - ordinal(day) + 1) };
});
