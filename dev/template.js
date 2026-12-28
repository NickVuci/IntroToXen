(() => {
  const SECTION_ORDER = ["title", "animation", "lab", "exercises", "compose", "qa"];
  const DEFAULT_LESSON_PATH = "lessons/example.json";
  const SVG_NS = "http://www.w3.org/2000/svg";
  const shell = document.getElementById("lessonShell");
  const backArrow = document.getElementById("backArrowTop");
  const dotsNav = document.querySelector(".bottomDots");
  const defaults = {
    title: {
      label: "Title",
      heading: "Untitled lesson",
      body: "",
      startButton: "Start",
      prerequisites: [],
      relatedConcepts: []
    },
    animation: {
      enabled: true,
      label: "Animation",
      file: "",
      word: "",
      durationMs: 7800,
      startButton: "Start",
      nextButton: "Next"
    },
    lab: {
      enabled: true,
      label: "Lab",
      file: "",
      prompt: "",
      ariaLabel: "Interactive lab"
    },
    qa: {
      enabled: true,
      label: "Q&A",
      questionTitle: "Question",
      question: "",
      answerTitle: "Answer",
      answer: "",
      choices: []
    },
    exercises: {
      enabled: true,
      label: "Exercises",
      items: []
    },
    // The studio, embedded for the lesson's "make" exercises. Shown only when a lesson defines it.
    compose: {
      enabled: false,
      label: "Compose",
      file: ""
    }
  };

  // Lesson state for exercises and completion (see shared/xen/progress.js).
  let lessonId = "";
  let progress = null;
  let composeReady = false;
  let pendingForCompose = [];

  let sections = [];
  let navDots = [];
  let current = 0;
  let animationRaf = null;
  let animationStart = 0;
  let animationProgress = 0;
  let animationMuted = false;
  let animationControls = null;

  function asText(value, fallback = "") {
    if (value === undefined || value === null) return fallback;
    return String(value);
  }

  function asPositiveNumber(value, fallback) {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
  }

  function el(tagName, className, textValue) {
    const node = document.createElement(tagName);
    if (className) node.className = className;
    if (textValue !== undefined) node.textContent = asText(textValue);
    return node;
  }

  function appendText(parent, tagName, textValue, className) {
    const node = el(tagName, className, textValue);
    parent.appendChild(node);
    return node;
  }

  function button(label, className) {
    const node = el("button", className, label);
    node.type = "button";
    return node;
  }

  function icon(className, pathData) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", className);
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", pathData);
    svg.appendChild(path);
    return svg;
  }

  function section(type, label, content) {
    const node = el("section", "sectionLayer");
    node.dataset.section = asText(label);
    node.dataset.sectionType = type;
    node.setAttribute("aria-label", label);
    node.tabIndex = -1;
    node.appendChild(content);
    return node;
  }

  function header(label) {
    const node = el("div", "sectionHeader");
    appendText(node, "div", label, "eyebrow sectionLabel");
    return node;
  }

  function stage(content) {
    const node = el("div", "stage");
    const box = el("div", "placeholderBox");
    const controls = el("div", "controls");
    controls.setAttribute("aria-hidden", "true");
    box.appendChild(content);
    node.append(box, controls);
    return node;
  }

  function emptyNote() {
    const node = el("div", "note emptyNote");
    node.setAttribute("aria-hidden", "true");
    return node;
  }

  function objectiveList(objectives) {
    const list = el("fieldset", "objectives");
    appendText(list, "legend", "By the end of this lesson, you’ll be able to");
    for (const [index, objective] of objectives.entries()) {
      const row = el("label");
      const box = el("input");
      box.type = "checkbox";
      row.append(box, el("span", "", objective));
      const point = points[index];
      if (point) {
        const group = el("div", "pointRow");
        group.append(row, cueButton(point), labButton(point));
        list.append(group);
      } else list.appendChild(row);
    }
    return list;
  }

  // The exercise owns its objective, cue, lab setting and review questions.
  let points = [];
  function jump(type) {
    goTo(sections.findIndex(node => node.dataset.sectionType === type));
  }

  function cueButton(point) {
    const watch = button("▷ " + clock(point.cue * 1000), "cue");
    watch.setAttribute("aria-label", "Watch " + point.point + " at " + clock(point.cue * 1000));
    watch.onclick = () => {
      jump("animation");
      setAnimationProgress(point.cue * 1000 / animationControls.durationMs);
      playAnimationFromCurrentPosition();
    };
    return watch;
  }

  function labButton(point) {
    const lab = button("Lab", "cue");
    lab.setAttribute("aria-label", "Explore " + point.point + " in the lab");
    lab.onclick = () => {
      jump("lab");
      const frame = document.querySelector("#section-lab iframe");
      frame.dataset.ratio = point.ratio;
      frame.contentWindow.postMessage({type:"ji-point", ratio:point.ratio}, location.origin);
    };
    return lab;
  }

  function renderReview(config) {
    const questions = points.flatMap(point => point.questions.map(q => ({...q, point})));
    const box = el("div", "qaBox review");
    const pane = section("qa", config.label, box);
    let index = 0, missed = new Set();

    function show(focus = true) {
      box.replaceChildren();
      pane.scrollTop = 0;
      if (index === questions.length) {
        appendText(box, "div", "All questions answered", "eyebrow");
        appendText(box, "h2", (index - missed.size) + " of " + index + " on the first try");
        for (const point of points) {
          const count = [...missed].filter(q => q.point === point).length;
          const row = el("div", "pointRow");
          row.append(el("strong", "", point.point + " · " + (point.questions.length-count) + "/" + point.questions.length),
            cueButton(point), labButton(point));
          box.append(row);
        }
        const restart = button("Try again", "primary");
        restart.onclick = () => { index = 0; missed.clear(); show(); };
        box.append(restart);
      } else {
        const q = questions[index];
        const bar = el("div", "pointRow");
        bar.append(el("strong", "", q.point.point + " · " + (index+1) + " / " + questions.length),
          cueButton(q.point), labButton(q.point));
        const choices = el("div", "qaChoices");
        const feedback = el("p", "qaFeedback");
        feedback.setAttribute("role", "status");
        const advance = button(index+1 === questions.length ? "See results" : "Next question →", "primary");
        advance.hidden = true;
        advance.onclick = () => { index++; show(); };
        q.answers.forEach((answer, i) => {
          const option = button(answer, "qaChoice");
          option.onclick = () => {
            const correct = i === q.correct;
            option.disabled = true;
            option.classList.add(correct ? "correct" : "incorrect");
            if (!correct) missed.add(q);
            feedback.classList.toggle("correct", correct);
            feedback.textContent = (correct ? "Correct. " : "Try again. ") + q.why;
            if (correct) {
              for (const other of choices.children) other.disabled = true;
              advance.hidden = false;
              advance.focus();
            } else feedback.scrollIntoView({block:"nearest"});
          };
          choices.append(option);
        });
        box.append(bar, el("h2", "", q.prompt), choices, feedback, advance);
      }
      const heading = box.querySelector("h2");
      heading.tabIndex = -1;
      if (focus) heading.focus({preventScroll:true});
    }
    show(false);
    return pane;
  }

  function renderTitle(config) {
    const card = el("div", "heroCard");
    const titleHeader = el("div", "titleHeader");
    if (Array.isArray(config.objectives) && config.objectives.length) {
      appendText(titleHeader, "h1", config.heading);
      const watch = button(config.startButton, "primary startLessonButton");
      watch.prepend(icon("", "M6 3v18l15-9z"));
      if (points.length) card.classList.add("guided");
      card.append(titleHeader, objectiveList(config.objectives), watch);
      return section("title", config.heading, card);
    }
    if (config.showLabel !== false) appendText(titleHeader, "div", config.label, "eyebrow sectionLabel");
    appendText(titleHeader, "h1", config.heading);
    if (config.body) appendText(titleHeader, "p", config.body);

    const titleBody = el("div", "titleBody");
    const groups = [
      { title: "Prerequisites", items: Array.isArray(config.prerequisites) ? config.prerequisites : [] },
      { title: "Related Concepts", items: Array.isArray(config.relatedConcepts) ? config.relatedConcepts : [] }
    ].filter(group => group.items.length);

    if (!groups.length) {
      titleBody.setAttribute("aria-hidden", "true");
    } else {
      card.classList.add("hasTitleResources");
      const resourceGrid = el("div", "titleResourceGrid");

      groups.forEach(group => {
        const panel = el("section", "titleResourcePanel");
        appendText(panel, "h2", group.title, "titleResourceHeading");
        const list = el("div", "titleResourceList");

        group.items.forEach(item => {
          const href = asText(item?.href);
          if (!href) return;
          const link = el("a", "titleResourceLink");
          link.href = href;
          appendText(link, "strong", item?.label || href, "titleResourceLabel");
          if (item?.body) appendText(link, "span", item.body, "titleResourceBody");
          list.appendChild(link);
        });

        if (list.childElementCount) {
          panel.appendChild(list);
          resourceGrid.appendChild(panel);
        }
      });

      if (resourceGrid.childElementCount) {
        titleBody.appendChild(resourceGrid);
      } else {
        titleBody.setAttribute("aria-hidden", "true");
        card.classList.remove("hasTitleResources");
      }
    }

    const spacer = el("div", "note spacerNote");
    spacer.setAttribute("aria-hidden", "true");
    const actions = el("div", "heroActions");
    actions.appendChild(button(config.startButton, "primary startLessonButton"));
    card.append(titleHeader);
    card.append(titleBody, spacer, actions);
    return section("title", config.label, card);
  }

  function renderAnimation(config) {
    const inner = el("div", "sectionInner");
    const anim = el("div", "animationStage");
    anim.dataset.durationMs = String(asPositiveNumber(config.durationMs, defaults.animation.durationMs));
    if (config.file) {
      const frame = el("iframe", "animationFrame");
      frame.src = asText(config.file);
      frame.title = asText(config.label, defaults.animation.label);
      frame.loading = "eager";
      frame.allow = "autoplay";
      anim.appendChild(frame);
    } else {
      appendText(anim, "div", config.word, "animationWord");
    }

    const overlay = el("div", "animationOverlay");
    overlay.append(
      button(config.startButton, "primary startAnimationButton"),
      button(config.nextButton, "primary hidden animationNextButton")
    );
    const poster = el("div", "poster");
    appendText(poster, "span", "WATCH  /  " + clock(Number(anim.dataset.durationMs)));
    appendText(poster, "h2", document.title);
    overlay.prepend(poster);
    anim.appendChild(overlay);

    const timelinePanel = el("div", "timelinePanel");
    const timeline = el("input", "animationTimeline");
    timeline.type = "range";
    timeline.min = "0";
    timeline.max = "1000";
    timeline.value = "0";
    timeline.step = "1";
    timeline.setAttribute("aria-label", "Animation timeline");

    const timelineControls = el("div", "timelineControls");
    timelineControls.setAttribute("aria-label", "Animation media controls");
    const playPause = el("button", "mediaButton playPauseButton");
    playPause.type = "button";
    playPause.setAttribute("aria-label", "Play animation");
    playPause.append(
      icon("playIcon", "M8 5v14l11-7z"),
      icon("pauseIcon", "M7 5h4v14H7zM13 5h4v14h-4z")
    );
    const sound = el("button", "mediaButton soundButton");
    sound.type = "button";
    sound.setAttribute("aria-label", "Mute animation audio");
    sound.append(
      icon("soundIcon", "M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.2-3.87v7.74A4.5 4.5 0 0 0 16.5 12zm-2.2-8.25v2.06a7 7 0 0 1 0 12.38v2.06a9 9 0 0 0 0-16.5z"),
      icon("mutedIcon", "M4 9v6h4l5 4V5L8 9H4zm13.59 3L20 9.59 18.41 8 16 10.41 13.59 8 12 9.59 14.41 12 12 14.41 13.59 16 16 13.59 18.41 16 20 14.41z")
    );
    const time = el("span", "time");
    timelineControls.append(playPause, time, sound);
    timelinePanel.append(timeline, timelineControls);
    inner.append(header(config.label), stage(anim), timelinePanel);
    return section("animation", config.label, inner);
  }

  function renderLab(config) {
    const inner = el("div", "sectionInner");
    let content;
    if (config.file) {
      const frame = el("iframe", "appletFrame embedFrame");
      frame.src = asText(config.file);
      frame.title = asText(config.label, defaults.lab.label);
      if (lessonId === "just-intonation") frame.style.colorScheme = "inherit";
      frame.loading = "eager";
      frame.allow = "autoplay";
      content = frame;
    } else {
      const surface = el("div", "labSurface");
      surface.setAttribute("role", "button");
      surface.tabIndex = 0;
      surface.setAttribute("aria-label", asText(config.ariaLabel, defaults.lab.ariaLabel));
      appendText(surface, "span", config.prompt);
      content = surface;
    }
    inner.append(header(config.label), stage(content), emptyNote());
    return section("lab", config.label, inner);
  }

  function renderQa(config) {
    if (points.length) return renderReview(config);
    const inner = el("div", "sectionInner");
    const box = el("div", "qaBox");
    const prompt = el("div", "qaPrompt");
    appendText(prompt, "div", config.choices?.length ? "Quick quiz" : config.label, "eyebrow qaSectionEyebrow");
    appendText(prompt, "div", config.questionTitle, "qaQuestionLabel");
    appendText(prompt, "h2", config.question, "qaQuestionText");
    if (config.hint) appendText(prompt, "p", config.hint, "qaHint");
    const choices = Array.isArray(config.choices) ? config.choices : [];
    const correctIndex = Number.isInteger(config.correctIndex) ? config.correctIndex : -1;

    if (choices.length) {
      const choiceList = el("div", "qaChoices");
      choiceList.setAttribute("role", "list");
      choices.forEach((choice, index) => {
        const choiceText = typeof choice === "string" ? choice : choice?.text;
        const choiceButton = button(choiceText ?? `Choice ${index + 1}`, "qaChoice");
        choiceButton.dataset.correct = String(Boolean(choice?.correct) || index === correctIndex);
        choiceButton.setAttribute("aria-pressed", "false");
        choiceList.appendChild(choiceButton);
      });
      box.append(prompt, choiceList);
    } else {
      const answer = el("div", "qaAnswer");
      appendText(answer, "strong", config.answerTitle);
      appendText(answer, "p", config.answer);
      const reveal = button("Show answer", "showAnswerButton");
      box.append(prompt, reveal, answer);
    }

    const feedback = el("p", "qaFeedback");
    feedback.setAttribute("role", "status");
    box.append(feedback);
    inner.append(header(config.label), stage(box), emptyNote());
    return section("qa", config.label, inner);
  }

  function renderExercises(config) {
    const inner = el("div", "sectionInner");
    const checklist = el("div", "exerciseChecklist");
    const items = Array.isArray(config.items) && config.items.length ? config.items : defaults.exercises.items;
    items.forEach((item, index) => {
      const row = el("article", "exerciseItem");
      row.dataset.order = String(index + 1).padStart(2, "0");
      const checkbox = el("input");
      checkbox.type = "checkbox";
      checkbox.setAttribute("aria-label", asText(item?.title, `Exercise ${index + 1}`));
      // Remember progress whether marked here or completed in the editor.
      checkbox.dataset.exercise = asText(item?.task, `exercise-${index + 1}`);
      const text = el("div", "exerciseText");
      const mark = el("label", "mark");
      mark.append(checkbox, el("span", "", "Done"));
      appendText(text, "strong", item?.title ?? `Exercise ${index + 1}`);
      appendText(text, "p", item?.body ?? "");
      row.append(text, mark);
      if (points.includes(item)) {
        row.classList.add("studioTask");
        const tools = el("div", "pointTools");
        tools.append(el("span", "", item.point), cueButton(item), labButton(item));
        row.prepend(tools);
      }
      if (item?.task) {
        // The exercise opens the part of the studio it needs, set up for this task.
        // The studio records the tick; this page reads it on return.
        checkbox.dataset.task = asText(item.task);
        const view = (item.studio ?? item.workstation)?.view === "scale" ? "scale" : "roll";
        const xen = lessonId === "just-intonation" && view === "roll";
        const open = el("a", "exerciseOpen", view === "scale" ? "Open the scale builder" : xen ? "Open XenStudio" : "Open the piano roll");
        open.href = `studio/${xen ? "xenroll" : "index"}.html?lesson=${encodeURIComponent(lessonId)}&task=${encodeURIComponent(asText(item.task))}`;
        open.setAttribute("aria-label", open.textContent + " · " + item.title);
        row.append(open);
      }
      checklist.appendChild(row);
    });
    const verdict = el("p", "exerciseVerdict");
    verdict.setAttribute("aria-live", "polite");
    const wrap = el("div", "exerciseWrap");
    const heading = el("div", "tasksHeading");
    appendText(heading, "h2", config.label);
    heading.append(el("span", "taskCount"));
    wrap.append(heading, checklist, verdict);
    if (points.length) {
      wrap.classList.add("studioTasks");
      const quiz = button("Quiz · " + points.flatMap(item => item.questions).length + " questions →", "cue");
      quiz.onclick = () => jump("qa");
      const warmup = el("div", "pointRow");
      warmup.append(el("span", "", "Warm up · Explain 3/2 over a 220 Hz drone."), cueButton(points[0]), labButton(points[0]));
      heading.after(warmup);
      wrap.append(quiz);
    }
    inner.append(header(config.label), stage(wrap), emptyNote());
    return section("exercises", config.label, inner);
  }

  // The studio takes the lab's frame and styles; data-role tells the two apart.
  function renderCompose(config) {
    const rendered = renderLab({ ...config, label: asText(config.label, defaults.compose.label) });
    rendered.dataset.role = "compose";
    return rendered;
  }

  const renderers = {
    title: renderTitle,
    animation: renderAnimation,
    lab: renderLab,
    qa: renderQa,
    exercises: renderExercises,
    compose: renderCompose
  };

  // ----- exercises, the studio and completion -----

  function composeFrame() {
    return document.querySelector('.sectionLayer[data-role="compose"] iframe');
  }

  function composeIndex() {
    return sections.findIndex(item => item.dataset.role === "compose");
  }

  function postToCompose(message) {
    const frame = composeFrame();
    if (!frame) return;
    if (!composeReady) { pendingForCompose.push(message); return; }
    frame.contentWindow?.postMessage(message, window.location.origin);
  }

  function exerciseBoxes() {
    return Array.from(document.querySelectorAll(".exerciseItem input[data-exercise]"));
  }

  function taskIds() {
    return exerciseBoxes().filter(box => box.dataset.task).map(box => box.dataset.task);
  }

  function refreshCompletion() {
    const verdict = document.querySelector(".exerciseVerdict");
    if (!verdict) return;
    const boxes = exerciseBoxes();
    const count = boxes.filter(box => box.checked).length;
    document.querySelector(".taskCount").textContent = count + " of " + boxes.length + " done";
    const rows = document.querySelectorAll(".exerciseItem");
    const next = boxes.findIndex(box => !box.checked);
    rows.forEach((row, index) => row.classList.toggle("upNext", index === next));
    if (!progress) return;
    const ids = taskIds();
    const done = progress.allDone(lessonId, ids);
    if (done) progress.complete(lessonId);
    verdict.textContent = done ? "Complete." : "";
    verdict.classList.toggle("earned", done);
  }

  function recordExercise(box, extra = {}) {
    if (!progress) return;
    const saved = progress.tasks(lessonId)[box.dataset.exercise];
    progress.setTask(lessonId, box.dataset.exercise, { ...saved, done: box.checked, ...extra });
    if (!box.checked && box.dataset.task) progress.uncomplete(lessonId);
    refreshCompletion();
  }

  function readExercises() {
    const record = progress ? progress.tasks(lessonId) : {};
    exerciseBoxes().forEach(box => {
      box.checked = record[box.dataset.exercise]?.done === true;
    });
    refreshCompletion();
  }

  // Messages from the lab and the studio (same origin only).
  window.addEventListener("message", event => {
    if (event.origin !== window.location.origin) return;
    const message = event.data || {};
    const compose = composeFrame();
    if (compose && event.source === compose.contentWindow) {
      if (message.type === "lesson-lab-ready") {
        composeReady = true;
        pendingForCompose.splice(0).forEach(postToCompose);
      } else if (message.type === "lesson-lab-goal" && message.goal) {
        const box = exerciseBoxes().find(item => item.dataset.task === message.goal);
        if (box) {
          box.checked = true;
          recordExercise(box, { projectId: message.projectId });
        }
      }
      return;
    }
    // The lab has left a handoff for the studio. With the studio embedded, show it and
    // tell it to collect; otherwise open the full studio, which collects on load.
    if (message.type === "lesson-handoff") {
      const fromLab = Array.from(document.querySelectorAll(".sectionLayer iframe")).some(frame => frame !== compose && frame.contentWindow === event.source);
      if (!fromLab) return;
      if (compose) {
        postToCompose({ type: "lesson-handoff" });
        goTo(composeIndex());
      } else {
        window.location.href = `studio/${lessonId === "just-intonation" ? "xenroll" : "index"}.html?lesson=${encodeURIComponent(lessonId)}`;
      }
    }
  });

  function lessonPath() {
    const params = new URLSearchParams(window.location.search);
    return params.get("lesson") || document.body.dataset.lesson || DEFAULT_LESSON_PATH;
  }

  function showMessage(title, body) {
    shell.replaceChildren();
    dotsNav.replaceChildren();
    dotsNav.hidden = true;
    const card = el("div", "heroCard");
    const titleHeader = el("div", "titleHeader");
    appendText(titleHeader, "div", title, "eyebrow sectionLabel");
    appendText(titleHeader, "h1", title);
    appendText(titleHeader, "p", body);
    card.appendChild(titleHeader);
    const messageSection = section("title", title, card);
    messageSection.classList.add("active");
    shell.appendChild(messageSection);
  }

  function enabledSections(lesson) {
    const sourceSections = lesson.sections && typeof lesson.sections === "object" ? lesson.sections : defaults;
    return SECTION_ORDER
      .filter(type => sourceSections[type] && sourceSections[type].enabled !== false)
      .map(type => ({ type, config: { ...defaults[type], ...sourceSections[type] } }));
  }

  const navigation = {
    title: ["Intro", "M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14"],
    animation: ["Watch", "M4 3h16q2 0 2 2v14q0 2-2 2H4q-2 0-2-2V5q0-2 2-2zM10 8l6 4-6 4z"],
    lab: ["Lab", "M2 12h4l3-9 5 18 4-12 2 3h2"],
    exercises: ["Exercises", "M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4M4 16l4 4"],
    compose: ["Write", "M9 17V5l12-2v12M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0"],
    qa: ["Quiz", "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7"]
  };

  function renderLesson(lesson) {
    points = lessonId === "just-intonation" ? [lesson.sections.title.intro, ...lesson.sections.exercises.items].filter(item => item?.questions) : [];
    const visible = enabledSections(lesson);
    if (!visible.length) throw new Error("This lesson has no enabled sections.");

    document.title = asText(lesson.title, "Reusable Lesson Template");
    backArrow.href = asText(lesson.backHref, "../");
    shell.replaceChildren();
    dotsNav.replaceChildren();
    dotsNav.hidden = false;

    visible.forEach(({ type, config }, index) => {
      const rendered = renderers[type](config);
      rendered.id = "section-" + type;
      if (index === 0) rendered.classList.add("active");
      shell.appendChild(rendered);

      const dot = button("", "dot");
      const [label, path] = navigation[type];
      dot.append(icon("", path), el("span", "", label));
      dot.setAttribute("aria-controls", rendered.id);
      dotsNav.appendChild(dot);
    });
  }

  function animationOpacity(progress) {
    if (progress <= 0.34) return progress / 0.34;
    if (progress <= 0.66) return 1;
    return Math.max(0, (1 - progress) / 0.34);
  }

  function postAnimationMessage(type, detail = {}) {
    if (!animationControls?.frame?.contentWindow) return;
    animationControls.frame.contentWindow.postMessage({ type, ...detail }, "*");
  }

  function clock(ms) {
    const seconds = Math.floor(ms / 1000);
    return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  }

  function updateMediaControls() {
    if (!animationControls) return;
    const playing = animationControls.stage.classList.contains("running");
    if (playing === animationControls.wasPlaying && animationMuted === animationControls.wasMuted) return;
    animationControls.wasPlaying = playing;
    animationControls.wasMuted = animationMuted;
    animationControls.playPause.classList.toggle("playing", playing);
    animationControls.playPause.setAttribute("aria-label", playing ? "Pause animation" : "Play animation");
    animationControls.sound.classList.toggle("muted", animationMuted);
    animationControls.sound.setAttribute("aria-label", animationMuted ? "Unmute animation audio" : "Mute animation audio");
  }

  function setAnimationProgress(progress) {
    if (!animationControls) return;
    animationProgress = clamp(progress, 0, 1);
    const time = clock(animationProgress * animationControls.durationMs) + " / " + clock(animationControls.durationMs);
    if (animationControls.time.textContent !== time) {
      animationControls.time.textContent = time;
      animationControls.timeline.setAttribute("aria-valuetext", time);
    }
    animationControls.stage.classList.toggle("started", animationProgress > 0 || animationControls.stage.classList.contains("running"));
    animationControls.start.classList.toggle("hidden", animationControls.stage.classList.contains("started"));
    animationControls.timeline.value = String(Math.round(animationProgress * 1000));

    if (animationControls.word) {
      animationControls.word.style.opacity = String(animationOpacity(animationProgress));
    }
    postAnimationMessage("lesson-animation-progress", { progress: animationProgress });

    if (animationProgress >= 1) {
      animationControls.stage.classList.remove("running");
      animationControls.stage.classList.add("finished");
      animationControls.next.classList.remove("hidden");
      postAnimationMessage("lesson-animation-finish");
    } else {
      animationControls.stage.classList.remove("finished");
      animationControls.next.classList.add("hidden");
    }
    updateMediaControls();
  }

  function stopAnimationPlayback() {
    if (animationRaf) window.cancelAnimationFrame(animationRaf);
    animationRaf = null;
    if (animationControls) animationControls.stage.classList.remove("running");
    postAnimationMessage("lesson-animation-pause");
    updateMediaControls();
  }

  const deviceTheme = matchMedia("(prefers-color-scheme: dark)");
  const themeToggle = document.querySelector(".themeToggle");

  function sendTheme(frame) {
    frame.contentWindow?.postMessage({type: "lesson-theme", theme: document.documentElement.dataset.theme}, location.origin);
  }

  function applyTheme(theme) {
    try { theme ??= localStorage.getItem("theme"); } catch {}
    if (theme !== "light" && theme !== "dark") theme = deviceTheme.matches ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    const dark = theme === "dark";
    themeToggle.classList.toggle("isDark", dark);
    themeToggle.setAttribute("aria-pressed", String(dark));
    themeToggle.title = dark ? "Switch to light theme" : "Switch to dark theme";
    themeToggle.setAttribute("aria-label", themeToggle.title);
    shell.querySelectorAll("iframe").forEach(sendTheme);
  }

  themeToggle.addEventListener("click", () => {
    const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", theme); } catch {}
    applyTheme(theme);
  });
  deviceTheme.addEventListener("change", () => applyTheme());
  applyTheme();

  function setFrameActivity(frame, active) {
    try {
      frame.contentWindow?.XenAudio?.setActive(active);
      frame.contentWindow?.postMessage({type: "lesson-visible", active}, location.origin);
    } catch (_) { /* Cross-origin embeds manage their own audio. */ }
  }

  function activateSection(index) {
    sections.forEach((section, i) => {
      section.inert = i !== index;
      section.querySelectorAll("iframe").forEach(frame => setFrameActivity(frame, i === index));
    });
    window.XenAudio?.stopNotes();
  }

  function updateNavigation() {
    document.getElementById("lessonName").textContent = current ? document.title : "Intro to Xen";
    document.getElementById("position").textContent = (current + 1) + " / " + sections.length;
    navDots.forEach((dot, index) => {
      const active = index === current;
      dot.classList.toggle("active", active);
      if (active) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function goTo(index, push = true) {
    const next = clamp(index, 0, sections.length - 1);
    if (next === current) return;
    stopAnimationPlayback();
    sections[current].classList.remove("active");
    current = next;
    const active = sections[current];
    active.classList.add("active");
    activateSection(current);
    updateNavigation();
    if (push) {
      const url = new URL(location.href);
      url.searchParams.set("section", active.dataset.role || active.dataset.sectionType);
      history.pushState(null, "", url);
    }
    if (!dotsNav.contains(document.activeElement)) active.focus({preventScroll: true});
  }

  function followAddress() {
    const wanted = new URLSearchParams(location.search).get("section");
    const start = sections.findIndex(section => (section.dataset.role || section.dataset.sectionType) === wanted);
    goTo(Math.max(0, start), false);
  }
  function next() { goTo(current + 1); }
  function back() { goTo(current - 1); }

  function playAnimationFromCurrentPosition() {
    if (!animationControls) return;
    stopAnimationPlayback();
    animationControls.start.classList.add("hidden");
    animationControls.next.classList.add("hidden");
    animationControls.stage.classList.add("running");
    animationControls.stage.classList.remove("finished");
    postAnimationMessage("lesson-animation-play", { progress: animationProgress });
    updateMediaControls();
    animationStart = performance.now() - animationProgress * animationControls.durationMs;

    function frame(now) {
      const progress = (now - animationStart) / animationControls.durationMs;
      setAnimationProgress(progress);

      if (progress < 1) {
        animationRaf = window.requestAnimationFrame(frame);
        return;
      }

      animationRaf = null;
    }

    animationRaf = window.requestAnimationFrame(frame);
  }

  function toggleAnimationPlayback() {
    if (!animationControls) return;
    if (animationControls.stage.classList.contains("running")) {
      stopAnimationPlayback();
      return;
    }
    if (animationProgress >= 1) setAnimationProgress(0);
    playAnimationFromCurrentPosition();
  }

  // Native scrolling and pinch zoom belong to the reader. Only explicit
  // navigation changes sections. Leave buttons, links and sliders their keys.
  window.addEventListener("keydown", event => {
    if (!sections.length || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey ||
        event.target.closest("input, textarea, select, button, a, [contenteditable]")) return;
    if (event.key === "ArrowRight") next();
    else if (event.key === "ArrowLeft") back();
    else return;
    event.preventDefault();
  });
  window.addEventListener("popstate", followAddress);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAnimationPlayback();
  });

  function addRipple(event, labSurface) {
    const rect = labSurface.getBoundingClientRect();
    const x = (event.clientX ?? rect.left + rect.width / 2) - rect.left;
    const y = (event.clientY ?? rect.top + rect.height / 2) - rect.top;
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    labSurface.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 920);
  }

  function bindRenderedControls() {
    sections = Array.from(document.querySelectorAll(".sectionLayer"));
    navDots = Array.from(document.querySelectorAll(".bottomDots .dot"));
    current = 0;

    animationControls = null;
    animationProgress = 0;
    animationMuted = false;

    sections.forEach((section, index) => {
      section.querySelectorAll("iframe").forEach(frame => {
        frame.addEventListener("load", () => {
          sendTheme(frame);
          if (frame.dataset.ratio) frame.contentWindow.postMessage({type:"ji-point", ratio:frame.dataset.ratio}, location.origin);
          setFrameActivity(frame, index === current);
        });
      });
    });

    navDots.forEach((dot, index) => {
      dot.addEventListener("click", () => goTo(index));
    });

    document.querySelector(".startLessonButton")?.addEventListener("click", () => {
      next();
      if (sections[current].dataset.sectionType === "animation" && animationControls) toggleAnimationPlayback();
    });

    const animationStage = document.querySelector(".animationStage");
    if (animationStage) {
      animationControls = {
        stage: animationStage,
        word: animationStage.querySelector(".animationWord"),
        frame: animationStage.querySelector(".animationFrame"),
        start: animationStage.querySelector(".startAnimationButton"),
        next: animationStage.querySelector(".animationNextButton"),
        timeline: document.querySelector(".animationTimeline"),
        time: document.querySelector(".timelineControls .time"),
        playPause: document.querySelector(".playPauseButton"),
        sound: document.querySelector(".soundButton"),
        durationMs: asPositiveNumber(animationStage.dataset.durationMs, defaults.animation.durationMs)
      };
      animationControls.start?.addEventListener("click", playAnimationFromCurrentPosition);
      animationControls.next?.addEventListener("click", next);
      animationControls.playPause?.addEventListener("click", toggleAnimationPlayback);
      animationControls.sound?.addEventListener("click", () => {
        animationMuted = !animationMuted;
        updateMediaControls();
        postAnimationMessage("lesson-animation-mute", { muted: animationMuted });
      });
      animationControls.timeline?.addEventListener("input", () => {
        const progress = Number(animationControls.timeline.value) / 1000;
        setAnimationProgress(progress);
        if (animationControls.stage.classList.contains("running")) {
          animationStart = performance.now() - animationProgress * animationControls.durationMs;
        }
      });
      animationControls.timeline?.addEventListener("pointerdown", event => {
        animationControls.timeline.setPointerCapture?.(event.pointerId);
      });
      animationControls.frame?.addEventListener("load", () => {
        postAnimationMessage("lesson-animation-progress", { progress: animationProgress });
        if (animationStage.classList.contains("running")) {
          postAnimationMessage("lesson-animation-play", {progress: animationProgress});
        }
      });
      setAnimationProgress(0);
      updateMediaControls();
    }

    document.querySelectorAll(".labSurface").forEach(labSurface => {
      labSurface.addEventListener("pointerdown", event => addRipple(event, labSurface));
      labSurface.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        addRipple({ clientX: undefined, clientY: undefined }, labSurface);
      });
    });

    document.querySelectorAll(".showAnswerButton").forEach(showAnswerButton => {
      const answer = showAnswerButton.parentElement?.querySelector(".qaAnswer");
      showAnswerButton.setAttribute("aria-expanded", "false");
      showAnswerButton.addEventListener("click", () => {
        const visible = answer?.classList.toggle("visible");
        showAnswerButton.textContent = visible ? "Hide answer" : "Show answer";
        showAnswerButton.setAttribute("aria-expanded", String(visible));
        showAnswerButton.classList.toggle("active", Boolean(visible));
      });
    });

    document.querySelectorAll(".qaChoices:not(.review .qaChoices)").forEach(choiceList => {
      const choices = Array.from(choiceList.querySelectorAll(".qaChoice"));

      choices.forEach(choice => {
        choice.addEventListener("click", () => {
          const isCorrect = choice.dataset.correct === "true";
          choices.forEach(item => {
            item.classList.remove("selected", "correct", "incorrect");
            item.setAttribute("aria-pressed", "false");
          });
          choice.classList.add("selected", isCorrect ? "correct" : "incorrect");
          choice.setAttribute("aria-pressed", "true");
          const feedback = choiceList.closest(".qaBox").querySelector(".qaFeedback");
          feedback.textContent = isCorrect ? "Correct. " + (lessonId === "just-intonation" ? "A pure fifth, for example, has a frequency ratio of 3/2." : "Well done.") : "Try again. Choose another answer.";
          feedback.classList.toggle("correct", isCorrect);
          feedback.scrollIntoView({block:"nearest"});
        });
      });
    });

    exerciseBoxes().forEach(box => box.addEventListener("change", () => recordExercise(box)));
    readExercises();
    window.addEventListener("pageshow", event => {
      if (event.persisted) {
        applyTheme();
        readExercises();
        followAddress();
      }
    });
    window.addEventListener("storage", event => {
      if (event.key === "theme" || event.key === null) applyTheme();
      if (event.key === "nv:progress:tasks:" + lessonId || event.key === null) readExercises();
    });
    updateNavigation();
    activateSection(current);

    followAddress();
  }

  async function init() {
    try {
      const path = lessonPath();
      const response = await fetch(path, { cache: "no-store" });
      if (!response.ok) throw new Error(`Could not load ${path} (${response.status}).`);
      const lesson = await response.json();
      // The concept this lesson belongs to: named in the file, else the file's own name.
      lessonId = asText(lesson.node, path.split("/").pop().replace(/\.json.*$/, ""));
      try {
        progress = (await import("./shared/xen/progress.js")).createProgress();
      } catch (error) {
        console.warn("Progress is not being saved.", error);
      }
      renderLesson(lesson);
      bindRenderedControls();
    } catch (error) {
      console.error(error);
      showMessage("Lesson error", error instanceof Error ? error.message : "The lesson could not be loaded.");
    } finally {
      document.body.classList.add("ready");
    }
  }

  init();
})();

