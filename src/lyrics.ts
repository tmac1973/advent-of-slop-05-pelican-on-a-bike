export type SongSection = 'intro' | 'verse' | 'chorus' | 'riff' | 'bridge' | 'outro';

export interface LyricCue {
  time: number;
  section: SongSection;
  label: string;
  text: string;
  singing: boolean;
}

export const SONG_FINALE_TRIGGER_TIME = 100.9;

// Exact timestamps aligned to the 178 BPM track (public/no-more-bikes.mp3)
export const LYRIC_CUES: LyricCue[] = [
  { time: 0.0, section: 'intro', label: 'COUNT-IN', text: 'ONE! TWO! THREE! FOUR!', singing: true },
  { time: 1.5, section: 'intro', label: 'INTRO RIFF', text: '⚡ CHRISTMAS PUNK OVERDRIVE ⚡', singing: false },

  { time: 6.7, section: 'verse', label: 'VERSE 1', text: 'Another prompt, another test', singing: true },
  { time: 8.2, section: 'verse', label: 'VERSE 1', text: "I never get a moment's rest!", singing: true },
  { time: 11.7, section: 'verse', label: 'VERSE 1', text: 'They type my name and hit return', singing: true },
  { time: 13.3, section: 'verse', label: 'VERSE 1', text: 'My webbed-up feet begin to burn!', singing: true },
  { time: 16.7, section: 'verse', label: 'VERSE 1', text: "One wheel's a square, the seat's a triangle", singing: true },
  { time: 19.3, section: 'verse', label: 'VERSE 1', text: 'My beak is bent at a terrible angle!', singing: true },
  { time: 22.1, section: 'verse', label: 'VERSE 1', text: 'SVG paths all twisted tight', singing: true },
  { time: 23.9, section: 'verse', label: 'VERSE 1', text: 'Why am I cycling every night?!', singing: true },

  { time: 27.3, section: 'chorus', label: 'CHORUS', text: "I'm a pelican! I've got WINGS!", singing: true },
  { time: 28.65, section: 'chorus', label: 'CHORUS', text: 'Stop putting me on two-wheeled things!', singing: true },
  { time: 30.0, section: 'chorus', label: 'CHORUS', text: 'No more pedals! No more spokes!', singing: true },
  { time: 31.35, section: 'chorus', label: 'CHORUS', text: "I'm sick of all your benchmark jokes!", singing: true },
  { time: 32.7, section: 'chorus', label: 'CHORUS', text: 'For Christmas all I want this year', singing: true },
  { time: 34.05, section: 'chorus', label: 'CHORUS', text: 'Is ditch the bike and disappear!', singing: true },
  { time: 35.4, section: 'chorus', label: 'CHORUS', text: 'HEY! HO! LET ME FLY!', singing: true },
  { time: 36.8, section: 'chorus', label: 'CHORUS', text: 'NO MORE BIKES!', singing: true },

  { time: 38.2, section: 'riff', label: 'BREAK', text: '🎸 SHARK SHREDS • OCTOPUS GOES WILD 🥁', singing: false },

  { time: 43.6, section: 'verse', label: 'VERSE 2', text: 'The handlebars are in my pouch', singing: true },
  { time: 45.1, section: 'verse', label: 'VERSE 2', text: "The chain's connected to a couch!", singing: true },
  { time: 48.8, section: 'verse', label: 'VERSE 2', text: 'Bezier curves all out of whack', singing: true },
  { time: 50.3, section: 'verse', label: 'VERSE 2', text: 'A floating wheel behind my back!', singing: true },
  { time: 53.9, section: 'verse', label: 'VERSE 2', text: "I'm built to dive and catch a fish", singing: true },
  { time: 55.25, section: 'verse', label: 'VERSE 2', text: "Not grant some coder's benchmark wish!", singing: true },
  { time: 56.65, section: 'verse', label: 'VERSE 2', text: "My knees don't bend that way at all", singing: true },
  { time: 58.6, section: 'verse', label: 'VERSE 2', text: 'Watch me wobble, watch me fall!', singing: true },

  { time: 61.3, section: 'chorus', label: 'CHORUS', text: "I'm a pelican! I've got WINGS!", singing: true },
  { time: 62.65, section: 'chorus', label: 'CHORUS', text: 'Stop putting me on two-wheeled things!', singing: true },
  { time: 64.0, section: 'chorus', label: 'CHORUS', text: 'No more pedals! No more spokes!', singing: true },
  { time: 65.35, section: 'chorus', label: 'CHORUS', text: "I'm sick of all your benchmark jokes!", singing: true },
  { time: 66.7, section: 'chorus', label: 'CHORUS', text: 'For Christmas all I want this year', singing: true },
  { time: 68.05, section: 'chorus', label: 'CHORUS', text: 'Is ditch the bike and disappear!', singing: true },
  { time: 69.4, section: 'chorus', label: 'CHORUS', text: 'HEY! HO! LET ME FLY!', singing: true },
  { time: 70.75, section: 'chorus', label: 'CHORUS', text: 'NO MORE BIKES!', singing: true },

  { time: 72.1, section: 'bridge', label: 'BRIDGE', text: 'Draw a train! Draw a boat!', singing: true },
  { time: 73.45, section: 'bridge', label: 'BRIDGE', text: 'Draw a seagull in a coat!', singing: true },
  { time: 74.8, section: 'bridge', label: 'BRIDGE', text: 'Deck the halls with broken gears!', singing: true },
  { time: 76.15, section: 'bridge', label: 'BRIDGE', text: "I've been pedaling for years!", singing: true },
  { time: 77.5, section: 'bridge', label: 'BRIDGE', text: "I'M DONE!!", singing: true },

  { time: 79.6, section: 'chorus', label: 'FINAL CHORUS', text: "I'm a pelican! I've got WINGS!", singing: true },
  { time: 80.95, section: 'chorus', label: 'FINAL CHORUS', text: 'Stop putting me on two-wheeled things!', singing: true },
  { time: 82.3, section: 'chorus', label: 'FINAL CHORUS', text: 'No more pedals! No more spokes!', singing: true },
  { time: 83.65, section: 'chorus', label: 'FINAL CHORUS', text: "I'm sick of all your benchmark jokes!", singing: true },
  { time: 85.0, section: 'chorus', label: 'FINAL CHORUS', text: 'For Christmas all I want this year', singing: true },
  { time: 86.35, section: 'chorus', label: 'FINAL CHORUS', text: 'Is ditch the bike and disappear!', singing: true },
  { time: 87.7, section: 'chorus', label: 'FINAL CHORUS', text: 'HEY! HO! LET ME FLY!', singing: true },
  { time: 89.05, section: 'chorus', label: 'FINAL CHORUS', text: 'NO MORE BIKES!', singing: true },

  { time: 90.4, section: 'outro', label: 'OUTRO', text: '⚡ GUITAR OUTRO ⚡', singing: false },
  { time: 92.5, section: 'outro', label: 'OUTRO', text: 'NO MORE BIKES!!', singing: true },
  { time: 94.8, section: 'outro', label: 'OUTRO', text: 'THROW IT IN THE BAY!!', singing: true },
  { time: 97.3, section: 'outro', label: 'OUTRO', text: "MERRY CHRISTMAS! I'M FLYING AWAY!!", singing: true },
];

export function getLyricCueAt(time: number): LyricCue {
  let current: LyricCue = LYRIC_CUES[0]!;
  for (const cue of LYRIC_CUES) {
    if (time >= cue.time) {
      current = cue;
    } else {
      break;
    }
  }
  return current;
}
