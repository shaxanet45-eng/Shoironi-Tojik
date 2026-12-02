import { POETS, getPoet } from "./poets.js";
import { avatarSVG } from "./avatar.js";
import { openMic, micSupported } from "./call.js";

const $ = (s) => document.querySelector(s);
const els = {
  poets: $("#poets"), portrait: $("#portrait"), name: $("#poet-name"), years: $("#poet-years"),
  title: $("#poet-title"), log: $("#log"), chips: $("#chips"),
  form: $("#form"), input: $("#input"), send: $("#send"), lang: $("#lang"), voice: $("#voice"), mic: $("#mic"),
  call: $("#call"), callBar: $("#call-bar"), callStatus: $("#call-status"), callNote: $("#call-note"), callSkip: $("#call-skip"), callEnd: $("#call-end"), callDone: $("#call-done"), callLevel: $("#call-level"),
  photo: $("#photo"), photoFile: $("#photo-file"), photoBar: $("#photo-bar"), photoThumb: $("#photo-thumb"), photoNote: $("#photo-note"), photoRemove: $("#photo-remove"),
};

// 3D portrait (Three.js). Falls back to the 2D SVG portrait when WebGL or the
// library is not available.
const view = {
  lib: null,   // the loaded bust3d module
  bust: null,  // the current 3D bust
};
async function loadBustLib() {
  if (view.lib) return view.lib;
  const lib = await import("./bust3d.js");
  if (!lib.webglOK()) throw new Error("No WebGL");
  return (view.lib = lib);
}
async function renderPortrait(poet) {
  view.bust?.dispose();
  view.bust = null;
  els.portrait.innerHTML = avatarSVG(poet, "main-" + poet.id);
  try {
    const lib = await loadBustLib();
    if (state.poet !== poet) return; // changed while loading
    els.portrait.innerHTML = "";
    view.bust = lib.createBust(els.portrait, poet);
  } catch (err) {
    console.warn("3D portrait unavailable, using 2D:", err);
  }
}

