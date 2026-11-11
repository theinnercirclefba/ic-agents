// Look-alike screens for Catalogue Scanner, Reverse ASIN Search and Brand Analyzer,
// built from the real pages in inner-circle-website (see ads/CLAIMS.md). Example data.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, FONT, MONO, GOLD_GRADIENT } from '../kit/tokens';
import { LEADS, feeStack } from './IcScreens';

const Tag = () => (
  <div style={{ position: 'absolute', right: 16, bottom: 12, fontSize: 12, fontWeight: 700, letterSpacing: 1.5, color: '#666', border: '1px solid #2a2a2a', borderRadius: 99, padding: '3px 10px', background: '#0d0d0d' }}>EXAMPLE DATA</div>
);

const ToolShell: React.FC<{ active: string; title: string; sub?: string; children: React.ReactNode }> = ({ active, title, sub, children }) => (
  <div style={{ position: 'absolute', inset: 0, background: C.bg, color: C.t1, fontFamily: FONT }}>
    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 236, background: '#0d0d0d', borderRight: `1px solid ${C.border}`, padding: '22px 14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 8px 22px' }}>
        <Img src={staticFile('logo.png')} style={{ width: 34, height: 34 }} />
        <div style={{ fontWeight: 900, fontSize: 15, lineHeight: 1.1 }}>
          Inner Circle
          <div style={{ color: C.gold, fontSize: 11, letterSpacing: 2 }}>MEMBER TOOLS</div>
        </div>
      </div>
      {['Dashboard', 'Leads', 'Profit Tracker', 'Inventory Tracker', 'Catalogue Scanner', 'Product Finder', 'Reverse ASIN Search', 'Brand Analyzer', 'Ungate Database'].map((n) => (
        <div key={n} style={{ padding: '9px 12px', borderRadius: 10, fontSize: 15, fontWeight: n === active ? 800 : 500, color: n === active ? C.bg : '#9a9a9a', background: n === active ? GOLD_GRADIENT : 'transparent', marginBottom: 3 }}>{n}</div>
      ))}
    </div>
    <div style={{ position: 'absolute', left: 266, right: 30, top: 22 }}>
      <div style={{ fontSize: 26, fontWeight: 900 }}>{title}</div>
      {sub && <div style={{ fontSize: 14, color: C.t3, marginTop: 6 }}>{sub}</div>}
    </div>
    <div style={{ position: 'absolute', left: 266, right: 30, top: 96 }}>{children}</div>
    <Tag />
  </div>
);
const pill = (txt: string, col: string) => (
  <span style={{ fontSize: 12, fontWeight: 800, color: col, border: `1px solid ${col}66`, borderRadius: 99, padding: '2px 9px', whiteSpace: 'nowrap' }}>{txt}</span>
);

