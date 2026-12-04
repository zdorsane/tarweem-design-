import { useId } from "react";
import type { Project } from "@/lib/content";

/**
 * Original mockup scenes (pure SVG) used for concept slots until real project
 * imagery is supplied. Each shows a deliverable "in context" — stationery,
 * screens, packaging — in the Takween palette. No third-party work is used.
 */
const C = {
  teal: "#13adb6",
  tealLight: "#6ad9e0",
  coral: "#ff6b57",
  coralLight: "#ffa391",
  sun: "#ffd166",
  navy: "#082029",
  navy2: "#0f2e3a",
  cream: "#faf7f1",
  sand: "#f3efe7",
  white: "#ffffff",
};

const Svg = ({ children, bg }: { children: React.ReactNode; bg: string }) => (
  <svg viewBox="0 0 800 600" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
    <rect width="800" height="600" fill={bg} />
    {children}
  </svg>
);

const Shadow = ({ id }: { id: string }) => (
  <defs>
    <filter id={id} x="-20%" y="-20%" width="140%" height="160%">
      <feDropShadow dx="0" dy="22" stdDeviation="22" floodColor="#04131a" floodOpacity="0.28" />
    </filter>
  </defs>
);

/** Abstract brand mark used inside mockups (no real brand). */
const Mark = ({ x, y, s = 1, a = C.teal, b = C.coral }: { x: number; y: number; s?: number; a?: string; b?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx="0" cy="0" r="26" fill={a} />
    <path d="M-26 0 A26 26 0 0 1 0 -26 L0 0 Z" fill={b} />
    <circle cx="0" cy="0" r="9" fill={C.white} />
  </g>
);

const FONT = "var(--font-open-sans), Arial, sans-serif";
const SCRIPT = "var(--font-kalam), cursive";

/** One tile of the logo board: an original mark for an invented brand. */
const LogoTile = ({ x, y, bg, name, ink, children }: { x: number; y: number; bg: string; name: string; ink: string; children: React.ReactNode }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width="216" height="180" rx="18" fill={bg} />
    <g transform="translate(108 72)">{children}</g>
    <text x="108" y="150" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" letterSpacing="4" fill={ink}>
      {name}
    </text>
  </g>
);

/** A tea box drawn in simple 3/4 perspective. */
const TeaBox = ({ x, color, flavour, pattern }: { x: number; color: string; flavour: string; pattern: "dots" | "leaves" | "waves" }) => (
  <g>
    <path d={`M${x} 200 l30 -26 h150 l-30 26 Z`} fill={C.white} />
    <path d={`M${x + 150} 200 l30 -26 v270 l-30 26 Z`} fill="#000" opacity=".18" />
    <path d={`M${x + 150} 200 l30 -26 v270 l-30 26 Z`} fill={color} opacity=".75" />
    <rect x={x} y="200" width="150" height="270" fill={color} />
    {pattern === "dots" &&
      Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={x + 22 + (i % 4) * 36} cy={222 + Math.floor(i / 4) * 30} r="7" fill={C.white} opacity=".35" />)}
    {pattern === "leaves" &&
      Array.from({ length: 6 }).map((_, i) => (
        <path key={i} d={`M${x + 25 + (i % 3) * 50} ${236 + Math.floor(i / 3) * 40} q14 -22 28 0 q-14 22 -28 0 Z`} fill={C.white} opacity=".4" />
      ))}
    {pattern === "waves" &&
      [0, 1, 2].map((i) => <path key={i} d={`M${x} ${230 + i * 26} q19 -12 38 0 t38 0 t38 0 t36 0`} stroke={C.white} strokeWidth="5" fill="none" opacity=".45" />)}
    <rect x={x + 16} y="320" width="118" height="110" rx="8" fill={C.cream} />
    <text x={x + 75} y="356" textAnchor="middle" fontFamily={FONT} fontSize="18" fontWeight="800" letterSpacing="3" fill={C.navy}>
      OLIVRA
    </text>
    <text x={x + 75} y="383" textAnchor="middle" fontFamily={SCRIPT} fontSize="20" fontWeight="700" fill={color}>
      {flavour}
    </text>
    <rect x={x + 45} y="400" width="60" height="6" rx="3" fill={C.navy} opacity=".3" />
  </g>
);