const UI = {
  tg: { placeholder: "Саволи худро нависед…", send: "Фиристодан", error: "Хато шуд. Боз кӯшиш кунед.", tooMany: "Саволҳо зиёд шуданд. Як дақиқа сабр кунед." },
  ru: { placeholder: "Напишите свой вопрос…", send: "Отправить", error: "Ошибка. Попробуйте ещё раз.", tooMany: "Слишком много вопросов. Подождите минуту." },
  en: { placeholder: "Type your question…", send: "Send", error: "Something went wrong. Try again.", tooMany: "Too many questions. Please wait a minute." },
};
// Microphone messages, shown in the question box
const MIC = {
  tg: {
    listening: "Гап занед… (бо забони русӣ — браузер тоҷикиро намефаҳмад)",
    "not-allowed": "Микрофон баста аст. Дар сатри суроғаи браузер ба микрофон иҷозат диҳед.",
    "no-speech": "Овоз шунида нашуд. Боз 🎤-ро пахш кунед ва гап занед.",
    network: "Барои микрофон интернет лозим аст.",
    "audio-capture": "Микрофон ёфт нашуд. Онро пайваст кунед.",
    "no-start": "Шинохтани овоз оғоз нашуд. Дар Windows: Танзимот → Махфият → Нутқ → «Шинохтани онлайни нутқ»-ро фаъол кунед.",
    busy: "Аввал ҷавобро интизор шавед.",
    other: "Микрофон кор накард. Саволро нависед.",
  },
  ru: {
    listening: "Говорите…",
    "not-allowed": "Микрофон заблокирован. Разрешите доступ к микрофону в адресной строке браузера.",
    "no-speech": "Ничего не слышно. Нажмите 🎤 ещё раз и говорите.",
    network: "Для микрофона нужен интернет.",
    "audio-capture": "Микрофон не найден. Подключите его.",
    "no-start": "Распознавание речи не запустилось. В Windows: Параметры → Конфиденциальность → Речь → включите «Распознавание голоса в сети».",
    busy: "Сначала дождитесь ответа.",
    other: "Микрофон не сработал. Напишите вопрос.",
  },
  en: {
    listening: "Speak now…",
    "not-allowed": "The microphone is blocked. Allow it in the browser's address bar.",
    "no-speech": "Nothing heard. Press 🎤 again and speak.",
    network: "The microphone needs an internet connection.",
    "audio-capture": "No microphone found. Please connect one.",
    "no-start": "Speech recognition didn't start. In Windows: Settings → Privacy → Speech → turn on \"Online speech recognition\".",
    busy: "Please wait for the answer first.",
    other: "The microphone didn't work. Please type your question.",
  },
};
// Photo messages
const PHOTO = {
  tg: { button: "Акс илова кунед", remove: "Аксро гиред", note: "Чеҳра, ҳуҷҷат ва маълумоти шахсиро нафиристед: акс ба хидмати AI меравад.", question: "Лутфан, ин аксро фаҳмонед.", bad: "Ин файлро кушода натавонистам. Акси JPG ё PNG интихоб кунед.", off: "Ин AI ҳоло аксро хонда наметавонад." },
  ru: { button: "Добавить снимок", remove: "Убрать снимок", note: "Не отправляйте лица, документы и личные данные: снимок уйдёт в сервис ИИ.", question: "Пожалуйста, объясните этот снимок.", bad: "Не удалось открыть файл. Выберите снимок JPG или PNG.", off: "Этот ИИ пока не умеет читать снимки." },
  en: { button: "Add a photo", remove: "Remove the photo", note: "Don't send faces, documents or personal data: the photo goes to the AI service.", question: "Please explain this photo.", bad: "Could not open this file. Choose a JPG or PNG photo.", off: "This AI cannot read photos yet." },
};
// Voice conversation messages
const CALL = {
  tg: { button: "Сӯҳбати овозӣ", starting: "Микрофон кушода мешавад…", listening: "🎙️ Гӯш мекунам, гап занед", hearing: "🎙️ Мешунавам…", thinking: "💭 Фикр мекунам…", speaking: "🔊 Ҷавоб медиҳам", done: "Тайёр", skip: "Буридани сухан", end: "Анҷом", note: "Овози шумо ба хидмати AI меравад. Маълумоти шахсӣ нагӯед.", unclear: "Нафаҳмидам, лутфан такрор кунед", error: "AI банд аст, боз гап занед", limit: "Як дақиқа сабр кунед", blocked: "Микрофон баста аст. Ба он иҷозат диҳед.", nomic: "Микрофон кушода нашуд." },
  ru: { button: "Говорить голосом", starting: "Включаю микрофон…", listening: "🎙️ Слушаю, говорите", hearing: "🎙️ Слышу вас…", thinking: "💭 Думаю…", speaking: "🔊 Отвечаю", done: "Готово", skip: "Перебить", end: "Закончить", note: "Ваш голос уходит в сервис ИИ. Не называйте личные данные.", unclear: "Не разобрал, повторите, пожалуйста", error: "ИИ занят, скажите ещё раз", limit: "Подождите минуту", blocked: "Микрофон заблокирован. Разрешите доступ.", nomic: "Не удалось включить микрофон." },
  en: { button: "Talk by voice", starting: "Turning on the microphone…", listening: "🎙️ Listening, go ahead", hearing: "🎙️ I hear you…", thinking: "💭 Thinking…", speaking: "🔊 Answering", done: "Done", skip: "Interrupt", end: "End", note: "Your voice goes to the AI service. Don't share personal details.", unclear: "I didn't catch that, please repeat", error: "The AI is busy, please say it again", limit: "Please wait a minute", blocked: "The microphone is blocked. Please allow it.", nomic: "Could not turn on the microphone." },
};
// Shown in the poet's bubble while he waits for the answer to start.
const THINKING = {
  tg: ["Бигзор андеша кунам…", "Як лаҳза, ба ёд меорам…", "Ҳоло фикр мекунам…", "Саволи хубест, андеша мекунам…", "Сафҳаҳои хотирамро варақ мезанам…", "Бигзор аз хотир бигзаронам…"],
  ru: ["Дай-ка подумать…", "Минутку, припоминаю…", "Сейчас подумаю…", "Хороший вопрос, размышляю…", "Листаю страницы памяти…", "Позволь вспомнить…"],
  en: ["Let me think…", "One moment, let me remember…", "I am thinking now…", "A good question, I am pondering…", "Turning the pages of my memory…", "Let me recall…"],
};

