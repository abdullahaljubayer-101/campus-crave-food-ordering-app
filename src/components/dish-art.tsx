import type { ReactNode } from "react";

/**
 * Drawings of food seen from above, used when a product has no photo.
 * Everything is placed by simple maths, so the same dish always looks the same.
 */

type Point = { x: number; y: number; turn: number; index: number };

/** Spreads points evenly inside a circle, like seeds in a sunflower. */
function scatter(count: number, radius: number, shift = 0, x = 100, y = 100): Point[] {
  return Array.from({ length: count }, (_, index) => {
    const angle = (index + shift) * 2.39996;
    const distance = radius * Math.sqrt((index + 0.5) / count);
    return {
      x: round(x + Math.cos(angle) * distance),
      y: round(y + Math.sin(angle) * distance),
      turn: Math.round((index * 137 + shift * 31) % 180),
      index,
    };
  });
}

/** Places points on a ring. */
function ring(count: number, radius: number, x = 100, y = 100, start = 0): Point[] {
  return Array.from({ length: count }, (_, index) => {
    const degrees = start + (index * 360) / count;
    const angle = (degrees * Math.PI) / 180;
    return { x: round(x + Math.cos(angle) * radius), y: round(y + Math.sin(angle) * radius), turn: round(degrees), index };
  });
}

const round = (value: number) => Math.round(value * 10) / 10;
const pick = <T,>(items: readonly [T, ...T[]], index: number): T => items[index % items.length] ?? items[0];

function Shadow({ r = 78, y = 106 }: { r?: number; y?: number }) {
  return <ellipse cx="106" cy={y} rx={r} ry={r} fill="#000" opacity=".16" />;
}

function Plate({ color = "#fffdf8", rim = "#e7e1d3", children }: { color?: string; rim?: string; children: ReactNode }) {
  return (
    <>
      <Shadow />
      <circle cx="100" cy="100" r="78" fill={color} />
      <circle cx="100" cy="100" r="60" fill={rim} opacity=".55" />
      <circle cx="98.5" cy="98.5" r="59" fill={color} />
      {children}
    </>
  );
}

function Bowl({ outside, inside, children }: { outside: string; inside: string; children: ReactNode }) {
  return (
    <>
      <Shadow r={74} />
      <circle cx="100" cy="100" r="74" fill={outside} />
      <circle cx="100" cy="100" r="66" fill="#000" opacity=".18" />
      <circle cx="100" cy="102" r="63" fill={inside} />
      {children}
    </>
  );
}

function Glass({ liquid, light, children }: { liquid: string; light: string; children?: ReactNode }) {
  return (
    <>
      <Shadow r={58} y={108} />
      <circle cx="100" cy="100" r="58" fill="#fff" opacity=".75" />
      <circle cx="100" cy="100" r="51" fill={liquid} />
      <path d="M60 84a43 43 0 0 1 40-27" fill="none" stroke={light} strokeWidth="6" strokeLinecap="round" />
      {children}
    </>
  );
}

const Rice = ({ points, colors }: { points: Point[]; colors: readonly [string, ...string[]] }) =>
  points.map((p) => (
    <rect key={p.index} x={p.x - 5} y={p.y - 1.6} width="10" height="3.2" rx="1.6"
      fill={pick(colors, p.index)} transform={`rotate(${p.turn} ${p.x} ${p.y})`} />
  ));

