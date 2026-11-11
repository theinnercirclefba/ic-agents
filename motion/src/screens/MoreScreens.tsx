// Extra screens for the ad template. Example data only, with EXAMPLE DATA tags.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { PartyPopper, Search } from 'lucide-react'; // ISC licence
import { C, FONT, MONO, GOLD_GRADIENT } from '../kit/tokens';

const Tag: React.FC<{ light?: boolean }> = ({ light }) => (
  <div style={{ position: 'absolute', right: 16, bottom: 12, fontSize: 12, fontWeight: 700, letterSpacing: 1.5, color: light ? '#999' : '#666', border: `1px solid ${light ? '#ddd' : '#2a2a2a'}`, borderRadius: 99, padding: '3px 10px', background: light ? '#fff' : '#0d0d0d' }}>
    EXAMPLE DATA
  </div>
);

/** A messy stock spreadsheet — the "before" of the tools ad. */
export const SPREADSHEET_ROWS = [
  ['LED Fairy Lights 200', 'IC-FL200', '46', '13.45', '29.99', '=E2-D2-F2', '?', 'check'],
  ['Advent Calendar wood', 'IC-ADV24', '12', '12.00', '24.99', '=E3-D3-F3', '#REF!', 'reorder??'],
  ["Kids' Art Set 150", 'IC-ART150', '64', '9.50', '19.99', '=E4-D4-F4', '4.54', ''],
  ['Velvet Stocking x4', 'IC-STK4', '5', '6.20', '14.99', '#VALUE!', '', 'LOW'],
  ['Bauble Set 24', 'IC-BAU24', '38', '7.80', '17.49', '=E6-D6-F6', '3.10', ''],
  ['Hot Choc Gift Tin', 'IC-HCG1', '20', '5.10', '12.99', '=E7-D7-F7', '?', 'fees??'],
  ['Wreath Hanger brass', 'IC-WRH1', '27', '4.40', '11.99', '=E8-D8-F8', '2.95', ''],
  ['Cinnamon Candle x3', 'IC-CAN3', '9', '6.90', '16.99', '#DIV/0!', '', 'which acct'],
  ['Mini Projector Star', 'IC-PRJ1', '—', '11.20', '23.99', '', '', 'inbound?'],
  ['Gingerbread Kit', 'IC-GBK1', '31', '6.00', '13.99', '=E11-D11-F11', '3.02', ''],
];
export const SpreadsheetScreen: React.FC = () => (
  <div style={{ position: 'absolute', inset: 0, background: '#fff', fontFamily: 'Calibri, Arial, sans-serif', color: '#222' }}>
    <div style={{ height: 44, background: '#217346', color: '#fff', display: 'flex', alignItems: 'center', padding: '0 18px', fontSize: 17, fontWeight: 700, gap: 24 }}>
      stock_tracker_FINAL_v7 (2).xlsx
      <span style={{ fontWeight: 400, opacity: 0.8, fontSize: 14 }}>File  Home  Insert  Formulas  Data</span>
    </div>
    <div style={{ height: 34, borderBottom: '1px solid #ccc', display: 'flex', alignItems: 'center', padding: '0 12px', fontSize: 14, color: '#555', gap: 10 }}>
      <span style={{ border: '1px solid #ccc', padding: '2px 10px' }}>G3</span>
      <span style={{ fontFamily: MONO }}>fx  =E3-D3-F3*1.2-#REF!</span>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '44px 2.2fr 1.1fr 0.7fr 0.8fr 0.8fr 1.1fr 0.8fr 1.2fr', fontSize: 15 }}>
      {['', 'A Product', 'B SKU', 'C Stock', 'D Cost', 'E Sell', 'F Profit', 'G ROI', 'H Notes'].map((h, i) => (
        <div key={i} style={{ background: '#f3f3f3', border: '1px solid #ddd', padding: '6px 8px', fontWeight: 700, color: '#444' }}>
          {h}
        </div>
      ))}
      {SPREADSHEET_ROWS.map((r, ri) => (
        <React.Fragment key={ri}>
          <div style={{ background: '#f3f3f3', border: '1px solid #ddd', padding: '9px 8px', color: '#666', textAlign: 'center' }}>{ri + 2}</div>
          {r.map((c, ci) => (
            <div
              key={ci}
              style={{
                border: '1px solid #e2e2e2',
                padding: '9px 8px',
                color: c.startsWith('#') ? '#c00' : c.includes('?') || c === 'LOW' ? '#b26a00' : '#222',
                background: ri === 1 && ci === 5 ? '#e8f0fe' : c.startsWith('#') ? '#fdecea' : '#fff',
                fontFamily: c.startsWith('=') ? MONO : undefined,
                fontSize: c.startsWith('=') ? 13 : 15,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              }}
            >
              {c}
            </div>
          ))}
        </React.Fragment>
      ))}
    </div>
    <Tag light />
  </div>
);

