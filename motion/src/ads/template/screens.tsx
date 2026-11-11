import React from 'react';
import { Browser } from '../../screens/Browser';
import {
  CheckScreen,
  FinderScreen,
  InventoryScreen,
  LeadDetailScreen,
  LeadsDiscordScreen,
  ProfitScreen,
  Q4Screen,
  RetailerScreen,
  UngateScreen,
} from '../../screens/IcScreens';
import { CompanionScreen, ProfitTrackerScreen, SpreadsheetScreen } from '../../screens/MoreScreens';
import { BrandAnalyzerScreen, CatalogueScannerScreen, ReverseSearchScreen } from '../../screens/ToolScreens';
import { ScreenId } from './spec';

type Live = { live?: boolean; t0?: number; bought?: boolean };

export const SCREENS: Record<ScreenId, { url: string; chrome?: 'dark' | 'light'; el: (p: Live) => React.ReactNode }> = {
  retailer: { url: 'northgate-home.example/fairy-lights', chrome: 'light', el: () => <RetailerScreen i={0} /> },
  retailer2: { url: 'kestrel-toys.example/advent', chrome: 'light', el: () => <RetailerScreen i={1} /> },
  retailer3: { url: 'marlow-crafts.example/art-set', chrome: 'light', el: () => <RetailerScreen i={2} /> },
  check: { url: 'theinnercirclefba.com/leads/check', el: (p) => <CheckScreen live={p.live} t0={p.t0} /> },
  profit: { url: 'theinnercirclefba.com/tools/profit', el: (p) => <ProfitScreen live={p.live} t0={p.t0} /> },
  leadDetail: { url: 'theinnercirclefba.com/leads', el: (p) => <LeadDetailScreen bought={p.bought} /> },
  discord: { url: 'discord.com/channels/inner-circle', el: () => <LeadsDiscordScreen /> },
  inventory: { url: 'theinnercirclefba.com/dashboard/inventory', el: () => <InventoryScreen /> },
  ungate: { url: 'theinnercirclefba.com/ungate-database', el: () => <UngateScreen /> },
  finder: { url: 'theinnercirclefba.com/dashboard/product-finder', el: () => <FinderScreen /> },
  q4: { url: 'theinnercirclefba.com/q4', el: () => <Q4Screen /> },
  spreadsheet: { url: 'stock_tracker_FINAL_v7 (2).xlsx', chrome: 'light', el: () => <SpreadsheetScreen /> },
  profitTracker: { url: 'theinnercirclefba.com/dashboard/profit-tracker', el: () => <ProfitTrackerScreen /> },
  companion: { url: 'amazon.co.uk/dp/B0EXAMPLE2', chrome: 'light', el: () => <CompanionScreen /> },
  catalogue: { url: 'theinnercirclefba.com/catalog-scanner', el: () => <CatalogueScannerScreen /> },
  reverse: { url: 'theinnercirclefba.com/dashboard/reverse-search', el: () => <ReverseSearchScreen /> },
  brand: { url: 'theinnercirclefba.com/brand-analyzer', el: () => <BrandAnalyzerScreen /> },
};

export const ScreenCard: React.FC<{ id: ScreenId; width: number; live?: Live; url?: string; radius?: number; shadow?: boolean }> = ({ id, width, live = {}, url, radius, shadow }) => {
  const s = SCREENS[id];
  return (
    <Browser width={width} url={url ?? s.url} chrome={s.chrome} radius={radius} shadow={shadow}>
      {s.el(live)}
    </Browser>
  );
};
