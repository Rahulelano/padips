/**
 * Curated lifestyle photography (Unsplash, free licence).
 * Replace these with official PADIPS product photography when available —
 * every image in the store is referenced from this one registry.
 */
export const u = (id: string, w = 1200) =>
  id.startsWith('/') || id.startsWith('http')
    ? id
    : `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const IMG = {
  notebookPen: '1531346878377-a5be20888e57',
  notebookGlasses: '1517842645767-c639042777db',
  kraftBag: '1544816155-12df9643f363',
  paperTexture: '1586075010923-2dd4570fb338',
  stationeryMix: '1456735190827-d1262f71b8a3',
  colourPencils: '1513542789411-b6a5d4f31634',
  leatherBag: '1598532163257-ae3c6b2524b6',
  journalWriting: '1484480974693-6ca0a78fb36b',
  plannerCoffee: '/eco-planner.jpg',
  ecoPlanner: '/eco-planner.jpg',
  deskWriting: '1517971129774-8a2b38fa128e',
  deskTop: '1497032628192-86f99bcd76bc',
  laptopJournal: '1501504905252-473c47e087f8',
  deskNotebook: '1452421822248-d4c2b47f0c81',
  books: '1512820790803-83ca734da794',
  soil: '1416879595882-3373a0480b5b',
  seedlings: '1466692476868-aef1dfb1e735',
  tree: '1502082553048-f009c37129b9',
  forest: '1441974231531-c6227db76b6e',
  plant: '1509423350716-97f9360b4e09',
  laptopSweater: '1515378791036-0648a3ef77b2',
  fountainPen: '1455390582262-044cdead277a',
  spiralNotebook: '1471107340929-a87cd0f5b5f3',
  giftBlack: '1607344645866-009c320b63e0',
  giftPink: '1549465220-1a8b9238cd48',
  giftRed: '1513885535751-8b9238bd345a',
  teamOffice: '1531545514256-b1400bc00f31',
  penTeal: '1585336261022-680e295ce3fe',
  paperStack: '1544377193-33dcf4d68fb5',
  pastelPencils: '1568205612837-017257d2310a',
  officeMeeting: '1600880292203-757bb62b4baf',
  monstera: '1525498128493-380d1990a112',
  minimalDesk: '1518655048521-f130df041f66',
  laptopDesk: '1499750310107-5fef28a66643',
  journalLeaves: '1528938102132-4a9276b8e320',
  toteBag: '1572196284554-4e321b0e7e0b',
  stationeryFlat: '1597484661643-2f5fef640dd1',
  workBag: '1614179689702-355944cd0918',
  checklist: '1606326608606-aa0b62935f2b',
  clipboard: '1586282391129-76a6df230234',
  minimalPen: '1583485088034-697b5bc54ccd',
  heroWriting: '1488190211105-8b0e65b80b4e',
  heroEcoStationery: '/hero-eco-stationery.jpg',
  heroEcoOffice: '/hero-eco-office.jpg',
  heroEcoGifting: '/hero-eco-gifting.jpg',
} as const;

export type ImgKey = keyof typeof IMG;
export const img = (key: ImgKey, w = 1200) => u(IMG[key], w);
