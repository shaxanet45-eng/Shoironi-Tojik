import { POETS, getPoet } from "./poets.js";
import { avatarSVG } from "./avatar.js";

const $ = (s) => document.querySelector(s);
const els = {
  poets: $("#poets"), portrait: $("#portrait"), name: $("#poet-name"), years: $("#poet-years"),
  title: $("#poet-title"), log: $("#log"), chips: $("#chips"),
  form: $("#form"), input: $("#input"), send: $("#send"), lang: $("#lang"), voice: $("#voice"), newChat: $("#newchat"),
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
  tg: { placeholder: "Саволи худро нависед…", send: "Фиристодан", newChat: "Сӯҳбати нав", error: "Хато шуд. Боз кӯшиш кунед.", tooMany: "Саволҳо зиёд шуданд. Як дақиқа сабр кунед." },
  ru: { placeholder: "Напишите свой вопрос…", send: "Отправить", newChat: "Новый разговор", error: "Ошибка. Попробуйте ещё раз.", tooMany: "Слишком много вопросов. Подождите минуту." },
  en: { placeholder: "Type your question…", send: "Send", newChat: "New chat", error: "Something went wrong. Try again.", tooMany: "Too many questions. Please wait a minute." },
};
// Photo messages
const PHOTO = {
  tg: { button: "Акс илова кунед", remove: "Аксро гиред", note: "Чеҳра, ҳуҷҷат ва маълумоти шахсиро нафиристед: акс ба хидмати AI меравад.", question: "Лутфан, ин аксро фаҳмонед.", bad: "Ин файлро кушода натавонистам. Акси JPG ё PNG интихоб кунед.", off: "Ин AI ҳоло аксро хонда наметавонад." },
  ru: { button: "Добавить снимок", remove: "Убрать снимок", note: "Не отправляйте лица, документы и личные данные: снимок уйдёт в сервис ИИ.", question: "Пожалуйста, объясните этот снимок.", bad: "Не удалось открыть файл. Выберите снимок JPG или PNG.", off: "Этот ИИ пока не умеет читать снимки." },
  en: { button: "Add a photo", remove: "Remove the photo", note: "Don't send faces, documents or personal data: the photo goes to the AI service.", question: "Please explain this photo.", bad: "Could not open this file. Choose a JPG or PNG photo.", off: "This AI cannot read photos yet." },
};
// Shown in the poet's bubble while he waits for the answer to start.
const THINKING = {
  tg: ["Бигзор андеша кунам…", "Як лаҳза, ба ёд меорам…", "Ҳоло фикр мекунам…", "Саволи хубест, андеша мекунам…", "Сафҳаҳои хотирамро варақ мезанам…", "Бигзор аз хотир бигзаронам…"],
  ru: ["Дай-ка подумать…", "Минутку, припоминаю…", "Сейчас подумаю…", "Хороший вопрос, размышляю…", "Листаю страницы памяти…", "Позволь вспомнить…"],
  en: ["Let me think…", "One moment, let me remember…", "I am thinking now…", "A good question, I am pondering…", "Turning the pages of my memory…", "Let me recall…"],
};

// Recorded voices (Tajik only), each checked word by word against its text.
// A suggested question with a recorded answer is answered from here, instantly, without the AI.
// Switched off for now: the Tajik recordings wait until a paid voice plan. Put RECORDED_ON = true to use them again.
const RECORDED_ON = false;
const RECORDED = !RECORDED_ON ? {} : {
  rudaki: {
    greeting: "voices/rudaki-greeting.wav",
    answers: {
      "Шумо дар куҷо таваллуд шудаед?": { text: "Ман дар деҳаи Панҷрӯд, дар наздикии Панҷакент, таваллуд шудаам. Он ҷо кӯҳҳои баланд, ҷӯйҳои соф ва боғҳои сабз дорад. Аз кӯдакӣ шеър мегуфтам ва чанг менавохтам, баъд ба дарбори Сомониён дар Бухоро омадам.", audio: "voices/rudaki-1.wav" },
      "Дар бораи «Бӯи ҷӯи Мӯлиён» нақл кунед": { text: "Як сол амир Наср дар Ҳирот монд ва ба Бухоро баргаштан намехост. Аҳли дарбор аз ман хоҳиш карданд, ки ӯро ба ватан баргардонам. Ман чанг гирифтам ва хондам: Бӯи ҷӯи Мӯлиён ояд ҳаме, ёди ёри меҳрубон ояд ҳаме. Амир чунон мутаассир шуд, ки бе мӯза ба асп нишаст ва рӯ ба Бухоро овард.", audio: "voices/rudaki-2.wav" },
    },
  },
};

