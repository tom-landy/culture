import { useMemo, useState } from "react";

// Plain-English, 20-question classroom version
// • All 20 questions on one page
// • No theme labels shown to players
// • Options shuffled so the "toxic" choice is not always last

const CATEGORIES = ["people", "performance", "innovation", "structure", "ethics"];

const BASE_PROFILES = {
  people: { title: "Team Players", turnover: [8, 12] },
  performance: { title: "Target Chasers", turnover: [25, 35] },
  innovation: { title: "Creative Thinkers", turnover: [15, 20] },
  structure: { title: "Organised Planners", turnover: [20, 25] },
  ethics: { title: "Fair & Caring Leaders", turnover: [10, 15] },
};

// 20 plain-English questions
const BASE_QUESTIONS = [
  {
    text: "What kind of workplace would you like most?",
    options: [
      { text: "Busy and focused on hitting goals", tag: "performance" },
      { text: "Friendly and helpful", tag: "people" },
      { text: "Creative and full of new ideas", tag: "innovation" },
      { text: "Organised with clear rules", tag: "structure" },
      { text: "Cares about people and the planet", tag: "ethics" },
      { text: "Whatever gets the job done", tag: "toxic" },
    ],
  },
  {
    text: "How should the workplace change over time?",
    options: [
      { text: "Bosses decide and tell everyone", tag: "structure" },
      { text: "Everyone helps shape it", tag: "people" },
      { text: "We test new ideas and keep the good ones", tag: "innovation" },
      { text: "It changes through what people do every day", tag: "ethics" },
      { text: "Copy what successful companies do", tag: "performance" },
      { text: "We don’t need to think about culture", tag: "toxic" },
    ],
  },
  {
    text: "What matters most at work?",
    options: [
      { text: "Reaching targets", tag: "performance" },
      { text: "Making people feel supported", tag: "people" },
      { text: "Trying new things", tag: "innovation" },
      { text: "Doing things fairly", tag: "ethics" },
      { text: "Following the rules", tag: "structure" },
      { text: "Doing whatever makes the most money", tag: "toxic" },
    ],
  },
  {
    text: "How do you think decisions should be made?",
    options: [
      { text: "Use facts, numbers and results", tag: "performance" },
      { text: "Ask the team for ideas", tag: "people" },
      { text: "Try something quickly and learn from it", tag: "innovation" },
      { text: "Stick closely to the rules", tag: "structure" },
      { text: "Think about what is right and fair", tag: "ethics" },
      { text: "Just do what the most powerful person wants", tag: "toxic" },
    ],
  },
  {
    text: "If a team misses its goals, what should happen first?",
    options: [
      { text: "Push harder next time", tag: "performance" },
      { text: "Support and train people", tag: "people" },
      { text: "Change the plan and test again", tag: "innovation" },
      { text: "Follow the usual process for problems", tag: "structure" },
      { text: "Check if the goals were fair and right", tag: "ethics" },
      { text: "Find someone to blame", tag: "toxic" },
    ],
  },
  {
    text: "What is the best way to give feedback?",
    options: [
      { text: "Link it to clear results", tag: "performance" },
      { text: "Make it kind and helpful", tag: "people" },
      { text: "Give it often in small steps", tag: "innovation" },
      { text: "Do a big review once a year", tag: "structure" },
      { text: "Be honest but respectful", tag: "ethics" },
      { text: "Only tell the boss good news", tag: "toxic" },
    ],
  },
  {
    text: "What kind of people should the business hire?",
    options: [
      { text: "High achievers who hit targets", tag: "performance" },
      { text: "Friendly and open people", tag: "people" },
      { text: "Curious and creative people", tag: "innovation" },
      { text: "Experienced and reliable people", tag: "structure" },
      { text: "Kind and fair people", tag: "ethics" },
      { text: "People who are just like the current team", tag: "toxic" },
    ],
  },
  {
    text: "How should people be allowed to work?",
    options: [
      { text: "Mostly on site, together", tag: "performance" },
      { text: "Wherever works best for their life", tag: "people" },
      { text: "Mix of home and work with good tech", tag: "innovation" },
      { text: "Set office days with clear rules", tag: "structure" },
      { text: "Make sure it’s fair for everyone", tag: "ethics" },
      { text: "Come in when told or leave the job", tag: "toxic" },
    ],
  },
  {
    text: "How should good work be rewarded?",
    options: [
      { text: "Bonuses and prizes", tag: "performance" },
      { text: "Thank you messages and shout-outs", tag: "people" },
      { text: "Celebrate new ideas that worked", tag: "innovation" },
      { text: "Reward long service and loyalty", tag: "structure" },
      { text: "Make sure rewards are fair", tag: "ethics" },
      { text: "Give rewards to favourites", tag: "toxic" },
    ],
  },
  {
    text: "If someone makes a mistake, what should happen?",
    options: [
      { text: "Look at what went wrong and fix it", tag: "performance" },
      { text: "Support and listen to them", tag: "people" },
      { text: "Learn from it for next time", tag: "innovation" },
      { text: "Follow the steps written down", tag: "structure" },
      { text: "Own up and be honest", tag: "ethics" },
      { text: "Blame somebody else", tag: "toxic" },
    ],
  },
  {
    text: "Meetings should be…",
    options: [
      { text: "Short and focused on decisions", tag: "performance" },
      { text: "A place where everyone can speak", tag: "people" },
      { text: "Used only when really needed", tag: "innovation" },
      { text: "Regular with a clear agenda", tag: "structure" },
      { text: "Respectful of people’s time and breaks", tag: "ethics" },
      { text: "Used for every tiny decision", tag: "toxic" },
    ],
  },
  {
    text: "How should customer complaints be handled?",
    options: [
      { text: "Fix the problem as fast as possible", tag: "performance" },
      { text: "Say sorry and rebuild trust", tag: "people" },
      { text: "Use them to improve products or services", tag: "innovation" },
      { text: "Follow the set steps every time", tag: "structure" },
      { text: "Put safety and fairness first", tag: "ethics" },
      { text: "Ignore most complaints", tag: "toxic" },
    ],
  },
  {
    text: "How should different teams work together?",
    options: [
      { text: "Share goals and results", tag: "performance" },
      { text: "Build good relationships between people", tag: "people" },
      { text: "Share tools, notes and ideas", tag: "innovation" },
      { text: "Let managers organise who does what", tag: "structure" },
      { text: "Follow shared values about how to act", tag: "ethics" },
      { text: "Compete for credit and praise", tag: "toxic" },
    ],
  },
  {
    text: "What should workplace rules be like?",
    options: [
      { text: "Clear and focused on getting results", tag: "performance" },
      { text: "Made with staff input", tag: "people" },
      { text: "Updated often to make them better", tag: "innovation" },
      { text: "Detailed and complete", tag: "structure" },
      { text: "Easy to read and fair", tag: "ethics" },
      { text: "Used mainly to catch people out", tag: "toxic" },
    ],
  },
  {
    text: "When choosing suppliers, what should matter most?",
    options: [
      { text: "Best value for money", tag: "performance" },
      { text: "Treat them as long-term partners", tag: "people" },
      { text: "Suppliers with new ideas and tech", tag: "innovation" },
      { text: "Reliable and safe service", tag: "structure" },
      { text: "How they treat people and the planet", tag: "ethics" },
      { text: "Only the cheapest price", tag: "toxic" },
    ],
  },
  {
    text: "A top performer is rude or unkind. What should the business do?",
    options: [
      { text: "Coach them, then act if needed", tag: "performance" },
      { text: "Protect the team first", tag: "people" },
      { text: "Change systems that allow bad behaviour", tag: "innovation" },
      { text: "Follow a fair process for complaints", tag: "structure" },
      { text: "Have zero tolerance for abuse", tag: "ethics" },
      { text: "Keep them because they get results", tag: "toxic" },
    ],
  },
  {
    text: "Learning and training at work should be…",
    options: [
      { text: "To help hit team targets", tag: "performance" },
      { text: "Available to everyone", tag: "people" },
      { text: "A regular habit, not one-off", tag: "innovation" },
      { text: "Linked clearly to each role", tag: "structure" },
      { text: "Open and fair", tag: "ethics" },
      { text: "Only for a chosen few", tag: "toxic" },
    ],
  },
  {
    text: "Targets should be…",
    options: [
      { text: "Few and very clear", tag: "performance" },
      { text: "Balanced with wellbeing", tag: "people" },
      { text: "Changed if we learn something new", tag: "innovation" },
      { text: "Steady so we can compare over time", tag: "structure" },
      { text: "Never encourage harmful behaviour", tag: "ethics" },
      { text: "So hard people must overwork", tag: "toxic" },
    ],
  },
  {
    text: "Workload should be…",
    options: [
      { text: "Focused on what matters most", tag: "performance" },
      { text: "Safe, with breaks and rest", tag: "people" },
      { text: "Helped by useful tools and apps", tag: "innovation" },
      { text: "Planned on a rota or schedule", tag: "structure" },
      { text: "Reasonable and fair", tag: "ethics" },
      { text: "Evenings and weekends as normal", tag: "toxic" },
    ],
  },
  {
    text: "When there is a disagreement at work, what should happen?",
    options: [
      { text: "Agree the goal and facts first", tag: "performance" },
      { text: "Use a calm chat or mediation", tag: "people" },
      { text: "Turn it into new ideas", tag: "innovation" },
      { text: "Follow the HR steps", tag: "structure" },
      { text: "Stay respectful and fair", tag: "ethics" },
      { text: "Let the boss end it by force", tag: "toxic" },
    ],
  },
];

