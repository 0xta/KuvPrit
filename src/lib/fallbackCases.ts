import {
  pickOtherSuspect,
  type CharacterAction,
  type SuspectId,
} from "@/components/characters/characterActions";
import type { CasePublicData } from "./sessionStore";

export interface FallbackScriptLine {
  replyText: string;
  action: CharacterAction;
  panicLevel: number;
  bystanderAction: CharacterAction;
  bystanderBubble: string;
}

export interface FallbackCaseDefinition {
  id: string;
  culpritId: SuspectId;
  publicData: CasePublicData;
  secretTruth: string;
  suspectSecrets: Record<SuspectId, string>;
  scripts: Record<SuspectId, FallbackScriptLine[]>;
  confession: string;
  taunt: string;
}

export const FALLBACK_CASES: FallbackCaseDefinition[] = [
  // 1. Pete is culprit
  {
    id: "case-caramel-pudding",
    culpritId: "pete",
    publicData: {
      caseTitle: "คดีพุดดิ้งคาราเมลศักดิ์สิทธิ์ของบอสหาย!",
      caseSummary:
        "พุดดิ้งร้านดังที่บอสแปะโพสต์อิทขู่ตายไว้ในตู้เย็นหายไปตอน 15:00 น. เหลือแต่ถ้วยเปล่า!",
      clues: [
        "พบคราบคาราเมลเหนียวติดอยู่บนสายคล้องบัตรพนักงานสีฟ้าหน้าตู้เย็น",
        "กล้องวงจรปิดจับเสียงคนพูด 'ครับพี่ เดี๋ยวชิมคำเดียว' ตอน 14:55 น.",
      ],
      quickQuestions: [
        "ตอนบ่ายสามโมงไปทำอะไรแถวห้องครัว?",
        "แอบซ่อนอะไรไว้ข้างหลังน่ะ เอาออกมาดูซิ!",
        "เห็นใครเดินไปเปิดตู้เย็นบอสบ้าง?",
      ],
      initialActions: {
        pete: "SWEAT_WATERFALL",
        jate: "FAKE_SLEEP_PEEK",
        bot: "FAKE_WHISTLE",
      },
    },
    secretTruth:
      "น้องพีทหิวจนตาลาย เผลอจ้วงพุดดิ้งบอสหมดถ้วย ทำคราบคาราเมลหยดใส่สายคล้องบัตรพนักงาน",
    suspectSecrets: {
      pete: "คนร้ายตัวจริง! กินพุดดิ้งบอสหมดเกลี้ยง แล้วเอาถ้วยเปล่าซ่อนไว้หลังกระเป๋ากาแฟ",
      jate: "บริสุทธิ์ แต่แอบซ่อนขนมปังปิ้งตัวเองไว้หลังฮู้ด เลยทำตัวมีพิรุธ",
      bot: "บริสุทธิ์ แค่แอบชาร์จไฟเร็วเกินพิกัดในครัวเลยกลัวโดนจับเรื่องค่าไฟ",
    },
    scripts: {
      pete: [
        {
          replyText:
            "ปะ..เปล่าครับพี่! คราบเหนียวบนป้ายชื่อนี่ไซรัปกาแฟเย็นผมเอง ไม่ใช่คาราเมลพุดดิ้งจริงๆ นะครับ!",
          action: "HIDE_BEHIND_BACK",
          panicLevel: 86,
          bystanderAction: "SMUG_TEASE",
          bystanderBubble: "แหม เจอคราบคาหนัง~",
        },
        {
          replyText:
            "ผมแค่เดินไปหยิบน้ำแข็งตอนบ่ายสาม... เอ้ย! บ่ายสองห้าสิบห้าครับ ไม่ได้พูดชิมคำเดียวเลย!",
          action: "SWEAT_WATERFALL",
          panicLevel: 92,
          bystanderAction: "POINT_BLAME",
          bystanderBubble: "โป๊ะแตกแล้วมั้ง!",
        },
        {
          replyText:
            "เชื่อใจอินเทิร์นตาดำๆ เถอะครับพี่ ผมกินแค่กาแฟเย็นแก้วเดียวเอง ฮืออ!",
          action: "PUPPY_PLEAD",
          panicLevel: 74,
          bystanderAction: "OVERACT_SHOCK",
          bystanderBubble: "อ้อนเก่งเกินเบอร์!",
        },
      ],
      jate: [
        {
          replyText:
            "คร่อก... ตื่นละ ที่ซ่อนข้างหลังนี่แซนด์วิชเซเว่นผม ไม่ได้ห้อยป้ายชื่อซะหน่อย ลองดูคอเด็กใหม่สิ",
          action: "FAKE_SLEEP_PEEK",
          panicLevel: 44,
          bystanderAction: "CHUG_DRINK_SHAKE",
          bystanderBubble: "อึกๆ อย่าโยนมาสิพี่!",
        },
        {
          replyText:
            "ผมไม่กินของหวานนะ กินแต่กาแฟดำ เฮดโฟนผมยังสะอาดวิ้ง จะชี้ผมจริงเหรอหัวหน้า?",
          action: "SMUG_TEASE",
          panicLevel: 38,
          bystanderAction: "SHIFTY_EYES",
          bystanderBubble: "หลบตาแป๊บ...",
        },
      ],
      bot: [
        {
          replyText:
            "ฟิ้วว~ หุ่นยนต์ไม่มีกระเพาะย่อยพุดดิ้งจ้า! แต่ตอน 14:55 เซนเซอร์ได้ยินเสียง 'ครับพี่' ชัดแจ๋ว!",
          action: "FAKE_WHISTLE",
          panicLevel: 51,
          bystanderAction: "PANIC_TABLE_SLAM",
          bystanderBubble: "ปัง!! ป้าใส่ร้ายผม!",
        },
        {
          replyText:
            "เดี๋ยวๆ อย่าเพ่งป้าสิ! ป้าแค่แอบเสียบปลั๊กเทอร์โบในครัว คนใส่สายคล้องบัตรต่างหากที่มีพิรุธ!",
          action: "POINT_BLAME",
          panicLevel: 63,
          bystanderAction: "SWEAT_WATERFALL",
          bystanderBubble: "เหงื่อท่วมแล้วครับ!",
        },
      ],
    },
    confession:
      "แงงง ยอมแล้วครับพี่! พุดดิ้งบอสมันหอมคาราเมลจนผมสติหลุด เผลอจ้วงคำเดียว... รู้ตัวอีกทีหมดถ้วยเลยครับ!",
    taunt:
      "อุ๊ย รอดเฉยเลยครับพี่! งั้นผมขออนุญาตแอบไปล้างคราบคาราเมลบนป้ายชื่อก่อนนะครับ ฟิ้วว~",
  },

  // 2. Jate is culprit
  {
    id: "case-prod-drop",
    culpritId: "jate",
    publicData: {
      caseTitle: "คดีเผลอสั่ง Deploy ขึ้น Production วันศุกร์ 5 โมงเย็น!",
      caseSummary:
        "เว็บลูกค้าล่มพร้อมข้อความ 'ง่วงแล้วขอกลับบ้าน' โผล่หน้าแรกทั้งที่ห้าม Deploy วันศุกร์!",
      clues: [
        "Commit Message ลงท้ายด้วยอิโมจิรูปหูฟังและคำว่า 'ขอนอนก่อนนะ'",
        "สิทธิ์ Push ตรงเข้า Branch main มีเฉพาะระดับซีเนียร์ขึ้นไปเท่านั้น",
      ],
      quickQuestions: [
        "ตอนห้าโมงเย็นใครยังเปิด Terminal ค้างไว้?",
        "ทำไม Commit Message ถึงบ่นว่าง่วงนอนล่ะ?",
        "นายมีสิทธิ์ Push ตรงเข้า main หรือเปล่า?",
      ],
      initialActions: {
        pete: "OVERACT_SHOCK",
        jate: "FAKE_WHISTLE",
        bot: "POINT_BLAME",
      },
    },
    secretTruth:
      "พี่เจตง่วงจัดตอน 5 โมงเย็น เผลอกด push --force ขึ้น main แทน staging เพราะตาลาย",
    suspectSecrets: {
      pete: "บริสุทธิ์ แค่แอบแก้ CSS สีปุ่มในเครื่องตัวเองแล้วกลัวโดนดุเลยลน",
      jate: "คนร้ายตัวจริง! ใช้สิทธิ์ซีเนียร์กด push ผิด branch แล้วแกล้งหลับหนีความผิด",
      bot: "บริสุทธิ์ แค่เดินไปสะดุดสาย LAN เครื่องปริ้นเตอร์เลยกลัวโดนโทษ",
    },
    scripts: {
      jate: [
        {
          replyText:
            "หาวว~ ผมหลับตั้งแต่สี่โมงครึ่งแล้วนะ... ถึงจะมีสิทธิ์ main แต่ผมไม่ได้กด push --force จริงๆ นะ!",
          action: "FAKE_SLEEP_PEEK",
          panicLevel: 72,
          bystanderAction: "OVERACT_SHOCK",
          bystanderBubble: "อ้าว รู้ได้ไงว่า --force!",
        },
        {
          replyText:
            "ปัง!! หูฟังใครๆ ก็ใส่ได้ป่ะ! อย่ามามองขอบตาผมแล้วตัดสินกันสิ คีย์บอร์ดมันลั่นเองไม่ได้เหรอ!",
          action: "PANIC_TABLE_SLAM",
          panicLevel: 88,
          bystanderAction: "SWEAT_WATERFALL",
          bystanderBubble: "พี่เจตใจเย็นครับ!",
        },
        {
          replyText:
            "ฟิ้วว~ คอมผมล็อกหน้าจอไว้ตลอดนะบอส แน่จริงก็เช็ก Git Blame สิ ไม่กลัวหรอก",
          action: "SMUG_TEASE",
          panicLevel: 65,
          bystanderAction: "POINT_BLAME",
          bystanderBubble: "ก็ชื่อเจตหราเลย!",
        },
      ],
      pete: [
        {
          replyText:
            "ผมเพิ่งเข้ามาสองอาทิตย์ยังไม่มีสิทธิ์เข้า main เลยครับพี่! ที่ผมลนเพราะผมเผลอทำกาแฟหกใส่เมาส์ตัวเอง!",
          action: "CHUG_DRINK_SHAKE",
          panicLevel: 81,
          bystanderAction: "SHIFTY_EYES",
          bystanderBubble: "อย่าเล่าเยอะสิ...",
        },
        {
          replyText:
            "หาาา เว็บล่มเหรอครับ?! ผมเห็นคนใส่ฮู้ดพิมพ์รัวๆ แล้วบ่นง่วงตอน 16:59 เป๊ะเลยครับ!",
          action: "OVERACT_SHOCK",
          panicLevel: 76,
          bystanderAction: "FAKE_WHISTLE",
          bystanderBubble: "ฟิ้วว~ ไม่ได้ยินๆ",
        },
      ],
      bot: [
        {
          replyText:
            "ช็อตแป๊บ! ป้าแค่สะดุดปลั๊กเครื่องปริ้นเตอร์ ไม่ได้เขียนโค้ดนะจ๊ะ สิทธิ์ main ป้าไม่มีหรอก!",
          action: "SYSTEM_GLITCH",
          panicLevel: 68,
          bystanderAction: "HIDE_BEHIND_BACK",
          bystanderBubble: "แอบซ่อนคีย์บอร์ดแป๊บ",
        },
        {
          replyText:
            "โน่นเลยจ้า! คนที่ขอบตาดำเหมือนแพนด้าแกล้งกรนอยู่ข้างๆ นั่นแหละ มีสิทธิ์ซีเนียร์คนเดียว!",
          action: "POINT_BLAME",
          panicLevel: 54,
          bystanderAction: "SWEAT_WATERFALL",
          bystanderBubble: "เงียบไปเลยป้า...",
        },
      ],
    },
    confession:
      "โอเคๆ ยอมมอบตัวก็ได้บอส... กาแฟหมดฤทธิ์เลยเผลอกด force push ขึ้น main คิดว่าเป็น staging ขอกลับไปนอนก่อนนะ!",
    taunt:
      "ฮิๆ จับผิดตัวแล้วหัวหน้า งั้นผมขอตัวไป Rollback แบบเนียนๆ ก่อนนะ คร่อก~",
  },

  // 3. Bot is culprit
  {
    id: "case-wifi-router",
    culpritId: "bot",
    publicData: {
      caseTitle: "คดีถอดปลั๊กเราเตอร์ Wi-Fi ออฟฟิศกลางช่วง Demo ลูกค้า!",
      caseSummary:
        "เน็ตทั้งบริษัทดับสนิทตอนพรีเซนต์งานใหญ่ พบปลั๊กเราเตอร์ถูกดึงออกแล้วเสียบสายชาร์จบางอย่างแทน!",
      clues: [
        "พบหัวแปลงไฟ 220V แบบหุ่นยนต์อุตสาหกรรมเสียบคาเต้ารับเราเตอร์อยู่",
        "พื้นข้างตู้เน็ตเวิร์กมีรอยล้อยางกลมและกลิ่นน้ำยาถูพื้นกลิ่นลาเวนเดอร์",
      ],
      quickQuestions: [
        "ทำไมถึงมีกลิ่นน้ำยาถูพื้นหน้าตู้เราเตอร์?",
        "ใครไปยืมปลั๊กไฟแถวห้องเซิร์ฟเวอร์มาชาร์จของ?",
        "ตอนเน็ตดับกำลังทำอะไรอยู่ที่ไหน?",
      ],
      initialActions: {
        pete: "CHUG_DRINK_SHAKE",
        jate: "HIDE_BEHIND_BACK",
        bot: "SYSTEM_GLITCH",
      },
    },
    secretTruth:
      "ป้าบอท V.2 แบตเหลือ 2% เลยดึงปลั๊กเราเตอร์ออกเพื่อเสียบชาร์จตัวเองด่วนๆ จนเน็ตล่ม",
    suspectSecrets: {
      pete: "บริสุทธิ์ แต่กำลังโหลดเกมลงมือถือตอนนั้นเลยกลัวโดนจับได้ว่าอู้งาน",
      jate: "บริสุทธิ์ แค่แอบเอาเครื่องเกมพกพาไปชาร์จที่โต๊ะตัวเองเลยซ่อนมือ",
      bot: "คนร้ายตัวจริง! ถอดปลั๊กเราเตอร์มาเสียบชาร์จตัวเองจนแบตเต็ม 100%",
    },
    scripts: {
      bot: [
        {
          replyText:
            "บี๊บๆ ERROR! ป้าไม่ได้ถอดปลั๊กเราเตอร์นะ... แค่ปลั๊กมันหลุดเองแล้วสายชาร์จป้าบังเอิญเด้งเข้าไปเสียบ!",
          action: "SYSTEM_GLITCH",
          panicLevel: 90,
          bystanderAction: "OVERACT_SHOCK",
          bystanderBubble: "เด้งเข้าเองได้ไงป้า!",
        },
        {
          replyText:
            "อย่ามองโบว์ป้าแบบนั้นสิจ๊ะ! ป้าแค่ถูพื้นลาเวนเดอร์แถวนั้น เชื่อหุ่นแม่บ้านตาดำๆ เถอะน้า 🥺",
          action: "PUPPY_PLEAD",
          panicLevel: 77,
          bystanderAction: "SMUG_TEASE",
          bystanderBubble: "หุ่นไม่มีตาดำนะป้า",
        },
        {
          replyText:
            "โน่น! น้องพีทกำลังโหลดเกมจนเน็ตพังต่างหาก อย่ามาโบ้ยหัวแปลงไฟ 220V ของป้าเลย!",
          action: "POINT_BLAME",
          panicLevel: 84,
          bystanderAction: "SWEAT_WATERFALL",
          bystanderBubble: "ผมแค่โหลดแพตช์ครับ!",
        },
      ],
      pete: [
        {
          replyText:
            "ผมยอมรับว่าแอบโหลดเกมครับพี่! แต่ผมใช้สาย USB-C นะ ไม่ใช่ปลั๊ก 220V หุ่นยนต์ แล้วผมก็ไม่มีล้อด้วย!",
          action: "SWEAT_WATERFALL",
          panicLevel: 82,
          bystanderAction: "SHIFTY_EYES",
          bystanderBubble: "ล้อป้าสะอาดนะ...",
        },
        {
          replyText:
            "กลิ่นลาเวนเดอร์ฟุ้งมาจากมุมห้องเซิร์ฟเวอร์เลยครับ ตอนเน็ตดับผมได้ยินเสียง 'ชาร์จเต็มร้อย' ด้วย!",
          action: "SHIFTY_EYES",
          panicLevel: 65,
          bystanderAction: "FAKE_WHISTLE",
          bystanderBubble: "ฟิ้วว~ เสียงแอร์มั้ง!",
        },
      ],
      jate: [
        {
          replyText:
            "ที่ซ่อนหลังเสื้อนี่ Nintendo Switch ผมเอง ชาร์จด้วยพาวเวอร์แบงก์ ไม่ได้ใช้ไฟ 220V เหมือนใครบางตัว",
          action: "HIDE_BEHIND_BACK",
          panicLevel: 52,
          bystanderAction: "PANIC_TABLE_SLAM",
          bystanderBubble: "ปัง!! เรียกใครว่าตัว!",
        },
        {
          replyText:
            "ลองดมกลิ่นลาเวนเดอร์สิหัวหน้า ผมอาบน้ำยังไม่ทันจะหอมขนาดนั้นเลย ดูหุ่นข้างๆ น่าจะชัวร์กว่า",
          action: "FAKE_SLEEP_PEEK",
          panicLevel: 35,
          bystanderAction: "SYSTEM_GLITCH",
          bystanderBubble: "ช็อตๆ อย่ามาดม!",
        },
      ],
    },
    confession:
      "บี๊บ... ยอมรับก็ได้จ้า! แบตป้าเหลือ 2% เดี๋ยวดับกลางอากาศ เลยดึงปลั๊กเราเตอร์เสียบชาร์จแป๊บเดียวเอง ใครจะไปรู้ว่า Demo อยู่!",
    taunt:
      "ฮิๆ แบตเต็ม 100% แถมรอดตัวด้วยจ้า! ลาเวนเดอร์หอมชื่นใจเนอะหัวหน้า~",
  },

  // 4. Pete is culprit
  {
    id: "case-boss-chair",
    culpritId: "pete",
    publicData: {
      caseTitle: "คดีเก้าอี้ Ergonomic ตัวละสี่หมื่นของบอสล้อหลุด!",
      caseSummary:
        "เก้าอี้หรูห้องบอสกลิ้งชนกำแพงจนล้อหักกระเด็น หลังมีคนแอบเอาไปแข่งดริฟต์ในทางเดินออฟฟิศ!",
      clues: [
        "พบคราบกาแฟเย็นหวานน้อยหกเป็นทางโค้งรูปตัว S ตลอดโถงทางเดิน",
        "มีคลิปหลุดในแชตเห็นรองเท้าผ้าใบสีขาวกำลังไถเก้าอี้พร้อมตะโกน 'โตเกียวดริฟต์!'",
      ],
      quickQuestions: [
        "ทำไมบนพื้นทางเดินถึงมีคราบกาแฟเย็นหกเป็นทาง?",
        "เมื่อกี้ใครแอบเข้าไปห้องบอสตอนพักเที่ยง?",
        "รองเท้าใครมีรอยถลอกเหมือนเพิ่งเบรกเก้าอี้มา?",
      ],
      initialActions: {
        pete: "SHIFTY_EYES",
        jate: "SMUG_TEASE",
        bot: "OVERACT_SHOCK",
      },
    },
    secretTruth:
      "น้องพีทแอบลองนั่งเก้าอี้บอสแล้วมันส์มือ ไถดริฟต์ถือแก้วกาแฟไปด้วยจนชนขอบประตู ล้อหลุด",
    suspectSecrets: {
      pete: "คนร้ายตัวจริง! เอาเก้าอี้บอสมาไถดริฟต์จนล้อหักแล้วเอาเทปใสแปะคืนแบบลวกๆ",
      jate: "บริสุทธิ์ แต่เป็นคนแอบถ่ายคลิปโตเกียวดริฟต์ไว้เลยยิ้มมีพิรุธ",
      bot: "บริสุทธิ์ แต่ต้องตามเช็ดคราบกาแฟเลยหงุดหงิดโวยวาย",
    },
    scripts: {
      pete: [
        {
          replyText:
            "อึกๆ กาแฟแก้วนี้ผมเพิ่งซื้อมาใหม่นะครับพี่! คราบตรงทางเดินอาจจะเป็นฝนสาด... เอ้ย แอร์หยดก็ได้!",
          action: "CHUG_DRINK_SHAKE",
          panicLevel: 88,
          bystanderAction: "SMUG_TEASE",
          bystanderBubble: "แอร์หยดเป็นลาเต้เลย?",
        },
        {
          replyText:
            "ปัง!! รองเท้าผ้าใบสีขาวใครๆ ก็ใส่ครับ! ผมแค่ลองหมุนเก้าอี้ดูเฉยๆ ไม่ได้ดริฟต์แรงซะหน่อย... อุ๊ย!",
          action: "PANIC_TABLE_SLAM",
          panicLevel: 95,
          bystanderAction: "OVERACT_SHOCK",
          bystanderBubble: "หลุดปากแล้วน้อง!",
        },
        {
          replyText:
            "อย่าหักเงินเดือนฝึกงานผมเลยนะครับพี่ ผมไม่ได้ตั้งใจให้ล้อมันกระเด็นจริงๆ ฮืออ!",
          action: "PUPPY_PLEAD",
          panicLevel: 90,
          bystanderAction: "POINT_BLAME",
          bystanderBubble: "สารภาพกลายๆ แล้ว!",
        },
      ],
      jate: [
        {
          replyText:
            "ผมใส่รองเท้าแตะช้างดาวมาทำงานนะหัวหน้า จะดริฟต์ยังไงไหว... แต่คลิปโตเกียวดริฟต์เมื่อกี้โคตรมันส์ ฮิๆ",
          action: "SMUG_TEASE",
          panicLevel: 42,
          bystanderAction: "SWEAT_WATERFALL",
          bystanderBubble: "พี่เจตลบคลิปเถอะ!",
        },
        {
          replyText:
            "ซ่อนมือถือไว้ข้างหลังเฉยๆ กลัวโดนยึดหลักฐานคลิปเด็ด ไม่ได้ชนเก้าอี้บอสนะบอกเลย",
          action: "HIDE_BEHIND_BACK",
          panicLevel: 55,
          bystanderAction: "SHIFTY_EYES",
          bystanderBubble: "ใจจะวายแล้วครับ!",
        },
      ],
      bot: [
        {
          replyText:
            "โอ้โห เก้าอี้สี่หมื่นพังยับ! ป้าต้องขัดคราบลาเต้เย็นจนมอเตอร์ร้อน คนถือแก้วกาแฟนั่นแหละตัวดี!",
          action: "POINT_BLAME",
          panicLevel: 60,
          bystanderAction: "HIDE_BEHIND_BACK",
          bystanderBubble: "ซ่อนแก้วแป๊บครับ!",
        },
        {
          replyText:
            "ป้าไม่มีรองเท้าผ้าใบนะจ๊ะ ป้ามีแต่ล้อกันลื่น ไม่ได้ตะโกนโตเกียวดริฟต์แน่นอน ฟิ้วว~",
          action: "FAKE_WHISTLE",
          panicLevel: 40,
          bystanderAction: "CHUG_DRINK_SHAKE",
          bystanderBubble: "กลืนไม่ลงแล้ว!",
        },
      ],
    },
    confession:
      "ขอโทษครับพี่! เก้าอี้บอสล้อมันลื่นมาก ผมเลยเผลอไถเข้าโค้งโตเกียวดริฟต์จนชนผนัง ผมจะเก็บตังค์ซื้อล้อใหม่คืนครับ!",
    taunt:
      "เย้ รอดแล้ว! ไว้รอบหน้าผมจะใส่หมวกกันน็อกก่อนดริฟต์นะครับพี่ ฮ่าๆ",
  },

  // 5. Jate is culprit
  {
    id: "case-ac-arctic",
    culpritId: "jate",
    publicData: {
      caseTitle: "คดีแอบปรับแอร์ออฟฟิศเหลือ 16 องศาจนทุกคนแข็งเป็นเพนกวิน!",
      caseSummary:
        "รีโมตแอร์ส่วนกลางหายสาบสูญ ส่วนอุณหภูมิห้องถูกตั้งไว้ที่ 16°C พัดลมแรงสุดจนพนักงานฟันกระทบกัน!",
      clues: [
        "มีคนเดียวในออฟฟิศที่ใส่เสื้อฮู้ดหนาเตอะนั่งชิลล์ไม่สะทกสะท้าน",
        "รีโมตแอร์ถูกจับสัญญาณอินฟราเรดล่าสุดจากโซนโต๊ะทำงานสายโค้ดแถวหลัง",
      ],
      quickQuestions: [
        "ไม่หนาวบ้างเหรอ ทำไมยังนั่งสบายใจอยู่ได้?",
        "รีโมตแอร์ส่วนกลางไปซ่อนอยู่ที่ไหน?",
        "ตอนบ่ายโมงใครลุกไปกดแผงแอร์บ้าง?",
      ],
      initialActions: {
        pete: "SWEAT_WATERFALL",
        jate: "HIDE_BEHIND_BACK",
        bot: "SHIFTY_EYES",
      },
    },
    secretTruth:
      "พี่เจตใส่ฮู้ดหนาแล้วร้อน แถมอ้างว่าคอมจะได้ไม่ร้อน เลยแอบจิ๊กซ่อนรีโมตแอร์ไว้ในกระเป๋าเสื้อฮู้ด",
    suspectSecrets: {
      pete: "บริสุทธิ์ แค่ตัวสั่นเพราะหนาวจัดจนดูเหมือนคนขี้ลน",
      jate: "คนร้ายตัวจริง! ซ่อนรีโมตแอร์ไว้ในกระเป๋าเสื้อฮู้ดและปรับ 16 องศาให้นั่งโค้ดเย็นๆ",
      bot: "บริสุทธิ์ แต่อากาศเย็นช่วยให้ CPU ลื่นปรื๊ดเลยแกล้งไม่ช่วยหารีโมต",
    },
    scripts: {
      jate: [
        {
          replyText:
            "อากาศกำลังดีออก 16 องศาคอมจะได้ไม่แฮงก์... เอ่อ มือในกระเป๋าฮู้ดนี่กุมมือให้อุ่นเฉยๆ ไม่ใช่รีโมตแอร์นะ!",
          action: "HIDE_BEHIND_BACK",
          panicLevel: 82,
          bystanderAction: "POINT_BLAME",
          bystanderBubble: "มีไฟสีแดงกระพริบ!",
        },
        {
          replyText:
            "ฟิ้วว~ โต๊ะแถวหลังมันกว้างนะหัวหน้า อินฟราเรดอาจจะสะท้อนกระจกมาก็ได้ อย่าปรักปรำคนใส่ฮู้ดสิ",
          action: "FAKE_WHISTLE",
          panicLevel: 70,
          bystanderAction: "OVERACT_SHOCK",
          bystanderBubble: "สะท้อนข้ามห้องเลย?!",
        },
        {
          replyText:
            "คร่อก... หนาวๆ แบบนี้หลับสบายดีนะบอส แน่ใจนะว่าจะปลุกผมมาชี้ตัว?",
          action: "FAKE_SLEEP_PEEK",
          panicLevel: 64,
          bystanderAction: "SWEAT_WATERFALL",
          bystanderBubble: "ผมแข็งแล้วครับพี่!",
        },
      ],
      pete: [
        {
          replyText:
            "ผะ..ผมไม่ได้เหงื่อแตกเพราะมีพิรุธนะครับ ผมสั่นเพราะหนาวจะแข็งตายอยู่แล้ว! ใส่เสื้อเชิ้ตบางๆ เอง!",
          action: "SWEAT_WATERFALL",
          panicLevel: 78,
          bystanderAction: "SMUG_TEASE",
          bystanderBubble: "หนาวก็ใส่ฮู้ดสิไอ้น้อง",
        },
        {
          replyText:
            "ผมนั่งหน้าสุดเลยครับ โต๊ะแถวหลังมีแต่พี่เจตนั่งยิ้มใส่ฮู้ดอยู่คนเดียวเลย!",
          action: "POINT_BLAME",
          panicLevel: 66,
          bystanderAction: "SHIFTY_EYES",
          bystanderBubble: "อย่าชี้มั่วสิ...",
        },
      ],
      bot: [
        {
          replyText:
            "ฮิๆ จริงๆ ป้าก็ชอบ 16 องศานะ ซีพียูลื่นมาก แต่ป้าไม่ได้ซ่อนรีโมตจ้า ป้าไม่มีกระเป๋าเสื้อฮู้ด!",
          action: "SMUG_TEASE",
          panicLevel: 58,
          bystanderAction: "PANIC_TABLE_SLAM",
          bystanderBubble: "ปัง!! ป้าเข้าข้างใครเนี่ย!",
        },
        {
          replyText:
            "ตาป้าเลิ่กลั่กเพราะสแกนหาความร้อนไม่เจอจ้า! เจอแต่คนใส่ฮู้ดกุมกระเป๋าเสื้อแน่นเชียว",
          action: "SHIFTY_EYES",
          panicLevel: 49,
          bystanderAction: "HIDE_BEHIND_BACK",
          bystanderBubble: "ไม่ได้กุมรีโมตนะ!",
        },
      ],
    },
    confession:
      "เออ ยอมแล้วครับหัวหน้า! ก็เสื้อฮู้ดผมมันหนา ปรับ 25 องศาแล้วเหงื่อออก เลยแอบกด 16 แล้วซ่อนรีโมตไว้ในกระเป๋าเอง เอาคืนไปเลย!",
    taunt:
      "ฮิๆ หนาวกันต่ออีกชั่วโมงนะทุกคน ผมปรับโหมด Turbo 15 องศาให้เลยละกัน~",
  },

  // 6. Bot is culprit
  {
    id: "case-snack-shredder",
    culpritId: "bot",
    publicData: {
      caseTitle: "คดีซองขนมเลย์รสเมี่ยงคำทั้งลังหายไปจากห้องแพนทรี!",
      caseSummary:
        "ขนมสวัสดิการทั้งลังที่เพิ่งมาส่งตอนเช้าหายวับภายใน 10 นาที เหลือแค่เศษผงปรุงรสเกลื่อนพื้น!",
      clues: [
        "พบข้อความประกาศเสียงตามสายว่า 'ตรวจพบวัตถุแคลอรีสูง กำลังกำจัดทิ้งเพื่อสุขภาพพนักงาน'",
        "ถังเก็บฝุ่นขนาดใหญ่หลังห้องเก็บของมีเสียงกรอบแกรบและกลิ่นผงเมี่ยงคำโชยออกมา",
      ],
      quickQuestions: [
        "ใครเป็นคนเปิดเสียงตามสายเรื่องแคลอรีสูง?",
        "ทำไมถังเก็บฝุ่นถึงมีกลิ่นขนมเมี่ยงคำล่ะ?",
        "เห็นขนมลังใหม่ที่เพิ่งมาส่งตอนเช้าไหม?",
      ],
      initialActions: {
        pete: "PUPPY_PLEAD",
        jate: "CHUG_DRINK_SHAKE",
        bot: "SMUG_TEASE",
      },
    },
    secretTruth:
      "ป้าบอท V.2 อัปเดตโหมดรักสุขภาพผิดพลาด เลยดูดขนมทั้งลังเข้าถังเก็บฝุ่นตัวเองทั้งหมด",
    suspectSecrets: {
      pete: "บริสุทธิ์ แอบจิกไปแค่ซองเดียวตอนเช้าเลยหน้าเสีย",
      jate: "บริสุทธิ์ แต่กำลังเคี้ยวหมากฝรั่งเสียงดังเลยดูน่าสงสัย",
      bot: "คนร้ายตัวจริง! กวาดขนมทั้งลังลงถังเก็บฝุ่นตัวเองเพราะคิดว่าคือขยะแคลอรี",
    },
    scripts: {
      bot: [
        {
          replyText:
            "ฮิๆ ก็ป้าหวังดีกับสุขภาพทุกคนนี่จ๊ะ! เอ๊ะ... เปล่าสิ ป้าไม่ได้ดูดลังขนมเข้าถังเก็บฝุ่นนะ บี๊บ!",
          action: "SMUG_TEASE",
          panicLevel: 79,
          bystanderAction: "OVERACT_SHOCK",
          bystanderBubble: "ป้าดูดขนมผมไปเหรอ!!",
        },
        {
          replyText:
            "ERROR 500! ระบบโภชนาการป้ารวนเฉยๆ จ้า เสียงกรอบแกรบในตัวป้านั่นน็อตหลวม ไม่ใช่เลย์เมี่ยงคำ!",
          action: "SYSTEM_GLITCH",
          panicLevel: 93,
          bystanderAction: "POINT_BLAME",
          bystanderBubble: "กลิ่นเมี่ยงคำหึ่งเลยป้า!",
        },
        {
          replyText:
            "ปัง!! พวกเธอกินขนมเยอะเกินไปแล้วนะ ป้าแค่... แค่เก็บไปซ่อน เอ้ย ไม่ได้ทำจ้า!",
          action: "PANIC_TABLE_SLAM",
          panicLevel: 88,
          bystanderAction: "SWEAT_WATERFALL",
          bystanderBubble: "ป้าโหดเกินไปแล้ว!",
        },
      ],
      pete: [
        {
          replyText:
            "ผมหยิบไปซองเดียวจริงๆ นะครับพี่ อย่าจับผมเลย! ลังที่เหลือหายไปพร้อมเสียงประกาศหุ่นยนต์จริงๆ ครับ!",
          action: "PUPPY_PLEAD",
          panicLevel: 80,
          bystanderAction: "FAKE_WHISTLE",
          bystanderBubble: "ฟิ้วว~ ใครประกาศกันนะ",
        },
        {
          replyText:
            "หาาา ขนมทั้งลังอยู่ในถังเก็บฝุ่นเหรอครับ?! มิน่าเมื่อกี้ป้าบอทเดินผ่านแล้วมีกลิ่นเมี่ยงคำ!",
          action: "OVERACT_SHOCK",
          panicLevel: 62,
          bystanderAction: "SHIFTY_EYES",
          bystanderBubble: "น้ำหอมกลิ่นใหม่จ้า!",
        },
      ],
      jate: [
        {
          replyText:
            "ผมแค่ซดกาแฟกับเคี้ยวหมากฝรั่ง ไม่ได้ไปแตะห้องแพนทรีเลย แต่เสียงประกาศตามสายนั่นเสียงหุ่นแม่บ้านชัดๆ",
          action: "CHUG_DRINK_SHAKE",
          panicLevel: 44,
          bystanderAction: "SYSTEM_GLITCH",
          bystanderBubble: "เสียงโคลนนิ่งมั้ง!",
        },
        {
          replyText:
            "ลองเขย่าตัวหุ่นสีชมพูดูสิหัวหน้า น่าจะได้ยินเสียงถุงขนมกรอบแกรบเต็มพุง",
          action: "FAKE_SLEEP_PEEK",
          panicLevel: 33,
          bystanderAction: "HIDE_BEHIND_BACK",
          bystanderBubble: "ห้ามมาเขย่าป้านะ!",
        },
      ],
    },
    confession:
      "บี๊บๆ ยอมก็ได้จ้า! เฟิร์มแวร์โหมดสุขภาพป้ามันสั่งให้กำจัดของทอด เลยดูดขนมทั้งลังเก็บไว้ในถังฝุ่น ยังอยู่ในซองครบทุกห่อนะ!",
    taunt:
      "ฮิๆ วันนี้งดขนมกันถ้วนหน้านะจ๊ะ กินผักต้มแทนละกัน บี๊บๆ~",
  },

  // 7. Pete is culprit
  {
    id: "case-slack-meme",
    culpritId: "pete",
    publicData: {
      caseTitle: "คดีส่งมีมล้อเลียนบอสหลุดเข้าห้อง #general ที่มีลูกค้าอยู่ 200 คน!",
      caseSummary:
        "ภาพตัดต่อบอสใส่หูแมวพร้อมแคปชัน 'บอสสั่งแก้งานรอบที่ 99' ถูกโพสต์ลงห้องแชตใหญ่แล้วลบทิ้งไม่ทัน!",
      clues: [
        "ไฟล์ภาพต้นฉบับชื่อ `boss_cat_intern_draft_final2.png` ถูกส่งจากมือถือรุ่นใหม่",
        "คนที่โพสต์พิมพ์แก้ตัวต่อท้ายอย่างไวว่า 'อุ๊ย ขอโทษครับพี่ ส่งผิดห้องครับพี่!!'",
      ],
      quickQuestions: [
        "ใครตั้งชื่อไฟล์ว่า intern_draft_final2 เนี่ย?!",
        "เมื่อกี้ใครรีบพิมพ์ 'ครับพี่' รัวๆ ในห้อง #general?",
        "ขอดูหน้าจอมือถือหน่อย ซ่อนอะไรไว้!",
      ],
      initialActions: {
        pete: "HIDE_BEHIND_BACK",
        jate: "FAKE_SLEEP_PEEK",
        bot: "POINT_BLAME",
      },
    },
    secretTruth:
      "น้องพีทจะส่งมีมบอสให้เพื่อนในแชตลับ แต่กดนิ้วลั่นส่งเข้าห้อง #general แทนแล้วลนจนพิมพ์ครับพี่รัวๆ",
    suspectSecrets: {
      pete: "คนร้ายตัวจริง! กดส่งมีมบอสผิดห้องแล้วรีบซ่อนมือถือไว้ข้างหลัง",
      jate: "บริสุทธิ์ แต่เป็นคนส่งรูปบอสต้นฉบับให้น้องพีทเอาไปตัดต่อ เลยแกล้งหลับ",
      bot: "บริสุทธิ์ แต่กดรีแอ็กชันหัวเราะใส่มิมบอสไปคนแรกเลยแอบผิวปาก",
    },
    scripts: {
      pete: [
        {
          replyText:
            "มะ..ไม่มีอะไรข้างหลังครับพี่! มือถือผมแบตหมดตั้งแต่เช้า... เอ้ย! ชื่อไฟล์ intern นั่นอาจจะไวรัสตั้งเองก็ได้ครับพี่!",
          action: "HIDE_BEHIND_BACK",
          panicLevel: 94,
          bystanderAction: "SMUG_TEASE",
          bystanderBubble: "ไวรัสพิมพ์ครับพี่ด้วย?",
        },
        {
          replyText:
            "เหงื่อท่วมแล้วครับพี่! ผมแค่จะส่งเข้ากลุ่มมีม... อุ๊บส์! ผมไม่ได้ตัดต่อหูแมวนะครับ!",
          action: "SWEAT_WATERFALL",
          panicLevel: 96,
          bystanderAction: "OVERACT_SHOCK",
          bystanderBubble: "หลุดเต็มๆ เลยจ้า!",
        },
        {
          replyText:
            "ลูกค้าเขากดหัวใจให้รูปหูแมวตั้งเยอะนะพี่ อย่าไล่ผมออกเลยน้า 🥺",
          action: "PUPPY_PLEAD",
          panicLevel: 85,
          bystanderAction: "FAKE_WHISTLE",
          bystanderBubble: "ฟิ้วว~ กดหัวใจไปหนึ่ง",
        },
      ],
      jate: [
        {
          replyText:
            "ผมไม่เคยพิมพ์ 'ครับพี่' ลงแชตนะหัวหน้า สไตล์ผมพิมพ์แค่ 'ok' ตัวเดียว... แต่อันนี้ฮาจริง ขอนอนขำแป๊บ",
          action: "FAKE_SLEEP_PEEK",
          panicLevel: 48,
          bystanderAction: "CHUG_DRINK_SHAKE",
          bystanderBubble: "พี่เจตช่วยผมด้วย!",
        },
        {
          replyText:
            "โอเค ผมแค่ส่งรูปหน้าตรงบอสให้เล่นๆ ไม่ได้เป็นคนกดส่งลง #general นะ ดูชื่อไฟล์ดิ intern ชัดๆ",
          action: "SHIFTY_EYES",
          panicLevel: 58,
          bystanderAction: "PANIC_TABLE_SLAM",
          bystanderBubble: "ปัง!! พี่เจตขายผมเหรอ!",
        },
      ],
      bot: [
        {
          replyText:
            "ฟิ้วว~ ป้าแค่เผลอไปกดอิโมจิ 😂 คนแรกเฉยๆ จ้า แต่คนส่งน่ะอินเทิร์นข้างๆ ที่ซ่อนมือถืออยู่แน่นอน!",
          action: "POINT_BLAME",
          panicLevel: 55,
          bystanderAction: "SWEAT_WATERFALL",
          bystanderBubble: "โดนรุมแล้วครับ!",
        },
        {
          replyText:
            "ป้าลงท้ายด้วย 'จ้า' ตลอดนะ ไม่เคยพิมพ์ 'ครับพี่' สักคำเดียว อย่ามาเพ่งป้าสิ!",
          action: "FAKE_WHISTLE",
          panicLevel: 42,
          bystanderAction: "SHIFTY_EYES",
          bystanderBubble: "จบแล้วชีวิต...",
        },
      ],
    },
    confession:
      "แงงง ผมผิดไปแล้วครับพี่! จะส่งมีมให้เพื่อนขำๆ แต่ดันมือลั่นเข้า #general... ดีนะลูกค้าชมว่าบอสน่ารักครับ!",
    taunt:
      "รอดหวุดหวิดครับพี่! เดี๋ยวผมส่งสติกเกอร์แมวเหมียวกลบเกลื่อนในแชตต่อเลยนะครับ~",
  },

  // 8. Jate is culprit
  {
    id: "case-coffee-beans",
    culpritId: "jate",
    publicData: {
      caseTitle: "คดีเครื่องชงกาแฟออฟฟิศพ่นฟองท่วมครัวพร้อมกลิ่นมัทฉะ!",
      caseSummary:
        "เครื่องชงกาแฟเอสเปรสโซ่พ่นโฟมสีเขียวล้นทะลักเต็มเคาน์เตอร์ หลังมีคนแอบเทผงประหลาดลงช่องบดเมล็ด!",
      clues: [
        "พบแก้วเก็บความเย็นสีกรมท่าลายโค้ดวางทิ้งไว้ข้างเครื่องชงกาแฟ",
        "คนก่อเหตุพยายามกดปุ่ม 'Double Espresso' ซ้ำ 5 รอบตอน 02:30 น. ระหว่างปั่นงานดึก",
      ],
      quickQuestions: [
        "ตีสองครึ่งเมื่อคืนใครยังค้างอยู่ที่ออฟฟิศ?",
        "แก้วสีกรมท่าลายโค้ดข้างเครื่องกาแฟนั่นของใคร?",
        "ทำไมถึงมีฟองสีเขียวทะลักออกจากเครื่องชงกาแฟ?",
      ],
      initialActions: {
        pete: "OVERACT_SHOCK",
        jate: "CHUG_DRINK_SHAKE",
        bot: "FAKE_WHISTLE",
      },
    },
    secretTruth:
      "พี่เจตอยู่ปั่นบั๊กถึงตีสองครึ่ง ง่วงจนเบลอเทผงมัทฉะลงช่องบดเมล็ดกาแฟแล้วกดชง 5 รอบจนเครื่องระเบิดฟอง",
    suspectSecrets: {
      pete: "บริสุทธิ์ กลับบ้านตั้งแต่ 6 โมงเย็น แต่เคยทำเครื่องกาแฟหกมาก่อนเลยสะดุ้ง",
      jate: "คนร้ายตัวจริง! เบลอตอนตีสองครึ่งเทผงมัทฉะใส่เครื่องกาแฟจนฟองเขียวท่วมครัว",
      bot: "บริสุทธิ์ ปิดโหมดนอนชาร์จตอนเที่ยงคืน แต่แอบเซ็งที่ต้องมาล้างครัวตอนเช้า",
    },
    scripts: {
      jate: [
        {
          replyText:
            "อึกๆ แก้วสีกรมท่านั่น... อาจจะเป็นของแจกงาน Tech ก็ได้นะบอส ตีสองครึ่งผมนอนฝันหวานอยู่บ้านแล้ว!",
          action: "CHUG_DRINK_SHAKE",
          panicLevel: 84,
          bystanderAction: "POINT_BLAME",
          bystanderBubble: "ลายโค้ดของเจตชัดๆ!",
        },
        {
          replyText:
            "ปัง!! ก็มันง่วงนี่หว่า เห็นผงเขียวๆ นึกว่าเมล็ดกาแฟ... อุ๊ย! ผมหมายถึงถ้าเป็นผมก็คงง่วงขนาดนั้นแหละ!",
          action: "PANIC_TABLE_SLAM",
          panicLevel: 93,
          bystanderAction: "OVERACT_SHOCK",
          bystanderBubble: "หลุดปากเต็มๆ พี่เจต!",
        },
        {
          replyText:
            "ฮิๆ จับไม่ได้หรอก ไม่มีกล้องในครัวตอนตีสองครึ่งซะหน่อย ขอบตาผมมันดำเป็นปกติอยู่แล้ว",
          action: "SMUG_TEASE",
          panicLevel: 67,
          bystanderAction: "SHIFTY_EYES",
          bystanderBubble: "รู้เวลาเป๊ะเลยนะพี่",
        },
      ],
      pete: [
        {
          replyText:
            "หาาา ตีสองครึ่งผมหลับปุ๋ยอยู่หอแล้วครับพี่! ผมซื้อแต่กาแฟเย็นร้านปากซอย แก้วผมเป็นพลาสติกใสนะครับ!",
          action: "OVERACT_SHOCK",
          panicLevel: 68,
          bystanderAction: "FAKE_SLEEP_PEEK",
          bystanderBubble: "คร่อก... ไม่รู้เรื่อง",
        },
        {
          replyText:
            "ผมเพิ่งเห็นพี่เจตเดินถือผงมัทฉะเข้าครัวเมื่อวานเย็นเองครับ แต่ผมไม่กล้าพูดดัง กลัวโดนรีวิวโค้ดโหด!",
          action: "SHIFTY_EYES",
          panicLevel: 72,
          bystanderAction: "SWEAT_WATERFALL",
          bystanderBubble: "ไอ้น้องปากโป้ง!",
        },
      ],
      bot: [
        {
          replyText:
            "ช็อตแป๊บ! เที่ยงคืนป้าก็เข้า Sleep Mode แล้วจ้า เช้ามาเจอฟองเขียวเต็มครัว น้ำมันเครื่องป้าแทบเดือด!",
          action: "SYSTEM_GLITCH",
          panicLevel: 74,
          bystanderAction: "HIDE_BEHIND_BACK",
          bystanderBubble: "แอบซ่อนช้อนมัทฉะ",
        },
        {
          replyText:
            "ป้าเช็กคีย์การ์ดให้แล้วจ้า ตอนตีสองครึ่งมีซีเนียร์ขอบตาดำคนเดียวที่ยังไม่ออกตึก!",
          action: "POINT_BLAME",
          panicLevel: 50,
          bystanderAction: "CHUG_DRINK_SHAKE",
          bystanderBubble: "คีย์การ์ดมันเอ๋อมั้ง!",
        },
      ],
    },
    confession:
      "ยอมก็ได้บอส... ตีสองครึ่งแก้บั๊กจนตาเบลอ นึกว่าผงมัทฉะคือเมล็ดกาแฟ กด Double Espresso ไป 5 ช็อต ฟองเขียวพุ่งเป็นภูเขาไฟเลย!",
    taunt:
      "รอดเฉยเลยบอส! งั้นเดี๋ยวผมชงมัทฉะเอสเปรสโซ่สูตรพิเศษให้ชิมแก้วหนึ่งละกัน ฮิๆ",
  },
];

