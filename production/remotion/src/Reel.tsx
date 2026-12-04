import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { Finish, FontFaces, LightSweep, Flash, NarrationSub } from './components';
import { Arjun, EndCard, Hook, LogoReveal, Order, Phone, Receipts, Resolution, Rewind, ScreenInsert } from './Story';
import { Product, Intelligence, Control } from './Product';
import TL from './timeline.json';
const F = TL.frames;
const S: React.FC<{ a: number; b: number; children: React.ReactNode; name: string }> = ({ a, b, children, name }) => <Sequence from={a} durationInFrames={b - a} name={name}>{children}</Sequence>;
export const Reel: React.FC = () => (
  <AbsoluteFill style={{ background: '#0b0717' }}>
    <FontFaces />
    <S a={F.hook} b={F.rewind} name="1 Hook"><Hook /></S>
    <S a={F.rewind} b={F.order} name="1b Rewind"><Rewind /></S>
    <S a={F.order} b={F.phone} name="2 Order"><Order /></S>
    <S a={F.phone} b={F.receipts} name="2b Phone"><Phone /></S>
    <S a={F.receipts} b={F.arjun} name="2c Receipts"><Receipts /></S>
    <S a={F.arjun} b={F.screen} name="3 Arjun"><Arjun /></S>
    <S a={F.screen} b={F.logo} name="3b Screen"><ScreenInsert /></S>
    <S a={F.logo} b={F.product} name="3c Logo"><LogoReveal /></S>
    <S a={F.product} b={F.intel} name="4 Product"><Product /></S>
    <S a={F.intel} b={F.control} name="5 Intelligence"><Intelligence /></S>
    <S a={F.control} b={F.final} name="6 Control"><Control /></S>
    <S a={F.final} b={F.endcard} name="7 Resolution"><Resolution /></S>
    <S a={F.endcard} b={F.end} name="7b End"><EndCard /></S>
    {/* narrator subtitles (voiceover is mixed into the soundtrack by scripts/mix.py) */}
    {TL.narration.map((n) => (
      <Sequence key={n.id} from={Math.round(n.at * 30)} durationInFrames={Math.round((n.dur + 0.35) * 30)} name={`Narration ${n.id}`}>
        <NarrationSub at={0} out={Math.round((n.dur + 0.35) * 30)} text={n.text} y={(n as { y?: number }).y} />
      </Sequence>
    ))}
    {/* global transitions */}
    <Flash at={F.rewind} dur={6} color="#c9b6ff" max={0.7} />
    <Flash at={F.order} dur={8} color="#fff" max={0.6} />
    <LightSweep at={F.arjun} dur={18} />
    <LightSweep at={F.final} dur={20} angle={70} />
    <Finish />
  </AbsoluteFill>
);