function computeProfile(answers, questions) {
  const scores = { people: 0, performance: 0, innovation: 0, structure: 0, ethics: 0 };
  let toxicScore = 0;

  answers.forEach((choiceIdx, qIdx) => {
    if (Number.isInteger(choiceIdx)) {
      const tag = questions[qIdx].options[choiceIdx]?.tag;
      if (CATEGORIES.includes(tag)) scores[tag] += 1;
      if (tag === "toxic") toxicScore += 2;
    }
  });

  const sortedCats = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const topCategory = sortedCats[0]?.[0] || "people";

  const base = BASE_PROFILES[topCategory];
  let adjustedRange = [...base.turnover];
  let risk = "Low";

  if (toxicScore >= 6) {
    adjustedRange = [45, 60];
    risk = "Severe";
  } else if (toxicScore >= 3) {
    adjustedRange = [Math.max(base.turnover[0], 30), Math.max(base.turnover[1], 40)];
    risk = "High";
  } else if (toxicScore >= 1) {
    adjustedRange = [base.turnover[0], base.turnover[1] + 5];
    risk = "Medium";
  }

  const sum = Object.values(scores).reduce((a, b) => a + b, 0) || 1;
  const balance = Object.values(scores).filter((v) => v >= Math.ceil(sum / 5)).length;
  const grade =
    risk === "Severe"
      ? "E"
      : risk === "High"
      ? "D"
      : risk === "Medium"
      ? balance >= 3
        ? "B"
        : "C"
      : balance >= 3
      ? "A"
      : "B";

  return {
    scores,
    toxicScore,
    title: base.title,
    turnoverText: `${adjustedRange[0]}–${adjustedRange[1]}%`,
    risk,
    grade,
  };
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function shuffleQuestions() {
  return BASE_QUESTIONS.map((q) => ({ ...q, options: shuffleArray(q.options) }));
}

function PercentBar({ value, total }) {
  const pct = Math.round(((value || 0) / Math.max(total, 1)) * 100);
  return (
    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden" title={`${pct}%`}>
      <div className="h-2 bg-blue-600" style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function BuildTheCultureGame() {
  const [questions, setQuestions] = useState(shuffleQuestions);
  const [answers, setAnswers] = useState([]); // answers[qIndex] = option index
  const [showResults, setShowResults] = useState(false);

  const totalQuestions = questions.length;
  const answeredCount = answers.filter((x) => Number.isInteger(x)).length;
  const allAnswered = answeredCount === totalQuestions;

  const profile = useMemo(() => computeProfile(answers, questions), [answers, questions]);

  function submit() {
    setShowResults(true);
    window.scrollTo(0, 0);
  }

  function restart() {
    setQuestions(shuffleQuestions());
    setAnswers([]);
    setShowResults(false);
    window.scrollTo(0, 0);
  }

  if (showResults) {
    const { title, turnoverText, risk, grade, scores, toxicScore } = profile;

    return (
      <div className="max-w-3xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-1 text-center">Your Culture Type</h1>
        <p className="text-lg text-gray-700 mb-4 text-center">{title}</p>

        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <div className="rounded-2xl border p-4">
            <div className="text-sm text-gray-500">Expected staff turnover (year)</div>
            <div className="text-2xl font-semibold">{turnoverText}</div>
          </div>
          <div className="rounded-2xl border p-4">
            <div className="text-sm text-gray-500">Risk level</div>
            <div
              className={`text-2xl font-semibold ${
                risk === "Severe"
                  ? "text-red-600"
                  : risk === "High"
                  ? "text-orange-600"
                  : risk === "Medium"
                  ? "text-amber-600"
                  : "text-emerald-700"
              }`}
            >
              {risk}
            </div>
          </div>
          <div className="rounded-2xl border p-4">
            <div className="text-sm text-gray-500">Grade</div>
            <div className="text-2xl font-semibold">{grade}</div>
          </div>
        </div>

        <div className="rounded-2xl border p-4 mb-6">
          <h2 className="font-semibold mb-3">Your culture mix</h2>
          <div className="space-y-3">
            {Object.entries(scores).map(([k, v]) => (
              <div key={k} className="grid grid-cols-12 items-center gap-2">
                <div className="col-span-3 capitalize text-sm text-gray-700">{k}</div>
                <div className="col-span-7">
                  <PercentBar value={v} total={totalQuestions} />
                </div>
                <div className="col-span-2 text-right text-sm text-gray-600">
                  {v}/{totalQuestions}
                </div>
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-600 mt-2">
            Number of risky (toxic) choices: {toxicScore / 2}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 justify-center">
          <button onClick={restart} className="px-4 py-2 rounded-xl border hover:bg-gray-50">
            Restart
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold">Build the Culture — Game</h1>
          <p className="text-sm text-gray-600">
            Answer all {totalQuestions} questions to see your culture profile.
          </p>
        </div>
        <span className="text-sm text-gray-600 whitespace-nowrap">
          Answered {answeredCount}/{totalQuestions}
        </span>
      </div>

      <ol className="space-y-5">
        {questions.map((q, qi) => (
          <li key={qi} className="border rounded-2xl p-4">
            <div className="text-sm text-gray-500 mb-1">Question {qi + 1}</div>
            <div className="font-medium mb-3">{q.text}</div>
            <div className="grid sm:grid-cols-2 gap-2">
              {q.options.map((opt, oi) => {
                const selected = answers[qi] === oi;
                return (
                  <label
                    key={oi}
                    className={`flex items-start gap-2 rounded-xl border px-3 py-2 cursor-pointer ${
                      selected ? "bg-blue-50 border-blue-300" : "hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`q-${qi}`}
                      className="mt-1"
                      checked={selected}
                      onChange={() => {
                        const updated = [...answers];
                        updated[qi] = oi;
                        setAnswers(updated);
                      }}
                    />
                    <span>
                      {String.fromCharCode(65 + oi)}. {opt.text}
                    </span>
                  </label>
                );
              })}
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-6 text-right">
        <button
          disabled={!allAnswered}
          onClick={submit}
          className={`px-5 py-2 rounded-xl text-white ${
            allAnswered ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-300 cursor-not-allowed"
          }`}
        >
          Submit &amp; See Profile
        </button>
      </div>
    </div>
  );
}
