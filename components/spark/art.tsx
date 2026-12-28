import type { ReactNode } from 'react';
import type { SceneId } from '@/lib/content';

/** Flat scenes, 800 x 800. In each one the ball has a job. */
const P = '#2b0a3d', C = '#fff2dc', T = '#ff4a2e', K = '#ff8fc4', B = '#2337ff', G = '#00a56a', S = '#86dcff';

/** Where the ball sits. Drawn plainly when the moving ball is not running. */
const Ball = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <circle data-ball className="ball-spot" cx={x} cy={y} r={r} fill="#ffd21f" stroke={P} strokeWidth="6" />
);

const art: Record<SceneId, ReactNode> = {
  // Shopping piled on a trolley.
  shop: <>
    <path d="M60 190h90l90 370h400" fill="none" stroke={P} strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M165 290h560l-75 220H222z" fill={T} />
    <path d="M300 290v220M420 290v220M540 290v220" stroke={K} strokeWidth="16" />
    <rect x="215" y="130" width="140" height="160" fill={B} /><path d="M555 290l80-150 80 150z" fill={C} />
    <circle cx="290" cy="655" r="58" fill={P} /><circle cx="590" cy="655" r="58" fill={P} /><circle cx="290" cy="655" r="20" fill={C} /><circle cx="590" cy="655" r="20" fill={C} />
    <Ball x={455} y={192} r={98} />
  </>,
  // The doctor's head.
  hospital: <>
    <path d="M110 760V640a290 230 0 0 1 580 0v120z" fill={C} />
    <path d="M310 425l90 130 90-130z" fill={B} />
    <path d="M270 440v110a75 75 0 0 0 150 0" fill="none" stroke={P} strokeWidth="18" strokeLinecap="round" /><circle cx="420" cy="548" r="26" fill={P} />
    <path d="M540 580h40v45h45v40h-45v45h-40v-45h-45v-40h45z" fill={T} />
    <Ball x={400} y={250} r={150} />
  </>,
  // The classroom globe.
  school: <>
    <path d="M400 70a240 240 0 0 1 0 480" fill="none" stroke={P} strokeWidth="26" strokeLinecap="round" />
    <path d="M400 540v90" stroke={P} strokeWidth="26" /><path d="M260 660a140 60 0 0 1 280 0z" fill={P} />
    <rect x="120" y="660" width="560" height="44" fill={T} /><rect x="165" y="704" width="500" height="44" fill={C} /><rect x="100" y="748" width="600" height="44" fill={B} />
    <rect x="600" y="704" width="30" height="44" fill={T} />
    <Ball x={400} y={310} r={198} />
  </>,
  // The sun over the street.
  houses: <>
    <rect x="60" y="470" width="210" height="330" fill={C} /><path d="M35 470l130-150 130 150z" fill={P} />
    <rect x="270" y="270" width="230" height="530" fill={B} /><rect x="500" y="520" width="240" height="280" fill={K} /><path d="M475 520h290l-60-110H535z" fill={P} />
    {[0, 1, 2, 3].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={310 + c * 90} y={315 + r * 105} width="58" height="62" fill={C} />))}
    <rect x="130" y="630" width="70" height="170" fill={T} /><rect x="545" y="590" width="60" height="66" fill={C} /><rect x="640" y="590" width="60" height="66" fill={C} />
    <Ball x={620} y={200} r={128} />
  </>,
  // The front wheel.
  car: <>
    <path d="M40 600V470q0-50 60-60l110-20 100-130q20-25 55-25h170q35 0 55 28l85 127 60 15q45 12 45 60v135z" fill={T} />
    <path d="M285 390l75-95h65v95zM460 295h75l65 95H460z" fill={S} />
    <rect x="40" y="520" width="50" height="34" fill={C} /><rect x="725" y="500" width="55" height="40" fill={C} /><rect x="462" y="430" width="60" height="16" fill={P} />
    <circle cx="225" cy="605" r="105" fill={P} /><circle cx="225" cy="605" r="50" fill={C} /><circle cx="592" cy="605" r="122" fill={P} />
    <rect x="0" y="722" width="800" height="14" fill={C} />
    <Ball x={592} y={605} r={104} />
  </>,
  // A bead on the abacus.
  ledger: <>
    <rect x="70" y="90" width="660" height="620" fill="none" stroke={P} strokeWidth="44" />
    {[215, 335, 455, 585].map((y) => <rect key={y} x="90" y={y - 7} width="620" height="14" fill={P} />)}
    {([[215, [160, 250, 640], T], [335, [590, 660], B], [455, [150, 230, 310, 640], K], [585, [160, 560, 645], G]] as const).map(([y, xs, f]) =>
      xs.map((x) => <rect key={`${x}${y}`} x={x - 36} y={y - 50} width="72" height="100" rx="34" fill={f} />))}
    <Ball x={330} y={335} r={80} />
  </>,
  // Something given, in open hands.
  lamp: <>
    <path d="M110 430a290 290 0 0 0 580 0z" fill={C} /><path d="M400 430v290a290 290 0 0 0 290-290z" fill={K} />
    <rect x="80" y="400" width="640" height="54" rx="27" fill={P} />
    <rect x="370" y="700" width="60" height="100" fill={P} />
    <path d="M150 190v90M105 235h90M650 120v90M605 165h90" stroke={C} strokeWidth="24" strokeLinecap="round" />
    <Ball x={400} y={262} r={138} />
  </>,
  // A porthole.
  boat: <>
    <rect x="300" y="110" width="110" height="180" fill={T} /><rect x="300" y="150" width="110" height="40" fill={C} />
    <rect x="200" y="280" width="400" height="120" fill={C} /><rect x="240" y="315" width="70" height="50" fill={P} /><rect x="345" y="315" width="70" height="50" fill={P} /><rect x="450" y="315" width="70" height="50" fill={P} />
    <path d="M50 400h720L660 680H150z" fill={T} /><path d="M50 400h720l-20 52H70z" fill={P} />
    <circle cx="240" cy="555" r="52" fill={C} /><circle cx="560" cy="555" r="52" fill={C} />
    <path d="M0 680q50-46 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0v120H0z" fill={S} />
    <Ball x={400} y={555} r={78} />
  </>,
  // The bullseye.
  speaker: <>
    <circle cx="380" cy="420" r="340" fill={T} /><circle cx="380" cy="420" r="255" fill={C} /><circle cx="380" cy="420" r="172" fill={B} />
    <path d="M455 345L700 100" stroke={P} strokeWidth="24" strokeLinecap="round" /><path d="M660 60v85h85l55-55h-85V5z" fill={P} />
    <Ball x={380} y={420} r={92} />
  </>,
};

export default function Art({ id }: { id: SceneId }) {
  return <svg viewBox="0 0 800 800" aria-hidden>{art[id]}</svg>;
}

export const paint: Record<SceneId, [string, string]> = {
  shop: [K, P], hospital: [S, P], school: ['#007a50', '#ffffff'], houses: ['#ff6a4d', P], car: ['#6a2cf0', '#ffffff'],
  ledger: ['#7ff0b8', P], lamp: ['#cc1277', '#ffffff'], boat: [B, '#ffffff'], speaker: ['#cbb2ff', P],
};
