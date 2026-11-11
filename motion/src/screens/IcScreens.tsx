// Dense, realistic recreations of IC screens, authored at 1280x800 app size.
// ALL data is illustrative (made-up products, brands, suppliers, ASINs) and each
// screen carries a small "Example data" tag. Wrap in <Browser> to display.
import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Download, Plus, Search, Upload } from 'lucide-react'; // ISC licence
import { C, FONT, MONO, GOLD_GRADIENT } from '../kit/tokens';

// ── shared bits ─────────────────────────────────────────────────────────────
const ExampleTag: React.FC<{ light?: boolean }> = ({ light }) => (
  <div
    style={{
      position: 'absolute',
      right: 16,
      bottom: 12,
      fontSize: 12,
      fontWeight: 700,
      letterSpacing: 1.5,
      color: light ? '#999' : '#666',
      border: `1px solid ${light ? '#ddd' : '#2a2a2a'}`,
      borderRadius: 99,
      padding: '3px 10px',
      background: light ? '#fff' : '#0d0d0d',
    }}
  >
    EXAMPLE DATA
  </div>
);

const Chip: React.FC<{ tone: 'green' | 'amber' | 'red' | 'gold' | 'grey'; children: React.ReactNode }> = ({ tone, children }) => {
  const map = {
    green: ['#0d4226', C.green],
    amber: ['#3a1f0c', C.amber],
    red: ['#3a0c0c', C.red],
    gold: ['#2e2610', C.gold],
    grey: ['#1e1e1e', '#999'],
  } as const;
  const [bg, fg] = map[tone];
  return (
    <span style={{ background: bg, color: fg, border: `1px solid ${fg}55`, borderRadius: 99, padding: '3px 10px', fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap' }}>
      {children}
    </span>
  );
};

const NAV = ['Dashboard', 'Leads', 'Profit Calculator', 'Inventory Tracker', 'Ungate Database', 'Product Finder', 'Catalogue Scanner', 'Profit Tracker'];

/** IC member-app shell: sidebar + top bar. */
const AppShell: React.FC<{ active: string; title: string; children: React.ReactNode; right?: React.ReactNode }> = ({
  active,
  title,
  children,
  right,
}) => (
  <div style={{ position: 'absolute', inset: 0, background: C.bg, color: C.t1, fontFamily: FONT, display: 'flex' }}>
    <div style={{ width: 236, background: '#0d0d0d', borderRight: `1px solid ${C.border}`, padding: '22px 14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 8px 22px' }}>
        <Img src={staticFile('logo.png')} style={{ width: 34, height: 34 }} />
        <div style={{ fontWeight: 900, fontSize: 15, lineHeight: 1.1 }}>
          Inner Circle
          <div style={{ color: C.gold, fontSize: 11, letterSpacing: 2 }}>MEMBER TOOLS</div>
        </div>
      </div>
      {NAV.map((n) => (
        <div
          key={n}
          style={{
            padding: '10px 12px',
            borderRadius: 10,
            fontSize: 15,
            fontWeight: n === active ? 800 : 500,
            color: n === active ? C.bg : '#9a9a9a',
            background: n === active ? GOLD_GRADIENT : 'transparent',
            marginBottom: 4,
          }}
        >
          {n}
        </div>
      ))}
    </div>
    <div style={{ flex: 1, padding: '24px 30px', position: 'relative', overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div style={{ fontSize: 26, fontWeight: 900, letterSpacing: -0.5 }}>{title}</div>
        {right}
      </div>
      {children}
    </div>
    <ExampleTag />
  </div>
);

const Panel: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: C.surface, border: `1px solid ${C.borderHi}`, borderRadius: 16, padding: 20, ...style }}>{children}</div>
);
const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1.5, color: C.t3, textTransform: 'uppercase', marginBottom: 8 }}>{children}</div>
);

/** Tiny line chart. */
const Spark: React.FC<{ pts: number[]; w: number; h: number; color?: string; draw?: number }> = ({ pts, w, h, color = C.gold, draw = 1 }) => {
  const max = Math.max(...pts);
  const min = Math.min(...pts);
  const d = pts
    .map((p, i) => `${i ? 'L' : 'M'}${(i / (pts.length - 1)) * w},${h - ((p - min) / (max - min || 1)) * (h - 6) - 3}`)
    .join(' ');
  return (
    <svg width={w} height={h} style={{ display: 'block' }}>
      <path d={d} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
    </svg>
  );
};

// ── Example leads (shared) ──────────────────────────────────────────────────
/**
 * Full UK FBA fee stack for the examples (non-VAT-registered seller, Oct 2026):
 * referral 15% · FBA fulfilment (example) · fuel & logistics surcharge 1.5% of FBA
 * (from 17 Apr 2026) · digital services fee 2% of referral+FBA+surcharge · VAT 20%
 * on all fees. Each line rounded to the penny; profit = sell − fees − buy.
 */
