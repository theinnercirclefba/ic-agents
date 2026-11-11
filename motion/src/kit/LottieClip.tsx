// Lottie playback (@remotion/lottie + lottie-web, both MIT). Loads a JSON from
// public/lottie/ at render time via delayRender, so the frame never renders blank.
//
// No Lottie files ship in this repo yet. Only add LottieFiles "free" animations
// under the Lottie Simple License — never branded/third-party-logo files — and
// list each one in LICENCES.md (file, author, URL). Downloading needs Lewis's OK.
import React, { useEffect, useState } from 'react';
import { Lottie, LottieAnimationData } from '@remotion/lottie';
import { cancelRender, continueRender, delayRender, staticFile } from 'remotion';

export const LottieClip: React.FC<{
  /** path under public/, e.g. 'lottie/check.json' */
  src: string;
  loop?: boolean;
  playbackRate?: number;
  style?: React.CSSProperties;
}> = ({ src, loop = false, playbackRate = 1, style }) => {
  const [handle] = useState(() => delayRender(`lottie ${src}`));
  const [data, setData] = useState<LottieAnimationData | null>(null);
  useEffect(() => {
    fetch(staticFile(src))
      .then((r) => {
        if (!r.ok) throw new Error(`LottieClip: ${src} → HTTP ${r.status}`);
        return r.json();
      })
      .then((json) => {
        setData(json);
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [handle, src]);
  if (!data) return null;
  return <Lottie animationData={data} loop={loop} playbackRate={playbackRate} style={style} />;
};
