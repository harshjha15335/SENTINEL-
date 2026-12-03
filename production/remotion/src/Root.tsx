import React from 'react';
import { Composition } from 'remotion';
import { Reel } from './Reel';
import TL from './timeline.json';
export const RemotionRoot: React.FC = () => (
  <Composition id="SentinelReel" component={Reel} durationInFrames={TL.frames.end} fps={30} width={1080} height={1920} />
);
