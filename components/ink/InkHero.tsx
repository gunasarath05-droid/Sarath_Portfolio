'use client';
import InkCanvas from '@/components/bits/InkCanvas';
import { HERO_H, HERO_W, heroFar, heroMid, heroNear } from '@/lib/scenes';

/** The landscape, shared by the home card and the template so the card can grow into the page. */
export default function InkHero() {
  return (
    <span className="land">
      <InkCanvas w={HERO_W} h={HERO_H} draw={heroFar} seed={3} className="land-far" />
      <InkCanvas w={HERO_W} h={HERO_H} draw={heroMid} seed={5} className="land-mid" />
      <InkCanvas w={HERO_W} h={HERO_H} draw={heroNear} seed={8} className="land-near" />
    </span>
  );
}