export const feeStack = (sellP: number, fbaP: number) => {
  const referral = Math.round(sellP * 0.15);
  const surcharge = Math.round(fbaP * 0.015);
  const dst = Math.round((referral + fbaP + surcharge) * 0.02);
  const vat = Math.round((referral + fbaP + surcharge + dst) * 0.2);
  return { referral, fba: fbaP, surcharge, dst, vat, total: referral + fbaP + surcharge + dst + vat };
};
const mkLead = (o: { title: string; asin: string; buyP: number; sellP: number; fbaP: number; rank: string; cat: string; store: string }) => {
  const f = feeStack(o.sellP, o.fbaP);
  const profitP = o.sellP - f.total - o.buyP;
  return { ...o, buy: o.buyP / 100, sell: o.sellP / 100, fees: f, profit: profitP / 100, roi: Math.round((profitP * 100) / o.buyP), margin: Math.round((profitP * 100) / o.sellP) };
};
// LED: 2999 − (450+365+5+16+167=1003) − 1345 = 651p → £6.51, 48% ROI, 22% margin
export const LEADS = [
  mkLead({ title: 'LED Fairy Lights, 200 bulbs', asin: 'B0EXAMPLE2', buyP: 1345, sellP: 2999, fbaP: 365, rank: '1,840', cat: 'Home & Kitchen', store: 'Northgate Home' }),
  mkLead({ title: 'Wooden Advent Calendar, refillable', asin: 'B0EXAMPLE3', buyP: 1200, sellP: 2499, fbaP: 340, rank: '3,215', cat: 'Toys & Games', store: 'Kestrel Toys' }),
  mkLead({ title: "Kids' Art Set, 150 pieces", asin: 'B0EXAMPLE4', buyP: 950, sellP: 1999, fbaP: 295, rank: '2,602', cat: 'Toys & Games', store: 'Marlow Crafts' }),
];
const gbp = (n: number) => '£' + n.toFixed(2);

const Bulb: React.FC<{ size: number }> = ({ size }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: 10,
      background: 'radial-gradient(circle at 50% 40%, #3a2a0c, #0c0a06 72%)',
      flexShrink: 0,
      position: 'relative',
      overflow: 'hidden',
    }}
  >
    {Array.from({ length: 7 }, (_, i) => (
      <span
        key={i}
        style={{
          position: 'absolute',
          left: `${12 + i * 12}%`,
          top: `${45 + Math.sin(i) * 12}%`,
          width: size * 0.09,
          height: size * 0.09,
          borderRadius: 99,
          background: C.goldLite,
          boxShadow: `0 0 ${size * 0.08}px ${C.goldLite}`,
        }}
      />
    ))}
  </div>
);
const ProductSwatch: React.FC<{ i: number; size: number }> = ({ i, size }) =>
  i === 0 ? (
    <Bulb size={size} />
  ) : (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 10,
        flexShrink: 0,
        background: i === 1 ? 'linear-gradient(150deg,#c8935a,#7a4f26)' : 'linear-gradient(150deg,#ffcf4a,#ff6f61 50%,#4ab0ff)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        fontWeight: 900,
        fontSize: size * 0.3,
      }}
    >
      {i === 1 ? '24' : '🎨'}
    </div>
  );

// ── 1. Leads in Discord ─────────────────────────────────────────────────────
export const LeadsDiscordScreen: React.FC = () => (
  <div style={{ position: 'absolute', inset: 0, display: 'flex', fontFamily: FONT, background: C.discordBg, color: C.discordText }}>
    <div style={{ width: 72, background: '#1e1f22', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 14, gap: 10 }}>
      <div style={{ width: 48, height: 48, borderRadius: 16, background: '#0d0d0d', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Img src={staticFile('logo.png')} style={{ width: 38, height: 38 }} />
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 48, height: 48, borderRadius: 99, background: '#313338' }} />
      ))}
    </div>
    <div style={{ width: 230, background: '#2b2d31', padding: '16px 10px' }}>
      <div style={{ fontWeight: 800, color: '#fff', fontSize: 16, padding: '0 8px 16px', borderBottom: '1px solid #1f2023' }}>The Inner Circle</div>
      <div style={{ fontSize: 12, fontWeight: 800, color: C.discordMuted, letterSpacing: 1, margin: '16px 8px 6px' }}>LEADS</div>
      {['oa-leads', 'a2a-leads', 'wholesale-leads', 'price-drop-leads', 'eu-2-uk-a2a'].map((c, i) => (
        <div
          key={c}
          style={{
            padding: '7px 10px',
            borderRadius: 6,
            fontSize: 15,
            color: i === 0 ? '#fff' : C.discordMuted,
            background: i === 0 ? '#404249' : 'transparent',
            marginBottom: 2,
          }}
        >
          # {c}
        </div>
      ))}
      <div style={{ fontSize: 12, fontWeight: 800, color: C.discordMuted, letterSpacing: 1, margin: '16px 8px 6px' }}>TOOLS</div>
      {['profit-calculator', 'ungate-database', 'inventory'].map((c) => (
        <div key={c} style={{ padding: '7px 10px', fontSize: 15, color: C.discordMuted }}>
          # {c}
        </div>
      ))}
    </div>
    <div style={{ flex: 1, padding: '0 24px', overflow: 'hidden' }}>
      <div style={{ height: 50, display: 'flex', alignItems: 'center', fontWeight: 800, color: '#fff', fontSize: 16, borderBottom: '1px solid #26272b', marginBottom: 14 }}>
        # oa-leads <span style={{ fontWeight: 400, color: C.discordMuted, marginLeft: 12, fontSize: 14 }}>Retailer leads, verified against live Amazon data</span>
      </div>
      {LEADS.map((l, i) => (
        <div key={l.asin} style={{ display: 'flex', gap: 14, marginBottom: 16 }}>
          <div style={{ width: 40, height: 40, borderRadius: 99, background: '#0d0d0d', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Img src={staticFile('logo.png')} style={{ width: 30, height: 30 }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15 }}>
              <span style={{ color: C.gold, fontWeight: 800 }}>Inner Circle</span>
              <span style={{ background: '#5865f2', color: '#fff', fontSize: 10, fontWeight: 800, padding: '1px 5px', borderRadius: 4, marginLeft: 6 }}>APP</span>
              <span style={{ color: C.discordMuted, fontSize: 12, marginLeft: 8 }}>Today at 07:{12 + i * 9}</span>
            </div>
            <div style={{ marginTop: 6, background: C.discordEmbed, borderLeft: '4px solid #22c55e', borderRadius: 6, padding: '12px 14px', display: 'flex', gap: 14 }}>
              <div style={{ flex: 1 }}>
                <div style={{ color: C.discordLink, fontWeight: 800, fontSize: 16 }}>{l.title}</div>
                <div style={{ fontSize: 12, color: C.discordMuted, marginTop: 3 }}>
                  {l.store} → Amazon · <span style={{ fontFamily: MONO }}>{l.asin}</span>
                </div>
                <div style={{ display: 'flex', gap: 30, marginTop: 10, fontSize: 13 }}>
                  {[
                    ['Buy', gbp(l.buy)],
                    ['Sell', gbp(l.sell)],
                    ['Sales Rank', `#${l.rank}`],
                    ['Profit', gbp(l.profit)],
                    ['ROI', `${l.roi}%`],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <div style={{ fontWeight: 700, color: '#fff' }}>{k}</div>
                      <div style={{ color: k === 'Profit' || k === 'ROI' ? '#4ade80' : C.discordText, fontWeight: k === 'Profit' || k === 'ROI' ? 800 : 400 }}>{v}</div>
                    </div>
                  ))}
                </div>
                <div style={{ fontSize: 11, color: C.discordMuted, marginTop: 8 }}>Inner Circle · checked against live Amazon data · verify before buying</div>
              </div>
              <ProductSwatch i={i} size={78} />
            </div>
          </div>
        </div>
      ))}
    </div>
    <ExampleTag />
  </div>
);

