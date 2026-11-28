"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  Download,
  MapPin,
  MessageSquare,
  RotateCcw,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { opportunities } from "@/data/opportunities";
import { personas } from "@/data/personas";
import { emptyProfile, profileSchema } from "@/lib/domain/schema";
import type {
  MatchCandidate,
  Opportunity,
  VolunteerProfile,
} from "@/lib/domain/types";
import { copy, type Locale } from "./copy";
import {
  activityCopy,
  activityWords,
  credentialLabel,
  checkCopy,
  profileCopy,
  personaPrompt,
} from "@/lib/domain/presentation";

type View = "advisor" | "opportunities" | "principles";
type Message = {
  role: "user" | "assistant";
  content: string;
  source: "user" | "openai" | "demo";
  createdAt: string;
  meta?: Record<string, unknown>;
  evidence?: { field: string; quote: string }[];
};
type Status = {
  aiConfigured: boolean;
  publicAiEnabled?: boolean;
  model: string | null;
  promptVersion?: string;
  profileEvidenceVersion?: string;
  ruleVersion?: string;
  fixtureVersion?: string;
};

function BridgeMark({ large = false }: { large?: boolean }) {
  return (
    <svg
      className={large ? "bridge-mark large" : "bridge-mark"}
      viewBox="0 0 64 52"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M10 40v-6C10 20.75 19.85 10 32 10s22 10.75 22 24v6"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M20 40h24M32 12v28"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="10" cy="40" r="6" fill="currentColor" />
      <circle cx="54" cy="40" r="6" fill="currentColor" />
    </svg>
  );
}
function timeLabel(o: Opportunity, locale: Locale) {
  const start = new Date(o.startAt),
    end = new Date(o.endAt);
  const date = new Intl.DateTimeFormat(locale === "zh" ? "zh-TW" : "en-GB", {
    month: "short",
    day: "numeric",
    weekday: "short",
    timeZone: "Asia/Taipei",
  }).format(start);
  const time = (v: Date) =>
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Taipei",
    }).format(v);
  return `${date} · ${time(start)}–${time(end)} (UTC+8)`;
}
async function responseJSON(response: Response) {
  const data = await response.json();
  if (!response.ok)
    throw new Error(
      typeof data.error === "string"
        ? data.error
        : data.error?.message || "Request failed",
    );
  return data;
}
const listText = (value: string) =>
  value
    .split(/[,，、]/)
    .map((s) => s.trim())
    .filter(Boolean);

