/** Slips in texts read from GitHub, Modrinth and tutla.net, put right before they are shown. Better still, fix them there. */
const FIXES: [RegExp, string][] = [
  [/\bdesing\b/g, "design"], [/\bcompletly new\b/gi, "a completely new"], [/\bcompletly\b/gi, "completely"], [/\bmangement\b/gi, "management"], [/\baswell\b/gi, "as well"],
  [/\bTutla Assistance\b/g, "Tutla Assistant"], [/\bJavascript\b/g, "JavaScript"], [/\bmachiaOS\b/g, "MachiaOS"], [/\bfeature rich\b/g, "feature-rich"], [/\bhuds\b/g, "HUDs"],
  [/\bTutlaClient\b/g, "Tutla Client"], [/\bCCSEditor\b/g, "CCS Editor"], [/\bNoScreenShare\b/g, "No Screen Share"], [/\bLeaveThis GoBack!/g, "Leave This, GoBack!"], [/\bTutla\.net\b/g, "tutla.net"],
  [/\bbegan works\b/g, "began work"], [/\band begun works\b/g, "and beginning work"], [/^Post the progression\b/g, "After the progression"], [/\breinstation\b/g, "reinstatement"], [/\bdevelopment sprung\b/g, "development took off"], [/^Late 25 - /, "Late 2025 to "],
  [/\bchatapp in python\b/gi, "chat app in Python"], [/\bRuns on this laptop without internet\b/g, "Runs without an internet connection"], [/\bCurrently, in BETA\b/g, "Currently in beta"], [/\bLets you bind\b/g, "lets you bind"],
];
export const correct = (s: string) => FIXES.reduce((t, [a, b]) => t.replace(a, b), s);