const state = {
  poet: POETS[0],
  chats: {}, // poetId -> [{role, content, photo?}]
  photo: null, // JPEG (base64) waiting to be sent
  busy: false,
  voiceOn: load("voiceOn", true),
  lang: load("lang", "tg"),
};

// ---------- Setup ----------

for (const p of POETS) {
  const b = document.createElement("button");
  b.className = "poet-btn";
  b.dataset.id = p.id;
  b.innerHTML = `<span class="mini">${avatarSVG(p, "mini-" + p.id)}</span><span><b>${p.short}</b><small>${p.years}</small></span>`;
  b.onclick = () => selectPoet(p.id);
  els.poets.append(b);
}

els.lang.value = state.lang;
els.lang.onchange = () => { state.lang = els.lang.value; save("lang", state.lang); applyUI(); };
els.voice.setAttribute("aria-pressed", String(state.voiceOn));
els.voice.onclick = () => {
  state.voiceOn = !state.voiceOn;
  save("voiceOn", state.voiceOn);
  els.voice.setAttribute("aria-pressed", String(state.voiceOn));
  els.voice.textContent = state.voiceOn ? "🔊" : "🔇";
  if (!state.voiceOn) speech.stop();
};
els.voice.textContent = state.voiceOn ? "🔊" : "🔇";

els.form.onsubmit = (e) => { e.preventDefault(); submit(els.input.value); };
// Typed text also works during a voice conversation
function submit(text) { if (call.active) call.typed(text); else ask(text); }

function applyUI() {
  const t = UI[state.lang];
  els.input.placeholder = t.placeholder;
  els.send.textContent = t.send;
  const p = PHOTO[state.lang] || PHOTO.tg;
  els.photo.title = p.button;
  els.photo.setAttribute("aria-label", p.button);
  els.photoRemove.title = p.remove;
  els.photoRemove.setAttribute("aria-label", p.remove);
  els.photoNote.textContent = p.note;
  const c = CALL[state.lang] || CALL.tg;
  els.call.title = c.button;
  els.call.setAttribute("aria-label", c.button);
  els.callNote.textContent = c.note;
  els.callDone.textContent = c.done;
  els.callSkip.textContent = c.skip;
  els.callEnd.textContent = c.end;
}

function selectPoet(id) {
  const poet = getPoet(id) || POETS[0];
  if (state.busy) return;
  call.end();
  speech.stop();
  setPhoto(null);
  state.poet = poet;
  save("poet", poet.id);
  document.documentElement.style.setProperty("--accent", poet.accent);
  document.querySelectorAll(".poet-btn").forEach((b) => b.classList.toggle("active", b.dataset.id === poet.id));
  renderPortrait(poet);
  els.name.textContent = poet.name;
  els.years.textContent = poet.years;
  els.title.textContent = poet.title;

  els.log.innerHTML = "";
  addMsg("poet", poet.greeting);
  for (const m of state.chats[poet.id] || []) addMsg(m.role === "user" ? "user" : "poet", m.content, m.photo);
  renderChips();
}

function renderChips() {
  els.chips.innerHTML = "";
  if ((state.chats[state.poet.id] || []).length) return;
  for (const q of state.poet.suggestions) {
    const c = document.createElement("button");
    c.className = "chip";
    c.type = "button";
    c.textContent = q;
    c.onclick = () => submit(q);
    els.chips.append(c);
  }
}

function addMsg(kind, text, photo) {
  const div = document.createElement("div");
  div.className = `msg ${kind}`;
  if (kind === "poet") {
    const who = document.createElement("span");
    who.className = "who";
    who.textContent = state.poet.short;
    div.append(who);
  }
  if (photo) {
    const img = document.createElement("img");
    img.className = "msg-photo";
    img.alt = "";
    img.src = "data:image/jpeg;base64," + photo;
    img.onload = () => { els.log.scrollTop = els.log.scrollHeight; };
    div.append(img);
  }
  const body = document.createElement("span");
  body.className = "text";
  body.textContent = text;
  div.append(body);
  els.log.append(div);
  els.log.scrollTop = els.log.scrollHeight;
  return body;
}

