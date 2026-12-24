export type HookLetter = "A" | "B" | "C";

export type HookVariant = {
  letter: HookLetter;
  text: string;
  frameTitle: string;
  frameSub: string;
  hold2s: number;
  completion: number;
  winChance: number;
  views: string;
  rangeStart: number;
  rangeEnd: number;
  deltaHold: string;
  deltaCompletion: string;
  score: number;
  note: string;
};

export type ChecklistItem = {
  status: "ok" | "warn" | "info";
  text: string;
};

export type HistoryEvent = {
  time: string;
  text: string;
  tone: "ok" | "warn" | "neutral";
};

export type VideoItem = {
  number: number;
  thumbClass: string;
  thumbGlyph: string;
  thumbSub: string;
  scene: "errors" | "tested" | "streak";
  format: string;
  topic: string;
  mode: string;
  owner: "me" | "anya";
  ownerLabel: string;
  watching?: boolean;
  waiting: string;
  urgent: boolean;
  score: number;
  slot: string | null;
  slotShort: string;
  slotHint: string;
  slotTone: "amber" | "blue";
  ref: string;
  cta: string;
  duration: string;
  generated: string;
  checks: ChecklistItem[];
  history: HistoryEvent[];
  comment: {
    author: string;
    initials: string;
    tone: "blue" | "amber";
    time: string;
    text: string;
  };
  hooks: HookVariant[];
};