export function ProjectCover({ variant }: { variant: Project["cover"] }) {
  // Unique per instance: covers render in several places (some hidden), and a
  // duplicated filter id would resolve to a hidden copy and blank the artwork.
  const uid = `pc${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const f = `url(#${uid})`;
  switch (variant) {
    // Logo & Branding — a board of original marks for invented brands
    case "logos":
      return (
        <Svg bg={C.sand}>
          <Shadow id={uid} />
          <g filter={f}>
            <LogoTile x={60} y={100} bg={C.navy} name="SAHROU" ink={C.white}>
              <circle cx="0" cy="8" r="30" fill={C.sun} />
              <path d="M-56 30 q28 -26 56 -8 q28 18 56 -10 v26 h-112 Z" fill={C.coral} />
              <rect x="-58" y="40" width="116" height="10" fill={C.navy} />
            </LogoTile>
            <LogoTile x={292} y={100} bg={C.teal} name="MAWJA" ink={C.white}>
              {[0, 1, 2].map((i) => (
                <path key={i} d={`M-48 ${-22 + i * 20} q12 -14 24 0 t24 0 t24 0 t24 0`} stroke={C.white} strokeWidth="7" strokeLinecap="round" fill="none" />
              ))}
            </LogoTile>
            <LogoTile x={524} y={100} bg={C.white} name="OLIVRA" ink={C.navy}>
              <circle cx="0" cy="0" r="40" fill="none" stroke={C.teal} strokeWidth="5" />
              <path d="M-20 22 q-4 -40 34 -48 q4 40 -34 48 Z" fill={C.teal} />
              <path d="M-20 22 q14 -20 30 -40" stroke={C.white} strokeWidth="3" fill="none" />
              <circle cx="22" cy="18" r="8" fill={C.coral} />
            </LogoTile>
            <LogoTile x={60} y={312} bg={C.coral} name="KAHWATI" ink={C.navy}>
              <ellipse cx="0" cy="0" rx="28" ry="40" transform="rotate(25)" fill={C.navy} />
              <path d="M-10 -34 q22 34 0 68" transform="rotate(25)" stroke={C.coral} strokeWidth="5" fill="none" strokeLinecap="round" />
            </LogoTile>
            <LogoTile x={292} y={312} bg={C.sun} name="NOURA" ink={C.navy}>
              <rect x="-30" y="-30" width="60" height="60" fill={C.navy} />
              <rect x="-30" y="-30" width="60" height="60" fill={C.navy} transform="rotate(45)" />
              <circle cx="0" cy="0" r="16" fill={C.sun} />
            </LogoTile>
            <LogoTile x={524} y={312} bg={C.cream} name="FENKA" ink={C.navy}>
              <path d="M-42 -36 l22 22 h40 l22 -22 l-6 44 l-36 34 l-36 -34 Z" fill={C.coral} />
              <path d="M-20 -14 h40 l-20 48 Z" fill={C.white} />
              <circle cx="-14" cy="0" r="4" fill={C.navy} />
              <circle cx="14" cy="0" r="4" fill={C.navy} />
            </LogoTile>
          </g>
        </Svg>
      );

    // Packaging — tea box range
    case "tea":
      return (
        <Svg bg={C.tealLight}>
          <Shadow id={uid} />
          <circle cx="120" cy="90" r="150" fill={C.white} opacity=".3" />
          <rect x="0" y="470" width="800" height="130" fill={C.teal} />
          <g filter={f}>
            <TeaBox x={90} color={C.coral} flavour="Berry" pattern="dots" />
            <TeaBox x={300} color={C.navy} flavour="Mint" pattern="leaves" />
            <TeaBox x={510} color="#f5b83d" flavour="Citrus" pattern="waves" />
          </g>
          <g filter={f}>
            <path d="M690 420 h80 l-10 60 h-60 Z" fill={C.white} />
            <path d="M770 432 q26 6 0 30" stroke={C.white} strokeWidth="8" fill="none" />
            <ellipse cx="730" cy="420" rx="40" ry="8" fill="#c98a3a" />
          </g>
          {[0, 1].map((i) => (
            <path key={i} d={`M${718 + i * 22} 400 q-12 -20 0 -40 q12 -20 0 -40`} stroke={C.white} strokeWidth="5" strokeLinecap="round" fill="none" opacity=".8" />
          ))}
        </Svg>
      );

    // Print & Advertising — posters and a roll-up banner
    case "poster":
      return (
        <Svg bg={C.cream}>
          <Shadow id={uid} />
          <rect x="0" y="500" width="800" height="100" fill="#e8e4dc" />
          <g filter={f} transform="rotate(-3 220 280)">
            <rect x="90" y="70" width="260" height="370" fill={C.coral} />
            <text x="112" y="165" fontFamily={FONT} fontSize="50" fontWeight="800" letterSpacing="-1" fill={C.navy}>
              SUMMER
            </text>
            <text x="115" y="232" fontFamily={SCRIPT} fontSize="56" fontWeight="700" fill={C.white}>
              Sale
            </text>
            <circle cx="270" cy="340" r="58" fill={C.sun} />
            <text x="270" y="356" textAnchor="middle" fontFamily={FONT} fontSize="42" fontWeight="800" fill={C.navy}>
              -50%
            </text>
            <rect x="115" y="400" width="110" height="10" rx="5" fill={C.navy} opacity=".5" />
          </g>
          <g filter={f} transform="rotate(4 480 260)">
            <rect x="380" y="90" width="200" height="280" fill={C.navy} />
            <circle cx="480" cy="190" r="60" fill={C.teal} />
            <rect x="450" y="160" width="60" height="60" fill={C.coral} transform="rotate(45 480 190)" />
            <text x="480" y="300" textAnchor="middle" fontFamily={FONT} fontSize="34" fontWeight="800" letterSpacing="4" fill={C.white}>
              OPEN
            </text>
            <text x="480" y="335" textAnchor="middle" fontFamily={SCRIPT} fontSize="24" fontWeight="700" fill={C.sun}>
              soon
            </text>
          </g>
          <g filter={f}>
            <rect x="620" y="60" width="130" height="430" rx="4" fill={C.teal} />
            <rect x="640" y="90" width="90" height="90" rx="45" fill={C.sun} />
            <Mark x={685} y={135} s={0.9} a={C.navy} b={C.coral} />
            <rect x="640" y="210" width="90" height="14" rx="7" fill={C.white} />
            <rect x="640" y="234" width="64" height="10" rx="5" fill={C.white} opacity=".6" />
            <rect x="640" y="400" width="90" height="34" rx="17" fill={C.coral} />
            <rect x="605" y="490" width="160" height="16" rx="8" fill={C.navy2} />
          </g>
          <g filter={f} transform="rotate(-14 200 540)">
            <rect x="140" y="480" width="120" height="80" fill={C.white} />
            <rect x="152" y="492" width="60" height="10" rx="5" fill={C.coral} />
            <rect x="152" y="510" width="90" height="6" rx="3" fill="#d4d6d2" />
          </g>
        </Svg>
      );

    // Brand identity — stationery flat-lay
    case "orbit":
      return (
        <Svg bg={C.coral}>
          <Shadow id={uid} />
          <circle cx="680" cy="80" r="180" fill={C.coralLight} opacity=".5" />
          <g filter={f} transform="rotate(-12 300 330)">
            <rect x="120" y="180" width="360" height="460" rx="6" fill={C.cream} />
            <Mark x={190} y={250} s={0.9} />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <rect key={i} x="160" y={330 + i * 22} width={260 - (i % 3) * 50} height="8" rx="4" fill="#d4d6d2" />
            ))}
          </g>
          <g filter={f} transform="rotate(8 560 360)">
            <rect x="430" y="250" width="300" height="170" rx="10" fill={C.navy} />
            <Mark x={500} y={335} s={1.1} a={C.tealLight} b={C.sun} />
            <rect x="560" y="315" width="120" height="12" rx="6" fill={C.white} />
            <rect x="560" y="340" width="80" height="8" rx="4" fill={C.tealLight} />
          </g>
          <g filter={f} transform="rotate(-4 560 470)">
            <rect x="460" y="420" width="300" height="170" rx="10" fill={C.teal} />
            <rect x="490" y="540" width="140" height="10" rx="5" fill={C.white} opacity=".9" />
            <rect x="490" y="558" width="90" height="8" rx="4" fill={C.white} opacity=".6" />
          </g>
          <circle cx="110" cy="520" r="46" fill={C.sun} filter={f} />
        </Svg>
      );

    // Web & digital — browser + phone
    case "grid":
      return (
        <Svg bg={C.teal}>
          <Shadow id={uid} />
          <circle cx="120" cy="90" r="160" fill={C.tealLight} opacity=".45" />
          <g filter={f}>
            <rect x="80" y="110" width="520" height="360" rx="18" fill={C.white} />
            <path d="M80 128 a18 18 0 0 1 18 -18 h484 a18 18 0 0 1 18 18 v20 h-520 Z" fill={C.navy} />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={106 + i * 18} cy="129" r="5" fill={[C.coral, C.sun, C.tealLight][i]} />
            ))}
            <rect x="115" y="180" width="230" height="28" rx="8" fill={C.navy} />
            <rect x="115" y="218" width="190" height="28" rx="8" fill={C.navy} />
            <rect x="115" y="262" width="200" height="9" rx="4.5" fill="#d4d6d2" />
            <rect x="115" y="280" width="160" height="9" rx="4.5" fill="#d4d6d2" />
            <rect x="115" y="308" width="110" height="34" rx="17" fill={C.coral} />
            <rect x="370" y="172" width="200" height="180" rx="16" fill={C.sun} />
            <circle cx="470" cy="262" r="52" fill={C.coral} />
            <circle cx="470" cy="262" r="22" fill={C.cream} />
            {[0, 1, 2].map((i) => (
              <rect key={i} x={115 + i * 155} y="378" width="140" height="66" rx="12" fill={C.cream} />
            ))}
          </g>
          <g filter={f} transform="rotate(6 640 380)">
            <rect x="570" y="230" width="170" height="330" rx="28" fill={C.navy} />
            <rect x="582" y="244" width="146" height="302" rx="20" fill={C.cream} />
            <rect x="598" y="270" width="80" height="14" rx="7" fill={C.navy} />
            <rect x="598" y="298" width="114" height="110" rx="14" fill={C.coral} />
            <circle cx="655" cy="353" r="26" fill={C.sun} />
            <rect x="598" y="424" width="100" height="8" rx="4" fill="#d4d6d2" />
            <rect x="598" y="440" width="76" height="8" rx="4" fill="#d4d6d2" />
            <rect x="598" y="476" width="114" height="34" rx="17" fill={C.teal} />
          </g>
        </Svg>
      );

    // Packaging — bottle & box range
    case "stack":
      return (
        <Svg bg={C.sun}>
          <Shadow id={uid} />
          <circle cx="400" cy="640" r="330" fill="#ffdd85" />
          <rect x="0" y="520" width="800" height="80" fill="#f5b83d" />
          {[
            { x: 140, h: 300, body: C.navy, label: C.teal },
            { x: 310, h: 360, body: C.teal, label: C.cream },
            { x: 480, h: 300, body: C.coral, label: C.navy },
          ].map((b, i) => (
            <g key={i} filter={f}>
              <rect x={b.x + 30} y={520 - b.h - 40} width="60" height="44" rx="10" fill={C.navy2} />
              <rect x={b.x} y={520 - b.h} width="120" height={b.h} rx="30" fill={b.body} />
              <rect x={b.x + 16} y={520 - b.h * 0.6} width="88" height="110" rx="10" fill={b.label} />
              <Mark x={b.x + 60} y={520 - b.h * 0.6 + 42} s={0.62} a={i === 1 ? C.coral : C.teal} b={i === 1 ? C.sun : C.coral} />
              <rect x={b.x + 30} y={520 - b.h * 0.6 + 80} width="60" height="7" rx="3.5" fill={i === 1 ? C.navy : C.white} opacity=".7" />
            </g>
          ))}
          <g filter={f}>
            <rect x="630" y="380" width="130" height="140" rx="8" fill={C.cream} />
            <path d="M630 380 l30 -30 h130 l-30 30 Z" fill={C.white} />
            <path d="M760 380 l30 -30 v140 l-30 30 Z" fill="#e8e4dc" />
            <Mark x={695} y={450} s={0.7} />
          </g>
        </Svg>
      );

    // Packaging — stand-up pouch range
    case "pouch":
      return (
        <Svg bg={C.sand}>
          <Shadow id={uid} />
          <rect x="0" y="470" width="800" height="130" fill="#e8e4dc" />
          <circle cx="660" cy="110" r="120" fill={C.tealLight} opacity=".35" />
          {[
            { x: 110, tone: C.coral, accent: C.sun, rot: -6 },
            { x: 300, tone: C.navy, accent: C.teal, rot: 0 },
            { x: 490, tone: C.teal, accent: C.coral, rot: 6 },
          ].map((b, i) => (
            <g key={i} filter={f} transform={`rotate(${b.rot} ${b.x + 100} 470)`}>
              {/* pouch body with gusset curve */}
              <path d={`M${b.x} 150 h200 v300 q0 20 -20 22 h-160 q-20 -2 -20 -22 Z`} fill={C.white} />
              <rect x={b.x} y="150" width="200" height="22" fill="#ece8e0" />
              <path d={`M${b.x} 290 h200 v160 q0 20 -20 22 h-160 q-20 -2 -20 -22 Z`} fill={b.tone} />
              <circle cx={b.x + 100} cy="245" r="38" fill={b.accent} />
              <Mark x={b.x + 100} y={245} s={0.75} a={b.tone} b={b.accent === C.sun ? C.teal : C.sun} />
              <rect x={b.x + 40} y="330" width="120" height="14" rx="7" fill={i === 1 ? C.cream : C.white} />
              <rect x={b.x + 60} y="356" width="80" height="8" rx="4" fill={C.white} opacity=".6" />
              <circle cx={b.x + 70} cy="420" r="10" fill={b.accent} />
              <circle cx={b.x + 100} cy="420" r="10" fill={C.white} opacity=".7" />
              <circle cx={b.x + 130} cy="420" r="10" fill={b.accent} />
            </g>
          ))}
        </Svg>
      );

    // Editorial — open magazine spread
    case "type":
      return (
        <Svg bg={C.sand}>
          <Shadow id={uid} />
          <g filter={f} transform="rotate(-6 400 300)">
            <rect x="120" y="120" width="280" height="380" fill={C.white} />
            <rect x="400" y="120" width="280" height="380" fill={C.navy} />
            <rect x="396" y="120" width="8" height="380" fill="#000" opacity=".12" />
            <rect x="150" y="160" width="150" height="20" rx="4" fill={C.navy} />
            <rect x="150" y="188" width="110" height="20" rx="4" fill={C.navy} />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <rect key={i} x="150" y={232 + i * 16} width={210 - (i % 3) * 30} height="6" rx="3" fill="#d4d6d2" />
            ))}
            <rect x="150" y="370" width="220" height="100" rx="6" fill={C.teal} />
            <circle cx="320" cy="420" r="34" fill={C.sun} />
            <text x="430" y="290" fontFamily="Arial Black, Arial, sans-serif" fontSize="150" fontWeight="900" fill={C.coral}>
              24
            </text>
            <rect x="430" y="330" width="200" height="8" rx="4" fill={C.white} opacity=".35" />
            <rect x="430" y="348" width="160" height="8" rx="4" fill={C.white} opacity=".35" />
            <rect x="430" y="400" width="60" height="60" rx="30" fill={C.tealLight} />
            <rect x="505" y="400" width="60" height="60" rx="8" fill={C.sun} />
          </g>
          <circle cx="700" cy="90" r="40" fill={C.coral} opacity=".9" />
        </Svg>
      );

    // Social content — phone feed + floating posts
    case "wave":
      return (
        <Svg bg={C.navy}>
          <Shadow id={uid} />
          <circle cx="620" cy="120" r="200" fill={C.teal} opacity=".25" />
          <circle cx="160" cy="520" r="160" fill={C.coral} opacity=".22" />
          <g filter={f}>
            <rect x="300" y="60" width="200" height="420" rx="32" fill={C.navy2} />
            <rect x="313" y="74" width="174" height="392" rx="22" fill={C.cream} />
            <rect x="321" y="88" width="70" height="10" rx="5" fill={C.navy} />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <rect key={i} x={321 + (i % 2) * 82} y={110 + Math.floor(i / 2) * 110} width="76" height="100" rx="10" fill={[C.coral, C.teal, C.sun, C.navy, C.tealLight, C.coralLight][i]} />
            ))}
          </g>
          <g filter={f} transform="rotate(-10 180 250)">
            <rect x="90" y="150" width="190" height="210" rx="16" fill={C.sun} />
            <text x="115" y="250" fontFamily="Arial Black, Arial, sans-serif" fontSize="44" fontWeight="900" fill={C.navy}>
              NEW
            </text>
            <rect x="115" y="275" width="120" height="10" rx="5" fill={C.navy} opacity=".5" />
          </g>
          <g filter={f} transform="rotate(9 620 380)">
            <rect x="530" y="280" width="190" height="210" rx="16" fill={C.coral} />
            <Mark x={625} y={360} s={1.3} a={C.cream} b={C.navy} />
            <rect x="565" y="430" width="120" height="10" rx="5" fill={C.cream} opacity=".8" />
          </g>
        </Svg>
      );

    // Motion — animation frames on a film strip
    case "arc":
    default:
      return (
        <Svg bg={C.cream}>
          <Shadow id={uid} />
          <rect x="0" y="210" width="800" height="200" fill={C.navy} />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} filter={f}>
              <rect x={40 + i * 150} y="230" width="130" height="160" rx="14" fill={i === 2 ? C.teal : C.navy2} />
              <g transform={`translate(${105 + i * 150} 310) rotate(${i * 45}) scale(${0.6 + i * 0.12})`}>
                <circle r="26" fill={i === 2 ? C.cream : C.teal} />
                <path d="M-26 0 A26 26 0 0 1 0 -26 L0 0 Z" fill={C.coral} />
                <circle r="9" fill={i === 2 ? C.teal : C.cream} />
              </g>
            </g>
          ))}
          {Array.from({ length: 20 }).map((_, i) => (
            <rect key={`t${i}`} x={12 + i * 40} y="218" width="18" height="8" rx="2" fill={C.cream} opacity=".3" />
          ))}
          {Array.from({ length: 20 }).map((_, i) => (
            <rect key={`b${i}`} x={12 + i * 40} y="394" width="18" height="8" rx="2" fill={C.cream} opacity=".3" />
          ))}
          <path d="M120 140 C 260 60, 520 60, 680 140" stroke={C.coral} strokeWidth="5" fill="none" strokeDasharray="2 14" strokeLinecap="round" />
          <circle cx="680" cy="140" r="12" fill={C.coral} />
          <rect x="260" y="470" width="280" height="10" rx="5" fill="#e8e4dc" />
          <rect x="260" y="470" width="170" height="10" rx="5" fill={C.sun} />
          <circle cx="430" cy="475" r="14" fill={C.navy} />
        </Svg>
      );
  }
}