const Leaf = ({ x, y, turn = 0, size = 1 }: { x: number; y: number; turn?: number; size?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
    <path d="M0 0c4-10 14-12 22-8-2 9-12 14-22 8z" fill="#3f9142" />
    <path d="M2 0 18-6" stroke="#2c6b30" strokeWidth="1.2" />
  </g>
);

const FriedEgg = ({ x, y, size = 1 }: { x: number; y: number; size?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M-24-4c-2-14 12-22 24-18 14 4 26 8 24 22s-14 22-28 20-18-10-20-24z" fill="#fff" />
    <circle cx="1" cy="0" r="10" fill="#f9b21d" />
    <circle cx="-2" cy="-3" r="3" fill="#ffd873" />
  </g>
);

const Chilli = ({ x, y, turn = 0 }: { x: number; y: number; turn?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <path d="M0 0c8-6 20-4 28 4-10 2-20 4-28-4z" fill="#4c9f38" />
    <path d="M0 0-6-3" stroke="#2c6b30" strokeWidth="2.5" strokeLinecap="round" />
  </g>
);

const Meat = ({ points, dark = "#6d3217", light = "#8f4a24" }: { points: Point[]; dark?: string; light?: string }) =>
  points.map((p) => (
    <g key={p.index} transform={`translate(${p.x} ${p.y}) rotate(${p.turn})`}>
      <path d="M-13-6C-8-14 8-13 13-5s2 15-7 16-24-6-19-17z" fill={dark} />
      <path d="M-9-6c5-5 13-5 17 0" fill="none" stroke={light} strokeWidth="4" strokeLinecap="round" />
    </g>
  ));

const Ice = ({ points }: { points: Point[] }) =>
  points.map((p) => (
    <rect key={p.index} x={p.x - 10} y={p.y - 10} width="20" height="20" rx="4" fill="#fff" opacity=".6"
      transform={`rotate(${p.turn} ${p.x} ${p.y})`} />
  ));

const LemonSlice = ({ x, y, r = 18 }: { x: number; y: number; r?: number }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#f4c21f" />
    <circle cx={x} cy={y} r={r - 3} fill="#fff3b8" />
    {ring(8, r * 0.45, x, y).map((p) => (
      <ellipse key={p.index} cx={p.x} cy={p.y} rx={r * 0.32} ry={r * 0.16} fill="#fbdc55" transform={`rotate(${p.turn} ${p.x} ${p.y})`} />
    ))}
  </g>
);

const drawings: Record<string, { field: string; draw: () => ReactNode }> = {
  biryani: {
    field: "#e5a62a",
    draw: () => (
      <Plate>
        <circle cx="100" cy="100" r="54" fill="#f2c451" />
        <Rice points={scatter(120, 52)} colors={["#fff4cf", "#f9dd85", "#f0b428", "#fff9e6", "#e98b1d"]} />
        <Meat points={[{ x: 80, y: 84, turn: 20, index: 0 }, { x: 118, y: 82, turn: 100, index: 1 }, { x: 84, y: 122, turn: 150, index: 2 }]} />
        <ellipse cx="122" cy="118" rx="16" ry="20" fill="#fffdf5" transform="rotate(35 122 118)" />
        <circle cx="121" cy="119" r="8.5" fill="#f6a81c" />
        <Leaf x={96} y={104} turn={-20} />
        <Leaf x={106} y={60} turn={50} size={0.7} />
      </Plate>
    ),
  },
  khichuri: {
    field: "#c8482c",
    draw: () => (
      <Plate>
        <circle cx="100" cy="100" r="54" fill="#eebb2d" />
        <Rice points={scatter(95, 51, 3)} colors={["#f8d560", "#e3a51a", "#fbe08a"]} />
        {scatter(14, 48, 9).map((p) => <circle key={p.index} cx={p.x} cy={p.y} r="3" fill="#c9821a" />)}
        <path d="M100 100 152 112A54 54 0 0 1 62 139z" fill="#7a3516" />
        <Meat points={[{ x: 104, y: 122, turn: 10, index: 0 }, { x: 128, y: 120, turn: 80, index: 1 }, { x: 88, y: 134, turn: 140, index: 2 }]} dark="#582509" />
        <Chilli x={74} y={74} turn={-15} />
        <Leaf x={112} y={72} turn={20} />
      </Plate>
    ),
  },
  thali: {
    field: "#2f7d4f",
    draw: () => (
      <>
        <Shadow />
        <circle cx="100" cy="100" r="78" fill="#cfd6d8" />
        <circle cx="100" cy="100" r="71" fill="#e8edee" />
        <circle cx="86" cy="116" r="33" fill="#fff" />
        <Rice points={scatter(44, 30, 2, 86, 116)} colors={["#fff", "#efece2", "#e2ddcf"]} />
        <circle cx="70" cy="62" r="20" fill="#aeb8bb" /><circle cx="70" cy="62" r="17" fill="#efb52a" />
        <circle cx="70" cy="62" r="5" fill="#f9d877" /><Leaf x={66} y={64} size={0.5} />
        <circle cx="116" cy="54" r="20" fill="#aeb8bb" /><circle cx="116" cy="54" r="17" fill="#b5401c" />
        <Meat points={[{ x: 116, y: 54, turn: 30, index: 0 }]} dark="#7d290d" light="#d4693c" />
        <circle cx="146" cy="88" r="17" fill="#7b9a3a" /><circle cx="143" cy="85" r="9" fill="#96b550" />
        {[0, 1, 2].map((n) => (
          <g key={n}><circle cx={132 + n * 9} cy={134 - n * 9} r="10" fill="#4c9f38" /><circle cx={132 + n * 9} cy={134 - n * 9} r="8" fill="#dcefb8" /></g>
        ))}
        <circle cx="122" cy="150" r="9" fill="#d9402a" /><circle cx="122" cy="150" r="5" fill="#ef7a60" />
      </>
    ),
  },
  fish: {
    field: "#3b8fa3",
    draw: () => (
      <Plate>
        <circle cx="84" cy="88" r="32" fill="#fff" />
        <Rice points={scatter(46, 30, 5, 84, 88)} colors={["#fff", "#efece2", "#ded8c8"]} />
        <g transform="rotate(-24 112 116)">
          <path d="M62 116c16-26 62-28 84-4l16-13c-3 10-3 20 1 30l-17-11c-22 24-68 22-84-2z" fill="#b9782e" />
          <path d="M72 112c16-14 46-15 64-3" fill="none" stroke="#e0a654" strokeWidth="6" strokeLinecap="round" />
          {[88, 102, 116, 130].map((x) => <path key={x} d={`M${x} 104q-6 12 0 24`} fill="none" stroke="#7d4a14" strokeWidth="3" strokeLinecap="round" />)}
          <circle cx="74" cy="114" r="3" fill="#2a1605" />
        </g>
        {ring(5, 9, 128, 72).map((p) => <circle key={p.index} cx={p.x} cy={p.y} r="7" fill="none" stroke="#b0417a" strokeWidth="2.5" />)}
        <Chilli x={66} y={136} turn={12} />
      </Plate>
    ),
  },
  paratha: {
    field: "#d9772b",
    draw: () => (
      <Plate>
        {[{ x: 88, y: 92, r: 42 }, { x: 108, y: 106, r: 42 }].map((p) => (
          <g key={p.x}>
            <circle cx={p.x + 2} cy={p.y + 3} r={p.r} fill="#000" opacity=".12" />
            <circle cx={p.x} cy={p.y} r={p.r} fill="#e9bd74" />
            {[33, 24, 15].map((r) => <circle key={r} cx={p.x} cy={p.y} r={r} fill="none" stroke="#d39c4b" strokeWidth="2" />)}
            {scatter(9, 34, p.x, p.x, p.y).map((s) => <ellipse key={s.index} cx={s.x} cy={s.y} rx="6" ry="3.5" fill="#a9641f" opacity=".75" transform={`rotate(${s.turn} ${s.x} ${s.y})`} />)}
          </g>
        ))}
        <FriedEgg x={118} y={112} size={1.05} />
        <Leaf x={70} y={128} turn={-10} />
      </Plate>
    ),
  },
  singara: {
    field: "#2f7d4f",
    draw: () => (
      <Plate color="#f7f3ea">
        {[{ x: 78, y: 86, t: -14 }, { x: 122, y: 84, t: 22 }, { x: 96, y: 126, t: 178 }].map((p) => (
          <g key={p.x} transform={`translate(${p.x} ${p.y}) rotate(${p.t})`}>
            <path d="M3-23c4 0 28 34 26 40S-23 25-25 19-1-23 3-23z" fill="#000" opacity=".12" />
            <path d="M0-26c4 0 28 34 26 40s-50 8-52 2S-4-26 0-26z" fill="#dc9a3c" />
            <path d="M0-26c4 0 28 34 26 40L2 4z" fill="#b8741f" />
            <path d="M-24 12c14 5 34 5 48 0" fill="none" stroke="#f3c477" strokeWidth="3" strokeLinecap="round" />
          </g>
        ))}
        <circle cx="140" cy="126" r="17" fill="#fff" /><circle cx="140" cy="126" r="13.5" fill="#c33019" /><circle cx="136" cy="122" r="3.5" fill="#e9705b" />
      </Plate>
    ),
  },
  noodles: {
    field: "#b9331f",
    draw: () => (
      <Bowl outside="#20262b" inside="#c98524">
        {scatter(26, 46, 4).map((p) => (
          <path key={p.index} d={`M${p.x - 20} ${p.y}c8-12 18 10 26-1s10-6 14 1`} fill="none"
            stroke={pick(["#f3c25d", "#e2a336", "#f9d98c"], p.index)} strokeWidth="4.2" strokeLinecap="round" transform={`rotate(${p.turn} ${p.x} ${p.y})`} />
        ))}
        {scatter(9, 44, 2).map((p) => <rect key={p.index} x={p.x - 9} y={p.y - 2.5} width="18" height="5" rx="2" fill="#ef6c1f" transform={`rotate(${p.turn} ${p.x} ${p.y})`} />)}
        {scatter(11, 48, 7).map((p) => <circle key={p.index} cx={p.x} cy={p.y} r="3.8" fill="none" stroke="#4c9f38" strokeWidth="2.6" />)}
        <Meat points={[{ x: 82, y: 86, turn: 30, index: 0 }, { x: 120, y: 112, turn: 110, index: 1 }]} dark="#b06a3a" light="#d79a68" />
        <g stroke="#e7c9a0" strokeWidth="5" strokeLinecap="round"><path d="M118 92 184 26" /><path d="M128 100 194 38" /></g>
      </Bowl>
    ),
  },
  "fried-rice": {
    field: "#e5a62a",
    draw: () => (
      <Bowl outside="#1f5f78" inside="#efdba4">
        <Rice points={scatter(120, 58, 6)} colors={["#fff6dc", "#f4dfa3", "#e8c778"]} />
        {scatter(16, 52, 3).map((p) => <circle key={p.index} cx={p.x} cy={p.y} r="4.4" fill="#5da53f" />)}
        {scatter(13, 50, 8).map((p) => <rect key={p.index} x={p.x - 4} y={p.y - 4} width="8" height="8" rx="1.5" fill="#ee7422" transform={`rotate(${p.turn} ${p.x} ${p.y})`} />)}
        <FriedEgg x={102} y={100} size={1.1} />
      </Bowl>
    ),
  },
  soup: {
    field: "#3b8fa3",
    draw: () => (
      <Bowl outside="#fffdf8" inside="#e2702a">
        <path d="M50 92c18-20 40 12 58-4s30-8 42 4" fill="none" stroke="#f2a15e" strokeWidth="8" strokeLinecap="round" />
        <path d="M58 126c18-10 38 10 62-2" fill="none" stroke="#f2a15e" strokeWidth="6" strokeLinecap="round" />
        {[{ x: 82, y: 78, t: 0 }, { x: 124, y: 104, t: 120 }].map((p) => (
          <g key={p.x} transform={`translate(${p.x} ${p.y}) rotate(${p.t})`} fill="none" strokeLinecap="round">
            <path d="M-14 6C-14-14 12-16 15 2" stroke="#f7b39b" strokeWidth="12" /><path d="M-13-1l5 2M-6-9l3 5M4-9l0 5" stroke="#e0745a" strokeWidth="2.5" />
          </g>
        ))}
        {[{ x: 78, y: 120 }, { x: 110, y: 136 }, { x: 118, y: 72 }].map((p) => (
          <g key={p.x}><path d={`M${p.x - 13} ${p.y}a13 11 0 0 1 26 0z`} fill="#f1dfc4" /><rect x={p.x - 4} y={p.y} width="8" height="9" rx="3" fill="#d9bf98" /></g>
        ))}
        <Leaf x={92} y={104} turn={-30} size={0.9} /><Chilli x={128} y={124} turn={-40} />
      </Bowl>
    ),
  },
  wonton: {
    field: "#c8482c",
    draw: () => (
      <Plate color="#fbf7ee">
        {ring(6, 37).map((p) => (
          <g key={p.index} transform={`translate(${p.x} ${p.y}) rotate(${p.turn + 90})`}>
            <path d="M0-20c5 8 16 10 21 18-6 5-10 14-21 17-11-3-15-12-21-17 5-8 16-10 21-18z" fill="#e0a244" />
            <path d="M0-20c2 12 2 24 0 37" stroke="#b87820" strokeWidth="3" fill="none" /><circle r="8" cy="1" fill="#eebc6c" />
          </g>
        ))}
        <circle cx="100" cy="100" r="15" fill="#fff" /><circle cx="100" cy="100" r="12" fill="#a8210f" /><circle cx="97" cy="97" r="3" fill="#e9705b" />
      </Plate>
    ),
  },
  burger: {
    field: "#f0b323",
    draw: () => (
      <>
        <Shadow r={70} />
        <path d={`M${ring(14, 73).map((p) => `${p.x} ${p.y}`).join("L")}z`} fill="#6cb03f" stroke="#6cb03f" strokeWidth="10" strokeLinejoin="round" />
        <path d="m100 26 74 74-74 74-74-74z" fill="#ffc638" />
        <circle cx="100" cy="100" r="63" fill="#9b4d18" />
        <circle cx="100" cy="98" r="61" fill="#dd9440" />
        <circle cx="94" cy="90" r="46" fill="#e9aa5c" />
        <circle cx="86" cy="80" r="24" fill="#f2be7c" />
        {scatter(26, 48, 5).map((p) => <ellipse key={p.index} cx={p.x} cy={p.y} rx="4.2" ry="2.3" fill="#fff3d6" transform={`rotate(${p.turn} ${p.x} ${p.y})`} />)}
      </>
    ),
  },
  fries: {
    field: "#3b8fa3",
    draw: () => (
      <>
        <rect x="42" y="50" width="128" height="114" rx="14" fill="#000" opacity=".16" />
        <rect x="36" y="42" width="128" height="114" rx="14" fill="#c62a1b" />
        <rect x="44" y="50" width="112" height="98" rx="8" fill="#8f1a10" />
        {Array.from({ length: 34 }, (_, n) => {
          const x = 58 + ((n * 37) % 84), y = 62 + ((n * 23) % 72), turn = ((n * 47) % 150) - 75;
          return <g key={n} transform={`translate(${x} ${y}) rotate(${turn})`}><rect x="-26" y="-4" width="52" height="8" rx="2" fill={pick(["#f7c747", "#efb02b", "#fbd976"], n)} /><rect x="-26" y="2" width="52" height="2" fill="#cf8c16" opacity=".7" /></g>;
        })}
        <circle cx="138" cy="134" r="19" fill="#fff" /><circle cx="138" cy="134" r="15" fill="#c62a1b" /><path d="M130 130c4-5 10-5 14-1" stroke="#ee7d6e" strokeWidth="3" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  pizza: {
    field: "#2f7d4f",
    draw: () => (
      <>
        <Shadow />
        <circle cx="100" cy="100" r="78" fill="#c98438" /><circle cx="100" cy="100" r="74" fill="#e2a557" />
        <circle cx="100" cy="100" r="63" fill="#c5361d" /><circle cx="100" cy="100" r="60" fill="#f8cd55" />
        {scatter(14, 52, 11).map((p) => <circle key={p.index} cx={p.x} cy={p.y} r={6 + (p.index % 4)} fill="#fde08c" />)}
        {[...ring(6, 40, 100, 100, 14), { x: 100, y: 100, turn: 0, index: 9 }].map((p) => (
          <g key={p.index}><circle cx={p.x} cy={p.y} r="12" fill="#a82513" /><circle cx={p.x} cy={p.y} r="9.5" fill="#cf4229" /><circle cx={p.x - 3} cy={p.y - 3} r="2" fill="#e98873" /><circle cx={p.x + 3} cy={p.y + 2} r="1.8" fill="#e98873" /></g>
        ))}
        {ring(5, 22, 100, 100, 40).map((p) => <circle key={p.index} cx={p.x} cy={p.y} r="4.5" fill="none" stroke="#23272a" strokeWidth="3.4" />)}
        <Leaf x={112} y={70} turn={10} size={0.8} /><Leaf x={64} y={120} turn={-40} size={0.8} />
        <g stroke="#a86a24" strokeWidth="2" opacity=".6"><path d="M100 22v156M32 61l136 78M168 61 32 139" /></g>
      </>
    ),
  },
  roll: {
    field: "#d9772b",
    draw: () => (
      <Plate color="#f7f3ea">
        {[-18, 22].map((offset) => (
          <g key={offset} transform={`rotate(-32 100 100) translate(0 ${offset})`}>
            <rect x="42" y="86" width="120" height="34" rx="17" fill="#000" opacity=".12" />
            <rect x="40" y="82" width="120" height="34" rx="17" fill="#e9bd74" />
            <path d="M54 90h84" stroke="#f6d8a4" strokeWidth="6" strokeLinecap="round" />
            {[62, 84, 106].map((x) => <ellipse key={x} cx={x} cy="104" rx="7" ry="3.6" fill="#a9641f" opacity=".7" />)}
            <rect x="40" y="82" width="46" height="34" rx="12" fill="#fff" /><path d="M54 82v34M68 82v34" stroke="#d9402a" strokeWidth="4" />
            <circle cx="150" cy="99" r="16" fill="#f3d199" /><circle cx="150" cy="99" r="11" fill="#7a3516" /><circle cx="147" cy="95" r="4" fill="#6cb03f" /><circle cx="154" cy="102" r="3.5" fill="#d9402a" /><circle cx="152" cy="94" r="2.5" fill="#fff" />
          </g>
        ))}
      </Plate>
    ),
  },
  tea: {
    field: "#f0b323",
    draw: () => (
      <Plate color="#fffdf8" rim="#d9cfb8">
        <path d="M140 84c22-8 32 6 26 18s-20 14-30 8" fill="none" stroke="#e8e1d0" strokeWidth="11" />
        <circle cx="100" cy="102" r="46" fill="#000" opacity=".14" />
        <circle cx="98" cy="98" r="46" fill="#fff" /><circle cx="98" cy="98" r="39" fill="#b8763a" /><circle cx="98" cy="99" r="36" fill="#cb8b4c" />
        {scatter(13, 30, 4, 98, 99).map((p) => <circle key={p.index} cx={p.x} cy={p.y} r={2 + (p.index % 3)} fill="#e6b680" />)}
        <path d="M70 86a32 32 0 0 1 22-20" fill="none" stroke="#e9c094" strokeWidth="5" strokeLinecap="round" />
        <g transform="rotate(38 60 146)"><rect x="42" y="138" width="38" height="16" rx="4" fill="#e3ad62" /><path d="M50 146h22" stroke="#b97a2c" strokeWidth="2.5" strokeDasharray="2 4" /></g>
      </Plate>
    ),
  },
  coffee: {
    field: "#c8482c",
    draw: () => (
      <Glass liquid="#9a6236" light="#d9ac82">
        <circle cx="100" cy="100" r="42" fill="#c08a5c" />
        <path d="M100 66c26 0 34 22 26 40s-36 22-46 4 6-30 20-24 8 22-2 18" fill="none" stroke="#fff4e2" strokeWidth="9" strokeLinecap="round" />
        {scatter(12, 34, 2).map((p) => <circle key={p.index} cx={p.x} cy={p.y} r="1.8" fill="#4a2810" />)}
        <path d="M116 84 176 30" stroke="#1f5f78" strokeWidth="9" strokeLinecap="round" /><path d="M116 84 176 30" stroke="#fff" strokeWidth="3" strokeDasharray="8 8" />
      </Glass>
    ),
  },
  lemonade: {
    field: "#2f7d4f",
    draw: () => (
      <Glass liquid="#e6ee9c" light="#fbffd9">
        <Ice points={[{ x: 84, y: 82, turn: 20, index: 0 }, { x: 118, y: 90, turn: 55, index: 1 }, { x: 92, y: 122, turn: 75, index: 2 }]} />
        <LemonSlice x={116} y={118} r={21} />
        <Leaf x={82} y={96} turn={-40} size={1.1} /><Leaf x={84} y={100} turn={30} size={1.1} /><Leaf x={82} y={98} turn={150} size={0.9} />
        <path d="M80 82 28 26" stroke="#fff" strokeWidth="9" strokeLinecap="round" /><path d="M80 82 28 26" stroke="#d9402a" strokeWidth="9" strokeDasharray="9 9" />
      </Glass>
    ),
  },
  lassi: {
    field: "#1f5f78",
    draw: () => (
      <Glass liquid="#f8b52e" light="#fddc8f">
        <path d="M70 108c10-34 50-34 56-6s-36 32-40 10 26-20 24-4" fill="none" stroke="#ffe7ad" strokeWidth="8" strokeLinecap="round" />
        {scatter(7, 34, 5).map((p) => <rect key={p.index} x={p.x - 5} y={p.y - 5} width="10" height="10" rx="2.5" fill="#ee8a17" transform={`rotate(${p.turn} ${p.x} ${p.y})`} />)}
        {scatter(9, 38, 8).map((p) => <ellipse key={p.index} cx={p.x} cy={p.y} rx="3.5" ry="1.8" fill="#6f9d3a" transform={`rotate(${p.turn} ${p.x} ${p.y})`} />)}
      </Glass>
    ),
  },
  doi: {
    field: "#3b8fa3",
    draw: () => (
      <>
        <Shadow r={66} />
        <circle cx="100" cy="100" r="66" fill="#a64a22" /><circle cx="100" cy="100" r="60" fill="#c9673a" /><circle cx="100" cy="102" r="51" fill="#8b3a18" />
        <circle cx="100" cy="103" r="48" fill="#f2d3a4" />
        <path d="M66 88a40 40 0 0 1 34-24" fill="none" stroke="#fbe9cc" strokeWidth="7" strokeLinecap="round" />
        {scatter(8, 34, 6).map((p) => <ellipse key={p.index} cx={p.x} cy={p.y} rx="8" ry="4.5" fill="#d9a566" transform={`rotate(${p.turn} ${p.x} ${p.y})`} />)}
        <g transform="rotate(-42 124 78)"><ellipse cx="112" cy="78" rx="17" ry="12" fill="#e0c08a" /><ellipse cx="111" cy="77" rx="12" ry="8" fill="#f7e6c8" /><rect x="126" y="74.5" width="62" height="7" rx="3.5" fill="#e0c08a" /></g>
      </>
    ),
  },
  roshogolla: {
    field: "#b9331f",
    draw: () => (
      <Bowl outside="#d6dcde" inside="#f3dc9a">
        <path d="M56 86a48 48 0 0 1 34-30" fill="none" stroke="#fff3cd" strokeWidth="6" strokeLinecap="round" />
        {[{ x: 80, y: 92 }, { x: 120, y: 90 }, { x: 100, y: 126 }].map((p) => (
          <g key={p.x}><circle cx={p.x + 2} cy={p.y + 4} r="21" fill="#caa64e" opacity=".55" /><circle cx={p.x} cy={p.y} r="21" fill="#f3efe4" /><circle cx={p.x - 3} cy={p.y - 3} r="16.5" fill="#fffefa" /><circle cx={p.x - 7} cy={p.y - 8} r="4" fill="#fff" /></g>
        ))}
        {scatter(8, 50, 3).map((p) => <ellipse key={p.index} cx={p.x} cy={p.y} rx="3.5" ry="1.7" fill="#6f9d3a" transform={`rotate(${p.turn} ${p.x} ${p.y})`} />)}
      </Bowl>
    ),
  },
  // For food without a photo or a drawing of its own.
  plate: {
    field: "#2f7d4f",
    draw: () => (
      <Plate>
        <g stroke="#8d9a92" strokeLinecap="round" strokeWidth="6" fill="none">
          <path d="M80 74v16a8 8 0 0 0 16 0V74M88 74v54" /><path d="M118 128V74c12 6 12 26 0 32" />
        </g>
      </Plate>
    ),
  },
};

export function DishArt({ name, className, withField = true }: { name: string | null; className?: string; withField?: boolean }) {
  const dish = drawings[name ?? "plate"] ?? drawings.plate!;
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true"
      style={withField ? { background: dish.field } : undefined}>
      {dish.draw()}
    </svg>
  );
}

