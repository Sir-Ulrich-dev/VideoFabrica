"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  adjacentVideoNumber,
  rejectReasons,
  reviewHref,
  type HookVariant,
  type VideoItem,
} from "../_lib/data";
import ResizableGroup from "./ResizableGroup";

type DecisionKind = "queue" | "rework" | "archive";

type ReviewScreenProps = {
  video: VideoItem;
};

const REVIEW_COLUMNS_DEFAULT = [0.3, 0.37, 0.33] as const;
const REVIEW_COLUMNS_MIN = [230, 260, 250] as const;
const REVIEW_LEFT_DEFAULT = [0.24, 0.64, 0.12] as const;
const REVIEW_LEFT_MIN = [150, 190, 100] as const;
const REVIEW_MIDDLE_DEFAULT = [0.27, 0.185, 0.545] as const;
const REVIEW_MIDDLE_MIN = [160, 110, 180] as const;
const REVIEW_RIGHT_DEFAULT = [0.22, 0.47, 0.31] as const;
const REVIEW_RIGHT_MIN = [140, 210, 130] as const;

function PhoneScene({ scene }: { scene: VideoItem["scene"] }) {
  if (scene === "errors") {
    return (
      <div className="vf-scene vf-scene-errors">
        <div className="vf-scene-item">
          <span className="vf-scene-num">01</span>
          <span className="vf-scene-label">Поздний старт</span>
        </div>
        <div className="vf-scene-item is-active">
          <span className="vf-scene-num">02</span>
          <span className="vf-scene-label">Скучный первый кадр</span>
        </div>
        <div className="vf-scene-item">
          <span className="vf-scene-num">03</span>
          <span className="vf-scene-label">Нет обещания</span>
        </div>
      </div>
    );
  }

  if (scene === "tested") {
    return (
      <div className="vf-scene vf-scene-tested">
        <div className="vf-stat-row">
          <span className="vf-stat-num">40</span>
          <span className="vf-stat-label">
            хуков <small>в тесте</small>
          </span>
        </div>
        <div className="vf-stat-row is-active">
          <span className="vf-stat-num">17</span>
          <span className="vf-stat-label">
            сработали <small>42% выборки</small>
          </span>
        </div>
        <div className="vf-stat-row">
          <span className="vf-stat-num">9</span>
          <span className="vf-stat-label">
            дали охват <small>больше 50K</small>
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="vf-scene vf-scene-streak">
      <div className="vf-streak-grid" aria-hidden="true">
        {Array.from({ length: 30 }, (_, index) => (
          <span
            key={index}
            className={
              index < 22 ? "is-done" : index === 22 ? "is-now" : undefined
            }
          />
        ))}
      </div>
      <div className="vf-streak-caption">
        <span>день 23 из 30</span>
        <span>+214 подписчиков</span>
      </div>
    </div>
  );
}

function PlayPauseIcon({ playing }: { playing: boolean }) {
  if (playing) {
    return (
      <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
        <rect x="6" y="5" width="4" height="14" fill="currentColor" />
        <rect x="14" y="5" width="4" height="14" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
      <path d="M8 5v14l11-7z" fill="currentColor" />
    </svg>
  );
}

export default function ReviewScreen({ video }: ReviewScreenProps) {
  const router = useRouter();
  const [hookIndex, setHookIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [decisionKind, setDecisionKind] = useState<DecisionKind | null>(null);
  const [decisionNote, setDecisionNote] = useState("");
  const [selectedReason, setSelectedReason] = useState<string | null>(null);

  const hook: HookVariant = video.hooks[hookIndex];
  const slotTarget = video.slot
    ? `на ${video.slot} сегодня`
    : "на 12:00 сегодня";

  const onBack = useCallback(() => {
    router.push("/admin");
  }, [router]);

  const onPrev = useCallback(() => {
    router.push(reviewHref(adjacentVideoNumber(video.number, -1)));
  }, [router, video.number]);

  const onNext = useCallback(() => {
    router.push(reviewHref(adjacentVideoNumber(video.number, 1)));
  }, [router, video.number]);

  const applyDecision = useCallback(
    (kind: DecisionKind, reason?: string) => {
      setDecisionKind(kind);
      if (kind === "queue") {
        setDecisionNote(
          `Демо: #${video.number} → в очередь ${slotTarget} (не сохранено).`,
        );
      } else if (kind === "archive") {
        setDecisionNote(`Демо: #${video.number} → в архив (не сохранено).`);
      } else if (reason) {
        setDecisionNote(
          `Демо: #${video.number} → на доработку · причина «${reason}» (не сохранено).`,
        );
      } else {
        setDecisionNote(
          `Демо: #${video.number} → на доработку. Выберите причину ниже.`,
        );
      }
    },
    [slotTarget, video.number],
  );

  const chooseReason = useCallback(
    (reason: string) => {
      setSelectedReason(reason);
      applyDecision("rework", reason);
    },
    [applyDecision],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "TEXTAREA" ||
          target.tagName === "INPUT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === "1") {
        setHookIndex(0);
        event.preventDefault();
      } else if (event.key === "2") {
        setHookIndex(1);
        event.preventDefault();
      } else if (event.key === "3") {
        setHookIndex(2);
        event.preventDefault();
      } else if (event.key.toLowerCase() === "a") {
        applyDecision("queue");
      } else if (event.key.toLowerCase() === "e") {
        applyDecision("rework", selectedReason ?? undefined);
      } else if (event.key.toLowerCase() === "r") {
        applyDecision("archive");
      } else if (event.key === "Escape") {
        onBack();
      } else if (event.key === " ") {
        if (target?.tagName === "BUTTON") return;
        event.preventDefault();
        setPlaying((value) => !value);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [applyDecision, onBack, selectedReason]);

  return (
    <div className="vf-review">
      <header className="vf-review-bar">
        <div className="vf-review-bar-left">
          <button type="button" className="vf-back" onClick={onBack}>
            <span aria-hidden="true">←</span> Сегодня
          </button>
          <span className="vf-review-sep" aria-hidden="true" />
          <h2 className="vf-review-title">
            Разбор <span className="vf-mono">#{video.number}</span>
          </h2>
          <span
            className={`vf-status ${
              video.urgent ? "vf-status-red" : "vf-status-amber"
            }`}
          >
            {video.urgent ? "СРОЧНО" : "ЖДЁТ РЕШЕНИЯ"}
          </span>
          <span className="vf-chip">{video.format}</span>
          <span className="vf-chip vf-chip-mode">{video.mode}</span>
          <span className="vf-review-wait">
            ждёт <span className="vf-mono">{video.waiting}</span>
          </span>
        </div>
        <div className="vf-review-bar-right">
          <span className="vf-review-owner">
            <span
              className={`vf-avatar vf-avatar-small ${
                video.owner === "me" ? "vf-avatar-me" : "vf-avatar-anya"
              }`}
            >
              {video.owner === "me" ? "В" : "А"}
            </span>
            в разборе: {video.ownerLabel}
            {video.watching ? " · смотрит" : ""}
          </span>
          <div className="vf-review-nav">
            <button type="button" onClick={onPrev}>
              ← Пред.
            </button>
            <button type="button" onClick={onNext}>
              След. →
            </button>
          </div>
        </div>
      </header>

      <ResizableGroup
        storageKey="review:columns"
        direction="horizontal"
        defaultSizes={REVIEW_COLUMNS_DEFAULT}
        minSizes={REVIEW_COLUMNS_MIN}
        label="Колонки разбора"
        className="vf-review-body"
      >
        <ResizableGroup
          storageKey="review:left"
          direction="vertical"
          defaultSizes={REVIEW_LEFT_DEFAULT}
          minSizes={REVIEW_LEFT_MIN}
          label="Плеер и варианты хука"
          className="vf-review-left"
        >
          <div className="vf-hooks">
            <div className="vf-hooks-head">
              <span className="vf-panel-title">Вариант хука</span>
              <span className="vf-panel-meta">1–3 переключить</span>
            </div>
            <div className="vf-hook-list">
              {video.hooks.map((variant, index) => (
                <button
                  key={variant.letter}
                  type="button"
                  className={`vf-hook ${index === hookIndex ? "is-active" : ""}`}
                  aria-pressed={index === hookIndex}
                  onClick={() => setHookIndex(index)}
                >
                  <span className="vf-hook-letter">{variant.letter}</span>
                  <span className="vf-hook-text">{variant.text}</span>
                  <span className="vf-hook-score">
                    <span className="vf-hook-hold">{variant.hold2s}%</span>
                    <span className="vf-hook-caption">2 с</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="vf-stage">
            <span className="vf-stage-corner vf-stage-corner-tl">
              9:16 · 1080×1920
            </span>
            <span className="vf-stage-corner vf-stage-corner-tr">
              {video.generated}
            </span>

            <div className={`vf-phone ${playing ? "is-playing" : ""}`}>
              <div className={`vf-phone-screen vf-screen-${video.scene}`}>
                <div className="vf-phone-progress" aria-hidden="true">
                  <span />
                </div>
                <div className="vf-phone-notch" aria-hidden="true" />
                <div className="vf-phone-hook">
                  <span className="vf-phone-title">{hook.frameTitle}</span>
                  <span className="vf-phone-sub">{hook.frameSub}</span>
                </div>

                <PhoneScene scene={video.scene} />

                <div className="vf-phone-rail" aria-hidden="true">
                  <span className="vf-rail-item">
                    <svg viewBox="0 0 24 24" width="15" height="15">
                      <path
                        d="M12 20s-7-4.4-7-9.3A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.7C19 15.6 12 20 12 20Z"
                        fill="currentColor"
                      />
                    </svg>
                    2,4K
                  </span>
                  <span className="vf-rail-item">
                    <svg viewBox="0 0 24 24" width="15" height="15">
                      <path d="M4 5h16v11H9l-5 4V5Z" fill="currentColor" />
                    </svg>
                    184
                  </span>
                  <span className="vf-rail-item">
                    <svg viewBox="0 0 24 24" width="15" height="15">
                      <path d="M7 4h10v16l-5-4-5 4V4Z" fill="currentColor" />
                    </svg>
                    96
                  </span>
                  <span className="vf-rail-item">
                    <svg viewBox="0 0 24 24" width="15" height="15">
                      <path d="M4 12l16-7-5 15-3-6-8-2Z" fill="currentColor" />
                    </svg>
                  </span>
                </div>

                <div className="vf-phone-bottom">
                  <div className="vf-phone-user">
                    @videofabrica <span>· подписаться</span>
                  </div>
                  <div className="vf-phone-subtitle">{hook.text}</div>
                  <div className="vf-phone-caption">#хуки #tiktok #видео</div>
                </div>
                <div className="vf-phone-home" aria-hidden="true" />
              </div>
            </div>

            <span className="vf-stage-hint">
              черновик · озвучка RU · безопасные зоны 9:16
            </span>
          </div>

          <div className="vf-player">
            <div className="vf-player-row">
              <button
                type="button"
                className="vf-play-btn"
                aria-label={playing ? "Пауза" : "Проиграть"}
                onClick={() => setPlaying((value) => !value)}
              >
                <PlayPauseIcon playing={playing} />
              </button>
              <span className="vf-player-time">
                <strong>0:07</strong> / {video.duration}
              </span>
              <span className="vf-player-flag">
                <span className="vf-player-flag-dot" aria-hidden="true" />
                ХУК 0–2 с
              </span>
              <span className="vf-player-spacer" />
              <span className="vf-player-toggle">CC вкл</span>
              <span className="vf-player-toggle">звук вкл</span>
            </div>
            <div className="vf-timeline" aria-hidden="true">
              <div className="vf-timeline-track">
                <span className="vf-timeline-progress" />
                <span className="vf-timeline-hook" />
                <span className="vf-timeline-cursor" />
              </div>
              <div className="vf-timeline-ticks">
                <span>0:00</span>
                <span>0:05</span>
                <span>0:10</span>
                <span>0:15</span>
                <span>0:20</span>
                <span>0:25</span>
                <span>0:30</span>
                <span>{video.duration}</span>
              </div>
            </div>
          </div>
        </ResizableGroup>

        <ResizableGroup
          storageKey="review:middle"
          direction="vertical"
          defaultSizes={REVIEW_MIDDLE_DEFAULT}
          minSizes={REVIEW_MIDDLE_MIN}
          label="Карточка, проверка и прогноз"
          className="vf-review-middle"
        >
          <section
            className="vf-panel vf-facts"
            aria-labelledby="vf-facts-title"
          >
            <header className="vf-panel-head">
              <div className="vf-panel-title-group">
                <h2 id="vf-facts-title" className="vf-panel-title">
                  Карточка ролика
                </h2>
              </div>
              <span className="vf-panel-meta">
                #{video.number} · {video.generated}
              </span>
            </header>
            <dl className="vf-facts-list">
              <div>
                <dt>Тема</dt>
                <dd>{video.topic}</dd>
              </div>
              <div>
                <dt>Формат</dt>
                <dd>{video.format}</dd>
              </div>
              <div>
                <dt>Режим</dt>
                <dd>{video.mode}</dd>
              </div>
              <div>
                <dt>Реф-основа</dt>
                <dd>{video.ref}</dd>
              </div>
              <div>
                <dt>CTA</dt>
                <dd>{video.cta}</dd>
              </div>
              <div>
                <dt>Длительность</dt>
                <dd className="vf-mono">{video.duration}</dd>
              </div>
            </dl>
          </section>

          <section
            className="vf-panel vf-checklist"
            aria-labelledby="vf-checklist-title"
          >
            <header className="vf-panel-head">
              <div className="vf-panel-title-group">
                <h2 id="vf-checklist-title" className="vf-panel-title">
                  Проверка
                </h2>
              </div>
              <span className="vf-panel-meta">
                {video.checks.filter((item) => item.status === "ok").length} ок
                ·{" "}
                {video.checks.filter((item) => item.status === "warn")
                  .length === 0
                  ? "без замечаний"
                  : `${video.checks.filter((item) => item.status === "warn").length} замечание`}
              </span>
            </header>
            <ul className="vf-check-list">
              {video.checks.map((item) => (
                <li
                  key={item.text}
                  className={`vf-check-row vf-check-${item.status}`}
                >
                  <span className="vf-check-icon" aria-hidden="true">
                    {item.status === "ok"
                      ? "✓"
                      : item.status === "warn"
                        ? "!"
                        : "i"}
                  </span>
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            className="vf-panel vf-forecast"
            aria-labelledby="vf-forecast-title"
          >
            <header className="vf-panel-head">
              <div className="vf-panel-title-group">
                <h2 id="vf-forecast-title" className="vf-panel-title">
                  Прогноз · вариант {hook.letter}
                </h2>
              </div>
              <span className="vf-panel-meta">
                оценка хука <strong className="vf-mono">{hook.score}</strong>
                /100
              </span>
            </header>
            <div className="vf-forecast-body">
              <div className="vf-forecast-metrics">
                <div className="vf-metric">
                  <span className="vf-metric-label">Удерж. 2 с</span>
                  <span className="vf-metric-value">{hook.hold2s}%</span>
                  <span
                    className={`vf-metric-delta ${
                      hook.deltaHold.startsWith("−") ? "is-down" : "is-up"
                    }`}
                  >
                    {hook.deltaHold} к формату
                  </span>
                </div>
                <div className="vf-metric">
                  <span className="vf-metric-label">До конца</span>
                  <span className="vf-metric-value">{hook.completion}%</span>
                  <span
                    className={`vf-metric-delta ${
                      hook.deltaCompletion.startsWith("−") ? "is-down" : "is-up"
                    }`}
                  >
                    {hook.deltaCompletion} к формату
                  </span>
                </div>
                <div className="vf-metric">
                  <span className="vf-metric-label">Просм. 24 ч</span>
                  <span className="vf-metric-value">{hook.views}</span>
                  <span className="vf-metric-delta is-neutral">
                    медиана 21K
                  </span>
                </div>
                <div className="vf-metric">
                  <span className="vf-metric-label">Шанс WIN</span>
                  <span className="vf-metric-value">{hook.winChance}%</span>
                  <span className="vf-metric-delta is-neutral">порог 50%</span>
                </div>
              </div>

              <div className="vf-range">
                <div className="vf-range-head">
                  <span>Прогноз просмотров против медианы аккаунта</span>
                  <span className="vf-mono">21K → {hook.views}</span>
                </div>
                <div className="vf-range-track" aria-hidden="true">
                  <span
                    className="vf-range-band"
                    style={{
                      left: `${hook.rangeStart}%`,
                      width: `${hook.rangeEnd - hook.rangeStart}%`,
                    }}
                  />
                  <span className="vf-range-median" />
                </div>
                <div className="vf-range-scale" aria-hidden="true">
                  <span>0</span>
                  <span>15K</span>
                  <span>30K</span>
                  <span>45K</span>
                  <span>60K</span>
                </div>
              </div>

              <p className="vf-forecast-note">
                <span>Почему</span> {hook.note}
              </p>
              <div className="vf-forecast-foot">
                <span>по 34 похожим роликам за 30 дней</span>
                <span>обновится после публикации</span>
              </div>
            </div>
          </section>
        </ResizableGroup>

        <ResizableGroup
          storageKey="review:right"
          direction="vertical"
          defaultSizes={REVIEW_RIGHT_DEFAULT}
          minSizes={REVIEW_RIGHT_MIN}
          label="Комментарий, решение и хронология"
          className="vf-review-right"
        >
          <section
            className="vf-panel vf-comment"
            aria-labelledby="vf-comment-title"
          >
            <header className="vf-panel-head">
              <div className="vf-panel-title-group">
                <h2 id="vf-comment-title" className="vf-panel-title">
                  Комментарий
                </h2>
                <span className="vf-count">1</span>
              </div>
              <span className="vf-panel-meta">команда · 2 человека</span>
            </header>
            <div className="vf-comment-body">
              <div className="vf-comment-head">
                <span
                  className={`vf-avatar ${
                    video.comment.tone === "blue"
                      ? "vf-avatar-anya"
                      : "vf-avatar-me"
                  }`}
                >
                  {video.comment.initials}
                </span>
                <span className="vf-comment-author">
                  {video.comment.author}
                </span>
                <span className="vf-comment-time vf-mono">
                  {video.comment.time}
                </span>
              </div>
              <p className="vf-comment-text">{video.comment.text}</p>
              <textarea
                className="vf-comment-input"
                rows={2}
                placeholder="Комментарий или @Аня…"
                aria-label="Добавить комментарий"
              />
            </div>
          </section>

          <section
            className="vf-panel vf-decision"
            aria-labelledby="vf-decision-title"
          >
            <header className="vf-panel-head">
              <div className="vf-panel-title-group">
                <h2 id="vf-decision-title" className="vf-panel-title">
                  Решение
                </h2>
              </div>
              <span className="vf-panel-meta">клавиши A · E · R</span>
            </header>
            <div className="vf-decision-body">
              <div className={`vf-slot-hint vf-slot-hint-${video.slotTone}`}>
                <span className="vf-dot" aria-hidden="true" />
                {video.slotHint}
              </div>

              <div className="vf-choice-list">
                <button
                  type="button"
                  className={`vf-choice vf-choice-primary ${
                    decisionKind === "queue" ? "is-picked" : ""
                  }`}
                  onClick={() => applyDecision("queue")}
                >
                  <span className="vf-kbd">A</span>
                  <span className="vf-choice-text">
                    <strong>В очередь</strong>
                    <small>{slotTarget}</small>
                  </span>
                  <span className="vf-choice-arrow" aria-hidden="true">
                    →
                  </span>
                </button>
                <button
                  type="button"
                  className={`vf-choice vf-choice-rework ${
                    decisionKind === "rework" ? "is-picked" : ""
                  }`}
                  onClick={() =>
                    applyDecision("rework", selectedReason ?? undefined)
                  }
                >
                  <span className="vf-kbd">E</span>
                  <span className="vf-choice-text">
                    <strong>На доработку</strong>
                    <small>вернуть в сборку с причиной</small>
                  </span>
                </button>
                <button
                  type="button"
                  className={`vf-choice vf-choice-archive ${
                    decisionKind === "archive" ? "is-picked" : ""
                  }`}
                  onClick={() => applyDecision("archive")}
                >
                  <span className="vf-kbd">R</span>
                  <span className="vf-choice-text">
                    <strong>В архив</strong>
                    <small>не публиковать</small>
                  </span>
                </button>
              </div>

              <div className="vf-reasons">
                <div className="vf-reasons-head">
                  <span>Причина доработки или отказа</span>
                  <small>данные для обучения</small>
                </div>
                <div className="vf-reason-chips">
                  {rejectReasons.map((reason) => (
                    <button
                      key={reason}
                      type="button"
                      className={`vf-reason-chip ${
                        selectedReason === reason ? "is-selected" : ""
                      }`}
                      aria-pressed={selectedReason === reason}
                      onClick={() => chooseReason(reason)}
                    >
                      {reason}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className={`vf-decision-note ${
                  decisionKind ? `is-set is-${decisionKind}` : ""
                }`}
                role="status"
                aria-live="polite"
              >
                {decisionNote || "Демо-режим · решение не сохраняется."}
              </div>
            </div>
          </section>

          <section
            className="vf-panel vf-history"
            aria-labelledby="vf-history-title"
          >
            <header className="vf-panel-head">
              <div className="vf-panel-title-group">
                <h2 id="vf-history-title" className="vf-panel-title">
                  Хронология
                </h2>
              </div>
              <span className="vf-panel-meta">
                {video.history.length} события
              </span>
            </header>
            <div className="vf-history-list">
              {video.history.map((event, index) => (
                <div
                  key={`${event.time}-${index}`}
                  className={`vf-history-row vf-history-${event.tone}`}
                >
                  <span className="vf-history-time vf-mono">{event.time}</span>
                  <span className="vf-history-dot" aria-hidden="true" />
                  <span className="vf-history-text">{event.text}</span>
                </div>
              ))}
            </div>
            <div className="vf-history-foot">
              <span className="vf-dot vf-dot-green" aria-hidden="true" />
              журнал ролика · события пишутся автоматически
            </div>
          </section>
        </ResizableGroup>
      </ResizableGroup>
    </div>
  );
}
