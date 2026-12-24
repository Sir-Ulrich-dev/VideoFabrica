"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  advice,
  broadcast,
  feedEvents,
  pipeline,
  reviewHref,
  videos,
} from "../_lib/data";
import { useAdminNotice } from "./AdminShell";
import ResizableGroup from "./ResizableGroup";

type Filter = "all" | "mine" | "urgent";

const TODAY_COLUMNS_DEFAULT = [0.62, 0.38] as const;
const TODAY_COLUMNS_MIN = [520, 300] as const;
const TODAY_LEFT_DEFAULT = [0.45, 0.55] as const;
const TODAY_LEFT_MIN = [300, 200] as const;
const TODAY_RIGHT_DEFAULT = [0.22, 0.27, 0.51] as const;
const TODAY_RIGHT_MIN = [210, 185, 150] as const;

export default function TodayScreen() {
  const router = useRouter();
  const onNotice = useAdminNotice();
  const [filter, setFilter] = useState<Filter>("all");
  const openVideo = (videoNumber: number) => {
    router.push(reviewHref(videoNumber));
  };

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
      if (event.key === "1") setFilter("all");
      else if (event.key === "2") setFilter("mine");
      else if (event.key === "3") setFilter("urgent");
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filters: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "Все", count: videos.length },
    {
      id: "mine",
      label: "Мне",
      count: videos.filter((video) => video.owner === "me").length,
    },
    {
      id: "urgent",
      label: "Срочные",
      count: videos.filter((video) => video.urgent).length,
    },
  ];

  const visibleVideos = videos.filter((video) => {
    if (filter === "mine") return video.owner === "me";
    if (filter === "urgent") return video.urgent;
    return true;
  });

  return (
    <ResizableGroup
      storageKey="today:columns"
      direction="horizontal"
      defaultSizes={TODAY_COLUMNS_DEFAULT}
      minSizes={TODAY_COLUMNS_MIN}
      label="Колонки «Сегодня»"
      className="vf-today"
    >
      <ResizableGroup
        storageKey="today:left"
        direction="vertical"
        defaultSizes={TODAY_LEFT_DEFAULT}
        minSizes={TODAY_LEFT_MIN}
        label="Блоки левой колонки"
        className="vf-today-left"
      >
        <section
          className="vf-panel vf-decisions"
          aria-labelledby="vf-decisions-title"
        >
          <header className="vf-panel-head">
            <div className="vf-panel-title-group">
              <h2 id="vf-decisions-title" className="vf-panel-title">
                Требует решения
              </h2>
              <span className="vf-count">{videos.length}</span>
            </div>
            <div
              className="vf-filters"
              role="group"
              aria-label="Фильтр очереди"
            >
              {filters.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`vf-filter ${filter === item.id ? "is-active" : ""}`}
                  aria-pressed={filter === item.id}
                  onClick={() => setFilter(item.id)}
                >
                  {item.label}{" "}
                  <span className="vf-filter-count">{item.count}</span>
                </button>
              ))}
            </div>
          </header>

          <div className="vf-table-head" aria-hidden="true">
            <span />
            <span>Хук / формат</span>
            <span>Взял</span>
            <span>Ждёт</span>
            <span>Оценка</span>
            <span />
          </div>

          <div className="vf-decisions-list">
            {visibleVideos.map((video) => (
              <article
                key={video.number}
                className={`vf-decision-row ${video.number === 142 ? "is-selected" : ""}`}
              >
                <div className="vf-decision-thumb-cell">
                  <div className={`vf-thumb ${video.thumbClass}`}>
                    <span className="vf-thumb-glyph">{video.thumbGlyph}</span>
                    <span className="vf-thumb-sub">{video.thumbSub}</span>
                    <span className="vf-thumb-play" aria-hidden="true" />
                  </div>
                </div>

                <div className="vf-decision-main">
                  <p className="vf-decision-hook">{video.hooks[0].text}</p>
                  <div className="vf-decision-meta">
                    <span className="vf-id">#{video.number}</span>
                    <span className="vf-chip">{video.format}</span>
                    <span className="vf-chip vf-chip-mode">{video.mode}</span>
                  </div>
                </div>

                <div className="vf-decision-owner">
                  <span
                    className={`vf-avatar ${
                      video.owner === "me" ? "vf-avatar-me" : "vf-avatar-anya"
                    }`}
                  >
                    {video.owner === "me" ? "В" : "А"}
                  </span>
                  <span className="vf-owner-text">
                    <span className="vf-owner-name">{video.ownerLabel}</span>
                    <span
                      className={`vf-owner-sub ${
                        video.watching ? "is-watching" : ""
                      }`}
                    >
                      {video.watching ? "смотрит" : "в разборе"}
                    </span>
                  </span>
                </div>

                <div
                  className={`vf-decision-wait ${
                    video.urgent ? "is-urgent" : ""
                  }`}
                >
                  <span className="vf-wait-value">{video.waiting}</span>
                  {video.urgent ? (
                    <span className="vf-urgent-tag">срочно</span>
                  ) : null}
                </div>

                <div className="vf-decision-score">
                  <div className="vf-score-line">
                    <span className="vf-score-value">{video.score}</span>
                    <span className="vf-score-max">/100</span>
                  </div>
                  <span className="vf-score-bar" aria-hidden="true">
                    <span style={{ width: `${video.score}%` }} />
                  </span>
                </div>

                <div className="vf-decision-action">
                  <button
                    type="button"
                    className="vf-btn vf-btn-dark vf-btn-small"
                    onClick={() => openVideo(video.number)}
                  >
                    Разобрать
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="vf-panel vf-feed" aria-labelledby="vf-feed-title">
          <header className="vf-panel-head">
            <div className="vf-panel-title-group">
              <h2 id="vf-feed-title" className="vf-panel-title">
                Лента событий
              </h2>
              <span className="vf-count">{feedEvents.length}</span>
            </div>
            <span className="vf-live">
              <span className="vf-live-dot" aria-hidden="true" />
              LIVE
            </span>
          </header>
          <div className="vf-feed-list">
            {feedEvents.map((event, index) => (
              <div
                key={`${event.time}-${index}`}
                className={`vf-feed-row vf-feed-${event.tone}`}
              >
                <span className="vf-feed-time">{event.time}</span>
                <span className="vf-feed-dot" aria-hidden="true" />
                <p className="vf-feed-text">
                  <strong>{event.actor}</strong> {event.text}
                </p>
                {event.action ? (
                  <button
                    type="button"
                    className="vf-feed-action"
                    onClick={() =>
                      onNotice(
                        "TikTok-токен не переподключается в демо-режиме — это действие из будущего раздела «Автопилот».",
                      )
                    }
                  >
                    {event.action}
                  </button>
                ) : null}
              </div>
            ))}
          </div>
          <div className="vf-feed-foot">
            <span className="vf-dot vf-dot-green" aria-hidden="true" />
            обновляется автоматически · последнее событие 09:12
          </div>
        </section>
      </ResizableGroup>

      <ResizableGroup
        storageKey="today:right"
        direction="vertical"
        defaultSizes={TODAY_RIGHT_DEFAULT}
        minSizes={TODAY_RIGHT_MIN}
        label="Блоки правой колонки"
        className="vf-today-right"
      >
        <section
          className="vf-panel vf-pipeline-panel"
          aria-labelledby="vf-pipeline-title"
        >
          <header className="vf-panel-head">
            <div className="vf-panel-title-group">
              <h2 id="vf-pipeline-title" className="vf-panel-title">
                Конвейер
              </h2>
            </div>
            <span className="vf-panel-meta">6 стадий</span>
          </header>
          <div className="vf-pipeline-body">
            <div className="vf-pipeline">
              {pipeline.map((stage) => (
                <div
                  key={stage.label}
                  className={`vf-pipe-stage ${stage.hot ? "is-hot" : ""}`}
                >
                  <span className="vf-pipe-count">{stage.count}</span>
                  <span className="vf-pipe-label">{stage.label}</span>
                </div>
              ))}
            </div>
            <div className="vf-pipeline-foot">
              <span className="vf-dot vf-dot-amber" aria-hidden="true" />
              <p>
                <strong>Узкое место — Проверка:</strong> 3 ролика ждут двух
                людей · среднее ожидание 38 мин
              </p>
            </div>
          </div>
        </section>

        <section
          className="vf-panel vf-broadcast"
          aria-labelledby="vf-broadcast-title"
        >
          <header className="vf-panel-head">
            <div className="vf-panel-title-group">
              <h2 id="vf-broadcast-title" className="vf-panel-title">
                Эфир сегодня
              </h2>
            </div>
            <span className="vf-panel-meta">2 / 5 слотов</span>
          </header>
          <div className="vf-broadcast-list">
            {broadcast.map((slot) => (
              <div
                key={slot.time}
                className={`vf-slot-row vf-slot-${slot.tone}`}
              >
                <span className="vf-slot-time">{slot.time}</span>
                <span className="vf-slot-mark" aria-hidden="true" />
                <span className="vf-slot-title">{slot.title}</span>
                <span className="vf-slot-meta">{slot.meta}</span>
              </div>
            ))}
          </div>
        </section>

        <section
          className="vf-panel vf-advice"
          aria-labelledby="vf-advice-title"
        >
          <header className="vf-panel-head">
            <div className="vf-panel-title-group">
              <h2 id="vf-advice-title" className="vf-panel-title">
                Что дальше
              </h2>
            </div>
            <span className="vf-panel-meta">4 совета</span>
          </header>
          <div className="vf-advice-list">
            {advice.map((item) => (
              <article key={item.tag} className="vf-advice-item">
                <div className="vf-advice-top">
                  <span className={`vf-tag vf-tag-${item.tone}`}>
                    {item.tag}
                  </span>
                  <button
                    type="button"
                    className="vf-advice-action"
                    onClick={() => {
                      if (item.actionVideo) {
                        openVideo(item.actionVideo);
                      } else {
                        onNotice(
                          "Сейчас доступны «Сегодня» и «Разбор»; остальные разделы — следующий шаг.",
                        );
                      }
                    }}
                  >
                    {item.action}
                  </button>
                </div>
                <p className="vf-advice-text">{item.text}</p>
              </article>
            ))}
          </div>
          <div className="vf-advice-foot">
            <span className="vf-dot vf-dot-green" aria-hidden="true" />
            обновляются после каждого решения · 12 за 7 дней
          </div>
        </section>
      </ResizableGroup>
    </ResizableGroup>
  );
}