/** Catalogue Scanner results (real: /catalog-scanner/[jobId]). */
export const CatalogueScannerScreen: React.FC = () => {
  const rows: string[][] = [
    ['🟢', 'Pet Shampoo 500ml', '£3.10', '£9.99', '£4.12', '£2.77', '89%', '~210', 'Eligible'],
    ['🟢', 'Garden Kneeler Pad', '£4.25', '£12.49', '£4.86', '£3.38', '80%', '~140', 'Eligible'],
    ['🟡', 'LED Torch, 2 pack', '£5.60', '£11.99', '£4.35', '£2.04', '36%', '~95', 'Approval'],
    ['🟠', 'Cable Tidy Kit', '£6.80', '£12.99', '£4.62', '£1.57', '23%', '~60', 'Eligible'],
    ['🔴', 'Desk Organiser', '£8.90', '£13.99', '£4.80', '£0.29', '3%', '~40', 'Eligible'],
  ];
  const cols = '0.4fr 2fr 0.7fr 0.7fr 0.7fr 0.7fr 0.6fr 0.8fr 0.9fr';
  return (
    <ToolShell active="Catalogue Scanner" title="Catalogue Scanner · supplier_list.xlsx" sub="Upload a wholesale catalogue → live profit for every ASIN">
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        {['🏭 Wholesale · high volume', '💸 OA · quick flip', '🛒 RA · conservative'].map((t, i) => (
          <span key={t} style={{ fontSize: 13, fontWeight: 800, padding: '6px 12px', borderRadius: 99, background: i === 0 ? C.gold : C.surface, color: i === 0 ? C.bg : C.t2, border: `1px solid ${i === 0 ? C.gold : C.borderHi}` }}>{t}</span>
        ))}
        <span style={{ marginLeft: 'auto', fontSize: 13, fontWeight: 800, color: C.t2 }}>⬇ Export visible rows (CSV)</span>
      </div>
      <div style={{ background: C.surface, border: `1px solid ${C.borderHi}`, borderRadius: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: cols, padding: '0 14px', height: 34, alignItems: 'center', fontSize: 11, fontWeight: 700, letterSpacing: 1, color: C.t3, borderBottom: `1px solid ${C.border}` }}>
          <span></span><span>PRODUCT</span><span>BUY</span><span>SELL</span><span>FEES</span><span>PROFIT</span><span>ROI</span><span>SALES/MO</span><span>ELIGIBILITY</span>
        </div>
        {rows.map((r) => (
          <div key={r[1]} style={{ display: 'grid', gridTemplateColumns: cols, padding: '0 14px', height: 52, alignItems: 'center', fontSize: 14, borderBottom: `1px solid ${C.border}` }}>
            <span>{r[0]}</span>
            <span style={{ fontWeight: 700 }}>{r[1]}</span>
            <span>{r[2]}</span>
            <span>{r[3]}</span>
            <span style={{ color: C.t3 }}>{r[4]}</span>
            <span style={{ color: C.green, fontWeight: 800 }}>{r[5]}</span>
            <span style={{ fontWeight: 800 }}>{r[6]}</span>
            <span style={{ color: C.t2 }}>{r[7]}</span>
            <span>{pill(r[8], r[8] === 'Eligible' ? C.green : C.amber)}</span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
        {pill('🚫 IP risk', C.red)}
        {pill('🚫 Amazon owns', C.red)}
        {pill('⚠️ Price spike', C.amber)}
        {pill('🐢 Slow', C.t3)}
      </div>
    </ToolShell>
  );
};

/** Reverse ASIN Search (real: /dashboard/reverse-search). */
export const ReverseSearchScreen: React.FC = () => {
  const g = (p: number) => '£' + (p / 100).toFixed(2);
  const alt = (() => {
    // the LED lights at a second (dearer) retailer, same fee stack
    const buyP = 1599;
    const profitP = 2999 - feeStack(2999, 365).total - buyP;
    return [g(profitP), `${Math.round((profitP * 100) / buyP)}%`];
  })();
  const [a, b] = LEADS;
  const items: [string, string[][]][] = [
    [a.title, [['Northgate Home', g(a.buyP), '✓ Exact match', g(a.profit * 100), `${a.roi}%`], ['Kestrel Home', '£15.99', '✓ Strong match', alt[0], alt[1]]]],
    ['Wooden Advent Calendar', [['Marlow Crafts', g(b.buyP), 'Likely match', g(b.profit * 100), `${b.roi}%`]]],
  ];
  return (
    <ToolShell active="Reverse ASIN Search" title="Reverse ASIN Search" sub="Paste ASINs → find the same product at UK retailers">
      <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
        <div style={{ flex: 1, height: 80, background: C.surface, border: `1px solid ${C.borderHi}`, borderRadius: 12, padding: '10px 14px', fontFamily: MONO, fontSize: 13, color: C.t3 }}>B0EXAMPLE2<br />B0EXAMPLE3<br />B0EXAMPLE4 …</div>
        <div style={{ alignSelf: 'center', fontSize: 14, fontWeight: 800, color: C.bg, background: GOLD_GRADIENT, borderRadius: 10, padding: '12px 18px' }}>Search retailers</div>
      </div>
      {items.map(([title, matches]) => (
        <div key={title} style={{ background: C.surface, border: `1px solid ${C.borderHi}`, borderRadius: 12, padding: '12px 14px', marginBottom: 12 }}>
          <div style={{ fontWeight: 800, fontSize: 16 }}>
            {title} <span style={{ color: C.t3, fontWeight: 500, fontSize: 13 }}>· Amazon Buy Box £29.99</span>
          </div>
          {matches.map(([shop, price, conf, profit, roi]) => (
            <div key={shop} style={{ display: 'grid', gridTemplateColumns: '1.6fr 0.8fr 1.2fr 0.8fr 0.6fr', alignItems: 'center', height: 44, borderTop: `1px solid ${C.border}`, marginTop: 8, fontSize: 14 }}>
              <span style={{ fontWeight: 700 }}>{shop}</span>
              <span>{price}</span>
              <span>{pill(conf, conf.startsWith('✓') ? C.green : C.amber)}</span>
              <span style={{ color: C.green, fontWeight: 800 }}>{profit}</span>
              <span style={{ fontWeight: 800 }}>{roi}</span>
            </div>
          ))}
        </div>
      ))}
      <div style={{ fontSize: 12, color: C.t3 }}>Matched by barcode, then title + brand, then image. Retailer names are examples.</div>
    </ToolShell>
  );
};

/** Brand Analyzer (real: /brand-analyzer). Capped at top 100 by sales rank. */
export const BrandAnalyzerScreen: React.FC = () => {
  const rows: string[][] = [
    ['Lumiere Home Candle, Fig', '#2,410', '~150', '5', '£14.99', 'Ungated'],
    ['Lumiere Home Diffuser', '#3,880', '~110', '7', '£19.99', 'Ungated'],
    ['Lumiere Home Gift Set', '#6,120', '~70', '3', '£24.99', 'Approval needed'],
    ['Lumiere Home Room Spray', '#9,540', '~45', '9', '£9.99', 'Ungated'],
  ];
  const cols = '2.3fr 0.8fr 0.9fr 0.7fr 0.8fr 1.2fr';
  return (
    <ToolShell active="Brand Analyzer" title="Brand Analyzer · Lumiere Home" sub="Type a brand → see its listings on Amazon UK (top 100 by sales rank)">
      <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
        {[['ASINs analysed', '64'], ['Est. £2+ profit rows', '19'], ['Combined monthly sales', '~2,900']].map(([k, v]) => (
          <div key={k} style={{ flex: 1, background: C.surface, border: `1px solid ${C.borderHi}`, borderRadius: 12, padding: '10px 14px' }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: C.t3, textTransform: 'uppercase' }}>{k}</div>
            <div style={{ fontSize: 26, fontWeight: 900, marginTop: 4 }}>{v}</div>
          </div>
        ))}
      </div>
      <div style={{ background: C.surface, border: `1px solid ${C.borderHi}`, borderRadius: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: cols, padding: '0 14px', height: 34, alignItems: 'center', fontSize: 11, fontWeight: 700, letterSpacing: 1, color: C.t3, borderBottom: `1px solid ${C.border}` }}>
          <span>TITLE</span><span>RANK</span><span>EST. SALES/MO</span><span>FBA</span><span>BUY BOX</span><span>ELIGIBILITY</span>
        </div>
        {rows.map((r) => (
          <div key={r[0]} style={{ display: 'grid', gridTemplateColumns: cols, padding: '0 14px', height: 52, alignItems: 'center', fontSize: 14, borderBottom: `1px solid ${C.border}` }}>
            <span style={{ fontWeight: 700 }}>{r[0]}</span>
            <span>{r[1]}</span>
            <span style={{ color: C.t2 }}>{r[2]}</span>
            <span>{r[3]}</span>
            <span>{r[4]}</span>
            <span>{pill(r[5], r[5] === 'Ungated' ? C.green : C.amber)}</span>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 10, fontSize: 12, color: C.t3 }}>Fictional brand. Eligibility needs your seller account connected.</div>
    </ToolShell>
  );
};
