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

const SCENES: Record<ServiceId, () => ReactNode> = {
  website: WebsiteScene,
  grafis: GrafisScene,
  produk: ProdukScene,
  data: DataScene,
}

export function ServiceMockup({ id, label }: { id: ServiceId; label: string }) {
  const Scene = SCENES[id]
  return (
    <svg viewBox="0 0 800 520" role="img" aria-label={label} className="block w-[122%] max-w-none fill-ink sm:w-full">
      <Scene />
    </svg>
  )
}