const state = {
  poet: POETS[0],
  chats: loadChats(), // poetId -> [{role, content, photo?}], kept in this browser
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
  b.onclick = () => selectPoet(p.id, true);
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

// Starts the conversation with the current poet again.
els.newChat.onclick = () => {
  if (state.busy) return;
  delete state.chats[state.poet.id];
  saveChats();
  selectPoet(state.poet.id);
};

els.form.onsubmit = (e) => { e.preventDefault(); submit(els.input.value); };
function submit(text) { ask(text); }

function applyUI() {
  const t = UI[state.lang];
  els.input.placeholder = t.placeholder;
  els.send.setAttribute("aria-label", t.send);
  els.send.title = t.send;
  els.newChat.title = t.newChat;
  els.newChat.setAttribute("aria-label", t.newChat);
  const p = PHOTO[state.lang] || PHOTO.tg;
  els.photo.title = p.button;
  els.photo.setAttribute("aria-label", p.button);
  els.photoRemove.title = p.remove;
  els.photoRemove.setAttribute("aria-label", p.remove);
  els.photoNote.textContent = p.note;
}

function selectPoet(id, byClick = false) {
  const poet = getPoet(id) || POETS[0];
  if (state.busy) return;
  speech.stop();
  // The greeting is heard only after a click (browsers block sound before the visitor touches the page).
  if (byClick && state.voiceOn && state.lang === "tg" && RECORDED[poet.id]?.greeting) speech.playFile(RECORDED[poet.id].greeting);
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
  const recorded = !photo && state.lang === "tg" && RECORDED[poet.id]?.answers[question];
  if (recorded) {
    // Shown word by word while the recording plays; no AI call.
    if (state.voiceOn) speech.playFile(recorded.audio);
    mouth.talking = true;
    const words = recorded.text.split(" ");
    for (let i = 1; i <= words.length; i++) {
      body.textContent = words.slice(0, i).join(" ");
      els.log.scrollTop = els.log.scrollHeight;
      await new Promise((r) => setTimeout(r, 70));
    }
    history.push({ role: "assistant", content: recorded.text });
    saveChats();
    body.classList.remove("typing");
    mouth.talking = false;
    setBusy(false);
    return result;
  }
  const thinking = startThinking(body);
  let reply = "";

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // The greeting is sent too, so the poet knows what he already said.
      body: JSON.stringify({ poet: poet.id, lang: state.lang, messages: [{ role: "assistant", content: poet.greeting }, ...withRecentPhoto(history)] }),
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
    saveChats();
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
fetch("/api/status").then((r) => r.json()).then((s) => { els.photo.hidden = !s.photos; realVoices = s.voices || []; }).catch(() => {});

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

// Poets with a real (Gemini) voice: the whole reply is sent to /api/voice when it is complete
// and played as one recording. If that fails (daily limit, no internet), the poet stays silent.
let realVoices = [];
const speech = {
  muted: false,
  lastText: 0,
  buf: "",
  full: "",
  queue: 0,
  gen: 0, // grows on stop(), so a late recording of an old reply is never played
  audio: null,
  get speaking() { return this.queue > 0 || (this.audio && !this.audio.paused); },
  get real() { return realVoices.includes(state.poet.id); },
  feed(t) {
    // No voice for Tajik for now: browser voices read it badly. Russian and English are read by the browser.
    if (this.muted || !state.voiceOn || state.lang === "tg") return;
    if (this.real) { this.full += t; return; }
    if (!("speechSynthesis" in window)) return;
    this.lastText = Date.now();
    this.buf += t;
    let m;
    while ((m = this.buf.match(/^[\s\S]*?[.!?…\n](\s|$)/))) {
      this.say(m[0]);
      this.buf = this.buf.slice(m[0].length);
    }
  },
  flush() {
    if (this.real) { const text = this.full; this.full = ""; if (text.trim()) this.playReal(text); return; }
    if (this.buf.trim()) this.say(this.buf);
    this.buf = "";
  },
  playFile(url) {
    this.stop();
    const a = (this.audio = new Audio(url));
    a.onended = a.onerror = () => { if (this.audio === a) this.audio = null; };
    a.play().catch(() => { if (this.audio === a) this.audio = null; });
  },
  async playReal(text) {
    const gen = this.gen;
    const poet = state.poet;
    try {
      const res = await fetch("/api/voice", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ poet: poet.id, lang: state.lang, text }) });
      if (!res.ok) throw new Error("voice " + res.status);
      const url = URL.createObjectURL(await res.blob());
      if (gen !== this.gen || state.poet !== poet || !state.voiceOn) return URL.revokeObjectURL(url);
      const a = (this.audio = new Audio(url));
      a.onended = a.onerror = () => { URL.revokeObjectURL(url); if (this.audio === a) this.audio = null; };
      await a.play();
    } catch (err) {
      // The poet stays silent (the answer is still there as text): the browser voice reads Tajik badly.
      console.warn("Real voice unavailable, the answer stays text only:", err.message);
    }
  },
  say(text) {
    text = text.replace(/[*_#()«»"]/g, "").trim();
    if (!text || this.muted || !state.voiceOn) return;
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
    this.full = "";
    this.gen++;
    if (this.audio) { this.audio.pause(); this.audio = null; }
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

// ---------- Small storage helpers (browser-only conveniences) ----------

// Chats are saved in this browser only (nothing is stored on the server), without photos,
// the last 40 messages per poet, so a page reload does not lose the conversation.
function loadChats() {
  const c = load("chats", {});
  return c && typeof c === "object" ? c : {};
}
function saveChats() {
  const out = {};
  for (const [id, list] of Object.entries(state.chats))
    if (list.length) out[id] = list.slice(-40).map((m) => ({ role: m.role, content: m.content }));
  save("chats", out);
}

function load(k, fallback) {
  try { const v = localStorage.getItem("st-" + k); return v === null ? fallback : JSON.parse(v); } catch { return fallback; }
}
function save(k, v) {
  try { localStorage.setItem("st-" + k, JSON.stringify(v)); } catch { /* ignore */ }
}

// ---------- Start ----------
applyUI();
selectPoet(load("poet", POETS[0].id));