export default function CivicBridge() {
  const [locale, setLocale] = useState<Locale>("en"),
    t = copy[locale];
  const [view, setView] = useState<View>("advisor");
  const [profile, setProfile] = useState<VolunteerProfile>(() =>
    structuredClone(emptyProfile),
  );
  const [messages, setMessages] = useState<Message[]>([]),
    [input, setInput] = useState("");
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false),
    [checking, setChecking] = useState(false),
    [error, setError] = useState("");
  const [matches, setMatches] = useState<MatchCandidate[] | null>(null),
    [filter, setFilter] = useState<MatchCandidate["eligibility"]>("eligible");
  const [activePersona, setActivePersona] = useState<string | null>(null),
    [detail, setDetail] = useState<Opportunity | null>(null);
  const [profileError, setProfileError] = useState("");
  const profileRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null),
    resultsRef = useRef<HTMLElement>(null),
    workspaceRef = useRef<HTMLElement>(null);
  const transcriptRef = useRef<HTMLDivElement>(null),
    inputRef = useRef<HTMLTextAreaElement>(null),
    epoch = useRef(0);
  const catalog = opportunities.map((o) => activityCopy(o, locale));
  const aiReady = status?.aiConfigured && status?.publicAiEnabled !== false;
  useEffect(() => {
    fetch("/api/status")
      .then(responseJSON)
      .then(setStatus)
      .catch(() => setStatus({ aiConfigured: false, model: null }));
  }, []);
  useEffect(() => {
    document.documentElement.lang = locale === "zh" ? "zh-Hant" : "en";
  }, [locale]);
  useEffect(() => {
    if (transcriptRef.current)
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
  }, [messages, busy]);
  useEffect(() => {
    if (detail) dialogRef.current?.showModal();
  }, [detail]);
  function begin() {
    setView("advisor");
    setTimeout(() => {
      workspaceRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      inputRef.current?.focus({ preventScroll: true });
    }, 30);
  }
  function changeProfile(patch: Partial<VolunteerProfile>) {
    epoch.current++;
    setProfile((p) => ({ ...p, ...patch, confirmed: false }));
    setMatches(null);
    setProfileError("");
  }
  function choosePersona(id: string) {
    if (busy || checking) return;
    const p = personas.find((p) => p.id === id);
    if (!p) return;
    epoch.current++;
    setActivePersona(id);
    setProfile({ ...profileCopy(p.profile, locale), confirmed: false });
    setMatches(null);
    setError("");
    setProfileError("");
    setMessages([
      {
        role: "user",
        content: personaPrompt(p.id, p.prompt, locale),
        source: "demo",
        createdAt: new Date().toISOString(),
      },
      {
        role: "assistant",
        content: t.demoNotice,
        source: "demo",
        createdAt: new Date().toISOString(),
      },
    ]);
  }
  function reset() {
    if (!window.confirm(t.clearPrompt)) return;
    epoch.current++;
    setProfile(structuredClone(emptyProfile));
    setMessages([]);
    setMatches(null);
    setError("");
    setProfileError("");
    setInput("");
    setActivePersona(null);
  }
  async function send(event: FormEvent) {
    event.preventDefault();
    const content = input.trim();
    if (!content || busy || checking) return;
    const turn: Message = {
      role: "user",
      content,
      source: "user",
      createdAt: new Date().toISOString(),
    };
    const current = [...messages, turn],
      request = epoch.current;
    setMessages(current);
    setInput("");
    setError("");
    setBusy(true);
    try {
      const history = current
        .filter((m) => m.source !== "demo" || m.role === "user")
        .slice(-16)
        .map(({ role, content }) => ({ role, content }));
      const data = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept-Language": locale === "en" ? "en" : "zh-TW",
        },
        body: JSON.stringify({ messages: history, profile, locale }),
      }).then(responseJSON);
      if (epoch.current !== request) return;
      const parsed = profileSchema.parse(data.profile);
      setProfile(parsed);
      if (!parsed.confirmed) setMatches(null);
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: data.assistantMessage,
          source: "openai",
          createdAt: new Date().toISOString(),
          meta: data.meta,
          evidence: data.evidence,
        },
      ]);
    } catch (e) {
      if (epoch.current === request) {
        setMessages((messages) =>
          messages.filter((message) => message !== turn),
        );
        setError(e instanceof Error ? e.message : t.error);
        setInput(content);
      }
    } finally {
      setBusy(false);
    }
  }
  async function confirmProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || checking) return;
    const form = new FormData(event.currentTarget);
    const draft = {
      ...profile,
      skills: listText(String(form.get("skills") ?? profile.skills.join(","))),
      interests: listText(
        String(form.get("interests") ?? profile.interests.join(",")),
      ),
      serviceTypes: listText(
        String(form.get("serviceTypes") ?? profile.serviceTypes.join(",")),
      ),
      travelLocations: listText(
        String(
          form.get("travelLocations") ?? profile.travelLocations.join(","),
        ),
      ),
      confirmed: true,
    };
    const parsed = profileSchema.safeParse(draft);
    if (!parsed.success) {
      setProfileError(t.profileError);
      return;
    }
    setProfileError("");
    setError("");
    setChecking(true);
    const request = epoch.current;
    try {
      const data = await fetch("/api/matches", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept-Language": locale === "en" ? "en" : "zh-TW",
        },
        body: JSON.stringify({ profile: parsed.data }),
      }).then(responseJSON);
      if (epoch.current !== request) return;
      setProfile(parsed.data);
      setMatches(data.matches);
      setFilter(
        data.matches.some((m: MatchCandidate) => m.eligibility === "eligible")
          ? "eligible"
          : data.matches.some(
                (m: MatchCandidate) => m.eligibility === "needs_info",
              )
            ? "needs_info"
            : "blocked",
      );
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
        resultsRef.current?.focus({ preventScroll: true });
      }, 30);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.error);
    } finally {
      setChecking(false);
    }
  }
  function exportChat() {
    if (!window.confirm(t.exportConfirm)) return;
    const data = {
      project: "CivicBridge AI",
      exportedAt: new Date().toISOString(),
      syntheticDemo: true,
      publicSharingApproved: false,
      notice:
        "Manual privacy review required. Demo notices are not model output.",
      versions: status,
      messages,
      profile,
      matches,
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `civicbridge-conversation-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
  const frozen = busy || checking;
  const personaNames =
    locale === "zh"
      ? ["高中生志工", "技能型上班族", "銀髮社區夥伴"]
      : ["High-school volunteer", "Skilled professional", "Community elder"];
  const personaDescriptions =
    locale === "zh"
      ? [
          "程式與英文 · 課餘時段",
          "翻譯與企劃 · 精準投入",
          "社區與陪伴 · 就近參與",
        ]
      : [
          "Python & English · after school",
          "Translation & planning · focused time",
          "Community & companionship · nearby",
        ];
  return (
    <>
      <a className="skip-link" href="#main">
        {t.jump}
      </a>
      <div className="app-shell">
        <header className="site-header">
          <Link className="brand" href="/" aria-label="CivicBridge AI">
            <BridgeMark />
            <span>
              CivicBridge<span className="brand-ai"> AI</span>
            </span>
          </Link>
          <nav aria-label={locale === "zh" ? "主要導覽" : "Main navigation"}>
            {(["advisor", "opportunities", "principles"] as View[]).map((v) => (
              <button
                key={v}
                className={view === v ? "nav-link active" : "nav-link"}
                aria-current={view === v ? "page" : undefined}
                onClick={() => {
                  setView(v);
                  setError("");
                }}
              >
                {t[v]}
              </button>
            ))}
          </nav>
          <div className="header-meta">
            <span className="demo-label">{t.demo}</span>
            <button
              className="language-button"
              onClick={() => setLocale(locale === "zh" ? "en" : "zh")}
              aria-label={
                locale === "zh" ? "Switch to English" : "切換繁體中文"
              }
            >
              {locale === "zh" ? "EN" : "中文"}
            </button>
          </div>
        </header>
        <main id="main">
          {view === "advisor" && (
            <>
              <section className="hero-grid" aria-label="CivicBridge AI">
                <div className="tile hero-tile">
                  <span className="eyebrow">{t.heroLabel}</span>
                  <h1>
                    {t.title[0]}
                    <br />
                    {t.title[1]}
                  </h1>
                  <p>{t.intro}</p>
                  <div className="hero-bottom">
                    <span>{t.year}</span>
                    <span className="small-wordmark">
                      People. Purpose. Possibility.
                    </span>
                  </div>
                </div>
                <div className="tile sunflower-tile">
                  <BridgeMark large />
                  <div>
                    <h2>
                      {t.yellowTitle[0]}
                      <br />
                      {t.yellowTitle[1]}
                    </h2>
                    <p>{t.yellowBody}</p>
                  </div>
                  <button className="button ink-button" onClick={begin}>
                    {t.start}
                  </button>
                </div>
              </section>
              <ol className="steps" aria-label={t.stepLabel}>
                {t.steps.map((step, i) => (
                  <li
                    key={step}
                    className={
                      (i === 0 && !profile.confirmed) || (i === 2 && matches)
                        ? "current-step"
                        : ""
                    }
                  >
                    <span className="step-number">{i + 1}</span>
                    {step}
                    {i < 2 && (
                      <span className="step-connector" aria-hidden="true" />
                    )}
                  </li>
                ))}
              </ol>
              <section className="workspace-heading" ref={workspaceRef}>
                <div>
                  <span className="eyebrow">{t.conversation}</span>
                  <h2>{t.workspace}</h2>
                  <p>{t.workspaceBody}</p>
                </div>
                <span className={`connection ${aiReady ? "connected" : ""}`}>
                  <span aria-hidden="true" />
                  {aiReady ? t.aiReady : t.aiOff}
                </span>
              </section>
              <div className="workspace-grid">
                <section
                  className="tile chat-tile"
                  aria-label={t.conversation}
                  aria-busy={busy}
                >
                  <div className="panel-heading">
                    <div className="advisor-id">
                      <span className="advisor-icon">
                        <BridgeMark />
                      </span>
                      <div>
                        <h3>CivicBridge</h3>
                        <span>{t.aiOnly}</span>
                      </div>
                    </div>
                    <div className="chat-actions">
                      <button
                        className="icon-button"
                        title={t.export}
                        aria-label={t.export}
                        disabled={!messages.length || frozen}
                        onClick={exportChat}
                      >
                        <Download size={18} aria-hidden="true" />
                      </button>
                      <button
                        className="icon-button"
                        title={t.clear}
                        aria-label={t.clear}
                        disabled={frozen}
                        onClick={reset}
                      >
                        <RotateCcw size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div
                    className="transcript"
                    tabIndex={0}
                    ref={transcriptRef}
                    role="log"
                    aria-live="polite"
                    aria-label={t.conversation}
                  >
                    {!messages.length ? (
                      <div className="conversation-empty">
                        <MessageSquare
                          size={28}
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        <h3>{t.noMessages}</h3>
                        <p>{t.noMessagesBody}</p>
                        <span className="empty-caption">{t.session}</span>
                      </div>
                    ) : (
                      messages.map((m, i) => (
                        <article className={`message ${m.role}`} key={i}>
                          <span className="message-label">
                            {m.source === "demo"
                              ? t.demoMessage
                              : m.role === "user"
                                ? t.self
                                : t.apiMessage}
                          </span>
                          <p>{m.content}</p>
                          {!!m.evidence?.length && (
                            <details className="rule-details">
                              <summary>
                                {t.profileEvidence}
                                <ChevronDown size={16} aria-hidden="true" />
                              </summary>
                              <ul>
                                {m.evidence.map((e, j) => (
                                  <li key={j}>
                                    <strong>{e.field}</strong>
                                    <p>「{e.quote}」</p>
                                  </li>
                                ))}
                              </ul>
                            </details>
                          )}
                        </article>
                      ))
                    )}
                    {busy && (
                      <div className="loading-message" role="status">
                        {t.sending}
                      </div>
                    )}
                  </div>
                  {messages.some((m) => m.source === "openai") &&
                    !profile.confirmed && (
                      <div className="profile-next-step">
                        <button
                          className="button secondary-button"
                          disabled={frozen}
                          onClick={() => {
                            profileRef.current?.scrollIntoView({
                              behavior: "smooth",
                              block: "start",
                            });
                            document
                              .getElementById("age")
                              ?.focus({ preventScroll: true });
                          }}
                        >
                          {locale === "en"
                            ? "Review extracted profile"
                            : "檢查擷取的檔案"}
                        </button>
                        <span>
                          {locale === "en"
                            ? "You confirm the details before matching."
                            : "由你確認資料後再媒合。"}
                        </span>
                      </div>
                    )}
                  {!aiReady && (
                    <div className="config-notice">
                      <ShieldCheck size={16} aria-hidden="true" />
                      <p>{t.aiOffBody}</p>
                    </div>
                  )}
                  <form className="composer" onSubmit={send}>
                    <label className="sr-only" htmlFor="chat-input">
                      {t.input}
                    </label>
                    <textarea
                      id="chat-input"
                      ref={inputRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder={t.placeholder}
                      rows={3}
                      maxLength={1500}
                      disabled={frozen}
                      aria-describedby="privacy-note"
                      onKeyDown={(e) => {
                        if (
                          e.key === "Enter" &&
                          !e.shiftKey &&
                          !e.nativeEvent.isComposing
                        ) {
                          e.preventDefault();
                          if (input.trim())
                            e.currentTarget.form?.requestSubmit();
                        }
                      }}
                    />
                    <div className="composer-bottom">
                      <span id="privacy-note">{t.privacy}</span>
                      <button
                        type="submit"
                        className="button ink-button send-button"
                        disabled={!input.trim() || frozen}
                      >
                        <span>{t.send}</span>
                        <Send size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </form>
                  {error && (
                    <p className="error-message" role="alert">
                      {error}
                    </p>
                  )}
                </section>
                <aside className="profile-column">
                  <section className="tile persona-tile">
                    <span className="eyebrow">{t.choose}</span>
                    <p className="caption">{t.chooseBody}</p>
                    <div className="persona-list">
                      {personas.map((p, i) => (
                        <button
                          key={p.id}
                          className={`persona-button ${activePersona === p.id ? "selected" : ""}`}
                          onClick={() => choosePersona(p.id)}
                          disabled={frozen}
                          aria-pressed={activePersona === p.id}
                        >
                          <span className="persona-initial" aria-hidden="true">
                            {["16", "23", "62"][i]}
                          </span>
                          <span>
                            <strong>{personaNames[i]}</strong>
                            <small>{personaDescriptions[i]}</small>
                          </span>
                          <span className="persona-select" aria-hidden="true">
                            {activePersona === p.id ? <Check size={14} /> : "+"}
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>
                  <section className="tile profile-tile" ref={profileRef}>
                    <div className="profile-heading">
                      <h3>{t.profile}</h3>
                      <span className="profile-state">
                        {profile.confirmed ? t.confirmed : t.draft}
                      </span>
                    </div>
                    <form onSubmit={confirmProfile}>
                      <fieldset
                        disabled={frozen || profile.confirmed}
                        hidden={profile.confirmed}
                      >
                        <div className="field">
                          <label htmlFor="age">{t.age}</label>
                          <input
                            id="age"
                            type="number"
                            min={1}
                            max={120}
                            inputMode="numeric"
                            value={profile.age ?? ""}
                            onChange={(e) =>
                              changeProfile({
                                age:
                                  e.target.value === ""
                                    ? null
                                    : Number(e.target.value),
                              })
                            }
                          />
                        </div>
                        {(["skills", "interests", "serviceTypes"] as const).map(
                          (key) => (
                            <div className="field" key={key}>
                              <label htmlFor={key}>{t[key]}</label>
                              <input
                                id={key}
                                name={key}
                                key={`${activePersona}-${profile[key].join("|")}`}
                                defaultValue={profile[key].join(", ")}
                                placeholder={t.optional}
                                onBlur={(e) => {
                                  const values = listText(e.target.value);
                                  if (
                                    JSON.stringify(values) !==
                                    JSON.stringify(profile[key])
                                  )
                                    changeProfile({ [key]: values });
                                }}
                              />
                            </div>
                          ),
                        )}
                        {profile.availability.map((a, i) => (
                          <div className="availability-group" key={i}>
                            <div className="field">
                              <label htmlFor={`date-${i}`}>{t.date}</label>
                              <div className="inline-control">
                                <input
                                  id={`date-${i}`}
                                  type="date"
                                  value={a.date}
                                  onChange={(e) =>
                                    changeProfile({
                                      availability: profile.availability.map(
                                        (v, j) =>
                                          i === j
                                            ? { ...v, date: e.target.value }
                                            : v,
                                      ),
                                    })
                                  }
                                />
                                <button
                                  type="button"
                                  className="icon-button"
                                  aria-label={t.removeTime}
                                  onClick={() =>
                                    changeProfile({
                                      availability: profile.availability.filter(
                                        (_, j) => i !== j,
                                      ),
                                    })
                                  }
                                >
                                  <X size={16} aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                            <div className="field-pair">
                              {(["startLocal", "endLocal"] as const).map(
                                (key, j) => (
                                  <div className="field" key={key}>
                                    <label htmlFor={`${key}-${i}`}>
                                      {j === 0 ? t.from : t.to}
                                    </label>
                                    <input
                                      id={`${key}-${i}`}
                                      type="time"
                                      value={a[key]}
                                      onChange={(e) =>
                                        changeProfile({
                                          availability:
                                            profile.availability.map((v, k) =>
                                              i === k
                                                ? {
                                                    ...v,
                                                    [key]: e.target.value,
                                                  }
                                                : v,
                                            ),
                                        })
                                      }
                                    />
                                  </div>
                                ),
                              )}
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="text-button add-field"
                          disabled={profile.availability.length >= 5}
                          onClick={() =>
                            changeProfile({
                              availability: [
                                ...profile.availability,
                                {
                                  date: "",
                                  startLocal: "",
                                  endLocal: "",
                                  timezone: "Asia/Taipei",
                                },
                              ],
                            })
                          }
                        >
                          + {t.addTime}
                        </button>
                        <p className="field-hint">{t.timeHint}</p>
                        <div className="field">
                          <label htmlFor="location">{t.location}</label>
                          <input
                            id="location"
                            value={profile.location ?? ""}
                            onChange={(e) =>
                              changeProfile({
                                location: e.target.value || null,
                              })
                            }
                          />
                        </div>
                        <div className="field">
                          <label htmlFor="guardian">{t.guardian}</label>
                          <select
                            id="guardian"
                            value={profile.guardianConsent}
                            onChange={(e) =>
                              changeProfile({
                                guardianConsent: e.target
                                  .value as VolunteerProfile["guardianConsent"],
                              })
                            }
                          >
                            <option value="unknown">{t.unknown}</option>
                            <option value="confirmed">{t.yes}</option>
                            <option value="declined">{t.no}</option>
                          </select>
                        </div>
                        <div className="field">
                          <label htmlFor="supervision">{t.supervision}</label>
                          <select
                            id="supervision"
                            value={profile.supervision}
                            onChange={(e) =>
                              changeProfile({
                                supervision: e.target
                                  .value as VolunteerProfile["supervision"],
                              })
                            }
                          >
                            <option value="unknown">{t.unknown}</option>
                            <option value="confirmed">{t.yes}</option>
                            <option value="unavailable">{t.no}</option>
                          </select>
                        </div>
                        <div className="field">
                          <label htmlFor="travel">{t.travel}</label>
                          <select
                            id="travel"
                            value={
                              profile.travelConfirmed === null
                                ? "unknown"
                                : String(profile.travelConfirmed)
                            }
                            onChange={(e) =>
                              changeProfile({
                                travelConfirmed:
                                  e.target.value === "unknown"
                                    ? null
                                    : e.target.value === "true",
                              })
                            }
                          >
                            <option value="unknown">{t.unknown}</option>
                            <option value="true">{t.yes}</option>
                            <option value="false">{t.no}</option>
                          </select>
                        </div>
                        <div className="field">
                          <label htmlFor="travelLocations">
                            {locale === "en"
                              ? "Cities I can reach"
                              : "可確認到場的城市"}
                          </label>
                          <input
                            id="travelLocations"
                            name="travelLocations"
                            key={profile.travelLocations.join("|")}
                            defaultValue={activityWords(
                              profile.travelLocations,
                              locale,
                            ).join(", ")}
                            placeholder="Taipei, New Taipei"
                            onBlur={(e) =>
                              changeProfile({
                                travelLocations: listText(e.target.value),
                              })
                            }
                          />
                          <p className="field-hint">
                            {locale === "en"
                              ? "Only confirm places you can reach for the full activity. A preferred city alone is not a travel confirmation."
                              : "僅確認能完整到場的城市；偏好地點不等於已確認交通。"}
                          </p>
                        </div>
                        <details className="credential-details">
                          <summary>
                            {t.qualifications}
                            <ChevronDown size={16} aria-hidden="true" />
                          </summary>
                          <p className="field-hint">{t.credentialHint}</p>
                          {profile.qualifications.map((q, i) => (
                            <div className="credential-row" key={i}>
                              <label
                                className="sr-only"
                                htmlFor={`credential-${i}`}
                              >
                                {t.qualificationCode}
                              </label>
                              <input
                                id={`credential-${i}`}
                                value={q.code}
                                onChange={(e) =>
                                  changeProfile({
                                    qualifications: profile.qualifications.map(
                                      (v, j) =>
                                        i === j
                                          ? { ...v, code: e.target.value }
                                          : v,
                                    ),
                                  })
                                }
                              />
                              <label
                                className="sr-only"
                                htmlFor={`credential-state-${i}`}
                              >
                                {t.qualificationStatus}
                              </label>
                              <select
                                id={`credential-state-${i}`}
                                value={
                                  q.status === "verified"
                                    ? "self_reported"
                                    : q.status
                                }
                                onChange={(e) =>
                                  changeProfile({
                                    qualifications: profile.qualifications.map(
                                      (v, j) =>
                                        i === j
                                          ? {
                                              ...v,
                                              status: e.target.value as
                                                | "unknown"
                                                | "self_reported"
                                                | "absent",
                                            }
                                          : v,
                                    ),
                                  })
                                }
                              >
                                <option value="unknown">{t.unknown}</option>
                                <option value="self_reported">
                                  {t.selfReported}
                                </option>
                                <option value="absent">{t.absent}</option>
                              </select>
                              <button
                                type="button"
                                className="icon-button"
                                aria-label={t.removeCredential}
                                onClick={() =>
                                  changeProfile({
                                    qualifications:
                                      profile.qualifications.filter(
                                        (_, j) => j !== i,
                                      ),
                                  })
                                }
                              >
                                <X size={16} aria-hidden="true" />
                              </button>
                            </div>
                          ))}
                          <button
                            type="button"
                            className="text-button"
                            disabled={profile.qualifications.length >= 10}
                            onClick={() =>
                              changeProfile({
                                qualifications: [
                                  ...profile.qualifications,
                                  { code: "", status: "unknown" },
                                ],
                              })
                            }
                          >
                            + {t.addCredential}
                          </button>
                        </details>
                      </fieldset>
                      {profile.confirmed && (
                        <dl className="confirmed-profile-summary">
                          <div>
                            <dt>{t.age}</dt>
                            <dd>{profile.age ?? t.unknown}</dd>
                          </div>
                          <div>
                            <dt>{t.skills}</dt>
                            <dd>{profile.skills.join(", ") || t.unknown}</dd>
                          </div>
                          <div>
                            <dt>{t.date}</dt>
                            <dd>
                              {profile.availability
                                .map(
                                  (a) =>
                                    `${a.date} · ${a.startLocal}–${a.endLocal}`,
                                )
                                .join(" / ") || t.unknown}
                              <small>Asia/Taipei · UTC+8</small>
                            </dd>
                          </div>
                          <div>
                            <dt>
                              {locale === "en"
                                ? "Reachable cities"
                                : "可到城市"}
                            </dt>
                            <dd>
                              {activityWords(
                                profile.travelLocations,
                                locale,
                              ).join(", ") || t.unknown}
                            </dd>
                          </div>
                          <div>
                            <dt>{t.guardian}</dt>
                            <dd>
                              {profile.age !== null && profile.age >= 18
                                ? locale === "en"
                                  ? "Not applicable (adult)"
                                  : "成年，不適用"
                                : profile.guardianConsent === "confirmed"
                                  ? t.yes
                                  : profile.guardianConsent === "declined"
                                    ? t.no
                                    : t.unknown}
                            </dd>
                          </div>
                          <div>
                            <dt>{t.qualifications}</dt>
                            <dd>
                              {profile.qualifications.length
                                ? profile.qualifications
                                    .map(
                                      (q) =>
                                        `${credentialLabel(q.code, locale)}: ${q.status === "absent" ? t.absent : q.status === "unknown" ? t.unknown : t.selfReported}`,
                                    )
                                    .join("; ")
                                : t.unknown}
                              <small>{t.credentialHint}</small>
                            </dd>
                          </div>
                        </dl>
                      )}
                      {profileError && (
                        <p className="error-message" role="alert">
                          {profileError}
                        </p>
                      )}
                      {profile.confirmed ? (
                        <button
                          key="edit-profile"
                          className="button secondary-button full-width"
                          type="button"
                          disabled={frozen}
                          onClick={(event) => {
                            event.preventDefault();
                            changeProfile({});
                          }}
                        >
                          <SlidersHorizontal size={16} aria-hidden="true" />
                          {t.edit}
                        </button>
                      ) : (
                        <button
                          key="confirm-profile"
                          className="button ink-button full-width"
                          type="submit"
                          disabled={frozen}
                        >
                          {checking ? t.checking : t.confirm}
                        </button>
                      )}
                      <p className="field-hint confirmation-note">
                        {profile.confirmed
                          ? t.confirmedSource
                          : t.noVerification}
                      </p>
                    </form>
                  </section>
                </aside>
              </div>
              <section
                className="results-section"
                ref={resultsRef}
                tabIndex={-1}
                aria-label={t.results}
              >
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">{t.results}</span>
                    <h2>{matches ? t.results : t.noMatchesYet}</h2>
                    <p>{t.resultsBody}</p>
                  </div>
                  {matches && (
                    <span className="result-total">
                      {matches.length}
                      <small>{t.dataCount}</small>
                    </span>
                  )}
                </div>
                {matches ? (
                  <>
                    <div
                      className="filter-tabs"
                      role="group"
                      aria-label={t.results}
                    >
                      {(["eligible", "needs_info", "blocked"] as const).map(
                        (k) => (
                          <button
                            key={k}
                            className={filter === k ? "selected" : ""}
                            aria-pressed={filter === k}
                            onClick={() => setFilter(k)}
                          >
                            {t[k]}
                            <span>
                              {
                                matches.filter((m) => m.eligibility === k)
                                  .length
                              }
                            </span>
                          </button>
                        ),
                      )}
                    </div>
                    <div className="match-list">
                      {matches
                        .filter((m) => m.eligibility === filter)
                        .map((m) => (
                          <MatchCard
                            key={m.opportunityId}
                            match={m}
                            locale={locale}
                            onDetail={setDetail}
                          />
                        ))}
                      {matches.every((m) => m.eligibility !== filter) && (
                        <div className="tile empty-result">
                          <h3>{t.empty}</h3>
                          <p>{t.emptyBody}</p>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="pending-results">
                    <ShieldCheck
                      size={24}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <p>{t.resetResults}</p>
                  </div>
                )}
              </section>
              <section className="tile trust-tile">
                <ShieldCheck size={32} strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <h2>{t.reviewTitle}</h2>
                  <p>{t.reviewBody}</p>
                </div>
                <span>{t.boundary}</span>
              </section>
            </>
          )}
          {view === "opportunities" && (
            <>
              <section className="tile catalog-hero">
                <span className="eyebrow">{t.organizing}</span>
                <h1>{t.catalogTitle}</h1>
                <p>{t.catalogBody}</p>
                <p className="caption">{t.orgBody}</p>
                <span className="catalog-total">
                  {opportunities.length}
                  <small>{t.dataCount}</small>
                </span>
              </section>
              <div className="catalog-grid">
                {catalog.map((o, i) => (
                  <article
                    className={`tile catalog-card ${i === 0 ? "catalog-lead" : ""}`}
                    key={o.id}
                  >
                    <div className="catalog-card-top">
                      <span className="caption">
                        {o.organizationDisplayName}
                      </span>
                      <span className="activity-id">{o.id}</span>
                    </div>
                    <h2>{o.title}</h2>
                    <p>{o.description}</p>
                    <div className="activity-meta">
                      <span>
                        <CalendarDays size={16} aria-hidden="true" />
                        {timeLabel(o, locale)}
                      </span>
                      <span>
                        <MapPin size={16} aria-hidden="true" />
                        {o.locationText}
                      </span>
                    </div>
                    <div className="catalog-card-bottom">
                      <span className="caption">{t.synthetic}</span>
                      <button
                        className="button secondary-button"
                        onClick={() => setDetail(o)}
                      >
                        {t.details}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
          {view === "principles" && (
            <section className="principles-grid">
              <div className="tile principles-hero">
                <span className="eyebrow">CivicBridge AI</span>
                <h1>{t.reviewTitle}</h1>
                <p>{t.reviewBody}</p>
                <BridgeMark large />
              </div>
              {t.principleItems.map(([title, body]) => (
                <article className="tile principle-card" key={title}>
                  <h2>{title}</h2>
                  <p>{body}</p>
                </article>
              ))}
            </section>
          )}
        </main>
        <footer className="site-footer">
          <span>
            CivicBridge AI <span className="footer-divider">/</span> {t.year}
          </span>
          <span>
            {t.demo} · {t.boundary}
          </span>
        </footer>
      </div>
      <dialog
        ref={dialogRef}
        className="opportunity-dialog"
        aria-label={detail?.title}
        onClose={() => setDetail(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialogRef.current?.close();
        }}
      >
        {detail && (
          <div className="dialog-content">
            <div className="dialog-top">
              <span className="eyebrow">
                {detail.id} · {t.demo}
              </span>
              <button
                className="icon-button"
                aria-label={t.detailClose}
                onClick={() => dialogRef.current?.close()}
                autoFocus
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <h2>{detail.title}</h2>
            <p>{detail.description}</p>
            <div className="activity-meta">
              <span>
                <CalendarDays size={16} aria-hidden="true" />
                {timeLabel(detail, locale)}
              </span>
              <span>
                <MapPin size={16} aria-hidden="true" />
                {detail.locationText}
              </span>
            </div>
            <dl className="requirement-list">
              <div>
                <dt>{t.minimumAge}</dt>
                <dd>{detail.minimumAge ?? t.none}</dd>
              </div>
              <div>
                <dt>{t.credentials}</dt>
                <dd>{detail.requiredCredentials.map((code) => credentialLabel(code, locale)).join(", ") || t.none}</dd>
              </div>
              <div>
                <dt>{t.guardian}</dt>
                <dd>
                  {detail.guardianConsentRequired
                    ? t.requiredForMinors
                    : t.none}
                </dd>
              </div>
              <div>
                <dt>{t.supervision}</dt>
                <dd>
                  {detail.supervisionRequired ? t.requiredForMinors : t.none}
                </dd>
              </div>
              <div>
                <dt>{t.source}</dt>
                <dd>
                  {detail.source.fixtureVersion}
                  <br />
                  {detail.source.evidenceRef}
                </dd>
              </div>
            </dl>
            <p className="field-hint">{t.synthetic}</p>
            <div className="dialog-disclaimer">
              <ShieldCheck size={18} aria-hidden="true" />
              <p>{t.reviewBody}</p>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

function MatchCard({
  match,
  locale,
  onDetail,
}: {
  match: MatchCandidate;
  locale: Locale;
  onDetail: (o: Opportunity) => void;
}) {
  const t = copy[locale],
    o = activityCopy(match.opportunity, locale),
    breakdown = match.scoreBreakdown;
  const labels =
    locale === "zh"
      ? ["技能", "興趣", "服務類型", "地點偏好"]
      : ["Skills", "Interests", "Service type", "Logistics"];
  return (
    <article className={`tile match-card ${match.eligibility}`}>
      <div className="match-main">
        <div className="match-heading">
          <div>
            <span className="caption">
              {o.organizationDisplayName} · {o.id}
            </span>
            <h3>{o.title}</h3>
          </div>
          <span className={`status-label ${match.eligibility}`}>
            {match.eligibility === "eligible" && (
              <Check size={14} aria-hidden="true" />
            )}
            {t[match.eligibility]}
          </span>
        </div>
        <p>{o.description}</p>
        <div className="activity-meta">
          <span>
            <CalendarDays size={16} aria-hidden="true" />
            {timeLabel(o, locale)}
          </span>
          <span>
            <MapPin size={16} aria-hidden="true" />
            {o.locationText}
          </span>
        </div>
        <ul className="check-summary">
          {match.checks
            .filter((c) =>
              match.eligibility === "eligible"
                ? c.status === "pass"
                : c.status !== "pass",
            )
            .map((c) => (
              <li key={c.ruleId}>
                <span className={`check-symbol ${c.status}`} aria-hidden="true">
                  {c.status === "pass" ? "✓" : c.status === "fail" ? "×" : "?"}
                </span>
                {checkCopy(c, locale)}
              </li>
            ))}
        </ul>
        <details className="rule-details">
          <summary>
            {t.evidence}
            <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <ul>
            {match.checks.map((c) => (
              <li key={c.ruleId}>
                <strong>
                  {c.ruleId} · {c.status}
                </strong>
                <p>{checkCopy(c, locale)}</p>
                <span>{c.evidenceRef}</span>
              </li>
            ))}
          </ul>
        </details>
        {match.alternatives.length > 0 && (
          <div className="alternative-copy">
            <strong>{t.alternatives}</strong>
            <ul>
              {locale === "zh" ? (
                match.alternatives.map((a) => <li key={a}>{a}</li>)
              ) : (
                <li>
                  {match.eligibility === "eligible"
                    ? "No application or acceptance has occurred. Confirm all details with the organizer."
                    : "Provide missing information or review another eligible activity. Mandatory conditions cannot be waived."}
                </li>
              )}
            </ul>
          </div>
        )}
        <button className="text-button" onClick={() => onDetail(o)}>
          {t.details}
        </button>
      </div>
      {match.eligibility === "eligible" && (
        <aside className="match-score">
          <span className="eyebrow">{t.preference}</span>
          <div className="score-number">
            {match.score}
            <small>/ 100</small>
          </div>
          <p className="field-hint">{t.scoreNote}</p>
          {breakdown && (
            <dl className="breakdown">
              {(
                [
                  "skillFit",
                  "interestFit",
                  "serviceTypeFit",
                  "softLogisticsFit",
                ] as const
              ).map((k, i) => (
                <div key={k}>
                  <dt>
                    {labels[i]} <span>{[40, 30, 20, 10][i]}%</span>
                  </dt>
                  <dd>
                    <span className="score-track">
                      <span style={{ width: `${breakdown[k] * 100}%` }} />
                    </span>
                    <span>{Math.round(breakdown[k] * 100)}%</span>
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {o.optionalSkills.length > 0 && (
            <details className="preparation">
              <summary>{t.training}</summary>
              <p>{t.learning}</p>
              <p>{activityWords(o.optionalSkills, locale).join(" · ")}</p>
              <small>{t.trainingBody}</small>
            </details>
          )}
        </aside>
      )}
    </article>
  );
}