// ---------- Chat ----------

async function ask(question) {
  if (state.busy || photoLoading) return { ok: false };
  const photo = state.photo;
  question = question.trim() || (photo ? (PHOTO[state.lang] || PHOTO.tg).question : "");
  if (!question) return { ok: false };
  let result = { ok: true };
  speech.muted = false;
  const poet = state.poet;
  const history = (state.chats[poet.id] ||= []);
  history.push({ role: "user", content: question, ...(photo ? { photo } : {}) });
  addMsg("user", question, photo);
  setPhoto(null);
  els.input.value = "";
  els.chips.innerHTML = "";
  setBusy(true);
  speech.stop();

  const body = addMsg("poet", "");
  body.classList.add("typing");
  const thinking = startThinking(body);
  let reply = "";

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // The greeting is sent too, so the poet knows what he already said.
      body: JSON.stringify({ poet: poet.id, lang: state.lang, voice: call.active, messages: [{ role: "assistant", content: poet.greeting }, ...withRecentPhoto(history)] }),
    });
    if (res.status === 429) throw Object.assign(new Error("rate"), { busy: true });
    if (res.status === 501) throw Object.assign(new Error("photos off"), { photoOff: true });
    if (!res.ok) throw new Error(await res.text());

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf("\n\n")) >= 0) {
        const line = buf.slice(0, i).replace(/^data:\s*/, "");
        buf = buf.slice(i + 2);
        if (!line) continue;
        const ev = JSON.parse(line);
        if (ev.error) throw new Error(ev.error);
        if (ev.t) {
          if (!reply) { thinking.stop(); mouth.talking = true; }
          reply += ev.t;
          body.textContent = reply;
          els.log.scrollTop = els.log.scrollHeight;
          speech.feed(ev.t);
        }
      }
    }
    if (!reply) throw new Error("empty answer");
    speech.flush();
    history.push({ role: "assistant", content: reply });
  } catch (err) {
    console.error(err);
    thinking.stop();
    body.parentElement.classList.add("error");
    body.textContent = (reply ? reply + "\n\n" : "") + (err.busy ? UI[state.lang].tooMany : err.photoOff ? (PHOTO[state.lang] || PHOTO.tg).off : UI[state.lang].error);
    result = { ok: false, limit: !!err.busy };
    history.pop();
    if (photo && !err.photoOff) { setPhoto(photo); els.input.value = question; } // ready to try again
  } finally {
    thinking.stop();
    body.classList.remove("typing");
    setBusy(false);
    mouth.talking = false;
  }
  return result;
}

// Cycles through thinking phrases in the bubble until stop() is called.
function startThinking(body) {
  const phrases = THINKING[state.lang] || THINKING.tg;
  let i = Math.floor(Math.random() * phrases.length);
  const show = () => {
    body.classList.remove("thinking");
    void body.offsetWidth; // restart the fade-in
    body.classList.add("thinking");
    body.textContent = phrases[i++ % phrases.length];
    view.bust?.gesture("think"); // looks up to the side, as if remembering
  };
  show();
  const timer = setInterval(show, 2600);
  return {
    stop() {
      clearInterval(timer);
      if (!body.classList.contains("thinking")) return;
      body.classList.remove("thinking");
      body.textContent = "";
    },
  };
}

function setBusy(b) {
  state.busy = b;
  els.send.disabled = b;
  els.photo.disabled = b;
  els.photoRemove.disabled = b;
  document.querySelectorAll(".poet-btn").forEach((x) => (x.disabled = b));
}

// ---------- Photos ----------
// A photo is shrunk and re-saved as JPEG in the browser, which also drops hidden data
// such as GPS. It lives only in this tab and is sent to the AI with the question.

let photoLoading = false;

