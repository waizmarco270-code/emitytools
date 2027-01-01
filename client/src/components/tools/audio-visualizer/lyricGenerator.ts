export type MusicGenre = 'cyberpunk' | 'lofi' | 'trap' | 'pop' | 'drill';
export type LyricMood = 'night' | 'hustle' | 'melancholy' | 'energy';

interface LyricTemplate {
  lines: string[];
}

const GENRE_LYRICS: Record<MusicGenre, Record<LyricMood, string[]>> = {
  cyberpunk: {
    night: [
      'Neon reflections bleeding through the digital rain',
      'Synthetic memories washing out the static pain',
      'Speeding down the highway where the sky turns violet blue',
      'Binary pulses syncing up with me and you',
      'Chrome reflections in the rear-view glass tonight',
      'Lost in the frequency, chasing after distant light',
      'Artificial feelings running through the cyber grid',
      'Breaking every boundary that they told us never did',
    ],
    hustle: [
      'Overclock the system till the processor ignites',
      'Up in high-rise towers staring down at neon lights',
      'Built a whole empire out of algorithms and code',
      'Leaving all the doubters in the shadows on the road',
      'Quantum state of mind, we are moving ten steps ahead',
      'Living out the futuristic visions that they said',
    ],
    melancholy: [
      'Ghost inside the shell watching all the signals fade',
      'Standing all alone in the simulation we both made',
      'Corrupted data packets of a love we couldn’t save',
      'Drifting out in orbit on this cold synthetic wave',
    ],
    energy: [
      'Sub-bass overclocking, feel the voltage in your spine',
      'Laser beams cutting through the heavy synth design',
      'Accelerate the tempo till the speakers start to roar',
      'Cyberpunk revolution knocking down the front door!',
    ],
  },
  lofi: {
    night: [
      'Raindrops tapping gently on the bedroom window pane',
      'Brewing midnight coffee trying to forget the pain',
      'Analog tape hiss playing on a dusty loop',
      'Wrapped inside a blanket on the corner brownstone stoop',
      'Flipping through old polaroids of places we once knew',
      'Melodies in minor keys drifting in the blue',
      'Quiet midnight hours when the city falls asleep',
      'Promises and memories we swore we would keep',
    ],
    hustle: [
      'Studying at 3 AM with the lamp light burning low',
      'One step at a time watching all the seeds I sow',
      'Lo-fi beats in my headphones keeping me aligned',
      'Peace inside the hustle and clarity of mind',
    ],
    melancholy: [
      'Vinyl needle clicks where the record has a scratch',
      'Some broken dreams that time could never patch',
      'Staring at the ceiling listening to the mellow keys',
      'Letting all my worries float away into the breeze',
    ],
    energy: [
      'Jazzy chords swinging with a crisp and bouncy snare',
      'Sunlight breaking through, fresh morning in the air',
      'Head-bobbing rhythm keeping everyone alive',
      'Smooth easy motion catching onto the vibe',
    ],
  },
  trap: {
    night: [
      '808 sub rattling the windows on the block',
      'Cruising through the city watching ticking of the clock',
      'Dark tinted glass with the bass down low',
      'Stacking up the vision everywhere that we go',
      'They was sleeping on the dream, now they wide awake',
      'Every single sacrifice we had to go and make',
      'Riding to the chorus with the volume on ten',
      'Run the whole beat back, do it all again',
    ],
    hustle: [
      'From the ground floor straight up to the penthouse suite',
      'Never took a shortcut, stamped our name in the street',
      'Counted every loss, turned it into double gain',
      'Turned all of the pressure into gold in the rain',
    ],
    melancholy: [
      'Heavy bass drops but the room still feels so cold',
      'Not everything that shines is pure 24k gold',
      'Counted on some people that vanished in the fog',
      'Writing my confessions in a private studio log',
    ],
    energy: [
      'Drop the 808 kick, feel the ground start to shake!',
      'Too much real energy for anybody to fake!',
      'Hands up in the air, whole stadium ignite',
      'We taking over everything starting here tonight!',
    ],
  },
  pop: {
    night: [
      'Underneath the disco ball spinning round and round',
      'Lost inside the rhythm of this infectious sound',
      'Every heartbeat matching with the pulsing of the light',
      'We could stay forever in this euphoric night',
      'Catching your eyes across the crowded floor',
      'Give me one more melody, leave me wanting more',
    ],
    hustle: [
      'Writing down the anthems that the whole world will sing',
      'Living out the magic that tomorrow will bring',
    ],
    melancholy: [
      'Sad song on the radio playing in the dark',
      'Looking for the ember that could reignite the spark',
    ],
    energy: [
      'Turn the music up and let the summer begin!',
      'Nothing gonna stop us when the good vibes kick in!',
      'Shining like a diamond with that golden glow',
      'Everybody jumping with the tempo letting go!',
    ],
  },
  drill: {
    night: [
      'Sliding 808s moving quiet in the mist',
      'Cross another challenge off the heavy punch list',
      'Ski mask aesthetic with the cold wind blow',
      'Calculated moves and a steady cold flow',
      'Never talk too much, let the action speak clear',
      'Standing in the front line without any fear',
    ],
    hustle: [
      'Built this from the pavement, no handouts in the bag',
      'Never let the discipline or standard start to lag',
    ],
    melancholy: [
      'Remember all the brothers that we lost on the track',
      'Pour a little out cause they never coming back',
    ],
    energy: [
      'Heavy bass slide hitting right in the chest!',
      'Put the whole city and the culture to the test!',
    ],
  },
};

/**
 * Generates an array of timed lyric lines matched to track duration.
 */
export function generateGenreLyrics(
  genre: MusicGenre,
  mood: LyricMood,
  duration: number = 30
): { text: string; lrcText: string } {
  const lines = GENRE_LYRICS[genre]?.[mood] || GENRE_LYRICS.cyberpunk.night;
  const introDelay = Math.min(4, duration * 0.1);
  const activeDuration = Math.max(10, duration - introDelay - 2);
  const step = activeDuration / lines.length;

  const lrcLines: string[] = [];

  lrcLines.push(`[00:00.00] ♪ Instrumental Intro ♪`);

  lines.forEach((line, idx) => {
    const time = introDelay + idx * step;
    const m = Math.floor(time / 60);
    const s = Math.floor(time % 60);
    const ms = Math.floor((time % 1) * 100);
    const timeCode = `[${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms
      .toString()
      .padStart(2, '0')}]`;
    lrcLines.push(`${timeCode} ${line}`);
  });

  return {
    text: lines.join('\n'),
    lrcText: lrcLines.join('\n'),
  };
}