// ── 2. Profit calculator ────────────────────────────────────────────────────
export const ProfitScreen: React.FC<{ live?: boolean; t0?: number }> = ({ live = false, t0 = 0 }) => {
  const f = useCurrentFrame();
  const l = LEADS[0];
  const k = live ? interpolate(f, [t0, t0 + 40], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1;
  const e = 1 - Math.pow(1 - k, 4);
  const field = (label: string, value: string, hi?: boolean) => (
    <div style={{ marginBottom: 14 }}>
      <Label>{label}</Label>
      <div
        style={{
          height: 46,
          borderRadius: 10,
          background: C.bg,
          border: `1px solid ${hi ? C.gold : C.borderHi}`,
          display: 'flex',
          alignItems: 'center',
          padding: '0 14px',
          fontSize: 18,
          fontWeight: 700,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {value}
      </div>
    </div>
  );
  return (
    <AppShell active="Profit Calculator" title="Profit Calculator" right={<Chip tone="green">● Live Amazon data</Chip>}>
      <div style={{ display: 'flex', gap: 20 }}>
        <Panel style={{ width: 360 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 18 }}>
            <Bulb size={64} />
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>{l.title}</div>
              <div style={{ fontFamily: MONO, color: C.t3, fontSize: 13, marginTop: 4 }}>{l.asin}</div>
            </div>
          </div>
          {field('Buy price (retailer)', gbp(l.buy), true)}
          {field('Sell price (Buy Box)', gbp(l.sell))}
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ flex: 1 }}>{field('Fulfilment', 'FBA')}</div>
            <div style={{ flex: 1 }}>{field('Prep / unit', '£0.00')}</div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
            <span style={{ color: C.t3, fontSize: 14, fontWeight: 600 }}>VAT registered</span>
            <span style={{ width: 46, height: 26, borderRadius: 99, background: C.borderHi, position: 'relative' }}>
              <span style={{ position: 'absolute', left: 3, top: 3, width: 20, height: 20, borderRadius: 99, background: '#888' }} />
            </span>
          </div>
        </Panel>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', gap: 20 }}>
            {[
              ['Profit / unit', gbp(l.profit * e), C.green],
              ['ROI', `${Math.round(l.roi * e)}%`, C.green],
              ['Margin', `${Math.round(l.margin * e)}%`, C.t1],
            ].map(([k2, v, col]) => (
              <Panel key={k2} style={{ flex: 1, boxShadow: k2 === 'Profit / unit' ? `0 0 40px ${C.green}22` : undefined }}>
                <Label>{k2}</Label>
                <div style={{ fontSize: 44, fontWeight: 900, color: col, fontVariantNumeric: 'tabular-nums', letterSpacing: -1 }}>{v}</div>
              </Panel>
            ))}
          </div>
          <Panel>
            <Label>Breakdown</Label>
            {[
              ['Sell price', gbp(l.sell), C.t1],
              ['Amazon referral fee (15%)', '−' + gbp(l.fees.referral / 100), C.t2],
              ['FBA fulfilment fee', '−' + gbp(l.fees.fba / 100), C.t2],
              ['Fuel & logistics surcharge (1.5%)', '−' + gbp(l.fees.surcharge / 100), C.t2],
              ['Digital services fee (2%)', '−' + gbp(l.fees.dst / 100), C.t2],
              ['VAT on fees (20%)', '−' + gbp(l.fees.vat / 100), C.t2],
              ['Buy cost', '−' + gbp(l.buy), C.t2],
              ['Profit', gbp(l.profit), C.green],
            ].map(([a, b, col], i) => (
              <div
                key={a}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '7px 0',
                  borderTop: i ? `1px solid ${C.border}` : undefined,
                  fontSize: 16,
                  fontWeight: i === 7 ? 800 : 500,
                }}
              >
                <span style={{ color: C.t3 }}>{a}</span>
                <span style={{ color: col, fontVariantNumeric: 'tabular-nums' }}>{b}</span>
              </div>
            ))}
          </Panel>
          <Panel style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div>
              <Label>Buy Box · 90 days</Label>
              <div style={{ fontSize: 14, color: C.t2 }}>
                Avg <b>£28.40</b> · Low <b>£24.99</b>
              </div>
            </div>
            <Spark pts={[25, 26, 25.5, 27, 26.5, 28, 27.5, 29, 28.5, 30, 29.5, 30]} w={420} h={60} draw={live ? e : 1} />
          </Panel>
        </div>
      </div>
    </AppShell>
  );
};