/** IC Profit Tracker — mirrors the REAL /dashboard/profit-tracker layout
 * (inner-circle-website app/dashboard/profit-tracker/client.tsx): period tiles,
 * the "Sales − Amazon takes − Your costs = Gross profit" equation, per-ASIN table
 * (Product · Sold · Revenue · Your cost · Profit · ROI) and the Advanced → Restock
 * alerts panel (days of cover, Critical <7d / Warning <14d / Watch <28d).
 * Sales + fees come from Seller Central (SP-API); cost of goods is entered by the
 * member. All numbers here are examples. */
export const PT_POS = {
  equation: { x: 760, y: 238, box: { x: 266, y: 206, w: 984, h: 66 } },
  roiCol: { x: 1196, y: 420, box: { x: 1150, y: 318, w: 96, h: 222 } },
  costCol: { x: 950, y: 420, box: { x: 900, y: 318, w: 112, h: 222 } },
  restock: { x: 700, y: 640, box: { x: 266, y: 560, w: 984, h: 186 } },
  tiles: { x: 760, y: 140, box: { x: 266, y: 92, w: 984, h: 100 } },
};
export const ProfitTrackerScreen: React.FC = () => {
  const tiles: [string, string, string][] = [
    ['Today', '£186', '£41'],
    ['Yesterday', '£248', '£57'],
    ['Month to date', '£2,140', '£444'],
    ['This month (forecast)', '£5,310', '£1,102'],
    ['Last month', '£4,880', '£968'],
  ];
  const rows: [string, string, string, string, string, string][] = [
    ['LED Fairy Lights, 200 bulbs', '46', '£1,379.54', '£618.70', '£386.08', '62%'],
    ["Kids' Art Set, 150 pieces", '31', '£619.69', '£294.50', '£140.74', '48%'],
    ['Wooden Advent Calendar', '22', '£549.78', '£264.00', '£128.48', '49%'],
    ['Glass Bauble Set, 24', '19', '£332.31', '£148.20', '£71.06', '48%'],
  ];
  const cols = '2.5fr 0.6fr 1fr 1fr 0.9fr 0.6fr';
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
        {['Dashboard', 'Leads', 'Profit Calculator', 'Inventory Tracker', 'Ungate Database', 'Product Finder', 'Catalogue Scanner', 'Profit Tracker'].map((n) => (
          <div key={n} style={{ padding: '10px 12px', borderRadius: 10, fontSize: 15, fontWeight: n === 'Profit Tracker' ? 800 : 500, color: n === 'Profit Tracker' ? C.bg : '#9a9a9a', background: n === 'Profit Tracker' ? GOLD_GRADIENT : 'transparent', marginBottom: 4 }}>{n}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 266, right: 30, top: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 34 }}>
        <span style={{ fontSize: 26, fontWeight: 900 }}>Profit Tracker</span>
        <span style={{ display: 'flex', gap: 8 }}>
          {['↻ Refresh', '💷 Add costs ▾'].map((b) => (
            <span key={b} style={{ fontSize: 13, fontWeight: 800, padding: '7px 12px', borderRadius: 10, background: C.surface, color: C.t2, border: `1px solid ${C.borderHi}` }}>{b}</span>
          ))}
        </span>
      </div>
      <div style={{ position: 'absolute', left: 266, top: 62, fontSize: 14, color: C.t3 }}>Every sale, minus what Amazon takes and what the goods cost you — updated automatically.</div>
      <div style={{ position: 'absolute', left: 266, right: 30, top: 92, height: 100, display: 'flex', gap: 10 }}>
        {tiles.map(([k, sales, net], i) => (
          <div key={k} style={{ flex: 1, background: C.surface, border: `1px solid ${i === 2 ? C.gold : C.borderHi}`, borderRadius: 12, padding: '10px 12px' }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: C.t3, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{k}</div>
            <div style={{ fontSize: 22, fontWeight: 900, marginTop: 6 }}>{sales}</div>
            <div style={{ fontSize: 13, color: C.green, fontWeight: 800, marginTop: 4 }}>Net {net}</div>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 266, right: 30, top: 206, height: 66, background: C.surface, border: `1px solid ${C.borderHi}`, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-around', fontSize: 18, fontWeight: 700 }}>
        <span>Sales <b style={{ fontSize: 22 }}>£2,140</b></span>
        <span style={{ color: C.t3 }}>−</span>
        <span>Amazon takes <b style={{ fontSize: 22, color: C.red }}>£684</b></span>
        <span style={{ color: C.t3 }}>−</span>
        <span>Your costs <b style={{ fontSize: 22 }}>£1,012</b></span>
        <span style={{ color: C.t3 }}>=</span>
        <span>Gross profit <b style={{ fontSize: 22, color: C.green }}>£444</b></span>
      </div>
      <div style={{ position: 'absolute', left: 266, top: 284, display: 'flex', gap: 8 }}>
        {['Today', 'This week', 'This month', 'More ▾'].map((t) => (
          <span key={t} style={{ fontSize: 13, fontWeight: 800, padding: '5px 12px', borderRadius: 99, background: t === 'This month' ? C.gold : 'transparent', color: t === 'This month' ? C.bg : C.t3, border: `1px solid ${t === 'This month' ? C.gold : C.borderHi}` }}>{t}</span>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 266, right: 30, top: 318, background: C.surface, border: `1px solid ${C.borderHi}`, borderRadius: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: cols, padding: '0 14px', height: 34, alignItems: 'center', fontSize: 11, fontWeight: 700, letterSpacing: 1, color: C.t3, borderBottom: `1px solid ${C.border}` }}>
          <span>PRODUCT</span><span>SOLD</span><span>REVENUE</span><span>YOUR COST</span><span>PROFIT</span><span>ROI</span>
        </div>
        {rows.map((r) => (
          <div key={r[0]} style={{ display: 'grid', gridTemplateColumns: cols, padding: '0 14px', height: 46, alignItems: 'center', fontSize: 14, borderBottom: `1px solid ${C.border}` }}>
            <span style={{ fontWeight: 700 }}>{r[0]}</span>
            <span style={{ color: C.t3 }}>{r[1]}</span>
            <span>{r[2]}</span>
            <span>{r[3]}</span>
            <span style={{ color: C.green, fontWeight: 800 }}>{r[4]}</span>
            <span style={{ fontWeight: 800 }}>{r[5]}</span>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 266, right: 30, top: 560, height: 186, background: C.surface, border: `1px solid ${C.borderHi}`, borderRadius: 12, padding: '10px 14px' }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: C.t2 }}>▾ Advanced · Restock alerts <span style={{ color: C.t3, fontWeight: 500 }}>— days of cover at your last-30-day sales rate</span></div>
        <div style={{ display: 'grid', gridTemplateColumns: '2.4fr 0.7fr 0.9fr 0.8fr 1fr', marginTop: 8, fontSize: 11, fontWeight: 700, letterSpacing: 1, color: C.t3 }}>
          <span>PRODUCT</span><span>STOCK</span><span>VELOCITY</span><span>DAYS LEFT</span><span></span>
        </div>
        {[
          ['Wooden Advent Calendar', '5', '1.1/day', '5', 'Critical', 'red'],
          ['Glass Bauble Set, 24', '11', '0.9/day', '12', 'Warning', 'amber'],
          ["Kids' Art Set, 150 pieces", '24', '1.0/day', '24', 'Watch', 'gold'],
        ].map(([n, st, v, d, lvl, tone]) => (
          <div key={n} style={{ display: 'grid', gridTemplateColumns: '2.4fr 0.7fr 0.9fr 0.8fr 1fr', alignItems: 'center', height: 40, borderTop: `1px solid ${C.border}`, fontSize: 14 }}>
            <span style={{ fontWeight: 700 }}>{n}</span>
            <span>{st}</span>
            <span style={{ color: C.t3 }}>{v}</span>
            <span style={{ fontWeight: 800 }}>{d}d</span>
            <span style={{ fontSize: 12, fontWeight: 800, color: tone === 'red' ? C.red : tone === 'amber' ? C.amber : C.gold, border: `1px solid currentColor`, borderRadius: 99, padding: '2px 10px', justifySelf: 'start' }}>{lvl}</span>
          </div>
        ))}
      </div>
      <Tag />
    </div>
  );
};

/** Chrome Companion — the IC panel on an Amazon UK product page (look-alike;
 * no Amazon logo). Mirrors chrome-extension/content-amazon.js: verdict pill, KPI
 * tiles (Profit, ROI, Sales, BSR, Max cost), alert chips, cost/sale inputs,
 * eligibility row with "Apply for ungating →", fee breakdown incl. DST 2%,
 * Reverse Search / Log Win buttons. Example data. Eligibility needs the member's
 * seller account connected; the panel needs a connected membership. */
export const CC_POS = {
  kpis: { x: 1060, y: 148, box: { x: 862, y: 104, w: 396, h: 96 } },
  eligibility: { x: 1060, y: 408, box: { x: 862, y: 386, w: 396, h: 44 } },
  fees: { x: 1060, y: 520, box: { x: 862, y: 446, w: 396, h: 150 } },
  reverse: { x: 1000, y: 628, box: { x: 870, y: 612, w: 190, h: 34 } },
  verdict: { x: 940, y: 74, box: { x: 870, y: 60, w: 130, h: 30 } },
};
export const CompanionScreen: React.FC = () => {
  const kpi = (k: string, v: string, col?: string) => (
    <div style={{ flex: 1, background: '#161616', border: `1px solid ${C.borderHi}`, borderRadius: 10, padding: '8px 6px', textAlign: 'center' }}>
      <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 1, color: C.t3 }}>{k}</div>
      <div style={{ fontSize: 19, fontWeight: 900, color: col ?? C.t1, marginTop: 4 }}>{v}</div>
    </div>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', fontFamily: 'Arial, sans-serif', color: '#0f1111' }}>
      {/* generic marketplace page (no logo) */}
      <div style={{ height: 52, background: '#131921', display: 'flex', alignItems: 'center', padding: '0 20px', gap: 18 }}>
        <span style={{ color: '#fff', fontWeight: 700, fontSize: 18 }}>amazon.co.uk</span>
        <div style={{ flex: 1, height: 34, borderRadius: 6, background: '#fff', maxWidth: 520 }} />
        <span style={{ color: '#ddd', fontSize: 13 }}>Basket</span>
      </div>
      <div style={{ display: 'flex', gap: 30, padding: '26px 30px' }}>
        <div style={{ width: 300, height: 300, borderRadius: 10, background: 'radial-gradient(circle at 50% 40%, #3a2a0c, #0c0a06 72%)', position: 'relative', flexShrink: 0 }}>
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} style={{ position: 'absolute', left: `${10 + i * 9.5}%`, top: `${45 + Math.sin(i) * 12}%`, width: 16, height: 16, borderRadius: 99, background: C.goldLite, boxShadow: `0 0 14px ${C.goldLite}` }} />
          ))}
        </div>
        <div style={{ width: 470 }}>
          <div style={{ fontSize: 22, lineHeight: 1.3 }}>LED Fairy Lights, 200 bulbs, warm white, 8 modes, indoor &amp; outdoor</div>
          <div style={{ color: '#007185', fontSize: 14, marginTop: 6 }}>★★★★☆ 1,214 ratings</div>
          <div style={{ fontSize: 30, marginTop: 14 }}>£29.99</div>
          <div style={{ color: '#007600', fontSize: 15, marginTop: 8 }}>In stock</div>
          <div style={{ marginTop: 14, fontSize: 14, color: '#565959', lineHeight: 1.6 }}>• 200 warm-white LEDs on 20m cable<br />• 8 light modes with timer<br />• IP44 for indoor &amp; outdoor use</div>
          <div style={{ marginTop: 18, width: 240, padding: '10px 0', textAlign: 'center', borderRadius: 20, background: '#ffd814', fontSize: 14 }}>Add to Basket</div>
        </div>
      </div>
      {/* IC Companion panel */}
      <div style={{ position: 'absolute', right: 14, top: 14, width: 404, bottom: 14, background: '#0d0d0d', borderRadius: 16, border: `2px solid ${C.gold}88`, boxShadow: `0 20px 60px rgba(0,0,0,0.45), 0 0 40px ${C.gold}33`, color: C.t1, fontFamily: FONT, padding: '12px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Img src={staticFile('logo.png')} style={{ width: 24, height: 24 }} />
          <span style={{ fontWeight: 900, fontSize: 15 }}>Inner Circle</span>
          <span style={{ fontFamily: MONO, fontSize: 11, color: C.t3 }}>B0EXAMPLE2</span>
          <span style={{ marginLeft: 'auto', fontSize: 14, color: C.t3 }}>💾 ♡ ▾</span>
        </div>
        <div style={{ marginTop: 10, display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 13, fontWeight: 900, letterSpacing: 1, color: C.bg, background: C.green, borderRadius: 99, padding: '5px 14px' }}>VIABLE</span>
          <span style={{ fontSize: 12, color: C.t3 }}>at your £13.45 cost</span>
        </div>
        <div style={{ marginTop: 10, display: 'flex', gap: 6 }}>
          {kpi('PROFIT', '£8.23', C.green)}
          {kpi('ROI', '61%', C.green)}
          {kpi('SALES/MO', '~120')}
          {kpi('BSR', '#1,840')}
          {kpi('MAX COST', '£16.20')}
        </div>
        <div style={{ marginTop: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {['🛒 Amazon: no', '⚖️ IP: none', '👥 Sellers: 6', '🎨 Variants: 2'].map((c) => (
            <span key={c} style={{ fontSize: 11, fontWeight: 700, border: `1px solid ${C.borderHi}`, borderRadius: 99, padding: '3px 9px', color: C.t2 }}>{c}</span>
          ))}
        </div>
        <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
          {[['Cost £', '13.45'], ['Sale £', '29.99'], ['VAT', '20%']].map(([k, v]) => (
            <div key={k} style={{ flex: 1, background: '#161616', border: `1px solid ${C.borderHi}`, borderRadius: 8, padding: '6px 8px' }}>
              <div style={{ fontSize: 10, color: C.t3, fontWeight: 700 }}>{k}</div>
              <div style={{ fontSize: 15, fontWeight: 800 }}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', left: 14, right: 14, top: 372, height: 44, display: 'flex', alignItems: 'center', gap: 8, background: '#0d4226', border: `1px solid ${C.green}66`, borderRadius: 10, padding: '0 10px' }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: C.green }}>✓ Eligible on your account</span>
          <span style={{ marginLeft: 'auto', fontSize: 12, fontWeight: 800, color: C.gold }}>Apply for ungating →</span>
        </div>
        <div style={{ position: 'absolute', left: 14, right: 14, top: 432, height: 150, background: '#161616', border: `1px solid ${C.borderHi}`, borderRadius: 10, padding: '8px 12px', fontSize: 13 }}>
          <div style={{ fontWeight: 800, color: C.t2, marginBottom: 4 }}>Fee breakdown</div>
          {[['Referral', '£4.50'], ['FBA', '£3.65'], ['DST 2%', '£0.16'], ['Total fees', '£8.31']].map(([k, v], i) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderTop: i ? `1px solid ${C.border}` : 'none', fontWeight: i === 3 ? 800 : 500 }}>
              <span style={{ color: C.t3 }}>{k}</span>
              <span>{v}</span>
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', left: 14, right: 14, top: 598, display: 'flex', gap: 8 }}>
          {['Reverse Search', 'Log Win'].map((b) => (
            <span key={b} style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 13, fontWeight: 800, padding: '8px 0', borderRadius: 10, background: b.includes('Reverse') ? GOLD_GRADIENT : '#161616', color: b.includes('Reverse') ? C.bg : C.t2, border: b.includes('Reverse') ? 'none' : `1px solid ${C.borderHi}` }}>{b.includes('Reverse') ? <Search size={14} strokeWidth={2.4} /> : <PartyPopper size={14} strokeWidth={2.2} />}{b}</span>
          ))}
        </div>
        <div style={{ position: 'absolute', left: 14, right: 14, top: 648, fontSize: 11, color: C.t3 }}>Keepa · Camel · eBay sold · Google · EU prices · → Full breakdown</div>
      </div>
      <Tag light />
    </div>
  );
};
