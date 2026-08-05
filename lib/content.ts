/* All player-facing copy lives here so it can be reworded without touching logic. */

export const ARMOR = [
  { key: "helmet", name: "Helmet" },
  { key: "pauldron", name: "Pauldron" },
  { key: "chest", name: "Chestplate" },
  { key: "vambrace", name: "Vambraces" },
  { key: "jetpack", name: "Jetpack" },
  { key: "greaves", name: "Greaves" },
  { key: "ingot", name: "Beskar Ingot" },
] as const;

/* Trial 1 - Systems Check */

export const VISORS = [
  { key: "steady",   label: "Steady",     sub: "Locked in. Nothing rattling me.",     color: "#6e8e7e" },
  { key: "charged",  label: "Charged",    sub: "Buzzing. Engine won't idle.",         color: "#e3a33b" },
  { key: "foggy",    label: "Foggy",      sub: "Sensors fuzzy. Can't lock on.",       color: "#8a95a1" },
  { key: "stormy",   label: "Stormy",     sub: "Angry. Ready to swing at something.", color: "#c1613a" },
  { key: "lowpower", label: "Low Power",  sub: "Heavy. Sad. Running on fumes.",       color: "#4a6b8a" },
  { key: "onedge",   label: "On Edge",    sub: "Scanning for threats. Can't relax.",  color: "#8a5a9e" },
] as const;

export const REST_OPTIONS = [
  { key: "under5", label: "Under 5", sub: "rough" },
  { key: "5to6",   label: "5 - 6",   sub: "short" },
  { key: "7to8",   label: "7 - 8",   sub: "solid" },
  { key: "9plus",  label: "9+",      sub: "loaded" },
] as const;

export const BODY_ZONES = [
  { key: "head",    label: "Head",    hint: "headaches, spinning thoughts" },
  { key: "jaw",     label: "Jaw / Neck", hint: "clenching, tight" },
  { key: "chest",   label: "Chest",   hint: "racing, tight, heavy" },
  { key: "stomach", label: "Stomach", hint: "knots, butterflies, sick" },
  { key: "hands",   label: "Hands",   hint: "shaky, fidgety, fists" },
  { key: "legs",    label: "Legs",    hint: "restless, can't sit still" },
] as const;

/* Trial 2 - The Creed */

export const CREED = [
  { key: "word",     text: "I keep my word." },
  { key: "protect",  text: "I protect the ones smaller than me." },
  { key: "backup",   text: "I ask for backup when I need it." },
  { key: "steady",   text: "I stay steady when things get loud." },
  { key: "truth",    text: "I tell the truth, even when it costs me." },
  { key: "finish",   text: "I finish what I start." },
  { key: "perfect",  text: "I don't have to be perfect to be good." },
  { key: "shot",     text: "I take the shot when it's mine to take." },
  { key: "rest",     text: "I rest so I can fight tomorrow." },
] as const;

/* Trial 4 - Bounty Board */

export const BOUNTIES = [
  { key: "homework", name: "The Homework Pile", sub: "It grows while you sleep." },
  { key: "starting", name: "Getting Started",   sub: "The hardest ten feet of any mission." },
  { key: "mornings", name: "Mornings",          sub: "Nobody wins before 8am." },
  { key: "groupchat",name: "The Group Chat",    sub: "Too many voices, all at once." },
  { key: "loud",     name: "Loud Rooms",        sub: "Cafeteria. Hallway. Gym." },
  { key: "losing",   name: "Losing Stuff",      sub: "It was RIGHT there." },
  { key: "adult",    name: "A Certain Adult",   sub: "You know the one." },
  { key: "family",   name: "Family Static",     sub: "Interference at home base." },
  { key: "feelings", name: "Big Feelings",      sub: "They show up fast and armed." },
  { key: "bored",    name: "Boredom",           sub: "The slow kind that actually hurts." },
  { key: "screens",  name: "Screens At Night",  sub: "The sleep thief." },
  { key: "friends",  name: "Friend Trouble",    sub: "Alliances are shifting." },
] as const;

export const THREAT_LEVELS = [
  "Easy mark",
  "Manageable",
  "Real fight",
  "Heavily armed",
  "Bounty of the year",
];

/* Trial 6 - Comms Channel */

export const COMMS_PROMPTS = [
  {
    key: "tough",
    label: "Transmission 1",
    prompt: "Report the toughest moment since we last talked. What went down?",
    chips: ["at school", "at home", "with friends", "online", "sports or practice", "rather not say"],
  },
  {
    key: "win",
    label: "Transmission 2",
    prompt: "Something that went right. Small counts. Small always counts.",
    chips: ["I helped someone", "I finished something", "someone had my back", "I stayed calm", "I laughed hard", "I showed up"],
  },
  {
    key: "wish",
    label: "Transmission 3",
    prompt: "One thing you wish an adult actually understood right now.",
    chips: ["it's not laziness", "I'm trying", "I need more time", "stop yelling", "I need space", "I need help"],
  },
] as const;

export const TOO_BIG_OPTIONS = [
  { key: "no",    label: "No",       sub: "I've got it handled." },
  { key: "kinda", label: "Kind of",  sub: "Some of it is heavy." },
  { key: "yes",   label: "Yes",      sub: "It's too much on my own." },
] as const;

/* Trial 7 - The Forge */

export const FIRST_STEPS = [
  "Do 5 minutes of it",
  "Tell one person",
  "Ask for help out loud",
  "Write it down",
  "Take a break first",
  "Start with the easiest piece",
  "Put it on a list",
  "Set a timer and go",
];

export const BACKUP_OPTIONS = [
  "Keith",
  "A parent",
  "A friend",
  "A teacher",
  "A coach",
  "A sibling",
  "Not sure yet",
];

/* Trial 5 - Blaster Range tuning */

export const RANGE_CONFIG = {
  totalTargets: 36,
  interval: 1150, // ms between spawns
  visible: 850, // ms a target stays up
  noGoRate: 0.3, // share of blue foundlings
};