function setPhoto(b64) {
  state.photo = b64;
  els.photoBar.hidden = !b64;
  if (b64) els.photoThumb.src = "data:image/jpeg;base64," + b64;
  else els.photoThumb.removeAttribute("src");
  els.photoFile.value = "";
}

async function takePhoto(file) {
  if (!file || state.busy || photoLoading) return;
  photoLoading = true;
  try {
    const img = await createImageBitmap(file, { imageOrientation: "from-image" });
    let b64 = "";
    for (const [max, quality] of [[1600, 0.85], [1280, 0.8], [1024, 0.7]]) {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(img.width * k));
      c.height = Math.max(1, Math.round(img.height * k));
      const g = c.getContext("2d");
      g.fillStyle = "#fff"; // transparent PNGs get a white background
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      b64 = c.toDataURL("image/jpeg", quality).split(",")[1] || "";
      if (b64.length < 1_500_000) break;
    }
    img.close();
    if (!b64) throw new Error("empty image");
    setPhoto(b64);
    els.input.focus();
  } catch (err) {
    console.warn("Photo could not be opened:", err);
    setPhoto(null);
    els.input.placeholder = (PHOTO[state.lang] || PHOTO.tg).bad;
    setTimeout(applyUI, 6000);
  } finally {
    photoLoading = false;
    els.photoFile.value = "";
  }
}

// Follow-up questions ("and the second word?") need the photo too: the newest one is
// sent along for the question it belongs to and the next two.
function withRecentPhoto(history) {
  const users = history.filter((m) => m.role === "user").slice(-3);
  const keep = users.findLast((m) => m.photo);
  return history.map((m) => (m === keep ? m : { role: m.role, content: m.content }));
}

els.photo.onclick = () => els.photoFile.click();
els.photoFile.onchange = () => takePhoto(els.photoFile.files[0]);
els.photoRemove.onclick = () => setPhoto(null);
// Screenshots can be pasted with Ctrl+V
addEventListener("paste", (e) => {
  const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith("image/"));
  if (!item || els.photo.hidden) return;
  e.preventDefault();
  takePhoto(item.getAsFile());
});
// Hide the button when the connected AI cannot read photos
fetch("/api/status").then((r) => r.json()).then((s) => { els.photo.hidden = !s.photos; els.call.hidden = !s.call || !micSupported(); }).catch(() => {});

// ---------- Mouth animation ----------
// The mouth moves while text streams in or the voice is speaking.

const mouth = {
  talking: false,
  ry: 1.6,
  tick() {
    const active = this.talking || speech.speaking;
    els.portrait.classList.toggle("speaking", active);
    const target = active ? 1.6 + Math.random() * 5.5 : 1.6;
    this.ry += (target - this.ry) * 0.5;
    view.bust?.setMouth((this.ry - 1.6) / 5.5);
    const m = els.portrait.querySelector(".mouth");
    if (m) {
      m.setAttribute("ry", this.ry.toFixed(2));
      m.setAttribute("rx", (7 - (this.ry - 1.6) * 0.25).toFixed(2));
    }
  },
};
setInterval(() => mouth.tick(), 90);

// ---------- Voice (browser speech, free) ----------
// Text is read sentence by sentence as it arrives. Browsers have no Tajik
// voice, so Tajik is read with a Russian voice (same Cyrillic letters).

