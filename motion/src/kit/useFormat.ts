import { useVideoConfig } from 'remotion';
import { Format, SAFE_BY_FORMAT } from './tokens';

/** Which layout to use, from the composition's own size. Scenes branch on `wide`. */
export const useFormat = () => {
  const { width, height } = useVideoConfig();
  const format: Format = width >= height ? 'wide' : 'tall';
  return { format, wide: format === 'wide', width, height, safe: SAFE_BY_FORMAT[format] };
};
