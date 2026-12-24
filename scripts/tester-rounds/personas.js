// Round personas. Core four stay stable across rounds so scores compare.
const stamp = process.env.STAMP || Date.now().toString(36);
module.exports = (round) => ({
  marcus: {
    id: 'marcus', viewport: { width: 1440, height: 900 },
    bio: 'Marcus, 52, owns a craft-beer bar. Desktop, low tech comfort, reads slowly, types the way he talks.',
    email: `marcus.r${round}.${stamp}@example.com`, username: `marcusbell_${round}${stamp.slice(-3)}`, display: 'Marcus Bell',
    password: 'Taproom2024', name: 'Marcus Bell',
    signUpEntry: 'Sign up with email',
    signUpAttempts: [
      { why: 'username with capitals and a space', username: 'Marcus Bell', age: true, tos: true },
      { why: 'fixed username', age: true, tos: true },
    ],
    heightFt: '6', heightIn: '1', weight: '215', birthYear: 1974, birthDay: 12,
  },
  priya: {
    id: 'priya', viewport: { width: 390, height: 844 }, contextOptions: { isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
    bio: 'Priya, 34, ICU nurse in Toronto. Phone, metric units, wants honest tracking. Reads every label.',
    email: `Priya.Nair.r${round}.${stamp}@Example.com`, username: `priya_n${round}${stamp.slice(-3)}`, display: 'Priya Nair',
    password: 'nightshift9', name: 'Priya Nair',
    signUpAttempts: [
      { why: 'short password', password: 'nurse1', age: true, tos: true },
      { why: 'fixed password', age: true, tos: true },
    ],
    metric: true, heightCm: '163', weight: '58', birthYear: 1992, birthDay: 3, tryEmptyStep2: true,
  },
  jess: {
    id: 'jess', viewport: { width: 360, height: 740 }, contextOptions: { isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
    bio: 'Jess, 23, grad student, lives on social apps. Small Android phone. Skims, taps fast, wants friends first.',
    email: `jess.r${round}.${stamp}@example.com`, username: `jessdrinks${round}${stamp.slice(-3)}`, display: 'Jess Okafor',
    password: 'jessjess123', name: 'Jess Okafor',
    signUpAttempts: [
      { why: 'skipped the checkboxes', age: false, tos: false },
      { why: 'ticked the boxes', age: true, tos: true },
    ],
    heightFt: '5', heightIn: '4', weight: '130', birthYear: 2003, birthDay: 20,
  },
  // New in round 2.
  dev: {
    id: 'dev', viewport: { width: 390, height: 844 }, contextOptions: { isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
    bio: 'Dev, 29, privacy-minded software engineer. Phone. Locks everything down first, checks what others can see, signs out and back in to see what sticks.',
    email: `dev.k.r${round}.${stamp}@example.com`, username: `devk_${round}${stamp.slice(-3)}`, display: 'Dev Kapoor',
    password: 'correct-horse-9', name: 'Dev Kapoor',
    signUpAttempts: [{ why: 'first try', age: true, tos: true }],
    heightFt: '5', heightIn: '11', weight: '165', birthYear: 1997, birthDay: 14,
  },
  sam: {
    id: 'sam', viewport: { width: 640, height: 450 }, contextOptions: { deviceScaleFactor: 2 },
    bio: 'Sam, 41, accountant with low vision. Laptop at 200% zoom (640×450 CSS px), keyboard first, relies on labels.',
    email: `sam.r${round}.${stamp}@example.com`, username: `sam_tallies${round}${stamp.slice(-3)}`, display: 'Sam Ortiz',
    password: 'ledger-balance', name: 'Sam Ortiz',
    signUpAttempts: [{ why: 'first try', age: true, tos: true }],
    heightFt: '5', heightIn: '10', weight: '180', birthYear: 1985, birthDay: 8,
  },
  // New in round 3.
  tomas: {
    id: 'tomas', viewport: { width: 820, height: 1180 },
    contextOptions: { isMobile: true, hasTouch: true, deviceScaleFactor: 1, permissions: ['clipboard-read', 'clipboard-write'] },
    bio: 'Tomás, 27, event planner who runs the group chat. iPad (820×1180). Hosts the night out, invites everyone, tags and @mentions friends, fixes typos in his posts.',
    email: `tomas.r${round}.${stamp}@example.com`, username: `tomas_r${round}${stamp.slice(-3)}`, display: 'Tomás Reyes',
    password: 'party-planner-27', name: 'Tomás Reyes',
    signUpAttempts: [{ why: 'first try', age: true, tos: true }],
    heightFt: '5', heightIn: '9', weight: '170', birthYear: 1999, birthDay: 22,
  },
});
