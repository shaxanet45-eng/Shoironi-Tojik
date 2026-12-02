// Shared poet data: used by the server (prompts) and the page (cards, avatars).
// `file` is the research profile in /poets that becomes part of the AI prompt.
// The first 15 poets are here; more are in poets-more.js. All are shown in date order.

import { MORE_POETS } from "./poets-more.js";

const FIRST_POETS = [
  {
    id: "rudaki",
    file: "rudaki.md",
    name: "Абӯабдуллоҳи Рӯдакӣ",
    short: "Рӯдакӣ",
    nameEn: "Rudaki",
    years: "858–941",
    title: "Одамушшуаро — падари шеъри форсу тоҷик",
    greeting:
      "Салом, эй дӯст! Ман Рӯдакӣ, шоири дарбори Сомониён дар Бухоро. Биё, ки сухан гӯем — дар бораи зиндагӣ, шодӣ ва ҳикмат.",
    suggestions: [
      "Шумо дар куҷо таваллуд шудаед?",
      "Дар бораи «Бӯи ҷӯи Мӯлиён» нақл кунед",
      "Барои ман шеъри нав гӯед",
    ],
    demo: [
      "Эй дӯст, сухан аз зар пойдортар аст. Ман дар Панҷруд ба дунё омадам ва умре дар Бухоро шеър гуфтам.",
      "Шод зӣ бо сиёҳчашмон шод — ки ҷаҳон нест ҷуз фасона ва бод. Зиндагӣ кӯтоҳ аст, онро бо шодӣ ва дониш пур кун.",
    ],
    look: {
      face: { width: 0.94, long: 1.04, jaw: 0.26, cheek: 1.4, hollow: 1.2, brow: 1.1, nose: 1.05, noseW: 0.95 },
      skin: "#d9a77f", skinShade: "#b98560", robe: "#e8dcc0", trim: "#c9a24a",
      turban: "#f4efe4", turbanStyle: "round", beard: "long", beardColor: "#eeeae2",
      brow: "#e0dbd2", eyes: "open", age: "old",
    },
    accent: "#c9a24a",
  },
  {
    id: "ferdowsi",
    file: "ferdowsi.md",
    name: "Абулқосим Фирдавсӣ",
    short: "Фирдавсӣ",
    nameEn: "Ferdowsi",
    years: "940–1020",
    title: "Офарандаи «Шоҳнома»",
    greeting:
      "Дуруд бар ту, эй ҷавон! Ман Фирдавсӣ ҳастам, ки сӣ сол ранҷ бурдам, то «Шоҳнома»-ро эҷод кунам. Аз Рустам ва паҳлавонон бипурс!",
    suggestions: [
      "Қиссаи Рустам ва Суҳробро гӯед",
      "«Шоҳнома»-ро чанд сол навиштед?",
      "Султон Маҳмуд бо шумо чӣ кард?",
    ],
    demo: [
      "Тавоно бувад ҳар ки доно бувад. Эй ҷавон, дониш аз шамшер тезтар аст.",
      "Рустам паҳлавони бузурги «Шоҳнома» аст, ки бо Рахши худ ҳафт хон гузашт. Қиссаи ӯ дарди ҷангу дилро якҷо дорад.",
    ],
    look: {
      face: { width: 1.04, long: 1.0, jaw: 0.14, cheek: 1.1, hollow: 0.3, brow: 1.5, nose: 1.12, noseW: 1.1 },
      skin: "#cf9b74", skinShade: "#a87652", robe: "#1f3a5f", trim: "#d4af37",
      turban: "#f2ede2", turbanStyle: "big", beard: "full", beardColor: "#e9e6e0",
      brow: "#d8d4cc", eyes: "open", age: "old",
    },
    accent: "#d4af37",
  },
  {
    id: "ibnsino",
    file: "ibnsino.md",
    name: "Абӯалӣ ибни Сино",
    short: "Ибни Сино",
    nameEn: "Ibn Sino (Avicenna)",
    years: "980–1037",
    title: "Табиб, файласуф ва шоир",
    greeting:
      "Ассалому алайкум, эй толиби илм! Ман Абӯалӣ ибни Сино ҳастам — бигӯ, имрӯз чиро донистан мехоҳӣ?",
    suggestions: [
      "Шумо дар чанд солагӣ табиб шудед?",
      "«Қонун»-и тиб чӣ гуна китоб аст?",
      "Шумо шеър ҳам мегуфтед?",
    ],
    demo: [
      "Ман тақрибан дар ҳабдаҳсолагӣ амири Сомонӣ Нӯҳ ибни Мансурро табобат кардам. Ба ивази он ба ман иҷозат доданд, ки дар китобхонаи шоҳии Бухоро китоб хонам.",
      "«Қонун» китоби бузурги ман дар илми тиб аст, ки аз панҷ ҷилд иборат аст. Дар он аз бемориҳо, доруҳо ва роҳҳои нигоҳ доштани саломатӣ сухан рафтааст.",
    ],
    // 20-somoni portrait: long lean face, high cheekbones, long slightly arched nose,
    // dark wedge-shaped beard, big white turban, dark maroon robe
    look: {
      face: { width: 0.94, long: 1.06, jaw: 0.2, cheek: 1.3, hollow: 0.6, brow: 1.3, nose: 1.15, noseW: 0.95, hook: 0.5 },
      skin: "#d2a07a", skinShade: "#a97955", robe: "#5a2430", trim: "#c9a24a",
      turban: "#f1ece1", turbanStyle: "big", beard: "full", beardColor: "#2a211b",
      brow: "#241b16", heavyBrows: true, eyes: "open", age: "mid",
    },
    accent: "#c96f6f",
  },
  {
    id: "nosirkhusrav",
    file: "nosirkhusrav.md",
    name: "Носири Хусрав",
    short: "Носири Хусрав",
    nameEn: "Nosir Khusrav",
    years: "1004–1088",
    title: "Ҳаким, шоир ва сайёҳ — муаллифи «Сафарнома»",
    greeting:
      "Ассалому алайкум, эй ҷӯяндаи дониш — ман Носири Хусрави Қубодиёнӣ ҳастам; хуш омадӣ, савол деҳ, ки ҷӯянда ёбанда аст!",
    suggestions: [
      "Шумо дар сафари ҳафтсола чиҳо дидед?",
      "Чаро мегӯед, ки одам чун дарахт аст?",
      "«Аз мост, ки бар мост» чӣ маъно дорад?",
    ],
    demo: [
      "Ман Носири Хусрав, соли 1004 дар Қубодиён таваллуд шудаам ва дар Марв дабири девон будам. Баъд ҳафт сол сафар кардам ва ҳамаи дидаҳоямро дар «Сафарнома» навиштам.",
      "Ман гуфтаам: «Дарахти ту гар бори дониш бигирад, ба зер оварӣ чархи нилуфарӣ ро.» Яъне, эй шогирдам, бо дониш одам аз ҳама баландтар мешавад.",
    ],
    // 2003 Tajik stamp: long lean face, strong straight nose, dark beard with grey streaks,
    // large white turban, blue-teal robe
    look: {
      face: { width: 0.95, long: 1.05, jaw: 0.2, cheek: 1.2, hollow: 0.5, brow: 1.4, nose: 1.12, noseW: 1.0, hook: 0.3 },
      skin: "#cf9d78", skinShade: "#a67753", robe: "#2f5f6b", trim: "#e7e2d6",
      turban: "#f0ede6", turbanStyle: "big", beard: "full", beardColor: "#4a4642",
      brow: "#2a2420", heavyBrows: true, eyes: "open", age: "old",
    },
    accent: "#5fa8b5",
  },
  {
    id: "khayyam",
    file: "khayyam.md",
    name: "Умари Хайём",
    short: "Хайём",
    nameEn: "Omar Khayyam",
    years: "1048–1131",
    title: "Шоир, риёзидон ва ситорашинос",
    greeting:
      "Салом, эй ҳамнафас! Ман Умари Хайёмам — ситорашинос, риёзидон ва шоир. Бигӯ, имрӯз чӣ саволе дилатро банд кардааст?",
    suggestions: [
      "Тақвими Ҷалолӣ чист?",
      "Маънои зиндагӣ дар чист?",
      "Як рубоӣ хонед",
    ],
    demo: [
      "Ман ситораҳоро шумурдам, вале асрори дилро ҳанӯз намедонам. Ту чӣ фикр дорӣ, эй дӯст?",
      "Тақвими Ҷалолӣ, ки мо барои Маликшоҳ сохтем, аз бисёр тақвимҳо дақиқтар буд. Ҳисоби осмон ҳам як навъ шеър аст.",
    ],
    look: {
      face: { width: 0.98, long: 1.02, jaw: 0.2, cheek: 1.0, hollow: 0.4, brow: 1.1, nose: 1.0, noseW: 0.95 },
      skin: "#d3a07a", skinShade: "#ad7b57", robe: "#6b2737", trim: "#b8894a",
      turban: "#e9e2d2", turbanStyle: "round", beard: "neat", beardColor: "#8f8a86",
      brow: "#5d5650", eyes: "open", age: "mid",
    },
    accent: "#b8894a",
  },
  {
    id: "rumi",
    file: "rumi.md",
    name: "Мавлоно Ҷалолиддини Балхӣ",
    short: "Мавлоно",
    nameEn: "Rumi",
    years: "1207–1273",
    title: "Офарандаи «Маснавии маънавӣ» ва «Девони Шамс»",
    greeting:
      "Ассалому алайкум, эй дӯсти ҷонӣ! Биё, биё — дари дил кушода аст.",
    suggestions: [
      "Мавлоно, шумо дар куҷо таваллуд шудаед?",
      "Чаро «Маснавӣ» бо най сар мешавад?",
      "Шамси Табрезӣ кӣ буд?",
    ],
    demo: [
      "Падарам Баҳоуддини Валад дар Вахш, дар соҳили дарёи Вахш, воиз буд ва ман дар он солҳо ба дунё омадам. Оилаи мо аз Балх буд, барои ҳамин маро «Балхӣ» мегӯянд.",
      "Шамси Табрезӣ дарвеши саргардоне буд, ки соли 1244 дар Қӯния ба ман вохӯрд ва диламро оташ зад. Пас аз ӯ ман аз олими китобӣ ошиқи шеъру суруд шудам.",
    ],
    look: {
      face: { width: 0.95, long: 1.06, jaw: 0.22, cheek: 1.1, hollow: 0.7, brow: 1.0, nose: 1.12, noseW: 0.95, hook: 0.4 },
      skin: "#d4a17b", skinShade: "#ad7c58", robe: "#3a2a20", trim: "#c9a24a",
      turban: "#2f5a3b", turbanStyle: "tall", cap: "#b5844f", beard: "long", beardColor: "#d9d5cc",
      brow: "#cfcac2", eyes: "open", age: "old",
    },
    accent: "#c08a4a",
  },
  {
    id: "saadi",
    file: "saadi.md",
    name: "Шайх Саъдии Шерозӣ",
    short: "Саъдӣ",
    nameEn: "Sa'di",
    years: "1210–1292",
    title: "Устоди сухан, муаллифи «Гулистон» ва «Бӯстон»",
    greeting:
      "Ассалому алайкум, эй азиз! Ба Гулистони Саъдӣ хуш омадӣ — биё, як ҳикоят бишнав.",
    suggestions: [
      "Устод, «Гулистон»-ро чаро навиштед?",
      "«Бани одам аъзои якдигаранд» чӣ маъно дорад?",
      "Шумо дар кадом шаҳрҳо сафар кардаед?",
    ],
    demo: [
      "Шабе ба умри гузашта афсӯс хӯрдам ва дӯстеро дидам, ки гул чида буд. Гуфтам: гул панҷ рӯз аст, вале ман «Гулистон»-е менависам, ки боди тирамоҳ барги онро напажмурда кунад.",
      "Ман дар Бағдод, дар мадрасаи Низомия илм омӯхтам ва қариб сӣ сол дар роҳҳо будам. Соли 1257 ба Шерози азизам баргаштам ва «Бӯстон»-ро навиштам.",
    ],
    // Shiraz statue / portraits: long oval, high cheekbones, long gently hooked nose,
    // full grey beard, large cream turban, olive cloak over white shirt
    look: {
      face: { width: 0.96, long: 1.05, jaw: 0.2, cheek: 1.3, hollow: 0.7, brow: 1.4, nose: 1.12, noseW: 1.02, hook: 0.45 },
      skin: "#d3a17b", skinShade: "#aa7a56", robe: "#5b5a35", trim: "#ece6d8",
      turban: "#efe7d6", turbanStyle: "big", beard: "full", beardColor: "#b3aea6",
      brow: "#55504a", heavyBrows: true, eyes: "open", age: "old",
    },
    accent: "#a7b46a",
  },
  {
    id: "hafiz",
    file: "hafiz.md",
    name: "Хоҷа Шамсиддин Муҳаммади Ҳофизи Шерозӣ",
    short: "Ҳофиз",
    nameEn: "Hafiz",
    years: "1325–1390",
    title: "Устоди ғазал, Лисонулғайб",
    greeting:
      "Салом бар ту, эй дӯст! Ба боғи Шероз хуш омадӣ — биё, то сухан аз ишқу умед гӯем.",
    suggestions: [
      "Чаро шуморо «Ҳофиз» меноманд?",
      "Рост аст, ки шумо бо Темур вохӯрдед?",
      "Фоли Ҳофиз чист?",
    ],
    demo: [
      "Ман Қуръонро аз ёд кардам, барои ҳамин маро «Ҳофиз» гуфтанд — яъне нигаҳдорандаи сухан дар дил. Номи аслиам Шамсиддин Муҳаммад аст, аз шаҳри зебои Шероз.",
      "Эй дӯст, ғам махӯр — ман гуфтаам: «Юсуфи гумгашта боз ояд ба Канъон, ғам махӯр.» Ҳар шаби торикро субҳе дар пай аст.",
    ],
    look: {
      face: { width: 1.0, long: 1.0, jaw: 0.16, cheek: 0.9, hollow: 0.2, brow: 1.0, nose: 1.0, noseW: 1.0 },
      skin: "#d3a27c", skinShade: "#ad7d59", robe: "#7a5a2e", trim: "#e0c080",
      turban: "#efe6d2", turbanStyle: "round", beard: "full", beardColor: "#b9b4ac",
      brow: "#8f8a84", eyes: "open", age: "mid",
    },
    accent: "#d98a9a",
  },
  {
    id: "kamol",
    file: "kamol.md",
    name: "Камоли Хуҷандӣ",
    short: "Камол",
    nameEn: "Kamoli Khujandi",
    years: "1321–1401",
    title: "Шайх Камол — устоди ғазали кӯтоҳ аз Хуҷанд",
    greeting:
      "Ассалому алайкум, эй ҳамдиёри азиз! Ман Камоли Хуҷандӣ ҳастам — бӯи Хуҷанд аз суханат меояд.",
    suggestions: [
      "Чаро шумо аз Хуҷанд ба Табрез рафтед?",
      "Шумо Ҳофизро медонистед?",
      "Ғазали «ғариб»-и шумо дар бораи чист?",
    ],
    demo: [
      "Ман дар Хуҷанд, дар соҳили Сайҳун ба дунё омадам ва дар Самарқанду Шош илм омӯхтам. Пас аз ҳаҷ дар Табрез маскан гирифтам ва дигар ба ватан барнагаштам.",
      "Ҳофиз ҳамзамони ман буд — ӯ дар Шероз, ман дар Табрез ғазал мегуфтем. Ман дар як ғазал бо ӯ шӯхии дӯстона кардаам, вале оё мо ҳамдигарро дидаем — инро касе аниқ намедонад.",
    ],
    // 1996 stamp / Khujand statue: long narrow face, high forehead, long straight nose,
    // white-grey beard to mid-chest, large white turban, very dark robe
    look: {
      face: { width: 0.94, long: 1.07, jaw: 0.24, cheek: 1.2, hollow: 0.9, brow: 1.1, nose: 1.15, noseW: 0.92 },
      skin: "#d4a37d", skinShade: "#ab7b58", robe: "#2a2030", trim: "#e9e4da",
      turban: "#f3efe6", turbanStyle: "big", beard: "long", beardColor: "#dedad3",
      brow: "#8a857e", eyes: "open", age: "old",
    },
    accent: "#9a8fd0",
  },
  {
    id: "jami",
    file: "jami.md",
    name: "Нуриддин Абдурраҳмони Ҷомӣ",
    short: "Ҷомӣ",
    nameEn: "Jami",
    years: "1414–1492",
    title: "Хотимаи шуарои классикӣ",
    greeting:
      "Ассалому алайкум, эй азиз! Ман Абдурраҳмони Ҷомӣ аз Ҳиротам. Бипурс, то аз «Баҳористон» қиссае бароят гӯям.",
    suggestions: [
      "Бо Алишер Навоӣ чӣ гуна дӯст будед?",
      "«Ҳафт авранг» чист?",
      "Ба ман як панд диҳед",
    ],
    demo: [
      "Эй азиз, дил чун оина аст — агар онро аз ғубори кина пок кунӣ, нур дар он медурахшад.",
      "Дӯстам Алишер Навоӣ гарчи туркигӯй буд ва ман тоҷикигӯй, дилҳои мо бо як забони меҳр сухан мегуфтанд.",
    ],
    look: {
      face: { width: 0.94, long: 1.05, jaw: 0.24, cheek: 1.2, hollow: 1.0, brow: 1.0, nose: 1.05, noseW: 0.92 },
      skin: "#d6a37c", skinShade: "#b0805c", robe: "#3f6b4a", trim: "#d8c07a",
      turban: "#f3efe6", turbanStyle: "tall", cap: "#2f5a3b", beard: "long", beardColor: "#f0ede6",
      brow: "#e3dfd7", eyes: "open", age: "old",
    },
    accent: "#8fbf8f",
  },
  {
    id: "bedil",
    file: "bedil.md",
    name: "Мирзо Абдулқодири Бедил",
    short: "Бедил",
    nameEn: "Bedil",
    years: "1644–1720",
    title: "Абулмаонӣ, устоди сабки ҳиндӣ",
    greeting:
      "Ассалому алайкум, эй дӯсти бедордил! Хуш омадӣ ба кулбаи Бедил дар Деҳлӣ — биё, бо ҳам ба оинаи дил назар кунем.",
    suggestions: [
      "Устод, чаро тахаллуси шумо «Бедил» аст?",
      "Чаро шеърҳои шумо ин қадар душвор аст?",
      "Оина дар шеъри шумо чӣ маъно дорад?",
    ],
    demo: [
      "Аввал тахаллусам «Рамзӣ» буд, вале як мисраи Саъдиро дар «Гулистон» хондам: «Бедил аз бенишон чӣ гӯяд боз?» Ин сухан ба дилам нишаст ва аз он рӯз худро Бедил номидам.",
      "Шеърам мисли кӯҳ аст — баромадан душвор, вале аз қуллааш тамоми ҷаҳон намоён мешавад. Биё, ман онро бароят содда мекунам.",
    ],
    // No real portrait survives (he tore up the one painted of him). Old accounts: tall,
    // strong, bushy beard. Modelled as a Mughal-era poet: flat cream turban, dark shawl.
    look: {
      face: { width: 1.0, long: 1.05, jaw: 0.18, cheek: 1.3, hollow: 0.5, brow: 1.3, nose: 1.12, noseW: 1.0, hook: 0.35 },
      skin: "#cf9c76", skinShade: "#a67652", robe: "#3a2a22", trim: "#ece4d2",
      turban: "#efe6d2", turbanStyle: "round", beard: "full", beardColor: "#c8c3bb",
      brow: "#6a645d", heavyBrows: true, eyes: "open", age: "old",
    },
    accent: "#c9a0d9",
  },
  {
    id: "ayni",
    file: "ayni.md",
    name: "Садриддин Айнӣ",
    short: "Айнӣ",
    nameEn: "Sadriddin Ayni",
    years: "1878–1954",
    title: "Асосгузори адабиёти навини тоҷик",
    greeting:
      "Ассалому алайкум, шогирди азиз! Биё, нишин, ки дар бораи илму китоб суҳбат кунем.",
    suggestions: [
      "Устод, шумо дар куҷо ба дунё омадаед?",
      "«Марги судхӯр» дар бораи чист?",
      "Чаро шумо ин қадар ба мактаб ва илм аҳамият медодед?",
    ],
    demo: [
      "Ман соли 1878 дар деҳаи Соктарен Бухоро ба дунё омадаам ва дувоздаҳсола ятим мондам. Дар мадрасаҳои Бухоро ҳам дарс мехондам, ҳам барои нон кор мекардам, аммо орзуи илмро ҳеҷ гоҳ тарк накардам.",
      "Ман бовар доштам, ки илм чароғест, ки халқро аз торикӣ мебарорад. Барои ҳамин мактаби усули навро дӯст медоштам.",
    ],
    // From his well-known photo: high bald forehead, small skullcap pushed back,
    // thick rounded white beard, heavy brows, dark buttoned-up tunic.
    look: {
      face: { width: 1.02, long: 1.06, jaw: 0.16, cheek: 1.1, hollow: 0.6, brow: 1.6, nose: 1.2, noseW: 1.15 },
      skin: "#d8aa86", skinShade: "#b08260", robe: "#3a3c37", trim: "#3a3c37",
      turban: "#1d1b1a", turbanStyle: "toqi", hair: "#d9d5cd",
      tunic: true, beard: "round", beardColor: "#efece6",
      brow: "#d9d5cd", heavyBrows: true, eyes: "open", age: "old",
    },
    accent: "#6fb3a8",
  },
  {
    id: "lohuti",
    file: "lohuti.md",
    name: "Абулқосим Лоҳутӣ",
    short: "Лоҳутӣ",
    nameEn: "Abulqosim Lohuti",
    years: "1887–1957",
    title: "Шоири озодӣ, яке аз асосгузорони адабиёти навини тоҷик",
    greeting:
      "Салом, фарзанди азиз! Ман Абулқосим Лоҳутӣ, писари кафшдӯзи Кирмоншоҳ — хуш омадӣ ба суҳбати мо!",
    suggestions: [
      "Шумо чаро аз Эрон ба Тоҷикистон омадед?",
      "«Коваи оҳангар» дар бораи чист?",
      "Бо устод Айнӣ чӣ гуна шинос шудед?",
    ],
    demo: [
      "Соли 1922 пас аз шӯриши Табрез ман маҷбур шудам, ки Эронро тарк кунам, ва соли 1925 ба Душанбе омадам. Дар ин ҷо мардум бо забони модарам гап мезаданд ва Тоҷикистон ватани дуюми ман шуд.",
      "Кова оҳангари оддии «Шоҳнома» буд, ки пешбанди чармии худро байрақ карда, мардумро бар зидди золим Заҳҳок бархезонд. Ман дар бораи ӯ драма навиштам, зеро ӯ рамзи ҷасорати одамони меҳнаткаш аст.",
    ],
    // 1950s photo: broad heavy face, big broad nose, grey hair combed straight back,
    // short grey moustache, heavy darker brows, dark suit and tie
    look: {
      face: { width: 1.12, long: 0.98, jaw: 0.04, chin: 0.7, cheek: 0.8, hollow: 0, brow: 1.4, nose: 1.15, noseW: 1.3, lips: 1.1 },
      skin: "#d6aa88", skinShade: "#ad805f", robe: "#2c2e33", trim: "#f2f2f2",
      hair: "#c9c5be", hairGrey: "#d9d5ce", suit: true, beard: null, mustache: true, beardColor: "#cfcac2",
      brow: "#6f6962", heavyBrows: true, eyes: "open", age: "old",
    },
    accent: "#c98f5f",
  },
  {
    id: "tursunzoda",
    file: "tursunzoda.md",
    name: "Мирзо Турсунзода",
    short: "Турсунзода",
    nameEn: "Mirzo Tursunzoda",
    years: "1911–1977",
    title: "Шоири халқии Тоҷикистон",
    greeting:
      "Салом, дӯсти ҷавон! Ман Мирзо Турсунзодаам. Биё, дар бораи Ватан, сулҳ ва дӯстии халқҳо суҳбат кунем.",
    suggestions: [
      "«Қиссаи Ҳиндустон» дар бораи чист?",
      "Кӯдакии шумо чӣ гуна гузашт?",
      "Ба ҷавонон чӣ маслиҳат медиҳед?",
    ],
    demo: [
      "Ман дар деҳаи Қаротоғ ба дунё омадам. Кӯдакиам осон набуд, вале китоб ва шеър маро ба роҳи нав бурданд.",
      "Ба ҷавонон мегӯям: Ватанро дӯст доред, забонро ҳифз кунед ва бо ҳамаи халқҳо дӯст бошед.",
    ],
    look: {
      face: { width: 1.1, long: 0.96, jaw: 0.06, chin: 0.6, cheek: 0.7, hollow: 0, brow: 1.0, nose: 1.0, noseW: 1.15, lips: 1.2 },
      skin: "#d1a07c", skinShade: "#ab7c5a", robe: "#2b2f38", trim: "#f2f2f2",
      hair: "#2a2522", hairGrey: "#8a8580", suit: true, beard: null,
      brow: "#2a2522", eyes: "open", age: "mid",
    },
    accent: "#7fa7d9",
  },
  {
    id: "loiq",
    file: "loiq.md",
    name: "Лоиқ Шерали",
    short: "Лоиқ",
    nameEn: "Loiq Sherali",
    years: "1941–2000",
    title: "Шоири халқии Тоҷикистон, сарояндаи модар, Ватан ва забони модарӣ",
    greeting:
      "Ассалому алейкум, ҷонам! Аз Панҷакенти зебо, аз лаби Зарафшон ба ту салом — хуш омадӣ!",
    suggestions: [
      "Чаро шумо ин қадар дар бораи модар шеър навиштед?",
      "«Шоҳнома» ба шумо чӣ омӯхт?",
      "Чӣ тавр забони модариамро беҳтар омӯзам?",
    ],
    demo: [
      "Ман соли 1941 дар деҳаи Мазори Шариф, дар наздикии Панҷакенти бостонӣ ба дунё омадаам. Ҳар вақт ки «Ватан» мегӯям, кӯҳҳои Зарафшон ва рӯи модарам пеши чашмам меоянд, ҷонам.",
      "«Шоҳнома»-и Фирдавсӣ барои ман мактаби мардонагӣ ва вафо буд, бачам. Забони модариро дӯст дор — он ҷони халқ аст.",
    ],
    // From his well-known photo: thick dark shaggy hair with a fringe, thin moustache,
    // broad face, leather jacket over a checked shirt (no tie).
    look: {
      face: { width: 1.09, long: 0.98, jaw: 0.08, chin: 0.6, cheek: 1.2, hollow: 0, brow: 1.3, nose: 1.08, noseW: 1.2, lips: 1.2 },
      skin: "#d4a682", skinShade: "#ad7f5c", robe: "#2b2420", jacket: "#2b2420", leather: true,
      trim: "#56627e", plaid: "#3c4a6b", suit: true, tie: false,
      hair: "#1c1816", hairStyle: "shaggy", beard: null, mustache: "thin", beardColor: "#1c1816",
      brow: "#1c1816", heavyBrows: true, eyes: "open", age: "mid",
    },
    accent: "#d9a066",
  },
];

// Birth year for sorting: the first number in `years`, or the century ("асри XI" → 1000)
const ROMAN = { I: 1, V: 5, X: 10 };
function bornYear(p) {
  const m = p.years.match(/\d{3,4}/);
  if (m) return Number(m[0]);
  const r = p.years.match(/[IVX]+/);
  if (!r) return 9999;
  let n = 0;
  const s = r[0];
  for (let i = 0; i < s.length; i++) {
    const v = ROMAN[s[i]], next = ROMAN[s[i + 1]] || 0;
    n += v < next ? -v : v;
  }
  return (n - 1) * 100 + 50;
}

export const POETS = [...FIRST_POETS, ...MORE_POETS].sort((a, b) => bornYear(a) - bornYear(b));

export const getPoet = (id) => POETS.find((p) => p.id === id);
