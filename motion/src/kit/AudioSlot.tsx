import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { FONT } from './tokens';

/** A sound moment in an ad: where a whoosh / ping / music hit should land. */
export type Cue = { frame: number; kind: 'music' | 'sfx'; label: string; file?: string };

type Props = {
  /** Music file in /public (e.g. "music/track.mp3"). Omit for a silent render. */
  music?: string;
  musicVolume?: number;
  /** Cues with a `file` set get played; the rest are just markers for the editor. */
  cues?: Cue[];
  /** Burn the cue labels onto the frame (for timing review only — never ship). */
  showCues?: boolean;
};

/**
 * The audio track slot. Renders silent by default; drop files into public/ and
 * pass them in to bake audio into the MP4. Cue frames are the hit points.
 */
export const AudioSlot: React.FC<Props> = ({ music, musicVolume = 0.8, cues = [], showCues }) => {
  const frame = useCurrentFrame();
  const active = cues.filter((c) => frame >= c.frame && frame < c.frame + 20);
  return (
    <>
      {music && <Audio src={staticFile(music)} volume={musicVolume} />}
      {cues
        .filter((c) => c.file)
        .map((c, i) => (
          <Sequence key={i} from={c.frame} layout="none">
            <Audio src={staticFile(c.file!)} />
          </Sequence>
        ))}
      {showCues && active.length > 0 && (
        <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'flex-start', padding: 30 }}>
          {active.map((c, i) => (
            <div
              key={i}
              style={{
                fontFamily: FONT,
                fontSize: 28,
                fontWeight: 700,
                color: '#000',
                background: c.kind === 'music' ? '#7cf' : '#fc7',
                padding: '6px 14px',
                borderRadius: 8,
                marginBottom: 8,
              }}
            >
              {c.kind.toUpperCase()} · {c.label} · f{c.frame}
            </div>
          ))}
        </AbsoluteFill>
      )}
    </>
  );
};