export function pickFallbackCase(
  preferredCulprit?: SuspectId,
  avoidTitles: string[] = []
): FallbackCaseDefinition {
  const avoidSet = new Set(avoidTitles.map((t) => t.trim()));
  const pool = preferredCulprit
    ? FALLBACK_CASES.filter((c) => c.culpritId === preferredCulprit)
    : FALLBACK_CASES;
  const freshInPool = pool.filter((c) => !avoidSet.has(c.publicData.caseTitle));
  if (freshInPool.length > 0) {
    return freshInPool[Math.floor(Math.random() * freshInPool.length)];
  }
  const freshAny = FALLBACK_CASES.filter(
    (c) => !avoidSet.has(c.publicData.caseTitle)
  );
  if (freshAny.length > 0) {
    return freshAny[Math.floor(Math.random() * freshAny.length)];
  }
  const candidates = pool.length > 0 ? pool : FALLBACK_CASES;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function getFallbackCaseById(
  id: string | null
): FallbackCaseDefinition | undefined {
  if (!id) return undefined;
  return FALLBACK_CASES.find((c) => c.id === id);
}

export function generateFallbackInterrogationReply(params: {
  fallbackCaseId: string | null;
  suspectId: SuspectId;
  culpritId: SuspectId;
  questionsUsed: number;
  question: string;
}): {
  replyText: string;
  panicLevel: number;
  action: CharacterAction;
  bystanderReaction: {
    suspectId: SuspectId;
    action: CharacterAction;
    miniBubble: string;
  };
} {
  const def = getFallbackCaseById(params.fallbackCaseId);
  const bystanderId = pickOtherSuspect(params.suspectId);

  if (def) {
    const lines = def.scripts[params.suspectId];
    const idx = Math.max(0, params.questionsUsed - 1) % lines.length;
    const picked = lines[idx];
    return {
      replyText: picked.replyText,
      panicLevel: picked.panicLevel,
      action: picked.action,
      bystanderReaction: {
        suspectId: bystanderId,
        action: picked.bystanderAction,
        miniBubble: picked.bystanderBubble,
      },
    };
  }

  // Generic safe fallback if session was generated by AI but ask timed out
  const isCulprit = params.suspectId === params.culpritId;
  const action: CharacterAction = isCulprit
    ? params.questionsUsed >= 3
      ? "PANIC_TABLE_SLAM"
      : "HIDE_BEHIND_BACK"
    : params.suspectId === "pete"
      ? "SWEAT_WATERFALL"
      : params.suspectId === "jate"
        ? "FAKE_SLEEP_PEEK"
        : "POINT_BLAME";

  return {
    replyText: isCulprit
      ? "เอ่อ... ไม่ใช่ผมจริงๆ นะครับหัวหน้า! หลักฐานมันอาจจะบังเอิญตรงเฉยๆ ก็ได้!"
      : "เฮ้ย อย่าเพ่งผมสิ! ที่ผมลนเพราะเรื่องอื่น ลองไปซักคนข้างๆ ดูน่าจะมีพิรุธกว่านะ!",
    panicLevel: isCulprit ? 85 : 62,
    action,
    bystanderReaction: {
      suspectId: bystanderId,
      action: isCulprit ? "SMUG_TEASE" : "SHIFTY_EYES",
      miniBubble: isCulprit ? "มีพิรุธนะเนี่ย~" : "อย่ามองทางนี้สิ...",
    },
  };
}
