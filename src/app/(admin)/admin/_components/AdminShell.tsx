"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_REVIEW_NUMBER, navItems, reviewHref } from "../_lib/data";

type Screen = "today" | "review";

type NoticeHandler = (message: string) => void;

const NoticeContext = createContext<NoticeHandler>(() => {});

export function useAdminNotice(): NoticeHandler {
  return useContext(NoticeContext);
}

type SparklineProps = {
  points: string;
  tone: "up" | "down";
};

function Sparkline({ points, tone }: SparklineProps) {
  return (
    <svg
      className={`vf-spark vf-spark-${tone}`}
      viewBox="0 0 56 22"
      width="56"
      height="22"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/admin";
  const router = useRouter();
  const screen: Screen = pathname.startsWith("/admin/review")
    ? "review"
    : "today";
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimer = useRef<number | null>(null);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimer.current !== null) {
      window.clearTimeout(noticeTimer.current);
    }
    noticeTimer.current = window.setTimeout(() => {
      setNotice(null);
      noticeTimer.current = null;
    }, 3400);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimer.current !== null) {
        window.clearTimeout(noticeTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "F1") {
        event.preventDefault();
        router.push("/admin");
      } else if (event.key === "F2") {
        event.preventDefault();
        router.push(reviewHref(DEFAULT_REVIEW_NUMBER));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  const handleNav = (id: (typeof navItems)[number]["id"]) => {
    if (id === "today") {
      router.push("/admin");
    } else if (id === "review") {
      if (screen !== "review") router.push(reviewHref(DEFAULT_REVIEW_NUMBER));
    } else {
      showNotice(
        "Сейчас доступны «Сегодня» и «Разбор»; остальные разделы — следующий шаг.",
      );
    }
  };

  const footerHints =
    screen === "today"
      ? [
          { key: "1", label: "Все" },
          { key: "2", label: "Мне" },
          { key: "3", label: "Срочные" },
          { key: "F2", label: "Разбор" },
        ]
      : [
          { key: "1–3", label: "хук" },
          { key: "Space", label: "играть" },
          { key: "A", label: "в очередь" },
          { key: "E", label: "доработка" },
          { key: "R", label: "архив" },
          { key: "Esc", label: "назад" },
        ];

  return (
    <NoticeContext.Provider value={showNotice}>
      <div className="vf" lang="ru">
        <header className="vf-header">
          <div className="vf-brand">
            <span className="vf-brand-mark" aria-hidden="true" />
            <span className="vf-brand-name">VIDEOFABRICA</span>
            <span className="vf-brand-sub">ПУЛЬТ</span>
          </div>
          <div className="vf-account">
            <span className="vf-online-dot" aria-hidden="true" />
            <span className="vf-account-platform">TikTok</span>
            <strong>@videofabrica</strong>
            <span className="vf-account-meta">1 аккаунт</span>
          </div>
          <div className="vf-clock">
            <span className="vf-mono">ЧТ · 24 ДЕК 2026</span>
            <span className="vf-clock-sep">/</span>
            <span className="vf-mono vf-clock-time">09:14:22</span>
          </div>
          <div className="vf-header-right">
            <div className="vf-people" aria-label="Команда онлайн">
              <span className="vf-person">
                <span className="vf-avatar vf-avatar-small vf-avatar-me">
                  В
                </span>
                Вы
                <span className="vf-online-dot" aria-hidden="true" />
              </span>
              <span className="vf-person">
                <span className="vf-avatar vf-avatar-small vf-avatar-anya">
                  А
                </span>
                Аня
                <span className="vf-online-dot" aria-hidden="true" />
              </span>
            </div>
            <button
              type="button"
              className="vf-auto"
              onClick={() =>
                showNotice(
                  "Автопилот выключен: публикации идут только после решения человека.",
                )
              }
            >
              <span className="vf-auto-label">Автопилот</span>
              <span className="vf-auto-state">ВЫКЛ</span>
            </button>
            <button
              type="button"
              className="vf-stop"
              onClick={() =>
                showNotice(
                  "Автопилот выключен — публикации идут вручную, останавливать нечего.",
                )
              }
            >
              <span className="vf-stop-square" aria-hidden="true" />
              СТОП
            </button>
          </div>
        </header>

        <section className="vf-ticker" aria-label="Ключевые показатели">
          <div className="vf-tick">
            <span className="vf-tick-label">В очереди</span>
            <div className="vf-tick-body">
              <span className="vf-tick-value">4</span>
              <span className="vf-tick-note">2 / 5 слотов сегодня</span>
            </div>
            <span className="vf-tick-visual vf-pips" aria-hidden="true">
              <i className="is-on" />
              <i className="is-on" />
              <i />
              <i />
              <i />
            </span>
          </div>

          <div className="vf-tick">
            <span className="vf-tick-label">Ждут решения</span>
            <div className="vf-tick-body">
              <span className="vf-tick-value">3</span>
              <span className="vf-tick-note vf-tick-warn">1 срочный</span>
            </div>
            <span className="vf-tick-visual vf-pips" aria-hidden="true">
              <i className="is-on is-amber" />
              <i className="is-on is-amber" />
              <i className="is-on is-amber" />
            </span>
          </div>

          <div className="vf-tick">
            <span className="vf-tick-label">Просмотры 24 ч</span>
            <div className="vf-tick-body">
              <span className="vf-tick-value">48 240</span>
              <span className="vf-tick-delta is-up">▲ 12%</span>
              <span className="vf-tick-note">к медиане</span>
            </div>
            <Sparkline
              tone="up"
              points="0,17 5,15 10,16 16,12 21,13 27,10 33,11 39,7 45,8 51,4 56,3"
            />
          </div>

          <div className="vf-tick">
            <span className="vf-tick-label">Удержание 2 с</span>
            <div className="vf-tick-body">
              <span className="vf-tick-value">71%</span>
              <span className="vf-tick-delta is-down">▼ 2 пп</span>
              <span className="vf-tick-note">к цели 73%</span>
            </div>
            <Sparkline
              tone="down"
              points="0,5 5,6 11,5 17,9 23,8 29,11 35,10 41,13 47,14 52,16 56,17"
            />
          </div>

          <div className="vf-tick">
            <span className="vf-tick-label">Win rate · 30 дн</span>
            <div className="vf-tick-body">
              <span className="vf-tick-value">38%</span>
              <span className="vf-tick-delta is-up">▲ 6 пп</span>
              <span className="vf-tick-note">8 из 21</span>
            </div>
            <Sparkline
              tone="up"
              points="0,16 6,15 12,17 18,12 24,14 30,10 36,11 42,7 48,6 56,4"
            />
          </div>

          <div className="vf-tick vf-tick-last">
            <span className="vf-tick-label">Разборы сегодня</span>
            <div className="vf-tick-body">
              <span className="vf-tick-value">5 / 3</span>
              <span className="vf-tick-note">Вы / Аня</span>
            </div>
            <span className="vf-tick-visual vf-mini-people" aria-hidden="true">
              <span className="vf-avatar vf-avatar-tiny vf-avatar-me">В</span>
              <span className="vf-avatar vf-avatar-tiny vf-avatar-anya">А</span>
            </span>
          </div>
        </section>

        <div className="vf-body">
          <aside className="vf-sidebar">
            <nav className="vf-nav" aria-label="Разделы админки">
              <span className="vf-side-label">Разделы</span>
              {navItems.map((item) => {
                const active =
                  (screen === "today" && item.id === "today") ||
                  (screen === "review" && item.id === "review");
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`vf-nav-item ${
                      active ? "is-active" : ""
                    } ${item.enabled ? "" : "is-disabled"}`}
                    aria-current={active ? "page" : undefined}
                    aria-disabled={item.enabled ? undefined : true}
                    onClick={() => handleNav(item.id)}
                  >
                    <span>{item.label}</span>
                    <span className="vf-nav-key">{item.key}</span>
                  </button>
                );
              })}
            </nav>

            <div className="vf-side-shift">
              <span className="vf-side-label">Смена сегодня</span>
              <div className="vf-shift-row">
                <span className="vf-avatar vf-avatar-tiny vf-avatar-me">В</span>
                <span>Вы</span>
                <span className="vf-shift-value vf-mono">5</span>
              </div>
              <div className="vf-shift-row">
                <span className="vf-avatar vf-avatar-tiny vf-avatar-anya">
                  А
                </span>
                <span>Аня</span>
                <span className="vf-shift-value vf-mono">3</span>
              </div>
              <span className="vf-shift-caption">разборов · 2 из 3 ждут</span>
            </div>

            <div className="vf-demo-note">
              <span className="vf-demo-badge">Демо-режим</span>
              <p>
                Демо-данные. Без подключения к TikTok и Convex; решения не
                сохраняются.
              </p>
              <p className="vf-demo-hint">
                Ползунки между блоками меняют размер, двойной клик возвращает
                исходный.
              </p>
              <Link className="vf-side-status" href="/admin/status">
                Статус системы →
              </Link>
            </div>
          </aside>

          <main className="vf-workspace">{children}</main>
        </div>

        <footer className="vf-footer">
          <div className="vf-footer-hints">
            {footerHints.map((hint) => (
              <span key={hint.key} className="vf-hint">
                <kbd>{hint.key}</kbd>
                {hint.label}
              </span>
            ))}
          </div>
          <div className="vf-footer-meta">
            <span>демо-данные</span>
            <span className="vf-footer-sep">·</span>
            <span>24 дек 2026, 09:14</span>
            <span className="vf-footer-sep">·</span>
            <span>решения не сохраняются</span>
          </div>
        </footer>

        {notice ? (
          <div className="vf-notice" role="status" aria-live="polite">
            {notice}
          </div>
        ) : null}
      </div>
    </NoticeContext.Provider>
  );
}
