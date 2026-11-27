import { useCallback, useEffect, useMemo, useState } from "react";
import { QUESTIONS, CATEGORY_INFO, HANDY_INFO } from "./questions.js";

const CATEGORIES = Object.keys(CATEGORY_INFO);
const STORAGE_KEY = "build-the-culture-v2";
const LETTERS = "ABCDEF";
const REAL_CASES = QUESTIONS.flatMap((q) => q.options.filter((o) => o.real).map((opt) => ({ q, opt })));

// ---------- helpers ----------

function shuffledIndices(n) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function freshState() {
  return {
    phase: "intro",
    step: 0,
    // order[q] = shuffled list of original option indices for question q
    order: QUESTIONS.map((q) => shuffledIndices(q.options.length)),
    // answers[q] = original option index chosen, or null
    answers: QUESTIONS.map(() => null),
  };
}

function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (
      s &&
      Array.isArray(s.order) &&
      Array.isArray(s.answers) &&
      s.order.length === QUESTIONS.length &&
      s.answers.length === QUESTIONS.length
    ) {
      return s;
    }
  } catch {
    /* storage blocked or corrupt: start fresh */
  }
  return freshState();
}

function saveState(s) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

function riskFromToxic(n) {
  if (n >= 5) return "Severe";
  if (n >= 3) return "High";
  if (n >= 1) return "Medium";
  return "Low";
}

function computeProfile(answers) {
  const scores = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
  const handy = { power: 0, role: 0, task: 0, person: 0 };
  const toxicPicks = [];

  answers.forEach((optIdx, qIdx) => {
    if (!Number.isInteger(optIdx)) return;
    const opt = QUESTIONS[qIdx].options[optIdx];
    if (opt.tag === "toxic") toxicPicks.push({ qIdx, opt });
    else scores[opt.tag] += 1;
    if (opt.handy) handy[opt.handy] += 1;
  });

  const toxicCount = toxicPicks.length;
  const risk = riskFromToxic(toxicCount);

  const top = Math.max(...Object.values(scores));
  const leaders = CATEGORIES.filter((c) => scores[c] === top);

  // Base turnover: the leading category, or the average of tied leaders
  const base = [0, 1].map((i) =>
    Math.round(leaders.reduce((sum, c) => sum + CATEGORY_INFO[c].turnover[i], 0) / leaders.length)
  );

  let range = base;
  if (risk === "Severe") range = [45, 60];
  else if (risk === "High") range = [Math.max(base[0], 30), Math.max(base[1], 40)];
  else if (risk === "Medium") range = [base[0], base[1] + 5];

  let title, subtitle, blurb;
  if (risk === "Severe") {
    title = "Toxic Workplace";
    blurb =
      "Each of these choices might sound sensible on its own. Together they build a place where people keep their heads down, hide mistakes and leave as soon as they can.";
  } else if (risk === "High") {
    title = "Warning Signs";
    blurb =
      "There's a lot of good here, but several choices would slowly damage trust. Look at the warning signs below. These are the habits that turn good workplaces bad.";
  } else if (leaders.length > 1) {
    title = "Balanced Mix";
    subtitle = leaders.map((c) => CATEGORY_INFO[c].title).join(" + ");
    blurb =
      "No single value dominates your business. A balance like this often makes for a healthy workplace, as long as people know what really matters when values clash.";
  } else {
    title = CATEGORY_INFO[leaders[0]].title;
    blurb = CATEGORY_INFO[leaders[0]].blurb;
  }

  const nonToxic = Object.values(scores).reduce((a, b) => a + b, 0) || 1;
  const balance = Object.values(scores).filter((v) => v >= Math.ceil(nonToxic / 5)).length;
  const grade =
    risk === "Severe" ? "E" : risk === "High" ? "D" : risk === "Medium" ? (balance >= 3 ? "B" : "C") : balance >= 3 ? "A" : "B";

  const handyTop = Math.max(...Object.values(handy));
  const handyLeaders = handyTop > 0 ? Object.keys(handy).filter((k) => handy[k] === handyTop) : [];

  return {
    scores,
    handy,
    handyLeaders,
    toxicPicks,
    toxicCount,
    risk,
    grade,
    title,
    subtitle,
    blurb,
    turnoverText: `${range[0]}–${range[1]}%`,
  };
}