// ── 3. Retailer product page (light, generic store) ─────────────────────────
export const RetailerScreen: React.FC<{ i?: number }> = ({ i = 0 }) => {
  const l = LEADS[i];
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', fontFamily: FONT, color: '#1a1a1a' }}>
      <div style={{ height: 64, display: 'flex', alignItems: 'center', padding: '0 40px', gap: 36, borderBottom: '1px solid #eee' }}>
        <div style={{ fontWeight: 900, fontSize: 24, letterSpacing: -0.5, color: '#0f3d2e' }}>{l.store}</div>
        {['Christmas', 'Home', 'Lighting', 'Gifts', 'Sale'].map((n) => (
          <span key={n} style={{ fontSize: 15, color: n === 'Christmas' ? '#b3261e' : '#444', fontWeight: 600 }}>
            {n}
          </span>
        ))}
        <div style={{ flex: 1 }} />
        <div style={{ width: 240, height: 36, borderRadius: 99, background: '#f2f2f2', fontSize: 13, color: '#999', display: 'flex', alignItems: 'center', padding: '0 16px' }}>Search…</div>
      </div>
      <div style={{ display: 'flex', gap: 46, padding: '34px 56px' }}>
        <div style={{ width: 520, height: 520, borderRadius: 18, background: '#f6f3ee', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ProductSwatch i={i} size={360} />
        </div>
        <div style={{ flex: 1, paddingTop: 10 }}>
          <div style={{ fontSize: 14, color: '#888' }}>Home › Christmas › {l.cat}</div>
          <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.15, marginTop: 12 }}>{l.title}</div>
          <div style={{ fontSize: 16, color: '#f5a623', marginTop: 10 }}>★★★★★ <span style={{ color: '#888' }}>(214)</span></div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 22 }}>
            <span style={{ fontSize: 56, fontWeight: 900, color: '#b3261e' }}>{gbp(l.buy)}</span>
            <span style={{ fontSize: 22, color: '#999', textDecoration: 'line-through' }}>{gbp(l.buy * 1.6)}</span>
            <span style={{ background: '#b3261e', color: '#fff', fontWeight: 800, fontSize: 14, borderRadius: 6, padding: '4px 10px' }}>CLEARANCE</span>
          </div>
          <div style={{ color: '#1a7f37', fontWeight: 700, marginTop: 14, fontSize: 17 }}>● In stock · Free delivery over £30</div>
          <div style={{ display: 'flex', gap: 14, marginTop: 30 }}>
            <div style={{ background: '#0f3d2e', color: '#fff', fontWeight: 800, fontSize: 18, padding: '18px 40px', borderRadius: 12 }}>Add to basket</div>
            <div style={{ border: '2px solid #ddd', fontWeight: 700, fontSize: 18, padding: '16px 28px', borderRadius: 12 }}>♡ Save</div>
          </div>
          <div style={{ marginTop: 34, fontSize: 15, color: '#555', lineHeight: 1.7 }}>
            Warm-white LEDs · 8 light modes · Indoor & outdoor · Timer function · Mains powered with 5m lead
          </div>
        </div>
      </div>
      <ExampleTag light />
    </div>
  );
};

