export type SuspectId = "pete" | "jate" | "bot";

export const ALL_SUSPECT_IDS: readonly SuspectId[] = ["pete", "jate", "bot"] as const;

export type CharacterAction =
  | "SWEAT_WATERFALL"
  | "SHIFTY_EYES"
  | "FAKE_WHISTLE"
  | "HIDE_BEHIND_BACK"
  | "CHUG_DRINK_SHAKE"
  | "POINT_BLAME"
  | "FAKE_SLEEP_PEEK"
  | "OVERACT_SHOCK"
  | "SMUG_TEASE"
  | "SYSTEM_GLITCH"
  | "PUPPY_PLEAD"
  | "PANIC_TABLE_SLAM";

export const ALL_CHARACTER_ACTIONS: readonly CharacterAction[] = [
  "SWEAT_WATERFALL",
  "SHIFTY_EYES",
  "FAKE_WHISTLE",
  "HIDE_BEHIND_BACK",
  "CHUG_DRINK_SHAKE",
  "POINT_BLAME",
  "FAKE_SLEEP_PEEK",
  "OVERACT_SHOCK",
  "SMUG_TEASE",
  "SYSTEM_GLITCH",
  "PUPPY_PLEAD",
  "PANIC_TABLE_SLAM",
] as const;

export function isValidSuspectId(value: unknown): value is SuspectId {
  return value === "pete" || value === "jate" || value === "bot";
}

export function isValidCharacterAction(value: unknown): value is CharacterAction {
  return (
    typeof value === "string" &&
    (ALL_CHARACTER_ACTIONS as readonly string[]).includes(value)
  );
}

export interface SuspectProfile {
  id: SuspectId;
  thaiName: string;
  englishName: string;
  role: string;
  tagline: string;
  accentColor: string;
  bgClass: string;
  badgeClass: string;
  signatureActions: CharacterAction[];
  speechPitch: number;
  speechRate: number;
}

export const SUSPECT_PROFILES: Record<SuspectId, SuspectProfile> = {
  pete: {
    id: "pete",
    thaiName: "น้องพีท",
    englishName: "Pete",
    role: "อินเทิร์นขี้ลน",
    tagline: "เก็บทรงไม่อยู่เบอร์หนึ่ง แค่สบตาก็เหงื่อแตก!",
    accentColor: "#38BDF8",
    bgClass: "bg-sky-100",
    badgeClass: "bg-sky-300 text-slate-900",
    signatureActions: [
      "SWEAT_WATERFALL",
      "CHUG_DRINK_SHAKE",
      "HIDE_BEHIND_BACK",
      "SHIFTY_EYES",
      "PUPPY_PLEAD",
      "OVERACT_SHOCK",
    ],
    speechPitch: 1.2,
    speechRate: 1.15,
  },
  jate: {
    id: "jate",
    thaiName: "พี่เจต",
    englishName: "Jate",
    role: "ซีเนียร์ขอบตาดำ",
    tagline: "จอมปั่นหน้าตาย แกล้งหลับแต่แอบมองทุกช็อต!",
    accentColor: "#34D399",
    bgClass: "bg-emerald-100",
    badgeClass: "bg-emerald-300 text-slate-900",
    signatureActions: [
      "FAKE_SLEEP_PEEK",
      "SMUG_TEASE",
      "HIDE_BEHIND_BACK",
      "FAKE_WHISTLE",
      "CHUG_DRINK_SHAKE",
      "PANIC_TABLE_SLAM",
    ],
    speechPitch: 0.78,
    speechRate: 0.92,
  },
  bot: {
    id: "bot",
    thaiName: "ป้าบอท V.2",
    englishName: "Auntie Bot",
    role: "หุ่นแม่บ้านปากร้าย",
    tagline: "จอมโบ้ยระดับตำนาน ชี้นิ้วฟ้องเก่งกว่าสแกนไวรัส!",
    accentColor: "#F472B6",
    bgClass: "bg-pink-100",
    badgeClass: "bg-pink-300 text-slate-900",
    signatureActions: [
      "POINT_BLAME",
      "SYSTEM_GLITCH",
      "FAKE_WHISTLE",
      "SMUG_TEASE",
      "OVERACT_SHOCK",
      "SHIFTY_EYES",
    ],
    speechPitch: 1.38,
    speechRate: 1.08,
  },
};

