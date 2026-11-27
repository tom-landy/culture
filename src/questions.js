// Each option has:
//   tag:   people | performance | innovation | structure | ethics | toxic
//   handy: power | role | task | person (optional, Handy's culture types)
//   why:   toxic options only, shown on the results page as the likely consequence
//   real:  optional real-world example of the same mistake { who, text }
//
// Toxic options are written to sound reasonable. That's the point: real toxic
// cultures are built from choices that seemed sensible at the time.

export const QUESTIONS = [
  {
    text: "What kind of workplace would you like most?",
    options: [
      { text: "Busy and focused on hitting goals", tag: "performance" },
      { text: "Friendly and helpful", tag: "people" },
      { text: "Creative and full of new ideas", tag: "innovation", handy: "task" },
      { text: "Organised with clear rules", tag: "structure", handy: "role" },
      { text: "Cares about people and the planet", tag: "ethics" },
      {
        text: "Long hours, but big bonuses for those who stick it out",
        tag: "toxic",
        handy: "power",
        why: "Big bonuses for long hours reward burnout. People leave once they've had enough, and the ones who stay are exhausted.",
      },
    ],
  },
  {
    text: "How should the workplace culture change over time?",
    options: [
      { text: "Bosses decide and tell everyone", tag: "structure", handy: "power" },
      { text: "Everyone helps shape it", tag: "people" },
      { text: "We test new ideas and keep the good ones", tag: "innovation", handy: "task" },
      { text: "It grows from how people treat each other every day", tag: "ethics" },
      { text: "Copy what successful companies do", tag: "performance" },
      {
        text: "Leave it alone, it will sort itself out",
        tag: "toxic",
        why: "A culture forms whether you plan it or not. If nobody shapes it, the loudest or most powerful people end up setting it.",
      },
    ],
  },
  {
    scenario: true,
    text: "A big order is due on Friday and two staff are off sick. What do you do?",
    options: [
      { text: "Ask for volunteers to work Saturday, paid double", tag: "performance" },
      { text: "Cancel meetings and let the team decide how to split the work", tag: "people", handy: "task" },
      { text: "Try a new way of doing the job to save time", tag: "innovation", handy: "task" },
      { text: "Bring in temp staff using the usual agency process", tag: "structure", handy: "role" },
      { text: "Tell the customer it will be Monday and explain why", tag: "ethics" },
      {
        text: "Tell everyone weekend work is expected this week",
        tag: "toxic",
        handy: "power",
        why: "Making overtime an expectation, not a choice, tells staff their own time doesn't matter. Do it often and sick days and resignations go up.",
        real: { who: 'Twitter (2022)', text: "Weeks after Elon Musk bought Twitter, about half the staff were laid off. Those left were told to commit to working 'long hours at high intensity', being 'extremely hardcore', or leave. Hundreds chose to leave." },
      },
    ],
  },
  {
    text: "How should decisions be made?",
    options: [
      { text: "Use facts, numbers and results", tag: "performance" },
      { text: "Ask the team for ideas", tag: "people", handy: "task" },
      { text: "Try something quickly and learn from it", tag: "innovation", handy: "task" },
      { text: "Follow the rules and the sign-off process", tag: "structure", handy: "role" },
      { text: "Think about what is right and fair", tag: "ethics" },
      {
        text: "Let the most senior person decide, they know best",
        tag: "toxic",
        handy: "power",
        why: "If seniority always wins, people stop sharing ideas, and mistakes the boss can't see go unchallenged.",
      },
    ],
  },
  {
    scenario: true,
    text: "You find out a popular manager has been taking credit for a junior colleague's work. What do you do?",
    options: [
      { text: "Make sure credit and bonuses go to whoever actually did the work", tag: "performance" },
      { text: "Talk to the junior colleague privately and support them", tag: "people" },
      { text: "Set up a shared system that shows who worked on what", tag: "innovation", handy: "task" },
      { text: "Follow the formal complaints process", tag: "structure", handy: "role" },
      { text: "Speak to the manager and make it clear it's not acceptable", tag: "ethics" },
      {
        text: "Leave it. The manager is well liked and it would upset the team",
        tag: "toxic",
        handy: "power",
        why: "Ignoring it tells everyone that credit goes to whoever grabs it. The junior colleague, and everyone watching, stop putting in extra effort.",
      },
    ],
  },
  {
    text: "If a team misses its goals, what should happen first?",
    options: [
      { text: "Set a clear plan to catch up next month", tag: "performance" },
      { text: "Support and train people", tag: "people" },
      { text: "Change the plan and test again", tag: "innovation", handy: "task" },
      { text: "Follow the usual process for problems", tag: "structure", handy: "role" },
      { text: "Check if the goals were fair in the first place", tag: "ethics" },
      {
        text: "Put the team on a weekly league table so they feel the pressure",
        tag: "toxic",
        why: "Public league tables shame people. Staff start hiding problems and gaming the numbers instead of fixing them.",
      },
    ],
  },
  {
    text: "What is the best way to give feedback?",
    options: [
      { text: "Link it to clear results", tag: "performance" },
      { text: "Make it kind and helpful", tag: "people" },
      { text: "Give it often, in small steps", tag: "innovation" },
      { text: "Planned one-to-one meetings every month", tag: "structure", handy: "role" },
      { text: "Be honest but respectful", tag: "ethics" },
      {
        text: "Only bring up problems if they get serious",
        tag: "toxic",
        why: "Small problems grow into big ones. People are shocked when it finally comes up, and trust in their manager drops.",
      },
    ],
  },
  {
    scenario: true,
    text: "Two people apply for a job. One is a friend of the boss. The other did better in the interview. What should happen?",
    options: [
      { text: "Hire whoever scored higher. The scores decide", tag: "performance" },
      { text: "Let the team meet both and give their views", tag: "people", handy: "task" },
      { text: "Give both a short practical task to see how they really work", tag: "innovation", handy: "task" },
      { text: "Follow the hiring policy exactly", tag: "structure", handy: "role" },
      { text: "The boss admits the friendship and lets someone else decide", tag: "ethics" },
      {
        text: "Hire the friend. You already know you can trust them",
        tag: "toxic",
        handy: "power",
        why: "Hiring friends feels safe, but everyone notices. Good people stop applying and staff stop believing promotion is fair.",
      },
    ],
  },
  {
    text: "How should people be allowed to work?",
    options: [
      { text: "Mostly on site, together", tag: "performance" },
      { text: "Wherever works best for their life", tag: "people", handy: "person" },
      { text: "A mix of home and office, with good tech", tag: "innovation" },
      { text: "Set office days with clear rules", tag: "structure", handy: "role" },
      { text: "Whatever is fair for everyone, including people who can't work from home", tag: "ethics" },
      {
        text: "In the office every day, so managers can see who's working hard",
        tag: "toxic",
        handy: "power",
        why: "Judging people by being seen, not by results, pushes out good workers with caring duties or long journeys.",
        real: { who: 'Twitter (2022)', text: "One of Elon Musk's first changes after buying Twitter was to end remote working and require at least 40 hours a week in the office. Many staff quit rather than return." },
      },
    ],
  },
  {
    text: "How should good work be rewarded?",
    options: [
      { text: "Bonuses linked to clear targets", tag: "performance" },
      { text: "Thank-you messages and shout-outs", tag: "people" },
      { text: "Celebrate new ideas that worked", tag: "innovation", handy: "task" },
      { text: "Pay rises on a set scale for long service", tag: "structure", handy: "role" },
      { text: "Rewards with clear rules everyone can see", tag: "ethics" },
      {
        text: "Employee of the month, picked by the manager",
        tag: "toxic",
        handy: "power",
        why: "When one person picks winners with no clear rules, it looks like favouritism even when it isn't. Everyone else feels overlooked.",
      },
    ],
  },
  {
    scenario: true,
    text: "A new worker makes a mistake that costs the business £2,000. What should happen?",
    options: [
      { text: "Add a check so the same mistake can't happen again", tag: "performance" },
      { text: "Talk to them, check they're OK and support them", tag: "people" },
      { text: "Share what happened so everyone learns from it", tag: "innovation", handy: "task" },
      { text: "Follow the written disciplinary steps", tag: "structure", handy: "role" },
      { text: "Be honest with any customer affected", tag: "ethics" },
      {
        text: "Take it out of their wages so they learn to be careful",
        tag: "toxic",
        handy: "power",
        why: "This punishes honesty. Next time someone makes a mistake they'll hide it, and hidden mistakes cost far more. In the UK it's also usually against the law unless the contract allows it.",
        real: { who: 'Sports Direct (2015–16)', text: "Warehouse staff lost 15 minutes' pay for clocking in one minute late, which pushed some below the minimum wage. MPs compared the warehouse to a 'Victorian workhouse' and the company agreed to pay around £1 million in back pay." },
      },
    ],
  },
  {
    text: "Meetings should be…",
    options: [
      { text: "Short and focused on decisions", tag: "performance" },
      { text: "A place where everyone can speak", tag: "people" },
      { text: "Used only when really needed", tag: "innovation", handy: "person" },
      { text: "Regular, with a clear agenda", tag: "structure", handy: "role" },
      { text: "Respectful of people's time and breaks", tag: "ethics" },
      {
        text: "Daily, so the manager always knows what everyone is doing",
        tag: "toxic",
        handy: "power",
        why: "Constant check-ins feel like being watched. They eat into real work and tell staff they aren't trusted.",
      },
    ],
  },
  {
    scenario: true,
    text: "A customer posts an angry online review that is partly untrue. What do you do?",
    options: [
      { text: "Reply quickly and fix the real problem", tag: "performance" },
      { text: "Contact them privately, apologise and listen", tag: "people" },
      { text: "Use it to spot what needs to change", tag: "innovation", handy: "task" },
      { text: "Follow the company's complaints process", tag: "structure", handy: "role" },
      { text: "Reply publicly and politely, correcting what's wrong", tag: "ethics" },
      {
        text: "Ask staff and friends to post good reviews to push it down",
        tag: "toxic",
        why: "Fake reviews are dishonest and now illegal in the UK. Staff learn that looking good matters more than being good.",
      },
    ],
  },
  {
    text: "How should different teams work together?",
    options: [
      { text: "Share goals and results", tag: "performance" },
      { text: "Build good relationships between people", tag: "people" },
      { text: "Share tools, notes and ideas", tag: "innovation", handy: "task" },
      { text: "Let managers organise who does what", tag: "structure", handy: "role" },
      { text: "Follow shared values about how to act", tag: "ethics" },
      {
        text: "Make teams compete, with a prize for the best team each month",
        tag: "toxic",
        why: "Competition sounds motivating, but teams start hoarding information and blocking each other. The business as a whole loses.",
      },
    ],
  },
  {
    scenario: true,
    text: "Your cheapest supplier is found to be paying its workers less than the legal minimum wage. It is 30% cheaper than anyone else. What do you do?",
    options: [
      { text: "Switch supplier, but negotiate hard on price", tag: "performance" },
      { text: "Talk to the supplier and give them a chance to put it right", tag: "people" },
      { text: "Look for a different kind of supplier or material", tag: "innovation", handy: "task" },
      { text: "Check the contract and follow the supplier policy", tag: "structure", handy: "role" },
      { text: "Stop using them straight away, whatever it costs", tag: "ethics" },
      {
        text: "Keep using them quietly. It's their business, not ours",
        tag: "toxic",
        why: "When it comes out, customers blame you, not the supplier. Staff also learn that profit beats doing the right thing.",
        real: { who: 'Boohoo (2020)', text: 'Reporters found factories in Leicester making clothes for Boohoo were paying workers as little as £3.50 an hour. An independent review found Boohoo had known about problems for some time. Its share price fell sharply and some retailers stopped stocking its brands.' },
      },
    ],
  },
  {
    text: "Your best salesperson is rude and unkind to colleagues. What should the business do?",
    options: [
      { text: "Coach them, with clear goals, then act if nothing changes", tag: "performance" },
      { text: "Protect the team first", tag: "people" },
      { text: "Change whatever lets bad behaviour go unnoticed", tag: "innovation" },
      { text: "Follow a fair process for complaints", tag: "structure", handy: "role" },
      { text: "Make it clear that bullying is never acceptable", tag: "ethics" },
      {
        text: "Have a quiet word, but they bring in too much money to lose",
        tag: "toxic",
        handy: "power",
        why: "Protecting a bully because they hit targets tells everyone the rules don't apply to stars. Others leave, and you often lose more than the star brought in.",
        real: { who: 'Uber (2017)', text: "Engineer Susan Fowler reported harassment by her manager. She wrote that HR told her he was a 'high performer' so they didn't want to punish him. Her blog post led to an investigation, more than 20 people being fired and the CEO resigning." },
      },
    ],
  },
  {
    text: "Learning and training at work should be…",
    options: [
      { text: "Aimed at hitting team targets", tag: "performance" },
      { text: "Chosen by each person to suit their own goals", tag: "people", handy: "person" },
      { text: "A regular habit, not a one-off", tag: "innovation", handy: "task" },
      { text: "Linked clearly to each job role", tag: "structure", handy: "role" },
      { text: "Open to everyone equally", tag: "ethics" },
      {
        text: "Mainly for people being lined up for promotion",
        tag: "toxic",
        handy: "power",
        why: "If only a few get training, everyone else stops growing and starts looking for a job where they will.",
      },
    ],
  },
  {
    scenario: true,
    text: "Sales targets are being hit, but you hear some staff are pressuring customers into buying things they don't need. What do you do?",
    options: [
      { text: "Change targets to include customer satisfaction, not just sales", tag: "performance" },
      { text: "Talk to staff about the pressure they're feeling", tag: "people" },
      { text: "Try a new way of selling that customers prefer", tag: "innovation", handy: "task" },
      { text: "Bring in clear rules on how to sell, and check them", tag: "structure", handy: "role" },
      { text: "Contact the customers affected and offer refunds", tag: "ethics" },
      {
        text: "Targets are being hit, so leave it alone",
        tag: "toxic",
        why: "Staff do what the business rewards. Selling like this builds up complaints, refunds and a bad name that cost more later.",
        real: { who: 'Wells Fargo (2016)', text: 'Under pressure to hit sales targets, staff at this US bank opened millions of accounts customers never asked for. Over 5,000 staff were fired and the bank later paid a $3 billion penalty.' },
      },
    ],
  },
  {
    text: "Workload should be…",
    options: [
      { text: "Focused on what matters most", tag: "performance" },
      { text: "Safe, with proper breaks and rest", tag: "people" },
      { text: "Made easier with useful tools and apps", tag: "innovation" },
      { text: "Planned on a rota or schedule", tag: "structure", handy: "role" },
      { text: "Reasonable and shared out fairly", tag: "ethics" },
      {
        text: "Flexible, with emails answered in the evening so customers aren't kept waiting",
        tag: "toxic",
        why: "Always being 'on' means people never rest. Burnout, sickness and resignations follow, even in people who love the job.",
        real: { who: 'France (2017)', text: "France brought in a 'right to disconnect' law, so larger companies have to agree rules that let staff ignore work emails outside working hours." },
      },
    ],
  },
  {
    scenario: true,
    text: "Two colleagues have fallen out and it's affecting the whole team. What do you do?",
    options: [
      { text: "Agree what the team needs to get done, then move on", tag: "performance" },
      { text: "Sit down with both and help them talk it through", tag: "people" },
      { text: "Mix up the teams so they work on different projects", tag: "innovation", handy: "task" },
      { text: "Follow the HR process for disputes", tag: "structure", handy: "role" },
      { text: "Make sure both sides are heard fairly", tag: "ethics" },
      {
        text: "Let them sort it out themselves. They're adults",
        tag: "toxic",
        handy: "person",
        why: "Ignoring conflict lets it spread. Others pick sides and the whole team's work suffers.",
      },
    ],
  },
];