export const videos: VideoItem[] = [
  {
    number: 142,
    thumbClass: "vf-thumb-indigo",
    thumbGlyph: "3",
    thumbSub: "ошибки",
    scene: "errors",
    format: "Разбор ошибки",
    topic: "Почему ролики не смотрят до конца",
    mode: "Тема моя",
    owner: "me",
    ownerLabel: "Вы",
    waiting: "12 мин",
    urgent: false,
    score: 82,
    slot: "12:00",
    slotShort: "слот 12:00 свободен",
    slotHint: "Слот 12:00 свободен · до него 2 ч 46 мин",
    slotTone: "amber",
    ref: "Ref #12 · «Ошибки в первые 2 секунды» · TikTok, 2,1 млн",
    cta: "«Сохрани, чтобы не потерять»",
    duration: "0:34",
    generated: "09:02 · черновик v3",
    checks: [
      { status: "ok", text: "Субтитры синхронизированы · RU, 34 с" },
      { status: "ok", text: "Звук: −14 LUFS, голос поверх трека" },
      { status: "ok", text: "CTA звучит за 3 с до конца" },
      { status: "ok", text: "Музыка и кадры: библиотека TikTok, права чистые" },
      {
        status: "warn",
        text: "В кадре 0:14 мелкий текст — проверить на телефоне",
      },
    ],
    history: [
      { time: "09:02", text: "черновик v3 собран · 3 хука", tone: "ok" },
      {
        time: "08:47",
        text: "проверка: 1 замечание · мелкий текст",
        tone: "warn",
      },
      { time: "08:30", text: "Аня оставила комментарий", tone: "neutral" },
      {
        time: "07:58",
        text: "тема выбрана вручную · режим «Тема моя»",
        tone: "neutral",
      },
    ],
    comment: {
      author: "Аня",
      initials: "А",
      tone: "blue",
      time: "08:30",
      text: "«3 ошибки» цепляет. Второй кадр темноват — подними яркость на 0:01.",
    },
    hooks: [
      {
        letter: "A",
        text: "3 ошибки в первых 2 секундах",
        frameTitle: "3 ОШИБКИ",
        frameSub: "в первых 2 секундах",
        hold2s: 78,
        completion: 41,
        winChance: 62,
        views: "31–46K",
        rangeStart: 52,
        rangeEnd: 77,
        deltaHold: "+6 пп",
        deltaCompletion: "+4 пп",
        score: 82,
        note: "Цифра в первой фразе и конкретное обещание. Лучший из трёх по удержанию 2 с.",
      },
      {
        letter: "B",
        text: "Твой ролик сливается в первые 2 секунды. Вот почему",
        frameTitle: "ТВОЙ РОЛИК",
        frameSub: "сливается за 2 секунды",
        hold2s: 74,
        completion: 38,
        winChance: 57,
        views: "27–39K",
        rangeStart: 45,
        rangeEnd: 65,
        deltaHold: "+2 пп",
        deltaCompletion: "+1 пп",
        score: 77,
        note: "Вопрос к зрителю, но фраза длиннее на 0,6 с — теряет темп на старте.",
      },
      {
        letter: "C",
        text: "Я остановил 40 роликов на второй секунде — вот что увидел",
        frameTitle: "40 РОЛИКОВ",
        frameSub: "остановил на 0:02",
        hold2s: 71,
        completion: 36,
        winChance: 52,
        views: "24–34K",
        rangeStart: 40,
        rangeEnd: 57,
        deltaHold: "−1 пп",
        deltaCompletion: "−1 пп",
        score: 73,
        note: "Личный опыт, но смысл раскрывается только к 2,4 с.",
      },
    ],
  },
  {
    number: 141,
    thumbClass: "vf-thumb-teal",
    thumbGlyph: "40",
    thumbSub: "хуков",
    scene: "tested",
    format: "Реф-разбор",
    topic: "Как я ищу вирусные хуки",
    mode: "Авто с проверкой",
    owner: "anya",
    ownerLabel: "Аня",
    watching: true,
    waiting: "4 мин",
    urgent: false,
    score: 76,
    slot: "15:00",
    slotShort: "слот 15:00 зарезервирован",
    slotHint: "Слот 15:00 зарезервирован под #141 · до него 5 ч 32 мин",
    slotTone: "blue",
    ref: "Ref #7 · «40 хуков» · Reels, 870 тыс.",
    cta: "«Подпишись на разборы»",
    duration: "0:28",
    generated: "09:10 · черновик v2",
    checks: [
      { status: "ok", text: "Субтитры синхронизированы · RU, 28 с" },
      { status: "ok", text: "Звук: −14 LUFS, голос ровный" },
      { status: "ok", text: "CTA звучит за 3 с до конца" },
      { status: "ok", text: "Музыка и кадры: библиотека TikTok, права чистые" },
      { status: "info", text: "Реф-основа указана в описании ролика" },
    ],
    history: [
      { time: "09:12", text: "Аня открыла ролик в разборе", tone: "neutral" },
      { time: "09:10", text: "черновик v2 собран · 3 хука", tone: "ok" },
      { time: "09:04", text: "проверка без замечаний", tone: "ok" },
      { time: "08:40", text: "Вы оставили комментарий", tone: "neutral" },
    ],
    comment: {
      author: "Вы",
      initials: "В",
      tone: "amber",
      time: "08:40",
      text: "На 0:19 голос тише музыки — поправь до очереди.",
    },
    hooks: [
      {
        letter: "A",
        text: "Я проверил этот хук на 40 роликах",
        frameTitle: "40 ХУКОВ",
        frameSub: "проверил лично",
        hold2s: 77,
        completion: 39,
        winChance: 58,
        views: "28–41K",
        rangeStart: 47,
        rangeEnd: 68,
        deltaHold: "+3 пп",
        deltaCompletion: "+2 пп",
        score: 76,
        note: "Личный опыт и цифра; ровный темп без провала на второй секунде.",
      },
      {
        letter: "B",
        text: "Этот хук сработал 17 раз из 40",
        frameTitle: "17 ИЗ 40",
        frameSub: "хук сработал",
        hold2s: 73,
        completion: 37,
        winChance: 55,
        views: "25–36K",
        rangeStart: 42,
        rangeEnd: 60,
        deltaHold: "0 пп",
        deltaCompletion: "0 пп",
        score: 72,
        note: "Конкретный результат, но звучит как отчёт — меньше интриги.",
      },
      {
        letter: "C",
        text: "Скопируй этот хук — он работает",
        frameTitle: "СКОПИРУЙ",
        frameSub: "хук, который работает",
        hold2s: 69,
        completion: 33,
        winChance: 48,
        views: "20–29K",
        rangeStart: 33,
        rangeEnd: 48,
        deltaHold: "−4 пп",
        deltaCompletion: "−3 пп",
        score: 65,
        note: "Прямой призыв, но без доказательства — доверия меньше.",
      },
    ],
  },
  {
    number: 140,
    thumbClass: "vf-thumb-rust",
    thumbGlyph: "30",
    thumbSub: "дней",
    scene: "streak",
    format: "Дневник эксперимента",
    topic: "Эксперимент: постить каждый день",
    mode: "Выбор из вариантов",
    owner: "me",
    ownerLabel: "Вы",
    waiting: "2 ч 10 мин",
    urgent: true,
    score: 68,
    slot: null,
    slotShort: "слот не назначен",
    slotHint: "Слот не назначен · «В очередь» поставит ролик на 12:00",
    slotTone: "amber",
    ref: "Ref #4 · «30 дней постинга» · TikTok, 1,4 млн",
    cta: "«Следи за экспериментом»",
    duration: "0:41",
    generated: "07:04 · черновик v1",
    checks: [
      { status: "ok", text: "Субтитры синхронизированы · RU, 41 с" },
      { status: "ok", text: "Звук: −14 LUFS, голос поверх трека" },
      { status: "warn", text: "CTA в конце слишком быстрый — добавить 0,4 с" },
      { status: "ok", text: "Музыка и кадры: библиотека TikTok, права чистые" },
      { status: "ok", text: "Текст в кадре читается на телефоне" },
    ],
    history: [
      { time: "07:52", text: "Аня оставила комментарий", tone: "neutral" },
      { time: "07:04", text: "черновик v1 собран · 3 хука", tone: "ok" },
      { time: "06:58", text: "проверка: 1 замечание · CTA", tone: "warn" },
      {
        time: "06:40",
        text: "тема выбрана из 3 предложенных",
        tone: "neutral",
      },
    ],
    comment: {
      author: "Аня",
      initials: "А",
      tone: "blue",
      time: "07:52",
      text: "Начало затянуто — можно сразу к цифре на 0:01 и убрать вступление.",
    },
    hooks: [
      {
        letter: "A",
        text: "Что будет, если постить каждый день",
        frameTitle: "ЧТО БУДЕТ",
        frameSub: "если постить каждый день",
        hold2s: 69,
        completion: 34,
        winChance: 49,
        views: "18–27K",
        rangeStart: 30,
        rangeEnd: 45,
        deltaHold: "−2 пп",
        deltaCompletion: "−1 пп",
        score: 68,
        note: "Вопрос без конкретики: зритель не понимает, что получит за 30 секунд.",
      },
      {
        letter: "B",
        text: "30 дней постинга без выходных: честные цифры",
        frameTitle: "30 ДНЕЙ",
        frameSub: "честные цифры",
        hold2s: 72,
        completion: 36,
        winChance: 54,
        views: "21–31K",
        rangeStart: 35,
        rangeEnd: 52,
        deltaHold: "+1 пп",
        deltaCompletion: "+1 пп",
        score: 73,
        note: "Цифра и обещание фактов; чуть длиннее, но понятнее с первого кадра.",
      },
      {
        letter: "C",
        text: "Я постил каждый день и вот что случилось с охватами",
        frameTitle: "КАЖДЫЙ ДЕНЬ",
        frameSub: "что случилось с охватами",
        hold2s: 66,
        completion: 31,
        winChance: 45,
        views: "15–23K",
        rangeStart: 25,
        rangeEnd: 38,
        deltaHold: "−5 пп",
        deltaCompletion: "−4 пп",
        score: 63,
        note: "История от первого лица, но интрига размыта — «что случилось» без цифры.",
      },
    ],
  },
];