export interface ActionMeta {
  code: CharacterAction;
  thaiName: string;
  emoji: string;
  shortDesc: string;
  miniBubbles: string[];
}

export const ACTION_META: Record<CharacterAction, ActionMeta> = {
  SWEAT_WATERFALL: {
    code: "SWEAT_WATERFALL",
    thaiName: "เหงื่อแตกเป็นน้ำตก",
    emoji: "💧",
    shortDesc: "หยดเหงื่อไหลพราก คิ้วลู่ ตัวสั่นถี่ๆ",
    miniBubbles: ["แฮ่กๆ แอร์เสียเหรอ!", "เหงื่อออกเฉยเลย...", "ร้อนจังครับพี่!"],
  },
  SHIFTY_EYES: {
    code: "SHIFTY_EYES",
    thaiName: "ตาเลิ่กลั่กกลอกซ้ายขวา",
    emoji: "👀",
    shortDesc: "รูม่านตาวิ่งซ้าย-ขวา ปากเม้มเส้นหยัก",
    miniBubbles: ["อย่ามองทางนี้สิ...", "เอ่อ... อากาศดีเนอะ", "ไม่เห็นรู้อะไรเลย~"],
  },
  FAKE_WHISTLE: {
    code: "FAKE_WHISTLE",
    thaiName: "ผิวปากทำทองไม่รู้ร้อน",
    emoji: "🎵",
    shortDesc: "ตัวเอียงหลบ ตาเหลือบเพดาน โน้ตลอยฟุ้ง",
    miniBubbles: ["ฟิ้วว~ ♪", "ไม่เกี๊ยวไม่เกี่ยว~", "เพลงนี้เพราะจัง ♫"],
  },
  HIDE_BEHIND_BACK: {
    code: "HIDE_BEHIND_BACK",
    thaiName: "แอบซ่อนของไว้ข้างหลัง",
    emoji: "🫣",
    shortDesc: "แขนไขว้หลังเกร็ง มีเงาวัตถุปริศนาโผล่แวบๆ",
    miniBubbles: ["อุ๊บส์! ไม่มีอะไรนะ!", "มือว่างเปล่าจ้า~", "ห้ามแอบดูข้างหลัง!"],
  },
  CHUG_DRINK_SHAKE: {
    code: "CHUG_DRINK_SHAKE",
    thaiName: "ยกซดน้ำกลบเกลื่อนมือสั่น",
    emoji: "🧋",
    shortDesc: "ยกแก้วซดรัวๆ มือสั่นกึกๆ แก้มป่อง",
    miniBubbles: ["อึกๆ คอแห้งจัง!", "ขอดูดน้ำแป๊บ...", "ชานมอร่อยเฉย~"],
  },
  POINT_BLAME: {
    code: "POINT_BLAME",
    thaiName: "ชี้นิ้วโบ้ยความผิดให้เพื่อน",
    emoji: "👉",
    shortDesc: "ชี้นิ้วพุ่งหาเพื่อนข้างๆ พร้อมป้าย ❗ เด้งรัว",
    miniBubbles: ["คนข้างๆ น่าสงสัยสุด!", "ถามคนนั้นเลยจ้า!", "ฉันเห็นนะบอกเลย!"],
  },
  FAKE_SLEEP_PEEK: {
    code: "FAKE_SLEEP_PEEK",
    thaiName: "แกล้งหลับกรนแต่แอบหรี่ตามอง",
    emoji: "💤",
    shortDesc: "ตาหนึ่งปิด ฟองจมูกพอง Zzz แต่อีกตาแอบหรี่มอง!",
    miniBubbles: ["คร่อก... (แอบมอง)", "Zzz ไม่รู้เรื่องเลย", "หลับอยู่นะ... (หรี่ตา)"],
  },
  OVERACT_SHOCK: {
    code: "OVERACT_SHOCK",
    thaiName: "อ้าปากค้างช็อกเว่อร์วัง",
    emoji: "😱",
    shortDesc: "กรามค้าง ตาโตเด้ง มือทาบแก้ม ตัวเด้งดึ๋ง",
    miniBubbles: ["หาาา?! จริงเหรอเนี่ย!", "โอ้โห ละครหลังข่าว!", "ช็อกแป๊บ!!"],
  },
  SMUG_TEASE: {
    code: "SMUG_TEASE",
    thaiName: "ยิ้มร้ายยักคิ้วท้าทาย",
    emoji: "😏",
    shortDesc: "ตาหรี่เจ้าเล่ห์ ยักคิ้วข้างเดียว ประกายดาววิ้งๆ",
    miniBubbles: ["ฮิๆ แน่จริงก็ชี้สิ~", "จับให้ได้นะบอส ✨", "มั่นใจเหรอจ๊ะ?"],
  },
  SYSTEM_GLITCH: {
    code: "SYSTEM_GLITCH",
    thaiName: "ช็อตเครื่องรวนควันขึ้นหัว",
    emoji: "⚡",
    shortDesc: "กระตุกแยกสี RGB ตาหมุน @_@ ควันขึ้นหัวปุ๋ยๆ",
    miniBubbles: ["ERROR 404 แถไม่ทัน!", "ช็อตแป๊บ บึ้ม!!", "ซีพียูโอเวอร์ฮีต!"],
  },
  PUPPY_PLEAD: {
    code: "PUPPY_PLEAD",
    thaiName: "ตาวาวบีบน้ำตาอ้อนวอน",
    emoji: "🥺",
    shortDesc: "ตากลมวิบวับ น้ำตาคลอ มือพนมกุมอกตัวหดเล็ก",
    miniBubbles: ["อย่าสงสัยหนูเลยน้า 🥺", "คนดีๆ จะทำลงเหรอ~", "ฮืออ เชื่อใจกันหน่อย!"],
  },
  PANIC_TABLE_SLAM: {
    code: "PANIC_TABLE_SLAM",
    thaiName: "ตบโต๊ะเถียงคอเป็นเอ็น",
    emoji: "💢",
    shortDesc: "พุ่งตัวข้างหน้า สองมือทุบโต๊ะ แก้มแดง เส้น Speedline",
    miniBubbles: ["ปัง!! ใส่ร้ายกันชัดๆ!", "ไม่จริงโว้ยยย!!", "หลักฐานอยู่ไหนฮะ!!"],
  },
};

export function pickAmbientBluff(
  suspectId: SuspectId,
  previousAction?: CharacterAction
): { action: CharacterAction; miniBubble: string } {
  const profile = SUSPECT_PROFILES[suspectId];
  // 70% chance to pick a signature bluff action, 30% chance any of the 12 actions
  const pool =
    Math.random() < 0.7 ? profile.signatureActions : [...ALL_CHARACTER_ACTIONS];
  const filtered = pool.filter((a) => a !== previousAction);
  const candidates = filtered.length > 0 ? filtered : pool;
  const action = candidates[Math.floor(Math.random() * candidates.length)];
  const bubbles = ACTION_META[action].miniBubbles;
  const miniBubble = bubbles[Math.floor(Math.random() * bubbles.length)];
  return { action, miniBubble };
}

export function pickOtherSuspect(excludeId: SuspectId): SuspectId {
  const others = ALL_SUSPECT_IDS.filter((id) => id !== excludeId);
  return others[Math.floor(Math.random() * others.length)];
}
