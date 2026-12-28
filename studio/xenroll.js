import { createProgress } from '../shared/xen/progress.js';
import { createStore } from '../shared/xen/store.js';
import { PRESETS } from '../shared/xen/scale.js';
import { checkSummary } from '../shared/xen/project.js?v=xenroll';
import { assess, labConfig } from '../shared/xen/lesson-roll.js';

const $ = id => document.getElementById(id);
const lesson = 'just-intonation', params = new URLSearchParams(location.search);
const id = params.get('task') || 'ji-lab', lab = id === 'ji-lab', chord = id === 'ji-chord', harmony = id === 'ji-harmony';
const progress = createProgress(), frame = $('roll');
const pendingKey = 'nv:handoff:pending';

function download(text) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  link.download = id + '.xenstudio.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

function failure(error) {
  $('score').textContent = 'XenStudio could not open.';
  $('message').textContent = error.message;
  $('fallback').href = 'index.html?lesson=just-intonation&classic=1' + (lab ? '' : '&task=' + encodeURIComponent(id));
  $('fallback').hidden = false;
  frame.hidden = true;
}

async function start() {
  const response = await fetch('../lessons/just-intonation.json');
  const items = (await response.json()).sections.exercises.items.filter(item => item.task);
  const task = items.find(item => item.task === id);
  if (!lab && task?.studio?.view !== 'roll') throw Error('Choose a writing exercise in the lesson.');
  const scale = createStore().loadScale(progress.tasks(lesson)['ji-scale']?.scaleId);
  const incoming = lab && localStorage.getItem(pendingKey);
  const pending = incoming || (lab && sessionStorage.getItem('nv:xenroll:lab-source'));
  const config = pending ? labConfig(JSON.parse(pending)) : {
    tuning: scale?.tuning || { referenceHz: 220, equave: '2/1', scale: PRESETS[0].scale },
    tempo: 90, bars: task?.studio.bars || 4,
  };
  const { tuning } = config;
  const key = 'nv:xenroll:' + id + ':' + tuning.referenceHz + ':' + tuning.scale.join(',');
  if (!lab) config.saved = localStorage.getItem(key);
  const name = pending ? 'Lab scale' : scale?.name || PRESETS[0].name;
  const info = name + ' · ' + tuning.referenceHz + ' Hz · ' + config.bars + ' bars';
  $('title').textContent = lab ? 'JI lab' : harmony ? 'JI harmony' : chord ? 'JI chord' : 'JI melody';
  document.title = (task?.title || 'Just Intonation lab') + ' · XenStudio';
  $('details').textContent = info;
  $('action').textContent = harmony ? 'Save harmony' : chord ? 'Save chord' : lab ? 'Export project' : 'Export melody';
  if (lab) {
    $('back').href = $('back').href.replace('section=exercises', 'section=lab');
    $('score').textContent = tuning.scale.length + " degrees from the lab";
    if (tuning.scale.some(text => text.endsWith('c'))) {
      $('message').textContent = 'Free pitches keep their frequency. Only exact ratios have snap lines.';
    }
  }
  $('instructions').textContent = (task ? task.point + ' · ' + task.body : 'Draw notes on the pitch lines of your lab scale.') +
    ' ' + info + ' · ' + tuning.scale.join('  ') + '. Drag across a pitch line to draw a note.' +
    (lab ? '' : ' Only notes on the original track that start on this scale count.');
  $('help').onclick = () => {
    $('instructions').hidden = !$('instructions').hidden;
    $('help').setAttribute('aria-expanded', String(!$('instructions').hidden));
  };

  let result, roll;
  function notes(events) {
    const s = assess(tuning, events, chord || harmony), c = task.criteria;
    result = checkSummary(s, c);
    $('score').dataset.ready = result.done;
    const count = (n, target) => n >= target ? n + ' ✓' : n + ' of ' + target;
    $('score').textContent = harmony
      ? count(s.sonorities, c.minSonorities) + ' different combinations'
      : chord
      ? count(s.chord.length, c.minChord) + ' together · ' + (s.chord.join('  ') || 'Stack notes')
      : count(s.melodyNotes, c.minMelodyNotes) + ' notes · ' + count(s.melodyIntervals, c.minMelodyIntervals) + ' pitches';
    $('message').textContent = '';
    $('next').hidden = true;
  }

  function save(wav = false) {
    try {
      roll.save(text => {
        if (!wav && !chord && !harmony) download(text);
        if (!lab) localStorage.setItem(key, text);
      });
      if (lab) { $('message').textContent = 'Project exported.'; return; }
      if (!result.done) { $('message').textContent = 'Draft saved. ' + result.missing[0]; return; }
      const entry = { done: true, at: new Date().toISOString(), projectId: key };
      if (!progress.setTask(lesson, id, entry)) throw Error('Could not save lesson progress.');
      const complete = progress.allDone(lesson, items.map(item => item.task));
      if (complete && !progress.complete(lesson)) throw Error('Could not update the concept map.');
      $('message').textContent = complete ? 'Just Intonation complete.' : 'Exercise complete.';
      const next = items[items.indexOf(task) + 1];
      $('next').textContent = next ? 'Next · ' + next.point + ' →' : 'Exercises';
      $('next').href = next ? 'xenroll.html?lesson=just-intonation&task=' + next.task : $('back').href;
      $('next').hidden = false;
    } catch (error) { $('message').textContent = 'Could not save here. ' + error.message; }
  }

  frame.onload = () => {
    try {
      const open = frame.contentWindow.openXenStudioLesson ?? frame.contentWindow.openXenRollLesson;
      if (!open) throw Error('Reload the lesson to get the current workstation.');
      roll = open(JSON.stringify(config), {
        notes, focus: active => { document.querySelector('header').hidden = active; },
        drone: active => $('drone').setAttribute('aria-pressed', String(active)),
        wav: () => { if (id === 'ji-melody') save(true); },
      });
      if (incoming && localStorage.getItem(pendingKey) === incoming) {
        try {
          sessionStorage.setItem('nv:xenroll:lab-source', incoming);
          localStorage.removeItem(pendingKey);
        } catch { /* Leave the handoff intact when storage is full. */ }
      }
      $('drone').disabled = $('action').disabled = false;
      $('drone').onclick = () => roll.drone();
      $('action').onclick = () => save();
    } catch (error) { failure(error); }
  };
  // Reuse XenStudio’s polyphonic editor. Each task has its own draft and progress key.
  frame.src = '/XenStudio/?xen-lesson=' + (harmony ? 'ji-chord' : id);
}
start().catch(failure);