export const CATEGORY_INFO = {
  people: {
    label: "People",
    title: "Team Players",
    turnover: [8, 12],
    blurb: "Your business puts relationships and wellbeing first. Staff feel supported, which keeps them. The risk is going soft on poor performance.",
  },
  performance: {
    label: "Performance",
    title: "Target Chasers",
    turnover: [25, 35],
    blurb: "Your business is driven by results and clear goals. It gets things done, but staff can burn out if targets matter more than people.",
  },
  innovation: {
    label: "Innovation",
    title: "Creative Thinkers",
    turnover: [15, 20],
    blurb: "Your business likes trying new things and learning from mistakes. It adapts well, but can feel chaotic to people who want stability.",
  },
  structure: {
    label: "Structure",
    title: "Organised Planners",
    turnover: [20, 25],
    blurb: "Your business runs on clear rules, roles and processes. It's reliable and fair, but can be slow to change.",
  },
  ethics: {
    label: "Ethics",
    title: "Fair & Caring Leaders",
    turnover: [10, 15],
    blurb: "Your business cares about doing the right thing, for staff, customers and the planet. That builds trust, though it can cost more in the short term.",
  },
};

export const HANDY_INFO = {
  power: {
    label: "Power culture",
    god: "Zeus",
    blurb: "Power sits with one person or a small group at the centre. Decisions are fast, but everything depends on the leader, and it can slide into favouritism.",
    example: "A small business run by its founder.",
  },
  role: {
    label: "Role culture",
    god: "Apollo",
    blurb: "Built on rules, job descriptions and a clear hierarchy. Stable and predictable, but slow to react to change.",
    example: "A bank, a council or the civil service.",
  },
  task: {
    label: "Task culture",
    god: "Athena",
    blurb: "Teams form around projects and problems. Expertise matters more than rank. Flexible and creative, but hard to control.",
    example: "A design agency or a tech start-up.",
  },
  person: {
    label: "Person culture",
    god: "Dionysus",
    blurb: "The organisation exists to serve the individuals in it, who are often experts working fairly independently.",
    example: "A group of barristers, doctors or freelancers sharing an office.",
  },
};