// ---------- small components ----------

function Bar({ value, total, color = "bg-blue-600" }) {
  const pct = Math.round(((value || 0) / Math.max(total, 1)) * 100);
  return (
    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
      <div className={`h-2 ${color} transition-all`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function Card({ children, className = "" }) {
  return <div className={`rounded-2xl border border-gray-200 bg-white p-5 ${className}`}>{children}</div>;
}

const RISK_COLOR = {
  Severe: "text-red-600",
  High: "text-orange-600",
  Medium: "text-amber-600",
  Low: "text-emerald-700",
};

// ---------- screens ----------

function Intro({ hasProgress, answeredCount, onStart, onContinue }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="max-w-xl w-full text-center p-8">
        <h1 className="text-3xl font-bold mb-2">Build the Culture</h1>
        <p className="text-gray-600 mb-6">
          You're running a business. Answer {QUESTIONS.length} questions about how it should work, and find out what kind
          of culture you've built.
        </p>
        <ul className="text-left text-sm text-gray-600 space-y-2 mb-8 bg-gray-50 rounded-xl p-4">
          <li>• Pick what you would really do, not what sounds best.</li>
          <li>• Some questions are real situations. Think them through.</li>
          <li>• Takes about 10 minutes. You can go back and change answers.</li>
        </ul>
        {hasProgress ? (
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={onContinue} className="px-6 py-3 rounded-xl text-white bg-blue-600 hover:bg-blue-700 font-medium">
              Continue ({answeredCount}/{QUESTIONS.length} done)
            </button>
            <button onClick={onStart} className="px-6 py-3 rounded-xl border hover:bg-gray-50">
              Start again
            </button>
          </div>
        ) : (
          <button onClick={onStart} className="px-8 py-3 rounded-xl text-white bg-blue-600 hover:bg-blue-700 font-medium">
            Start
          </button>
        )}
      </Card>
    </div>
  );
}

function Quiz({ state, onPick, onNext, onBack }) {
  const { step, order, answers } = state;
  const q = QUESTIONS[step];
  const chosen = answers[step];
  const isLast = step === QUESTIONS.length - 1;
  const answeredCount = answers.filter((a) => a !== null).length;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 sm:py-10">
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-500 mb-2">
          <span>
            Question {step + 1} of {QUESTIONS.length}
          </span>
          <span>{answeredCount} answered</span>
        </div>
        <Bar value={step + 1} total={QUESTIONS.length} />
      </div>

      <Card>
        {q.scenario && (
          <span className="inline-block text-xs font-semibold uppercase tracking-wide text-purple-700 bg-purple-50 rounded-full px-3 py-1 mb-3">
            Situation
          </span>
        )}
        <h2 className="text-xl font-semibold mb-5 leading-snug">{q.text}</h2>

        <div role="radiogroup" aria-label={q.text} className="space-y-2">
          {order[step].map((optIdx, pos) => {
            const opt = q.options[optIdx];
            const selected = chosen === optIdx;
            return (
              <button
                key={optIdx}
                role="radio"
                aria-checked={selected}
                onClick={() => onPick(optIdx)}
                className={`w-full flex items-start gap-3 text-left rounded-xl border px-4 py-3 transition ${
                  selected ? "bg-blue-50 border-blue-500 ring-1 ring-blue-500" : "border-gray-200 hover:bg-gray-50"
                }`}
              >
                <span
                  className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-sm font-semibold ${
                    selected ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {LETTERS[pos]}
                </span>
                <span className="pt-0.5">{opt.text}</span>
              </button>
            );
          })}
        </div>
      </Card>

      <div className="flex justify-between items-center mt-6">
        <button
          onClick={onBack}
          className="px-5 py-2.5 rounded-xl border hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          disabled={step === 0}
        >
          ← Back
        </button>
        <span className="hidden sm:block text-xs text-gray-400">Keys: A–F to choose, Enter for next</span>
        <button
          onClick={onNext}
          disabled={chosen === null}
          className="px-6 py-2.5 rounded-xl text-white font-medium bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          {isLast ? "See my results" : "Next →"}
        </button>
      </div>
    </div>
  );
}

function Results({ answers, onRestart }) {
  const p = useMemo(() => computeProfile(answers), [answers]);
  const total = QUESTIONS.length;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="text-center">
        <p className="text-sm uppercase tracking-wide text-gray-500 mb-1">Your culture type</p>
        <h1 className="text-3xl sm:text-4xl font-bold">{p.title}</h1>
        {p.subtitle && <p className="text-gray-600 mt-1">{p.subtitle}</p>}
        <p className="text-gray-700 mt-4 max-w-xl mx-auto">{p.blurb}</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Card>
          <div className="text-sm text-gray-500">Likely staff turnover per year*</div>
          <div className="text-2xl font-semibold mt-1">{p.turnoverText}</div>
        </Card>
        <Card>
          <div className="text-sm text-gray-500">Risk level</div>
          <div className={`text-2xl font-semibold mt-1 ${RISK_COLOR[p.risk]}`}>{p.risk}</div>
        </Card>
        <Card>
          <div className="text-sm text-gray-500">Grade</div>
          <div className="text-2xl font-semibold mt-1">{p.grade}</div>
        </Card>
      </div>

      <Card>
        <h2 className="font-semibold mb-4">Your culture mix</h2>
        <div className="space-y-3">
          {CATEGORIES.map((c) => (
            <div key={c} className="grid grid-cols-12 items-center gap-2">
              <div className="col-span-4 sm:col-span-3 text-sm text-gray-700">{CATEGORY_INFO[c].label}</div>
              <div className="col-span-6 sm:col-span-7">
                <Bar value={p.scores[c]} total={total} />
              </div>
              <div className="col-span-2 text-right text-sm text-gray-600">
                {p.scores[c]}/{total}
              </div>
            </div>
          ))}
          <div className="grid grid-cols-12 items-center gap-2">
            <div className="col-span-4 sm:col-span-3 text-sm text-red-700">Warning signs</div>
            <div className="col-span-6 sm:col-span-7">
              <Bar value={p.toxicCount} total={total} color="bg-red-500" />
            </div>
            <div className="col-span-2 text-right text-sm text-gray-600">
              {p.toxicCount}/{total}
            </div>
          </div>
        </div>
      </Card>

      {p.handyLeaders.length > 0 && (
        <Card>
          <h2 className="font-semibold mb-1">Link to theory: Handy's culture types</h2>
          <p className="text-sm text-gray-600 mb-4">
            Charles Handy described four types of organisational culture. Your answers lean most towards:
          </p>
          {p.handyLeaders.map((k) => (
            <div key={k} className="mb-4 last:mb-0">
              <div className="text-lg font-semibold">
                {HANDY_INFO[k].label} <span className="text-gray-400 font-normal text-sm">({HANDY_INFO[k].god})</span>
              </div>
              <p className="text-gray-700">{HANDY_INFO[k].blurb}</p>
              <p className="text-sm text-gray-500 mt-1">Example: {HANDY_INFO[k].example}</p>
            </div>
          ))}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 text-center text-sm">
            {Object.keys(HANDY_INFO).map((k) => (
              <div
                key={k}
                className={`rounded-lg px-2 py-2 ${p.handyLeaders.includes(k) ? "bg-blue-50 text-blue-800 font-medium" : "bg-gray-50 text-gray-600"}`}
              >
                {HANDY_INFO[k].label.replace(" culture", "")}: {p.handy[k]}
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <h2 className="font-semibold mb-1">Warning signs in your answers</h2>
        {p.toxicPicks.length === 0 ? (
          <p className="text-gray-700">
            None. Every choice you made would build trust rather than wear it down. Could you explain why each of the
            tempting options would have been a problem?
          </p>
        ) : (
          <>
            <p className="text-sm text-gray-600 mb-4">
              These choices sound reasonable, which is why real businesses make them. Here's what tends to happen.
            </p>
            <ul className="space-y-4">
              {p.toxicPicks.map(({ qIdx, opt }) => (
                <li key={qIdx} className="border-l-4 border-red-400 pl-4">
                  <div className="text-sm text-gray-500">
                    Q{qIdx + 1}. {QUESTIONS[qIdx].text}
                  </div>
                  <div className="font-medium mt-1">You chose: “{opt.text}”</div>
                  <div className="text-gray-700 mt-1">{opt.why}</div>
                  {opt.real && (
                    <div className="mt-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-900">
                      <span className="font-semibold">Real world, {opt.real.who}:</span> {opt.real.text}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <details className="rounded-2xl border border-gray-200 bg-white p-5">
        <summary className="font-semibold cursor-pointer">Real businesses that got it wrong</summary>
        <ul className="mt-4 space-y-4 text-sm">
          {REAL_CASES.map(({ q, opt }) => (
            <li key={q.text}>
              <div className="font-semibold">{opt.real.who}</div>
              <div className="text-gray-700">{opt.real.text}</div>
              <div className="text-gray-500 mt-1">Linked choice: “{opt.text}”</div>
            </li>
          ))}
        </ul>
      </details>

      <details className="rounded-2xl border border-gray-200 bg-white p-5">
        <summary className="font-semibold cursor-pointer">Review all your answers</summary>
        <ol className="mt-4 space-y-3 text-sm">
          {QUESTIONS.map((q, i) => {
            const opt = q.options[answers[i]];
            return (
              <li key={i}>
                <div className="text-gray-500">
                  {i + 1}. {q.text}
                </div>
                <div className={opt?.tag === "toxic" ? "text-red-700" : "text-gray-900"}>
                  {opt?.text}{" "}
                  <span className="text-gray-400">({opt?.tag === "toxic" ? "warning sign" : CATEGORY_INFO[opt?.tag]?.label})</span>
                </div>
              </li>
            );
          })}
        </ol>
      </details>

      <p className="text-xs text-gray-500">
        *Turnover figures are rough estimates for discussion, not real data. They show the direction culture pushes
        staff turnover, not exact numbers.
      </p>

      <div className="flex justify-center pb-6">
        <button onClick={onRestart} className="px-6 py-3 rounded-xl border hover:bg-gray-50">
          Play again
        </button>
      </div>
    </div>
  );
}

// ---------- app ----------

export default function App() {
  const [state, setState] = useState(loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [state.phase, state.step]);

  const answeredCount = state.answers.filter((a) => a !== null).length;

  const pick = useCallback((optIdx) => {
    setState((s) => {
      const answers = [...s.answers];
      answers[s.step] = optIdx;
      return { ...s, answers };
    });
  }, []);

  const next = useCallback(() => {
    setState((s) => {
      if (s.answers[s.step] === null) return s;
      if (s.step === QUESTIONS.length - 1) return { ...s, phase: "results" };
      return { ...s, step: s.step + 1 };
    });
  }, []);

  const back = useCallback(() => setState((s) => ({ ...s, step: Math.max(0, s.step - 1) })), []);

  const restart = () => setState({ ...freshState(), phase: "quiz" });

  // Keyboard: A–F or 1–6 to choose, Enter / → for next, ← for back
  useEffect(() => {
    if (state.phase !== "quiz") return;
    function onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toUpperCase();
      const n = state.order[state.step].length;
      let pos = LETTERS.indexOf(k);
      if (pos === -1 && /^[1-6]$/.test(k)) pos = Number(k) - 1;
      if (pos >= 0 && pos < n) {
        pick(state.order[state.step][pos]);
      } else if (e.key === "Enter" || e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        back();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.phase, state.step, state.order, pick, next, back]);

  if (state.phase === "intro") {
    return (
      <Intro
        hasProgress={answeredCount > 0}
        answeredCount={answeredCount}
        onStart={restart}
        onContinue={() => setState((s) => ({ ...s, phase: "quiz" }))}
      />
    );
  }

  if (state.phase === "results") {
    return <Results answers={state.answers} onRestart={restart} />;
  }

  return <Quiz state={state} onPick={pick} onNext={next} onBack={back} />;
}
