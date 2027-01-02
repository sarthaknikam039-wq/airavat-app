export type LiveUpdateItem = {
  id: string;
  badge: { mr: string; hi: string; en: string };
  badgeColor: 'emerald' | 'amber' | 'rose' | 'cyan';
  title: { mr: string; hi: string; en: string };
  lastDate: { mr: string; hi: string; en: string };
  desc: { mr: string; hi: string; en: string };
  category: string;
};

// ✅ FAKT ITHECH UPDATE KARA — MAIN page.tsx LA HAAT LAVAYCHI GARAJ NAHI!
// तात्पुरते बंद केले आहे (डेटा रिकामा ठेवला आहे जेणेकरून app/page.tsx चा import तुटणार नाही)
export const LIVE_FORM_UPDATES: LiveUpdateItem[] = [];