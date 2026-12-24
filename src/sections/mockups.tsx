import type { CSSProperties, ReactNode } from "react"

import type { ServiceId } from "@/config"

/*
 * Authored example work for each service, drawn in the site's three colours and written in English in both languages.
 * Every brand, number and product here is fictional; the note under the stage says so.
 * One 800 x 520 scene per service, so the pieces scale together at any width.
 */

/** One object on the stage: placed, tilted, and animated in. */
function Piece({ x, y, tilt = 0, delay = 0, children }: { x: number; y: number; tilt?: number; delay?: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`} style={{ filter: "drop-shadow(0 14px 18px rgb(23 23 26 / 0.2))" }}>
      <g className="dl-piece" style={{ "--from": `${tilt * -1.5}deg`, animationDelay: `${delay}ms` } as CSSProperties}>
        {children}
      </g>
    </g>
  )
}

/** A takeaway cup, 40 x 56, drawn from its top-left corner. */
function Cup({ x, y, s = 1, body, band }: { x: number; y: number; s?: number; body: string; band: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="0" y="0" width="40" height="8" rx="4" className={body} />
      <path d="M4 11h32l-4 41a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" className={body} />
      <path d="M5.4 25h29.2l-1.6 16H7z" className={band} />
    </g>
  )
}

function WebsiteScene() {
  const menu = [
    ["Milk Coffee", "Rp18k"],
    ["Palm Latte", "Rp20k"],
    ["Black Coffee", "Rp15k"],
  ]
  return (
    <>
      <Piece x={34} y={62} tilt={-2}>
        <rect width="580" height="410" rx="20" className="fill-paper" />
        {[24, 42, 60].map((cx) => <circle key={cx} cx={cx} cy="22" r="5" className="fill-ink" />)}
        <rect x="82" y="11" width="150" height="22" rx="11" className="fill-wash" />
        <text x="96" y="26.5" fontSize="12.5" className="fill-ink-soft">Terrace Coffee</text>
        <text x="24" y="76" fontSize="22" fontWeight="700" letterSpacing="-0.5">Terrace Coffee</text>
        <g fontSize="14" className="fill-ink-soft">
          <text x="392" y="75">Menu</text>
          <text x="450" y="75">Stores</text>
          <text x="520" y="75">Order</text>
        </g>
        <rect x="20" y="96" width="540" height="164" rx="16" className="fill-ink" />
        <text x="44" y="144" fontSize="32" fontWeight="400" letterSpacing="-1" className="fill-paper">Good coffee,</text>
        <text x="44" y="180" fontSize="32" fontWeight="700" letterSpacing="-1" className="fill-paper">at your door.</text>
        <rect x="44" y="202" width="158" height="36" rx="18" className="fill-sun" />
        <text x="123" y="225" fontSize="14" fontWeight="700" textAnchor="middle">Order now</text>
        <Cup x={432} y={114} s={2.3} body="fill-sun" band="fill-paper" />
        {menu.map(([name, price], i) => (
          <g key={name} transform={`translate(${20 + i * 184} 276)`}>
            <rect width="172" height="114" rx="14" className="fill-wash" />
            <Cup x={18} y={29} body="fill-ink" band={i === 1 ? "fill-sun" : "fill-paper"} />
            <text x="72" y="54" fontSize="14.5" fontWeight="700">{name}</text>
            <text x="72" y="74" fontSize="14" className="fill-ink-soft">{price}</text>
          </g>
        ))}
      </Piece>
      <Piece x={584} y={138} tilt={5} delay={90}>
        <rect width="180" height="340" rx="30" className="fill-ink" />
        <rect x="8" y="8" width="164" height="324" rx="23" className="fill-paper" />
        <rect x="62" y="17" width="56" height="9" rx="4.5" className="fill-ink" />
        <text x="24" y="57" fontSize="16" fontWeight="700" letterSpacing="-0.4">Terrace Coffee</text>
        <rect x="20" y="72" width="140" height="142" rx="16" className="fill-sun" />
        <Cup x={62} y={92} s={1.8} body="fill-ink" band="fill-paper" />
        <text x="24" y="240" fontSize="15" fontWeight="700">Palm Latte</text>
        <text x="24" y="259" fontSize="14" className="fill-ink-soft">Rp20k</text>
        <rect x="20" y="276" width="140" height="38" rx="19" className="fill-ink" />
        <text x="90" y="300" fontSize="14" fontWeight="700" textAnchor="middle" className="fill-paper">Order</text>
      </Piece>
    </>
  )
}

function GrafisScene() {
  return (
    <>
      <Piece x={36} y={84} tilt={-5}>
        <rect width="268" height="376" rx="14" className="fill-ink" />
        <text x="26" y="50" fontSize="14.5" fontWeight="700" className="fill-paper">Terrace Coffee, 25–28 June</text>
        <text x="24" y="116" fontSize="60" fontWeight="700" letterSpacing="-3" className="fill-paper">Payday</text>
        <text x="24" y="170" fontSize="60" fontWeight="400" letterSpacing="-3" className="fill-paper">Deal</text>
        <circle cx="104" cy="276" r="80" className="fill-sun" />
        <text x="104" y="286" fontSize="58" fontWeight="700" letterSpacing="-3" textAnchor="middle">20%</text>
        <text x="104" y="310" fontSize="15" fontWeight="700" textAnchor="middle">all drinks</text>
        <Cup x={200} y={276} s={1.3} body="fill-paper" band="fill-ink-soft" />
      </Piece>
      <Piece x={330} y={42} tilt={3} delay={80}>
        <rect width="220" height="152" rx="16" className="fill-paper" />
        <circle cx="58" cy="76" r="34" className="fill-ink" />
        <Cup x={44} y={57} s={0.7} body="fill-sun" band="fill-ink" />
        <text x="104" y="72" fontSize="26" fontWeight="700" letterSpacing="-1.2">Terrace</text>
        <text x="104" y="100" fontSize="26" fontWeight="400" letterSpacing="-1.2">Coffee</text>
      </Piece>
      <Piece x={318} y={252} tilt={-3} delay={150}>
        <circle cx="112" cy="112" r="112" className="fill-paper" />
        <circle cx="112" cy="112" r="99" fill="none" strokeWidth="2.5" className="stroke-ink" />
        <text x="112" y="92" fontSize="28" fontWeight="400" letterSpacing="-1.2" textAnchor="middle">Mama Rah</text>
        <text x="112" y="127" fontSize="28" fontWeight="700" letterSpacing="-1.4" textAnchor="middle">Chili Sauce</text>
        <rect x="58" y="146" width="108" height="26" rx="13" className="fill-ink" />
        <text x="112" y="163.5" fontSize="13" fontWeight="700" textAnchor="middle" className="fill-paper">Extra hot</text>
      </Piece>
      <Piece x={566} y={118} tilt={4} delay={210}>
        <rect width="204" height="258" rx="18" className="fill-paper" />
        <circle cx="29" cy="28" r="13" className="fill-ink" />
        <text x="50" y="33" fontSize="14.5" fontWeight="700">terracecoffee</text>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
          const fill = ["fill-ink", "fill-sun", "fill-wash", "fill-sun", "fill-wash", "fill-ink", "fill-wash", "fill-ink", "fill-sun"][i]
          return <rect key={i} x={12 + (i % 3) * 61} y={54 + Math.floor(i / 3) * 65} width="58" height="62" rx="6" className={fill} />
        })}
        <text x="41" y="92" fontSize="17" fontWeight="700" textAnchor="middle" className="fill-paper">20%</text>
        <Cup x={90} y={65} s={0.7} body="fill-ink" band="fill-paper" />
        <Cup x={28} y={130} s={0.7} body="fill-paper" band="fill-ink" />
        <path d="M144 96a19 19 0 0 1 38 0z" className="fill-ink" />
        <text x="102" y="149" fontSize="13" fontWeight="700" textAnchor="middle">Menu</text>
        <text x="102" y="164" fontSize="13" fontWeight="400" textAnchor="middle">board</text>
        <Cup x={150} y={130} s={0.7} body="fill-sun" band="fill-paper" />
        <text x="41" y="214" fontSize="13" fontWeight="400" textAnchor="middle">Open</text>
        <text x="41" y="229" fontSize="13" fontWeight="700" textAnchor="middle">7 am</text>
        <circle cx="102" cy="215" r="14" className="fill-sun" />
        <text x="163" y="221" fontSize="17" fontWeight="700" textAnchor="middle">TC</text>
      </Piece>
    </>
  )
}

function ProdukScene() {
  return (
    <>
      <Piece x={78} y={74} tilt={-4}>
        <path d="M10 0h250a8 8 0 0 1 8 8c-3 70-3 130 6 330a34 34 0 0 1-34 36H30a34 34 0 0 1-34-36C5 138 5 78 2 8a8 8 0 0 1 8-8z" className="fill-ink" />
        <path d="M3 34h264" strokeWidth="2" strokeDasharray="5 6" className="stroke-paper/45" />
        <circle cx="135" cy="17" r="7" className="fill-sun" />
        <text x="135" y="92" fontSize="22" fontWeight="400" textAnchor="middle" className="fill-paper">Tempeh</text>
        <text x="135" y="142" fontSize="56" fontWeight="700" letterSpacing="-2.6" textAnchor="middle" className="fill-paper">Chips</text>
        <rect x="28" y="164" width="214" height="136" rx="24" className="fill-sun" />
        {[[76, 208, -14], [134, 250, 8], [148, 200, 16], [198, 236, -20], [76, 264, 24]].map(([cx, cy, r]) => (
          <g key={r} transform={`translate(${cx} ${cy}) rotate(${r})`}>
            <path d="M-27-14C-16-30 14-30 25-18c8 9 3 17 5 25 1 12-14 20-29 19-17 0-31-4-31-17 0-8-3-13 3-23z" className="fill-paper" />
            {[[-16, -10, 4], [-4, -17, 3], [9, -11, 4.5], [19, -3, 3], [-19, 5, 3], [-6, 0, 4.5], [7, 6, 3.5], [-9, 14, 3.5], [17, 11, 4]].map(([bx, by, b]) => (
              <circle key={bx} cx={bx} cy={by} r={b} className="fill-ink" />
            ))}
          </g>
        ))}
        <text x="30" y="340" fontSize="17" fontWeight="700" className="fill-paper">Spicy</text>
        <text x="240" y="340" fontSize="17" textAnchor="end" className="fill-paper">150 g</text>
      </Piece>
      <Piece x={390} y={176} tilt={3} delay={90}>
        <path d="M0 22 24 0h172l-22 22z" className="fill-wash" />
        <path d="M174 22 196 0v254l-22 22z" className="fill-line" />
        <rect y="22" width="174" height="254" className="fill-paper" />
        <rect y="22" width="174" height="62" className="fill-ink" />
        <text x="18" y="61" fontSize="20" fontWeight="700" className="fill-paper">Mama Rah</text>
        <text x="18" y="124" fontSize="29" fontWeight="400" letterSpacing="-1">Peanut</text>
        <text x="18" y="155" fontSize="29" fontWeight="700" letterSpacing="-1">Crackers</text>
        {[[44, 206], [82, 222], [122, 204], [60, 246], [104, 250], [144, 240]].map(([cx, cy]) => (
          <ellipse key={cx} cx={cx} cy={cy} rx="15" ry="10" transform={`rotate(-24 ${cx} ${cy})`} className="fill-sun" />
        ))}
      </Piece>
      <Piece x={612} y={218} tilt={-2} delay={170}>
        <rect x="12" width="116" height="36" rx="8" className="fill-paper" />
        {[30, 48, 66, 84, 102].map((x) => <path key={x} d={`M${x + 4} 8v20`} strokeWidth="2.5" strokeLinecap="round" className="stroke-line" />)}
        <path d="M18 40h104c14 6 18 18 18 34v128a24 24 0 0 1-24 24H24a24 24 0 0 1-24-24V74c0-16 4-28 18-34z" className="fill-ink" />
        <rect y="86" width="140" height="96" className="fill-paper" />
        <text x="70" y="122" fontSize="20" fontWeight="400" letterSpacing="-0.8" textAnchor="middle">Mama Rah</text>
        <text x="70" y="147" fontSize="20" fontWeight="700" letterSpacing="-0.8" textAnchor="middle">Chili Sauce</text>
        <rect x="38" y="158" width="64" height="8" rx="4" className="fill-sun" />
      </Piece>
    </>
  )
}

function DataScene() {
  const rows = [
    ["1 Jun", "Tempeh Chips", "24", "288,000"],
    ["1 Jun", "Peanut Crackers", "15", "225,000"],
    ["2 Jun", "Tempeh Chips", "31", "372,000"],
    ["2 Jun", "Chili Sauce", "9", "198,000"],
    ["3 Jun", "Peanut Crackers", "18", "270,000"],
  ]
  const days = [288 + 225, 372 + 198, 270]
  const top: [string, number][] = [["Tempeh Chips", 55], ["Peanut Crackers", 33], ["Chili Sauce", 9]]
  return (
    <>
      <Piece x={34} y={78} tilt={-2}>
        <rect width="450" height="380" rx="20" className="fill-paper" />
        <text x="26" y="45" fontSize="22" fontWeight="700" letterSpacing="-0.5">June Sales</text>
        <rect x="300" y="24" width="126" height="30" rx="15" className="fill-sun" />
        <text x="363" y="44" fontSize="13.5" fontWeight="700" textAnchor="middle">Auto-filled</text>
        <g fontSize="14" className="fill-ink-soft">
          <text x="26" y="92">Date</text>
          <text x="92" y="92">Product</text>
          <text x="306" y="92" textAnchor="end">Qty</text>
          <text x="424" y="92" textAnchor="end">Total (Rp)</text>
        </g>
        {rows.map((r, i) => (
          <g key={i} transform={`translate(0 ${108 + i * 52})`} fontSize="16" style={{ fontVariantNumeric: "tabular-nums" }}>
            <path d="M26 0h398" className="stroke-line" />
            <text x="26" y="32" className="fill-ink-soft">{r[0]}</text>
            <text x="92" y="32" fontWeight="700">{r[1]}</text>
            <text x="306" y="32" textAnchor="end">{r[2]}</text>
            <text x="424" y="32" textAnchor="end" fontWeight="700">{r[3]}</text>
          </g>
        ))}
      </Piece>
      <Piece x={506} y={42} tilt={3} delay={90}>
        <rect width="250" height="232" rx="20" className="fill-ink" />
        <text x="24" y="42" fontSize="15" className="fill-paper">Recap, 1–3 June</text>
        <text x="24" y="80" fontSize="34" fontWeight="700" letterSpacing="-1.2" className="fill-paper">Rp1.35M</text>
        {days.map((v, i) => (
          <g key={i}>
            <rect x={24 + i * 70} y={190 - v * 0.15} width="62" height={v * 0.15} rx="6" className={i === 1 ? "fill-sun" : "fill-paper"} />
            <text x={55 + i * 70} y="211" fontSize="13" textAnchor="middle" className="fill-paper">{`${i + 1} Jun`}</text>
          </g>
        ))}
      </Piece>
      <Piece x={498} y={302} tilt={-2} delay={170}>
        <rect width="266" height="184" rx="20" className="fill-paper" />
        <text x="22" y="38" fontSize="17" fontWeight="700" letterSpacing="-0.3">Best sellers</text>
        {top.map(([name, n], i) => (
          <g key={name} transform={`translate(22 ${54 + i * 41})`}>
            <text y="13" fontSize="14">{name}</text>
            <text x="222" y="13" fontSize="14" fontWeight="700" textAnchor="end">{n}</text>
            <rect y="20" width="222" height="8" rx="4" className="fill-wash" />
            <rect y="20" width={(222 * n) / 55} height="8" rx="4" className="fill-ink" />
          </g>
        ))}
      </Piece>
    </>
  )
}

/** One frame of the coffee film: morning sun over the hills, seen from the terrace. */
function Shot({ kind }: { kind: "wide" | "cup" | "door" }) {
  if (kind === "wide")
    return (
      <>
        <rect width="160" height="90" className="fill-sun" />
        <circle cx="112" cy="40" r="17" className="fill-paper" />
        <path d="M0 62 34 40l24 18 30-24 34 28 38-16v44H0z" className="fill-ink-soft" />
        <path d="M0 74c40-10 110-10 160 0v16H0z" className="fill-ink" />
        <Cup x={26} y={50} s={0.5} body="fill-paper" band="fill-sun" />
      </>
    )
  if (kind === "cup")
    return (
      <>
        <rect width="160" height="90" className="fill-ink" />
        <circle cx="80" cy="50" r="36" className="fill-sun" />
        <Cup x={56} y={16} s={1.2} body="fill-paper" band="fill-ink" />
        <rect y="82" width="160" height="8" className="fill-ink-soft" />
      </>
    )
  return (
    <>
      <rect width="160" height="90" className="fill-line" />
      <rect x="54" y="12" width="52" height="78" rx="3" className="fill-ink" />
      <rect x="61" y="19" width="38" height="38" rx="2" className="fill-sun" />
      <circle cx="98" cy="66" r="3" className="fill-paper" />
      <path d="M44 0h72l8 14H36z" className="fill-ink-soft" />
    </>
  )
}

function FilmScene() {
  return (
    <>
      <Piece x={36} y={58} tilt={-2}>
        <rect width="500" height="344" rx="20" className="fill-ink" />
        <svg x="16" y="36" width="468" height="222.3" viewBox="0 7 160 76">
          <Shot kind="wide" />
        </svg>
        <text x="34" y="80" fontSize="42" fontWeight="700" letterSpacing="-1.8">First Cup</text>
        <text x="36" y="104" fontSize="15">A Terrace Coffee short film</text>
        <path d="M26 300v22l18-11z" className="fill-paper" />
        <rect x="60" y="308" width="338" height="6" rx="3" className="fill-ink-soft" />
        <rect x="60" y="308" width="122" height="6" rx="3" className="fill-sun" />
        <circle cx="182" cy="311" r="8" className="fill-sun" />
        <text x="478" y="316" fontSize="14" textAnchor="end" className="fill-paper" style={{ fontVariantNumeric: "tabular-nums" }}>0:16 / 0:45</text>
      </Piece>
      <Piece x={562} y={40} tilt={3} delay={90}>
        <rect width="202" height="410" rx="18" className="fill-paper" />
        <text x="18" y="36" fontSize="17" fontWeight="700" letterSpacing="-0.3">Storyboard</text>
        {(["wide", "door", "cup"] as const).map((kind, i) => (
          <g key={kind} transform={`translate(18 ${52 + i * 118})`}>
            <svg width="166" height="84" viewBox="0 0 160 81" preserveAspectRatio="xMidYMid slice">
              <Shot kind={kind} />
            </svg>
            <text y="102" fontSize="13.5" fontWeight="700">{["Sunrise", "Doors open", "First cup"][i]}</text>
            <text x="166" y="102" fontSize="13.5" textAnchor="end" className="fill-ink-soft">{["0:00", "0:12", "0:31"][i]}</text>
          </g>
        ))}
      </Piece>
      <Piece x={250} y={354} tilt={-4} delay={170}>
        <rect width="292" height="130" rx="16" className="fill-paper" />
        <text x="22" y="36" fontSize="15" fontWeight="700">Scene 3, terrace, morning</text>
        <text x="22" y="64" fontSize="14.5" className="fill-ink-soft">Steam rises from the first cup.</text>
        <text x="22" y="85" fontSize="14.5" className="fill-ink-soft">The street wakes up behind it.</text>
        <text x="22" y="110" fontSize="14.5" fontWeight="700">Slow push in, 6 seconds</text>
      </Piece>
    </>
  )
}

/** Nara, a made-up virtual creator, 100 x 132 from the top-left corner. The same face in every picture. */
function Nara({ x, y, s = 1, top = "fill-sun", look = 0, mood = "smile" }: { x: number; y: number; s?: number; top?: string; look?: number; mood?: "smile" | "calm" | "laugh" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M50 6C24 6 15 26 15 48v30c0 7 4 10 11 10h48c7 0 11-3 11-10V48C85 26 76 6 50 6z" className="fill-ink" />
      <path d="M6 132c0-24 17-35 44-35s44 11 44 35z" className={top} />
      <path d="M41 72h18v22c0 6-4 10-9 10s-9-4-9-10z" className="fill-paper" />
      <path d="M41 82c5 4 13 4 18 0v6c-5 4-13 4-18 0z" className="fill-line" />
      <path d="M28 46c0-16 9-25 22-25s22 9 22 25v9c0 16-10 27-22 27S28 71 28 55z" className="fill-paper" />
      <path d="M25 54C24 30 34 16 50 16s26 14 25 38c-3-9-6-14-10-18-10 5-26 5-31 2-4 4-7 9-9 16z" className="fill-ink" />
      <g transform={`translate(${look} 0)`}>
        {mood === "laugh" ? (
          <path d="M37 55q4-4 8 0M55 55q4-4 8 0" fill="none" strokeWidth="2" strokeLinecap="round" className="stroke-ink" />
        ) : (
          <>
            <ellipse cx="41" cy="54" rx="2.5" ry="3.2" className="fill-ink" />
            <ellipse cx="59" cy="54" rx="2.5" ry="3.2" className="fill-ink" />
          </>
        )}
        {mood === "laugh" ? (
          <path d="M42 65h16c0 6-4 9-8 9s-8-3-8-9z" className="fill-ink" />
        ) : (
          <path d={mood === "smile" ? "M43 67q7 6 14 0" : "M45 69h10"} fill="none" strokeWidth="2" strokeLinecap="round" className="stroke-ink" />
        )}
      </g>
      <circle cx="26" cy="68" r="3.4" className="fill-sun" />
      <circle cx="74" cy="68" r="3.4" className="fill-sun" />
    </g>
  )
}

function InfluencerScene() {
  return (
    <>
      <Piece x={28} y={50} tilt={-3}>
        <rect width="300" height="410" rx="18" className="fill-paper" />
        <svg x="14" y="14" width="272" height="320" viewBox="0 0 272 320">
          <rect width="272" height="320" rx="8" className="fill-line" />
          <circle cx="136" cy="150" r="112" className="fill-paper" />
          <Nara x={26} y={32} s={2.2} />
          <Cup x={14} y={236} s={1.25} body="fill-ink" band="fill-paper" />
        </svg>
        <text x="18" y="366" fontSize="22" fontWeight="700" letterSpacing="-0.6">Nara</text>
        <text x="18" y="389" fontSize="14.5" className="fill-ink-soft">Face of Terrace Coffee</text>
      </Piece>
      <Piece x={270} y={316} tilt={2} delay={90}>
        <rect width="286" height="182" rx="18" className="fill-ink" />
        <text x="20" y="34" fontSize="15" fontWeight="700" className="fill-paper">One face, every mood</text>
        {(["calm", "smile", "laugh"] as const).map((mood, i) => (
          <g key={mood}>
            <svg x={20 + i * 84} y="50" width="78" height="88" viewBox="0 0 78 88">
              <rect width="78" height="88" rx="8" className={i === 1 ? "fill-sun" : "fill-line"} />
              <Nara x={2} y={4} s={0.74} top={i === 1 ? "fill-paper" : "fill-sun"} look={[-3, 0, 2][i]} mood={mood} />
            </svg>
            <text x={59 + i * 84} y="161" fontSize="13" textAnchor="middle" className="fill-paper">{["Calm", "Warm", "Happy"][i]}</text>
          </g>
        ))}
      </Piece>
      <Piece x={590} y={48} tilt={4} delay={170}>
        <rect width="196" height="376" rx="30" className="fill-ink" />
        <rect x="8" y="8" width="180" height="360" rx="23" className="fill-paper" />
        <rect x="70" y="17" width="56" height="9" rx="4.5" className="fill-ink" />
        <svg x="22" y="42" width="52" height="52" viewBox="0 0 52 52">
          <circle cx="26" cy="26" r="26" className="fill-sun" />
          <Nara x={5} y={5} s={0.42} top="fill-ink" />
        </svg>
        <text x="84" y="64" fontSize="16" fontWeight="700" letterSpacing="-0.3">nara.brews</text>
        <text x="84" y="83" fontSize="13" className="fill-ink-soft">AI character</text>
        <rect x="20" y="108" width="156" height="32" rx="16" className="fill-ink" />
        <text x="98" y="129" fontSize="13.5" fontWeight="700" textAnchor="middle" className="fill-paper">Follow</text>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const fill = ["fill-sun", "fill-line", "fill-ink", "fill-line", "fill-sun", "fill-line"][i]
          return (
            <svg key={i} x={14 + (i % 2) * 86} y={154 + Math.floor(i / 2) * 68} width="82" height="64" viewBox="0 0 82 64">
              <rect width="82" height="64" rx="6" className={fill} />
              {i === 0 && <Nara x={14} y={3} s={0.54} top="fill-ink" />}
              {i === 1 && <Cup x={26} y={12} s={0.72} body="fill-ink" band="fill-sun" />}
              {i === 2 && <><text x="41" y="30" fontSize="14" fontWeight="700" textAnchor="middle" className="fill-paper">New</text><text x="41" y="47" fontSize="14" textAnchor="middle" className="fill-paper">roast</text></>}
              {i === 3 && <Nara x={14} y={3} s={0.54} mood="laugh" look={2} />}
              {i === 4 && <Cup x={26} y={12} s={0.72} body="fill-paper" band="fill-ink" />}
              {i === 5 && <Nara x={14} y={3} s={0.54} top="fill-ink" mood="calm" look={-3} />}
            </svg>
          )
        })}
      </Piece>
    </>
  )
}

const SCENES: Record<ServiceId, () => ReactNode> = {
  website: WebsiteScene,
  grafis: GrafisScene,
  produk: ProdukScene,
  data: DataScene,
  film: FilmScene,
  influencer: InfluencerScene,
}

export function ServiceMockup({ id, label }: { id: ServiceId; label: string }) {
  const Scene = SCENES[id]
  return (
    <svg viewBox="0 0 800 520" role="img" aria-label={label} className="block w-[122%] max-w-none fill-ink sm:w-full">
      <Scene />
    </svg>
  )
}