export type FeedEvent = {
  time: string;
  actor: string;
  text: string;
  tone: "ok" | "info" | "neutral" | "bad";
  action?: string;
};

export const feedEvents: FeedEvent[] = [
  {
    time: "09:12",
    actor: "Аня",
    text: "открыла #141 в разборе",
    tone: "info",
  },
  {
    time: "09:04",
    actor: "Система",
    text: "#139: 1 000 просмотров за 34 мин",
    tone: "ok",
  },
  {
    time: "09:02",
    actor: "Система",
    text: "сгенерировала 3 хука для #142",
    tone: "info",
  },
  {
    time: "09:02",
    actor: "Вы",
    text: "взяли #142 в разбор",
    tone: "neutral",
  },
  {
    time: "08:47",
    actor: "Вы",
    text: "отклонили #138 · причина «слабый хук»",
    tone: "bad",
  },
  {
    time: "08:30",
    actor: "Система",
    text: "#139 опубликован в TikTok · слот 08:30",
    tone: "ok",
  },
  {
    time: "08:30",
    actor: "Аня",
    text: "прокомментировала #142: «Второй кадр темноват…»",
    tone: "neutral",
  },
  {
    time: "07:55",
    actor: "Система",
    text: "#137 не опубликован: истёк токен TikTok",
    tone: "bad",
    action: "Переподключить",
  },
  {
    time: "07:40",
    actor: "Система",
    text: "формат «Разбор ошибки»: 2 WIN из 3 за 7 дней",
    tone: "ok",
  },
  {
    time: "07:12",
    actor: "Вы",
    text: "выбрали тему «Эксперимент: постить каждый день»",
    tone: "neutral",
  },
  {
    time: "06:55",
    actor: "Система",
    text: "собрала 3 идеи для формата «Дневник эксперимента»",
    tone: "info",
  },
  {
    time: "06:30",
    actor: "Система",
    text: "смена открыта · 5 слотов, 4 ролика в очереди",
    tone: "neutral",
  },
];

