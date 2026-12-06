/* Calendar and progress rules shared by Today, validation and tests. */
(function (root, factory) {
  const quest = factory();
  if (typeof module === 'object' && module.exports) module.exports = quest;
  else root.WeddingQuest = quest;
})(globalThis, function () {
  'use strict';
  const START = '2026-12-06';
  const END = '2027-01-01';
  const CHAPTER_XP = 25;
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

  function actionCount(done) {
    return KEYS.filter(key => done[key]).length;
  }

  function reportSleep(quest, day, reported, evidence) {
    const archived = quest.archive;
    const index = archived ? CHAPTERS.findIndex(chapter => day >= chapter.start && day <= chapter.end) : -1;
    if (index < 0) return editDay(quest, day, 'sleep', reported);
    const counted = actionCount(actions(quest, day, evidence)) >= 4;
    editDay(quest, day, 'sleep', reported);
    const nowCounts = actionCount(actions(quest, day, evidence)) >= 4;
    const { start, end } = CHAPTERS[index];
    const updated = archived[index] + Number(nowCounts) - Number(counted);
    quest.archive = archived.map((count, i) =>
      i === index ? Math.max(0, Math.min(ordinal(end) - ordinal(start) + 1, updated)) : count);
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
          if (actionCount(done) >= 4) count++;
        }
      }
      return { ...chapter, count };
    });
  }

  function validChapterAwards(awards) {
    return Array.isArray(awards) && new Set(awards).size === awards.length &&
      Array.from(awards).every(start => CHAPTERS.some(chapter => chapter.start === start));
  }

  function chapterXP(awards) {
    return Array.isArray(awards) ? CHAPTERS.filter(chapter => awards.includes(chapter.start)).length * CHAPTER_XP : 0;
  }

  function sleepTarget(day, plan) {
    if (!plan || !isDate(day) || !isDate(plan.start) || day < plan.start ||
        !Number.isInteger(plan.bedtime) || plan.bedtime < 0 || plan.bedtime >= 1440 ||
        ![420, 450, 480, 510, 540].includes(plan.duration)) return null;
    const phase = Math.floor((ordinal(day) - ordinal(plan.start)) / 3);
    // A clock time before noon is after midnight. Keep an already-earlier bedtime.
    const bed = plan.bedtime < 720 ? Math.max(0, plan.bedtime - phase * 30) : plan.bedtime;
    return { bed, gaming: (bed + 1380) % 1440, wake: (bed + plan.duration) % 1440 };
  }

  function questOrder(minute, target, previousTarget, scheduled = true) {
    // A daytime bedtime can also have its wake-up before midnight that same day.
    const wake = previousTarget
      ? (previousTarget.bed < 720 || previousTarget.wake < previousTarget.bed ? previousTarget.wake : 0)
      : 360;
    if (minute < wake) return ['rest'];
    const gaming = target?.gaming;
    // Cutoffs before noon belong to the next calendar morning.
    if (gaming >= 720 && minute >= gaming) return ['sleep'];
    if (minute >= 1200) return ['evening', 'sleep'];
    if (minute >= 1140) return ['evening'];
    if (minute >= 1020) return ['meals'];
    const work = scheduled ? ['focus', 'prep'] : [];
    if (minute >= 900) return [...work, 'move'];
    if (minute >= 660) return ['move', ...work];
    return ['morning', 'move', ...work];
  }

  const career = [
    'Write one SQL JOIN query and check the results against a small dataset.',
    'Tailor one résumé bullet to a job you would genuinely apply for.',
    'Draft one interview answer using a situation, action and result.',
    'Write one SQL GROUP BY query and check that the totals match.',
    'Shortlist one relevant role and make a start on its application.',
    'Practise a 60-second introduction aloud and improve one sentence.',
    'Find and fix one SQL query error, then explain why the fix works.'
  ];
  const preparation = [
    'Confirm the arrival time with one supplier or check it against your booking.',
    'Lay out your shoes and accessories together and decide what goes in the event bag.',
    'Write down the one photo you most want and add it to your photographer’s brief.',
    'Check one guest or supplier contact number and save the correct details.',
    'Try on your shoes and check whether you need a comfortable backup pair.',
    'Check the travel time to the venue and record when you need to leave.',
    'Pick one person to contact in case a practical issue comes up on the day.',
    'Lay out the products for your chosen look and check that you have enough.'
  ];
  function careerAssignment(day) {
    if (!isDate(day) || day < START) return null;
    return career[(ordinal(day) - ordinal(START)) % career.length];
  }
  function assignments(day) {
    if (!seasonal(day) || !isDate(day)) return null;
    const offset = ordinal(day) - ordinal(START);
    return { focus: careerAssignment(day), prep: preparation[offset % preparation.length] };
  }

  return { START, END, CHAPTER_XP, KEYS, FOCUS, CUTOFF, TASKS, isDate, seasonal, validate, fresh, editDay, actions, actionCount, reportSleep, chapters, validChapterAwards, chapterXP, sleepTarget, questOrder, assignments, careerAssignment,
    daysLeft: day => Math.max(0, ordinal(END) - ordinal(day) + 1) };
});
