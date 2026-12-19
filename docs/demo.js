// The Compose key demo. It works like the app: tap the Compose key, then type a sequence. The sequences are the ones
// listed on the page.
(() => {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  const text = $('#text');
  const compose = $('#compose');
  const backspace = $('#backspace');
  const keys = $$('#keys .key');
  const status = $('#status');
  const stage = $('#stage');
  const corner = $('#corner');

  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
  const composeCode = isMac ? 'MetaRight' : 'ControlRight';
  $$('[data-compose-key]').forEach((label) => { label.textContent = isMac ? 'Right Command' : 'Right Ctrl'; });

  const sequences = new Map($$('[data-keys]').map((button) => [button.dataset.keys, button.dataset.out]));

  const isPrefix = (typed) => [...sequences.keys()].some((sequence) => sequence.startsWith(typed));

  // How a screen reader should say a key: the demo keys have names for those it might skip.
  const spoken = new Map(keys.filter((key) => key.dataset.key)
    .map((key) => [key.dataset.key, key.getAttribute('aria-label') ?? key.dataset.key]));
  spoken.set(' ', 'space');
  const say = (typed) => [...typed].map((key) => spoken.get(key) ?? key).join(', ');

  // ♥ as text rather than as an emoji, as in the app.
  const asText = (output) => output.replace('♥', '♥\uFE0E');
  const show = (typed) => [...typed].map((key) => (key === ' ' ? '␣' : key)).join(' ');

  // --- The cat ---

  const LINGER = 1600;
  let goBack;

  const isInView = (element) => {
    const { top, bottom } = element.getBoundingClientRect();
    return top < innerHeight && bottom > 60 && bottom <= innerHeight + 4;
  };

  function cat(mood, bubble, { leaves = false } = {}) {
    clearTimeout(goBack);
    const here = isInView(stage) ? stage : corner;
    const other = here === stage ? corner : stage;
    other.classList.remove('out');
    here.dataset.mood = mood;
    here.querySelector('.bubble').textContent = bubble;
    here.classList.add('out');
    if (leaves) {
      goBack = setTimeout(catGoesBack, LINGER);
    }
  }

  function catGoesBack() {
    clearTimeout(goBack);
    for (const place of [stage, corner]) {
      place.classList.remove('out');
    }
    // Its face changes once it's back, so that its bubble and mood don't change on the way.
    goBack = setTimeout(() => { stage.dataset.mood = 'listening'; }, 200);
  }

  // --- Composing ---

  let typed = null; // The keys typed after the Compose key, or null when not composing.

  function light() {
    compose.setAttribute('aria-pressed', String(typed !== null));
    for (const key of keys) {
      key.classList.toggle('next', Boolean(typed !== null && key.dataset.key && isPrefix(typed + key.dataset.key)));
    }
  }

  function begin() {
    typed = '';
    snapshot();
    cat('listening', '…');
    status.textContent = 'Composing. Type the keys.';
    light();
  }

  function feed(character) {
    typed += character;
    const output = sequences.get(typed);
    if (output) {
      const done = typed;
      typed = null;
      insert(output);
      nextTask();
      cat('happy', `${show(done)} → ${asText(output)}`, { leaves: true });
      status.textContent = `${say(done)}: ${output}`;
    } else if (isPrefix(typed)) {
      cat('listening', show(typed));
      status.textContent = say(typed);
    } else {
      cat('puzzled', `${show(typed)} ?`, { leaves: true });
      status.textContent = `${say(typed)}: no such sequence`;
      typed = null;
    }
    light();
  }

  // Once the word is finished, or another sequence is: the rest is up to the visitor.
  function nextTask() {
    $('#try').textContent = 'Now try your own';
    $('#task').textContent = 'Tap Compose, then follow the keys that light up.';
  }

  function cancel() {
    typed = null;
    catGoesBack();
    status.textContent = 'Cancelled';
    light();
  }

  function removeLast() {
    if (!typed) {
      cancel();
      return;
    }
    typed = typed.slice(0, -1);
    cat('listening', show(typed) || '…');
    status.textContent = typed ? say(typed) : 'Composing. Type the keys.';
    light();
  }

  // --- The text ---

  function insert(characters) {
    text.setRangeText(characters, text.selectionStart, text.selectionEnd, 'end');
    text.scrollLeft = text.scrollWidth;
  }

  function erase() {
    const { selectionStart: start, selectionEnd: end, value } = text;
    const before = [...value.slice(0, start)];
    const from = start === end ? start - (before.at(-1)?.length ?? 0) : start;
    text.setRangeText('', from, end, 'end');
  }

  // --- A real keyboard ---

  let armed = false; // The Compose key is down, and nothing else was pressed since.
  let before = null; // The text when composing started, to take back what gets typed in it.

  function snapshot() {
    before = { value: text.value, start: text.selectionStart, end: text.selectionEnd };
  }

  document.addEventListener('keydown', (event) => {
    if (event.code === composeCode) {
      armed = !event.repeat && event.target === text || armed && event.repeat;
      return;
    }
    armed = false;
    if (typed === null || playing) {
      return;
    }

    const onButton = event.target.closest?.('button, a');
    const shortcut = (event.ctrlKey || event.metaKey) && !event.getModifierState('AltGraph');
    if (event.key === 'Escape') {
      event.preventDefault();
      cancel();
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      removeLast();
    } else if (event.key.length === 1 && !shortcut && !(onButton && event.key === ' ') && event.key <= '~') {
      event.preventDefault();
      feed(event.key);
    }
    // Anything else, such as a dead key or an é typed directly, goes to the text: see below.
  });

  document.addEventListener('keyup', (event) => {
    if (event.code === composeCode && armed) {
      armed = false;
      stopPlaying();
      begin();
    }
  });

  document.addEventListener('pointerdown', () => { armed = false; });

  // What reached the text while composing: a dead key gives ê for ^ e, and phone keyboards only tell here.
  const accents = { '\u0300': '`', '\u0301': "'", '\u0302': '^', '\u0303': '~', '\u0308': '"' };

  function takeBack() {
    if (typed === null || playing) {
      return;
    }
    const { value, start, end } = before;
    const tail = value.length - end;
    const added = text.value.slice(start, text.value.length - tail);
    if (!added) {
      return;
    }

    const [base, accent] = added.normalize('NFD');
    const characters = accents[accent] ? [accents[accent], base] : [...added];
    if (characters.every((character) => character <= '~')) {
      text.value = value;
      text.setSelectionRange(start, end);
      for (const character of characters) {
        if (typed !== null) {
          feed(character);
        }
      }
    } else {
      // Typed whole, for instance by the real ComposeCat: leave it.
      cancel();
    }
  }

  text.addEventListener('input', (event) => { if (!event.isComposing) takeBack(); });
  text.addEventListener('compositionend', () => setTimeout(takeBack));

  // --- The keys on the page ---

  // On a touch screen, the demo's own keys are enough: keep the phone's keyboard from covering them.
  if (matchMedia('(hover: none) and (pointer: coarse)').matches) {
    text.inputMode = 'none';
  }

  text.setSelectionRange(text.value.length, text.value.length);

  compose.addEventListener('click', () => {
    stopPlaying();
    begin();
  });

  backspace.addEventListener('click', () => {
    stopPlaying();
    if (typed === null) {
      erase();
    } else {
      removeLast();
    }
  });

  for (const key of keys) {
    // Keeps the cursor in the text.
    key.addEventListener('pointerdown', (event) => { if (document.activeElement === text) event.preventDefault(); });
    key.addEventListener('mousedown', (event) => { if (document.activeElement === text) event.preventDefault(); });
    if (key.dataset.key) {
      key.addEventListener('click', () => {
        stopPlaying();
        if (typed === null) {
          insert(key.dataset.key);
        } else {
          feed(key.dataset.key);
        }
      });
    }
  }

  // One stop for Tab, then the arrow keys.
  const focusable = (index) => keys.forEach((key, i) => { key.tabIndex = i === index ? 0 : -1; });
  focusable(0);
  $('#keys').addEventListener('keydown', (event) => {
    const index = keys.indexOf(event.target);
    const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: keys.length - 1 }[event.key];
    if (index >= 0 && next !== undefined) {
      event.preventDefault();
      keys[(next + keys.length) % keys.length].focus();
    }
  });
  $('#keys').addEventListener('focusin', (event) => focusable(keys.indexOf(event.target)));

  // --- Playing a sequence ---

  const STEP = 420;
  let playing = null;

  function stopPlaying() {
    if (playing) {
      clearTimeout(playing.timer);
      playing = null;
      typed = null;
      keys.forEach((key) => key.classList.remove('pressed'));
      light();
    }
  }

  function press(key) {
    key?.classList.add('pressed');
    setTimeout(() => key?.classList.remove('pressed'), STEP / 2);
  }

  function play(sequence) {
    stopPlaying();
    const rest = [...sequence];
    playing = { timer: 0 };
    press(compose);
    begin();
    const step = () => {
      const character = rest.shift();
      press(keys.find((key) => key.dataset.key === character));
      if (rest.length) {
        feed(character);
        playing.timer = setTimeout(step, STEP);
      } else {
        playing = null;
        feed(character);
      }
    };
    playing.timer = setTimeout(step, STEP);
  }

  $$('[data-play], [data-keys]').forEach((button) => {
    button.addEventListener('click', () => play(button.dataset.play ?? button.dataset.keys));
  });

  // --- Hello ---

  stage.dataset.mood = 'listening';
  setTimeout(() => {
    if (typed === null && !playing && isInView(stage)) {
      cat('listening', "Tap Compose, then ' e");
    }
  }, 500);
})();