const speech = {
  muted: false, // after hanging up or interrupting, the rest of that answer stays silent
  lastText: 0,
  buf: "",
  queue: 0,
  get speaking() { return this.queue > 0; },
  feed(t) {
    if (this.muted || !(state.voiceOn || call.active) || !("speechSynthesis" in window)) return;
    this.lastText = Date.now();
    this.buf += t;
    let m;
    while ((m = this.buf.match(/^[\s\S]*?[.!?…\n](\s|$)/))) {
      this.say(m[0]);
      this.buf = this.buf.slice(m[0].length);
    }
  },
  flush() {
    if (this.buf.trim()) this.say(this.buf);
    this.buf = "";
  },
  say(text) {
    text = text.replace(/[*_#()«»"]/g, "").trim();
    if (!text || this.muted || !(state.voiceOn || call.active)) return;
    const u = new SpeechSynthesisUtterance(text);
    const voice = pickVoice(state.lang);
    if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = state.lang === "en" ? "en-US" : "ru-RU";
    u.rate = 0.92;
    u.pitch = state.poet.look.age === "old" ? 0.75 : 0.9;
    this.queue++;
    u.onend = u.onerror = () => { this.queue = Math.max(0, this.queue - 1); };
    speechSynthesis.speak(u);
  },
  stop() {
    this.buf = "";
    this.queue = 0;
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  },
};

function pickVoice(lang) {
  const voices = speechSynthesis.getVoices();
  const want = lang === "en" ? ["en"] : lang === "tg" ? ["tg", "ru"] : ["ru"];
  for (const w of want) {
    const list = voices.filter((v) => v.lang.toLowerCase().startsWith(w));
    const male = list.find((v) => /male|dmitry|pavel|david|guy|mark|андрей|дмитрий/i.test(v.name) && !/female/i.test(v.name));
    if (male || list[0]) return male || list[0];
  }
  return null;
}
if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = () => {};

// ---------- Voice conversation ----------
// Like a phone call: listen -> write down -> answer aloud -> listen again, until it is ended.
// The poet's own voice would be heard by the microphone, so it listens only while he is silent.

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const call = {
  active: false, mic: null, stopListening: null, finish: null, typedText: "", id: 0,
  status(key) { els.callStatus.textContent = (CALL[state.lang] || CALL.tg)[key]; els.callBar.dataset.state = key; els.callSkip.hidden = !["thinking", "speaking"].includes(key); els.callDone.hidden = !["listening", "hearing"].includes(key); if (els.callDone.hidden) els.callLevel.style.width = "0"; },
  typed(text) { if (this.stopListening && (text.trim() || state.photo)) { this.typedText = text.trim() || " "; this.stopListening.abort(); } },
  async start() {
    if (this.active || state.busy) return;
    const id = ++this.id;
    this.active = true;
    speech.stop();
    if (rec) rec.abort();
    els.callBar.hidden = false;
    els.call.classList.add("listening");
    els.mic.disabled = true;
    this.status("starting");
    try {
      const mic = await openMic();
      if (id !== this.id) return mic.close(); // ended while the browser was asking for permission
      this.mic = mic;
    } catch (err) {
      console.warn("Microphone:", err);
      if (id !== this.id) return;
      this.status(err.name === "NotAllowedError" ? "blocked" : "nomic");
      await wait(5000);
      if (id === this.id) this.end();
      return;
    }
    let failures = 0;
    while (id === this.id) {
      const text = await this.hear(id);
      if (id !== this.id) return;
      if (text === null) return this.end();      // long silence: don't keep the microphone open
      if (text.problem) {
        this.status(text.problem);
        if (++failures >= 4) { await wait(3000); if (id === this.id) this.end(); return; }
        await wait(text.problem === "limit" ? 15000 : 1500);
        continue;
      }
      this.status("thinking");
      const talking = setInterval(() => { if (id === this.id && speech.speaking) this.status("speaking"); }, 200);
      const r = await ask(text.said);
      if (id === this.id && r.ok) await this.untilSilent(id);
      clearInterval(talking);
      if (id !== this.id) return;
      if (r.ok) { failures = 0; continue; }
      speech.stop();
      this.status(r.limit ? "limit" : "error");
      if (++failures >= 4) { await wait(3000); if (id === this.id) this.end(); return; }
      await wait(r.limit ? 15000 : 1500);
    }
  },
  // One phrase from the person: {said}, {problem} or null after a long silence
  async hear(id) {
    this.status("listening");
    this.typedText = "";
    this.stopListening = new AbortController();
    this.finish = new AbortController();
    const { wav } = await this.mic.listen({ signal: this.stopListening.signal, finish: this.finish.signal, onLevel: (v) => { els.callLevel.style.width = Math.round(v * 100) + "%"; }, onSpeech: () => this.status("hearing") });
    this.stopListening = this.finish = null;
    if (this.typedText) return { said: this.typedText };
    if (!wav || id !== this.id) return null;
    this.status("thinking");
    try {
      const r = await fetch("/api/transcribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ wav, lang: state.lang }) });
      if (r.status === 429) return { problem: "limit" };
      if (!r.ok) return { problem: "error" };
      const { text } = await r.json();
      return text ? { said: text } : { problem: "unclear" };
    } catch { return { problem: "error" }; }
  },
  // Browsers sometimes forget to report the end of speech, so the engine itself is asked too
  async untilSilent(id) {
    let silent = 0;
    while (id === this.id && silent < 3) {
      await wait(150);
      silent = speechSynthesis.speaking || speechSynthesis.pending ? 0 : silent + 1;
    }
    speech.queue = 0;
  },
  skip() { speech.muted = true; speech.stop(); },
  end() {
    if (!this.active) return;
    this.id++;
    this.active = false;
    this.stopListening?.abort();
    this.stopListening = null;
    this.mic?.close();
    this.mic = null;
    speech.muted = true;
    speech.stop();
    els.callBar.hidden = true;
    els.call.classList.remove("listening");
    els.mic.disabled = false;
  },
};
els.call.onclick = () => (call.active ? call.end() : call.start());
els.callDone.onclick = () => call.finish?.abort();
els.callSkip.onclick = () => call.skip();
els.callEnd.onclick = () => call.end();
// Never keep listening in the background
document.addEventListener("visibilitychange", () => { if (document.hidden) call.end(); });
addEventListener("pagehide", () => call.end());

// ---------- Ask by voice (Chrome/Edge) ----------

// Speech is recognised by the browser (Chrome/Edge send it to their servers, so it needs
// internet and the user's permission). Browsers can't recognise Tajik, so in Tajik mode
// it listens in Russian; the poet still answers in Tajik.
const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!Rec) els.mic.hidden = true;
let rec = null;
function micMessage(key) {
  const t = MIC[state.lang] || MIC.tg;
  els.input.value = "";
  els.input.placeholder = t[key] || t.other;
  setTimeout(() => { if (!rec) applyUI(); }, 6000); // back to the normal hint
}
els.mic.onclick = () => {
  if (rec) { rec.stop(); return; } // second click stops listening
  if (state.busy) { micMessage("busy"); return; }
  speech.stop();
  rec = new Rec();
  // If the speech service never starts (Edge with online speech recognition off), say so
  let started = false;
  const watchdog = setTimeout(() => {
    if (started || !rec) return;
    try { rec.abort(); } catch {}
    rec = null;
    els.mic.classList.remove("listening");
    micMessage("no-start");
  }, 5000);
  rec.onstart = () => { started = true; clearTimeout(watchdog); };
  rec.lang = state.lang === "en" ? "en-US" : "ru-RU";
  rec.interimResults = true;
  rec.continuous = false;
  let finalText = "", failed = false;
  els.mic.classList.add("listening");
  els.input.value = "";
  els.input.placeholder = (MIC[state.lang] || MIC.tg).listening;
  rec.onresult = (e) => {
    let interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) finalText += e.results[i][0].transcript;
      else interim += e.results[i][0].transcript;
    }
    els.input.value = (finalText + interim).trim(); // words appear while you speak
  };
  rec.onerror = (e) => {
    failed = true;
    clearTimeout(watchdog);
    if (e.error !== "aborted") micMessage(e.error);
  };
  rec.onend = () => {
    clearTimeout(watchdog);
    if (!rec) return; // already handled by the watchdog
    els.mic.classList.remove("listening");
    rec = null;
    const text = (finalText || els.input.value).trim();
    if (text && !failed) { applyUI(); ask(text); }
    else if (!failed) micMessage("no-speech");
  };
  try { rec.start(); } catch { rec = null; els.mic.classList.remove("listening"); micMessage("other"); }
};

// ---------- Small storage helpers (browser-only conveniences) ----------

function load(k, fallback) {
  try { const v = localStorage.getItem("st-" + k); return v === null ? fallback : JSON.parse(v); } catch { return fallback; }
}
function save(k, v) {
  try { localStorage.setItem("st-" + k, JSON.stringify(v)); } catch { /* ignore */ }
}

// ---------- Start ----------
applyUI();
selectPoet(load("poet", POETS[0].id));