// ── 4. Inventory tracker ────────────────────────────────────────────────────
// Mirrors the REAL /dashboard/inventory (inner-circle-website app/dashboard/inventory/client.tsx):
// a BUY-SIDE LEDGER — add order / import CSV, spend by source (OA·RA·Wholesale·A2A),
// master inventory with Avg COG and pending/recurring/aged flags. It has NO days of
// cover or reorder alerts (those are the Profit Tracker's restock alerts). Example data.
const INV2 = [
  ['B0EXAMPLE2', 'LED Fairy Lights, 200 bulbs', 'Received', 46, '46/46', '£13.45', '£618.70', 'OA', '3d ago'],
  ['B0EXAMPLE3', 'Wooden Advent Calendar', 'Pending', 24, '0/24', '£12.00', '£288.00', 'OA', '5d ago'],
  ['B0EXAMPLE4', "Kids' Art Set, 150 pcs", 'Received', 64, '64/64', '£9.50', '£608.00', 'Wholesale', '9d ago'],
  ['B0EXMPL201', 'Glass Bauble Set, 24', 'Received', 38, '38/38', '£7.80', '£296.40', 'A2A', '12d ago'],
  ['B0EXMPL202', 'Hot Chocolate Gift Tin', 'Recurring', 60, '60/60', '£5.10', '£306.00', 'RA · OA', '2d ago'],
  ['B0EXMPL203', 'Wreath Hanger, brass', 'Aged 60d+', 27, '27/27', '£4.40', '£118.80', 'RA', '64d ago'],
  ['B0EXMPL204', 'Cinnamon Candle Trio', 'Received', 18, '18/18', '£6.90', '£124.20', 'Wholesale', '15d ago'],
] as const;
/** Click targets (screen coords) for walkthroughs. */
export const INV_POS = {
  addOrder: { x: 1196, y: 42, box: { x: 1140, y: 26, w: 112, h: 34 } },
  sources: { x: 760, y: 222, box: { x: 266, y: 186, w: 984, h: 74 } },
  avgCog: { x: 850, y: 420, box: { x: 812, y: 352, w: 96, h: 356 } },
  aged: { x: 590, y: 329, box: { x: 520, y: 316, w: 140, h: 28 } },
};
export const InventoryScreen: React.FC = () => {
  const btn = (label: string, gold?: boolean, Icon?: typeof Search): React.ReactNode => (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800, padding: '8px 12px', borderRadius: 10, whiteSpace: 'nowrap', background: gold ? GOLD_GRADIENT : C.surface, color: gold ? C.bg : C.t2, border: gold ? 'none' : `1px solid ${C.borderHi}` }}>{Icon && <Icon size={14} strokeWidth={2.4} />}{label}</span>
  );
  const cols = '1.05fr 2.1fr 0.95fr 0.5fr 0.75fr 0.75fr 0.85fr 0.85fr 0.7fr';
  const toneOf = (st: string) => (st === 'Pending' ? 'amber' : st === 'Aged 60d+' ? 'red' : st === 'Recurring' ? 'gold' : 'green');
  return (
    <div style={{ position: 'absolute', inset: 0, background: C.bg, color: C.t1, fontFamily: FONT }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 236, background: '#0d0d0d', borderRight: `1px solid ${C.border}`, padding: '22px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 8px 22px' }}>
          <Img src={staticFile('logo.png')} style={{ width: 34, height: 34 }} />
          <div style={{ fontWeight: 900, fontSize: 15, lineHeight: 1.1 }}>
            Inner Circle
            <div style={{ color: C.gold, fontSize: 11, letterSpacing: 2 }}>MEMBER TOOLS</div>
          </div>
        </div>
        {NAV.map((n) => (
          <div key={n} style={{ padding: '10px 12px', borderRadius: 10, fontSize: 15, fontWeight: n === 'Inventory Tracker' ? 800 : 500, color: n === 'Inventory Tracker' ? C.bg : '#9a9a9a', background: n === 'Inventory Tracker' ? GOLD_GRADIENT : 'transparent', marginBottom: 4 }}>{n}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 266, right: 30, top: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 36 }}>
        <span style={{ fontSize: 26, fontWeight: 900 }}>Inventory Tracker</span>
        <span style={{ display: 'flex', gap: 8 }}>
          {btn('Export CSV', false, Upload)}
          {btn('Import CSV', false, Download)}
          {btn('Add order', true, Plus)}
        </span>
      </div>
      <div style={{ position: 'absolute', left: 266, top: 64, fontSize: 14, color: C.t3 }}>Track every buy across OA · RA · Wholesale · A2A.</div>
      <div style={{ position: 'absolute', left: 266, right: 30, top: 96, display: 'flex', gap: 10 }}>
        {[
          ['This month spend', '£1,466'],
          ['This month units', '128'],
          ['Outstanding', '£288'],
          ['Lifetime spend', '£9,812'],
          ['Lifetime units', '1,094'],
          ['Distinct ASINs', '61'],
        ].map(([k, v]) => (
          <div key={k} style={{ flex: 1, background: C.surface, border: `1px solid ${C.borderHi}`, borderRadius: 12, padding: '10px 12px', height: 74 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: C.t3, textTransform: 'uppercase' }}>{k}</div>
            <div style={{ fontSize: 24, fontWeight: 900, marginTop: 6 }}>{v}</div>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 266, right: 30, top: 186, height: 74, display: 'flex', gap: 10 }}>
        {[
          ['OA', '£412', C.blue],
          ['RA', '£96', C.amber],
          ['Wholesale', '£318', C.green],
          ['A2A', '£640', C.gold],
        ].map(([k, v, col]) => (
          <div key={k} style={{ flex: 1, background: C.surface, border: `1px solid ${col}66`, borderLeft: `5px solid ${col}`, borderRadius: 12, padding: '10px 14px' }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: col as string, letterSpacing: 1 }}>{k} · THIS MONTH</div>
            <div style={{ fontSize: 26, fontWeight: 900, marginTop: 6 }}>{v}</div>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 266, right: 30, top: 274, display: 'flex', gap: 22, fontSize: 15, fontWeight: 700, borderBottom: `1px solid ${C.border}`, height: 30 }}>
        {['Overview', 'Master inventory (7)', 'Orders (23)', 'Suppliers', 'A2A accounts'].map((t, i) => (
          <span key={t} style={{ color: i === 1 ? C.gold : C.t3, borderBottom: i === 1 ? `3px solid ${C.gold}` : 'none', paddingBottom: 6 }}>{t}</span>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 266, top: 316, display: 'flex', gap: 10 }}>
        {['⏳ Pending delivery', '🔁 Recurring SKUs', '📅 Aged 60d+'].map((c) => (
          <span key={c} style={{ fontSize: 13, fontWeight: 700, color: C.t2, border: `1px solid ${C.borderHi}`, borderRadius: 99, padding: '4px 12px', background: C.surface, whiteSpace: 'nowrap' }}>{c}</span>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 266, right: 30, top: 352, background: C.surface, border: `1px solid ${C.borderHi}`, borderRadius: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: cols, padding: '0 14px', height: 34, alignItems: 'center', fontSize: 11, fontWeight: 700, letterSpacing: 1, color: C.t3, borderBottom: `1px solid ${C.border}` }}>
          <span>ASIN</span><span>ITEM</span><span>STATUS</span><span>QTY</span><span>RECEIVED</span><span>AVG COG</span><span>TOTAL SPEND</span><span>SOURCES</span><span>LAST BUY</span>
        </div>
        {INV2.map(([asin, item, st, qty, rec, cog, tot, src, last]) => (
          <div key={asin} style={{ display: 'grid', gridTemplateColumns: cols, padding: '0 14px', height: 46, alignItems: 'center', fontSize: 14, borderBottom: `1px solid ${C.border}` }}>
            <span style={{ fontFamily: MONO, fontSize: 12, color: C.t3 }}>{asin}</span>
            <span style={{ fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', paddingRight: 8 }}>{item}</span>
            <span><Chip tone={toneOf(st) as 'green'}>{st}</Chip></span>
            <span>{qty}</span>
            <span style={{ color: C.t3 }}>{rec}</span>
            <span style={{ fontWeight: 800 }}>{cog}</span>
            <span>{tot}</span>
            <span style={{ color: C.t2 }}>{src}</span>
            <span style={{ color: C.t3 }}>{last}</span>
          </div>
        ))}
      </div>
      <ExampleTag />
    </div>
  );
};

// ── 5. Ungate database ──────────────────────────────────────────────────────
// Mirrors the REAL schema (inner-circle-website ungate_entries): one row per
// ASIN with brand, category, route (auto / invoice 10 any / invoice 10 /
// invoice 100 / closed), confidence (SP-API check + member votes) and an
// Apply-on-Amazon link. There is NO per-brand supplier field — don't add one.
// Brands/ASINs here are fictional examples.
type Route = 'auto' | 'inv10any' | 'inv10' | 'inv100' | 'closed';
const ROUTE: Record<Route, [string, 'green' | 'gold' | 'amber' | 'red']> = {
  auto: ['Auto-ungate', 'green'],
  inv10any: ['Invoice 10 (any)', 'gold'],
  inv10: ['Invoice 10', 'gold'],
  inv100: ['Invoice 100', 'amber'],
  closed: ['Closed', 'red'],
};
export const UNG: [string, string, string, Route, 'high' | 'medium' | 'low', number][] = [
  ['B0EXMPL101', 'Lumiere Home', 'Home & Kitchen', 'auto', 'high', 4],
  ['B0EXMPL102', 'Northwind Toys', 'Toys & Games', 'inv10any', 'high', 3],
  ['B0EXMPL103', 'Fernleaf Beauty', 'Beauty', 'inv10', 'medium', 2],
  ['B0EXMPL104', 'Kestrel Kitchen', 'Kitchen', 'auto', 'high', 5],
  ['B0EXMPL105', 'Brightwell Pet', 'Pet Supplies', 'inv100', 'medium', 2],
  ['B0EXMPL106', 'Saxon Garden', 'Garden', 'inv10any', 'low', 1],
  ['B0EXMPL107', 'Pembury Baby', 'Baby', 'closed', 'high', 3],
];
/** Row geometry for highlights (screen coords): row i centre y ≈ UNG_ROW_Y0 + i * UNG_ROW_H */
export const UNG_ROW_Y0 = 236;
export const UNG_ROW_H = 52;
export const UngateScreen: React.FC = () => (
  <AppShell active="Ungate Database" title="UK Ungate Database" right={<span style={{ color: C.t3, fontSize: 14 }}>Member-verified ASINs for Amazon UK ungating</span>}>
    <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
      <div style={{ flex: 1, height: 46, borderRadius: 12, background: C.surface, border: `1px solid ${C.borderHi}`, display: 'flex', alignItems: 'center', padding: '0 16px', fontSize: 15, color: C.t3, gap: 10 }}><Search size={18} strokeWidth={2.2} /> Search brand, ASIN or category…</div>
      {(['auto', 'inv10any', 'inv10', 'inv100', 'closed'] as Route[]).map((r) => (
        <div key={r} style={{ alignSelf: 'center' }}>
          <Chip tone={ROUTE[r][1]}>{ROUTE[r][0]}</Chip>
        </div>
      ))}
    </div>
    <Panel style={{ padding: 0 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.3fr 1.1fr 1.3fr 0.9fr 0.7fr 1.1fr', padding: '12px 18px', fontSize: 12, fontWeight: 700, letterSpacing: 1, color: C.t3, borderBottom: `1px solid ${C.border}` }}>
        <span>ASIN</span><span>BRAND</span><span>CATEGORY</span><span>ROUTE</span><span>CONFIDENCE</span><span>VOTES</span><span></span>
      </div>
      {UNG.map(([asin, b, c, route, conf, votes]) => (
        <div key={asin} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.3fr 1.1fr 1.3fr 0.9fr 0.7fr 1.1fr', height: UNG_ROW_H, padding: '0 18px', fontSize: 15, borderBottom: `1px solid ${C.border}`, alignItems: 'center' }}>
          <span style={{ fontFamily: MONO, color: C.t2, fontSize: 13 }}>{asin}</span>
          <span style={{ fontWeight: 800 }}>{b}</span>
          <span style={{ color: C.t3 }}>{c}</span>
          <span>
            <Chip tone={ROUTE[route][1]}>{ROUTE[route][0]}</Chip>
          </span>
          <span style={{ color: conf === 'high' ? C.green : conf === 'medium' ? C.amber : C.t3, fontWeight: 700, textTransform: 'capitalize' }}>{conf}</span>
          <span style={{ color: C.t2 }}>👍 {votes}</span>
          <span style={{ color: route === 'closed' ? C.t4 : C.gold, fontWeight: 700, fontSize: 13, whiteSpace: 'nowrap' }}>{route === 'closed' ? '—' : 'Apply on Amazon'}</span>
        </div>
      ))}
    </Panel>
    <div style={{ marginTop: 12, fontSize: 13, color: C.t3 }}>Not a guarantee — Amazon's rules change. Always verify in Seller Central.</div>
  </AppShell>
);

// ── 6. Product finder ───────────────────────────────────────────────────────
// Mirrors the REAL /dashboard/product-finder: Keepa-based filters + six nightly
// presets; results show Product · BSR · Buy Box · Mo. Sales · FBA sellers with 90-day
// sparklines. It does NOT show profit or ROI — don't add them. Example data.
const PF_ROWS = [
  ['LED Fairy Lights, 200 bulbs', '#1,840', '£29.99', '~120', '6', 0],
  ['Wooden Advent Calendar', '#3,215', '£24.99', '~85', '4', 1],
  ["Kids' Art Set, 150 pieces", '#2,602', '£19.99', '~95', '7', 2],
  ['Glass Bauble Set, 24', '#5,410', '£17.49', '~60', '3', 0],
  ['Hot Chocolate Gift Tin', '#7,980', '£12.99', '~45', '5', 1],
] as const;
export const FinderScreen: React.FC = () => (
  <AppShell active="Product Finder" title="Product Finder" right={<span style={{ color: C.t3, fontSize: 13 }}>Filter Amazon UK · presets refreshed daily</span>}>
    <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
      {['🔥 Hot Risers', '🎯 Low Competition', '♻️ Replens Goldmine', '🚪 Amazon Departed', '🏭 Wholesale Targets', '🔓 Brand-Open Bestsellers'].map((t, i) => (
        <span key={t} style={{ fontSize: 13, fontWeight: 800, padding: '6px 12px', borderRadius: 99, background: i === 1 ? C.gold : C.surface, color: i === 1 ? C.bg : C.t2, border: `1px solid ${i === 1 ? C.gold : C.borderHi}` }}>{t}</span>
      ))}
    </div>
    <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
      {[['BSR', '≤ 100,000'], ['Buy Box', '≥ £8'], ['FBA sellers', '< 3'], ['Category', 'Home & Kitchen']].map(([k, v]) => (
        <div key={k} style={{ flex: 1, background: C.surface, border: `1px solid ${C.borderHi}`, borderRadius: 10, padding: '8px 12px' }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: C.t3 }}>{k.toUpperCase()}</div>
          <div style={{ fontSize: 16, fontWeight: 800, marginTop: 2 }}>{v}</div>
        </div>
      ))}
    </div>
    <Panel style={{ padding: 0 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '2.6fr 0.8fr 0.8fr 0.8fr 0.6fr 1.4fr', padding: '0 16px', height: 34, alignItems: 'center', fontSize: 11, fontWeight: 700, letterSpacing: 1, color: C.t3, borderBottom: `1px solid ${C.border}` }}>
        <span>PRODUCT</span><span>BSR</span><span>BUY BOX</span><span>MO. SALES</span><span>FBA</span><span>90-DAY RANK · BUY BOX</span>
      </div>
      {PF_ROWS.map(([n, bsr, bb, sales, fba, sw], i) => (
        <div key={n} style={{ display: 'grid', gridTemplateColumns: '2.6fr 0.8fr 0.8fr 0.8fr 0.6fr 1.4fr', padding: '0 16px', height: 64, alignItems: 'center', fontSize: 14, borderBottom: `1px solid ${C.border}` }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700 }}>
            <ProductSwatch i={sw as number} size={40} />
            {n}
          </span>
          <span>{bsr}</span>
          <span>{bb}</span>
          <span>{sales}</span>
          <span>{fba}</span>
          <span style={{ display: 'flex', gap: 8 }}>
            <Spark pts={[8, 7, 7.5, 6, 6.5, 5, 5.5, 4, 4.5, 3].map((v) => v + (i % 3))} w={80} h={30} color={C.blue} />
            <Spark pts={[3, 3.2, 3.1, 3.4, 3.3, 3.6, 3.5, 3.7, 3.6, 3.8].map((v) => v + (i % 2))} w={80} h={30} color={C.gold} />
          </span>
        </div>
      ))}
    </Panel>
    <div style={{ marginTop: 10, fontSize: 12, color: C.t3 }}>Monthly sales are planning-grade estimates.</div>
  </AppShell>
);

// ── 7. Q4 offer page (dark, gold) ───────────────────────────────────────────
export const Q4Screen: React.FC = () => (
  <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 70% 60% at 70% 30%, ${C.gold}30, transparent 70%), ${C.bg}`, fontFamily: FONT, color: C.t1, padding: '70px 80px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <Img src={staticFile('logo.png')} style={{ width: 44, height: 44 }} />
      <span style={{ fontWeight: 900, fontSize: 20 }}>The Inner Circle FBA</span>
    </div>
    <div style={{ marginTop: 70, fontSize: 15, letterSpacing: 4, color: C.gold, fontWeight: 700 }}>Q4 FOUNDING PRICE · NEW MEMBERS UNTIL 31 DEC</div>
    <div style={{ fontSize: 76, fontWeight: 900, letterSpacing: -2, lineHeight: 1.02, marginTop: 18, maxWidth: 820 }}>
      Leads + Tools, <span style={{ background: GOLD_GRADIENT, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>£49.99 a month.</span>
    </div>
    <div style={{ fontSize: 20, color: C.t2, marginTop: 22, maxWidth: 700, lineHeight: 1.5 }}>
      Daily leads verified against live Amazon data, the member tool suite and the UK Ungate Database.
    </div>
    <div style={{ display: 'inline-block', marginTop: 36, background: GOLD_GRADIENT, color: C.bg, fontWeight: 900, fontSize: 22, padding: '20px 40px', borderRadius: 14 }}>Lock in £49.99/mo →</div>
    <span style={{ marginLeft: 24, color: C.t3, fontSize: 18 }}>
      <s>£69.99</s> public price
    </span>
  </div>
);

// ── 8. Live Amazon check (lead verification) ────────────────────────────────
export const CheckScreen: React.FC<{ live?: boolean; t0?: number }> = ({ live = false, t0 = 0 }) => {
  const f = useCurrentFrame();
  const l = LEADS[0];
  return (
    <AppShell active="Leads" title="Lead check" right={<Chip tone="green">● Checked live</Chip>}>
      <div style={{ display: 'flex', gap: 20 }}>
        <Panel style={{ flex: 1 }}>
          <Label>Retailer</Label>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <Bulb size={90} />
            <div>
              <div style={{ fontWeight: 800, fontSize: 18 }}>{l.title}</div>
              <div style={{ color: C.t3, fontSize: 14, marginTop: 4 }}>{l.store} · in stock</div>
              <div style={{ fontSize: 34, fontWeight: 900, marginTop: 6 }}>{gbp(l.buy)}</div>
            </div>
          </div>
        </Panel>
        <div style={{ alignSelf: 'center', fontSize: 34, color: C.gold }}>→</div>
        <Panel style={{ flex: 1 }}>
          <Label>Amazon (live)</Label>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <Bulb size={90} />
            <div>
              <div style={{ fontFamily: MONO, color: C.t2, fontSize: 15 }}>{l.asin}</div>
              <div style={{ color: C.t3, fontSize: 14, marginTop: 4 }}>
                #{l.rank} · {l.cat}
              </div>
              <div style={{ fontSize: 34, fontWeight: 900, marginTop: 6 }}>{gbp(l.sell)}</div>
            </div>
          </div>
        </Panel>
      </div>
      <Panel style={{ marginTop: 20 }}>
        {['Title & image match', 'Buy Box price pulled', 'Sales rank checked', 'Referral + FBA fees calculated', 'Profit and ROI worked out'].map((t, i) => {
          const at = t0 + 6 + i * 7;
          const done = !live || f >= at + 5;
          const shown = !live || f >= at;
          return (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '11px 0', borderTop: i ? `1px solid ${C.border}` : undefined, fontSize: 17, opacity: shown ? 1 : 0.25 }}>
              <span
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 99,
                  background: done ? '#0d4226' : 'transparent',
                  border: `2px solid ${done ? C.green : C.borderHi}`,
                  borderTopColor: done ? C.green : C.gold,
                  color: C.green,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 14,
                  fontWeight: 900,
                  transform: done ? undefined : `rotate(${f * 20}deg)`,
                }}
              >
                {done ? '✓' : ''}
              </span>
              {t}
            </div>
          );
        })}
      </Panel>
    </AppShell>
  );
};

// ── 9. Lead detail with Buy button (cursor target) ──────────────────────────
/** Buy button centre in SCREEN coords (1280x800) — for aiming the cursor. */
export const BUY_BTN = { x: 933, y: 577 };
export const LeadDetailScreen: React.FC<{ bought?: boolean }> = ({ bought = false }) => {
  const l = LEADS[0];
  return (
    <AppShell active="Leads" title="Today's leads" right={<Chip tone="green">● Verified against live Amazon data</Chip>}>
      <div style={{ display: 'flex', gap: 20 }}>
        <div style={{ width: 330, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {LEADS.map((x, i) => (
            <Panel key={x.asin} style={{ padding: 14, border: `1px solid ${i === 0 ? C.gold : C.borderHi}`, boxShadow: i === 0 ? `0 0 30px ${C.gold}22` : undefined }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <ProductSwatch i={i} size={54} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: 14, lineHeight: 1.25 }}>{x.title}</div>
                  <div style={{ fontSize: 13, color: C.green, fontWeight: 800, marginTop: 4 }}>
                    {gbp(x.profit)} · {x.roi}% ROI
                  </div>
                </div>
              </div>
            </Panel>
          ))}
          <Panel style={{ padding: 14, opacity: 0.5 }}>
            <div style={{ fontSize: 13, color: C.t3 }}>More leads below…</div>
          </Panel>
        </div>
        <Panel style={{ flex: 1, height: 540, position: 'relative' }}>
          <div style={{ display: 'flex', gap: 20 }}>
            <Bulb size={150} />
            <div>
              <Chip tone="gold">Q4 seasonal</Chip>
              <div style={{ fontSize: 28, fontWeight: 900, marginTop: 12 }}>{l.title}</div>
              <div style={{ color: C.t3, fontSize: 15, marginTop: 6 }}>
                {l.store} → Amazon · <span style={{ fontFamily: MONO }}>{l.asin}</span>
              </div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginTop: 26 }}>
            {[
              ['Buy at retailer', gbp(l.buy), C.t1],
              ['Sell on Amazon', gbp(l.sell), C.t1],
              ['Sales rank', `#${l.rank}`, C.t1],
              ['Profit / unit', gbp(l.profit), C.green],
              ['ROI', `${l.roi}%`, C.green],
              ['Checked', 'Live · 07:12', C.t2],
            ].map(([k, v, col]) => (
              <div key={k} style={{ background: C.bg, border: `1px solid ${C.border}`, borderRadius: 12, padding: '14px 16px' }}>
                <Label>{k}</Label>
                <div style={{ fontSize: 26, fontWeight: 900, color: col, fontVariantNumeric: 'tabular-nums' }}>{v}</div>
              </div>
            ))}
          </div>
          <div
            style={{
              position: 'absolute',
              left: 20,
              right: 20,
              bottom: 20,
              height: 74,
              borderRadius: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
              fontWeight: 900,
              background: bought ? '#0d4226' : GOLD_GRADIENT,
              color: bought ? C.green : C.bg,
              border: bought ? `2px solid ${C.green}` : '2px solid transparent',
            }}
          >
            {bought ? '✓ Bought' : `Buy at ${l.store} →`}
          </div>
        </Panel>
      </div>
    </AppShell>
  );
};