export const pipeline = [
  { label: "Идеи", count: 6, hot: false },
  { label: "Сценарии", count: 3, hot: false },
  { label: "Сборка", count: 2, hot: false },
  { label: "Проверка", count: 3, hot: true },
  { label: "Очередь", count: 4, hot: false },
  { label: "Опубликовано", count: 12, hot: false },
];

export const broadcast = [
  {
    time: "08:30",
    title: "#139 · опубликован",
    meta: "1 240 просм.",
    tone: "ok" as const,
  },
  {
    time: "12:00",
    title: "пусто · нужен ролик",
    meta: "через 2 ч 46 мин",
    tone: "amber" as const,
  },
  {
    time: "15:00",
    title: "#141 · зарезервирован",
    meta: "Аня смотрит",
    tone: "blue" as const,
  },
  {
    time: "18:00",
    title: "свободно",
    meta: "—",
    tone: "neutral" as const,
  },
  {
    time: "21:00",
    title: "лучшее окно",
    meta: "+18% к среднему",
    tone: "green" as const,
  },
];

export type Advice = {
  tag: string;
  tone: "green" | "amber" | "blue" | "purple";
  text: string;
  action: string;
  actionVideo?: number;
};

export const advice: Advice[] = [
  {
    tag: "Масштаб",
    tone: "green",
    text: "«Разбор ошибки» дал 2 WIN из 3 за 7 дней — запустить ещё 3 ролика в этом формате.",
    action: "Партия →",
  },
  {
    tag: "Риск",
    tone: "amber",
    text: "#141: хук C теряет 8 пп на 2-й секунде — не выбирать без правки.",
    action: "Открыть #141",
    actionVideo: 141,
  },
  {
    tag: "Эфир",
    tone: "blue",
    text: "Лучшее окно аккаунта — 21:00, +18% к среднему за 14 дней.",
    action: "Эфир →",
  },
  {
    tag: "Тема",
    tone: "purple",
    text: "В комментариях 14 раз просят «ошибки монтажа» — собрать тему.",
    action: "Создать →",
  },
];

export const rejectReasons = [
  "слабый хук",
  "не тот тон",
  "скучно",
  "риск",
  "не по теме",
  "плохой звук",
];

export const navItems = [
  { id: "today", label: "Сегодня", key: "F1", enabled: true },
  { id: "review", label: "Разбор", key: "F2", enabled: true },
  { id: "batch", label: "Партия", key: "F3", enabled: false },
  { id: "broadcast", label: "Эфир", key: "F4", enabled: false },
  { id: "formats", label: "Форматы", key: "F5", enabled: false },
  { id: "refs", label: "Рефы", key: "F6", enabled: false },
] as const;

export const DEFAULT_REVIEW_NUMBER = videos[0].number;

export function findVideo(number: number): VideoItem | undefined {
  return videos.find((video) => video.number === number);
}

export function parseVideoNumber(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const number = Number(raw);
  return Number.isSafeInteger(number) && number > 0 ? number : null;
}

export function reviewHref(number: number): string {
  return `/admin/review/${number}`;
}

export function adjacentVideoNumber(number: number, direction: 1 | -1): number {
  const index = videos.findIndex((video) => video.number === number);
  if (index === -1) return DEFAULT_REVIEW_NUMBER;
  const next = (index + direction + videos.length) % videos.length;
  return videos[next].number;
}
