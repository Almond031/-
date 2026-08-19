"use client";

import { useEffect, useState } from "react";

type Mode = "guide" | "feeling";
type Target = "xhs" | "moments";

interface TripCard {
  id: string;
  number: string;
  date: string;
  phrase: string;
  title: string;
  subtitle: string;
  place: string;
  kind: string;
  image?: string;
}

interface Voice {
  id: string;
  label: string;
  tag: string;
  note: string;
  seeds: string[];
  bodies: string[];
  endings: string[];
  funny?: boolean;
}

interface GeneratedResult {
  card: TripCard;
  titles: string[];
  body: string;
  tags: string[];
  checklist: ChecklistItem[];
  voiceLabel: string;
  targetLabel: string;
  sourceNote?: string;
}

interface ChecklistItem {
  label: string;
  ok: boolean;
  detail: string;
}

interface SavedRecord extends GeneratedResult {
  savedAt: string;
}

interface GuideEntry {
  match: string[];
  summary: string;
  transport: string;
  route: string;
  tips: string[];
  cost: string;
  photo: string;
  food: string;
}

const VOICES: Voice[] = [
  {
    id: "plain",
    label: "本我",
    tag: "平实 · 真诚",
    note: "用你自己的语气说话。",
    seeds: [
      "到{place}的那天，天{theme}。",
      "{place}比想象中更安静，也更具体。",
      "在{place}，我走了很久，什么也没多想。",
    ],
    bodies: [
      "{notes}后来这些细节慢慢沉下去，只剩下一点温度，好像还留在风里。",
      "回来的路上我一直在想，{theme}这件事，大概只有亲自到了{place}才会懂。",
      "坐在那里的时候，时间过得很快。{notes}现在回想起来，都是很平常的画面。",
    ],
    endings: [
      "这一段路，我记下了。",
      "大概还会再来的。",
    ],
  },
  {
    id: "zhang",
    label: "张爱玲",
    tag: "苍凉 · 机锋 · 比喻",
    note: "苍凉做底，机锋里藏温柔。",
    seeds: [
      "到{place}去，好像是赴一场迟到的约。",
      "{place}的好，不在第一眼，而在第二眼。",
      "人在{place}，忽然就明白，热闹都是借来的。",
    ],
    bodies: [
      "{theme}还搁在那里，像一句没说完的话。{notes}——这些东西，等风一吹，就都旧了。",
      "{place}的黄昏来得极慢，慢得让人以为可以赖着不走。{notes}后来想想，那不过是一点不肯散场的体面。",
      "我原以为{place}会热闹得像唱戏，到了才发现，真正的戏都在人心里。{notes}",
    ],
    endings: [
      "到底还是记下了，像夹在书里的一片叶子。",
      "也好，日后想起来，总有个去处。",
    ],
  },
  {
    id: "luxun",
    label: "鲁迅",
    tag: "冷峻 · 短句 · 反思",
    note: "清醒得有点凉，却不肯走开。",
    seeds: [
      "到{place}去，本没有什么可说的。",
      "{place}大约就是这样，看久了，便看出一点别的东西来。",
      "我到了{place}，只想起一句话：所谓旅行，大约也是如此。",
    ],
    bodies: [
      "{theme}，说到底不过如此。{notes}然而回去之后，偏偏又忘不掉。",
      "在{place}走了半日，看见许多风景，也看见许多人。{notes}我竟说不清，究竟是谁在看谁。",
      "{place}并不回答我的问题。{notes}它只是照旧在那里，仿佛早已看惯。",
    ],
    endings: [
      "记下这些，不为别的，只为自己。",
      "此一行，也算明白了一点。",
    ],
  },
  {
    id: "gufeng",
    label: "古风小生",
    tag: "典雅 · 含蓄 · 风月",
    note: "山水旧梦，少年气。",
    funny: true,
    seeds: [
      "行至{place}，天光正好。",
      "{place}风物，最宜入画。",
      "此去{place}，一路山水相送。",
    ],
    bodies: [
      "{theme}，如一笔淡墨，落在心上。{notes}行路人见之，竟忘了归途。",
      "倚栏望去，{place}尽是旧时颜色。{notes}风起时，衣袂与心事俱轻。",
      "夜色将临，{place}灯火次第而起。{notes}此中滋味，不足为外人道。",
    ],
    endings: [
      "他年忆此，当是温柔一梦。",
      "山水有相逢，且待来日。",
    ],
  },
  {
    id: "cao",
    label: "曹雪芹",
    tag: "工笔 · 命运 · 雅俗",
    note: "处处细写，件件有情。",
    seeds: [
      "话说那日到了{place}，一路车马劳顿，倒也生出几分兴味。",
      "{place}这地方，初看寻常，细看却处处有来历。",
      "那日天气晴好，{place}的景致便格外分明。",
    ],
    bodies: [
      "{theme}一事，看似闲笔，实则牵连着许多前因后果。{notes}若细细算来，倒像是命里注定的安排。",
      "{place}的物件、街巷、人声，件件都带着旧日的影子。{notes}我看了半日，竟有些恍惚。",
      "这一路行来，{place}的繁华与寥落都看在眼里。{notes}说不清是景致动人，还是人心先动了。",
    ],
    endings: [
      "罢了，且记下这一笔，留待日后慢慢想。",
      "此间风物，原也该有个收处。",
    ],
  },
  {
    id: "shen",
    label: "沈从文",
    tag: "清澈 · 山水 · 温柔",
    note: "像河水一样干净地看世界。",
    seeds: [
      "到{place}的时候，水气正浓。",
      "{place}的清晨，是从雾里慢慢浮出来的。",
      "我坐在{place}，看云看水，看日子流过。",
    ],
    bodies: [
      "{theme}就在眼前，安安静静的。{notes}这里的人说话慢，路也慢，连风都像有几分耐心。",
      "{place}的水色天光，朴素得像一篇没有雕饰的文字。{notes}我忽然觉得，这样的日子也值得过。",
      "黄昏时{place}起了凉意，我却不想走。{notes}一个人能这样坐一阵，也算有福。",
    ],
    endings: [
      "这地方的好，说不大清楚，只记得心里软软的。",
      "山水记得我，我也记得山水。",
    ],
  },
  {
    id: "wang",
    label: "汪曾祺",
    tag: "冲淡 · 家常 · 烟火",
    note: "把日子过成热腾腾的一碗面。",
    seeds: [
      "在{place}，最要紧的是吃。",
      "{place}的味道，是从路边摊和小馆子里长出来的。",
      "到了{place}，先别急着看景，找个小店坐下再说。",
    ],
    bodies: [
      "{theme}，说到底还是人间烟火。{notes}热汤、旧木桌、邻桌的方言，都比风景更让人踏实。",
      "{place}的好，是那种不声不响的好。{notes}走饿了，随便找一家店，东西不难吃，人就满足了。",
      "我坐在{place}的巷口，看人买菜、看猫睡觉、看锅气升起来。{notes}忽然觉得，旅行的意思大约就在这里。",
    ],
    endings: [
      "记下来，主要是为了那碗热汤。",
      "下次再去，还坐老位置。",
    ],
  },
  {
    id: "chi",
    label: "迟子建",
    tag: "温厚 · 细节 · 时间",
    note: "把细小的暖意，轻轻收进时间里。",
    seeds: [
      "在{place}，我第一次觉得，时间是有重量的。",
      "{place}的白天很长，长到让人愿意慢慢走。",
      "在{place}，我记住的都是很小的事。",
    ],
    bodies: [
      "{theme}在{place}显得格外清楚。{notes}那些细小的暖意，像一盏一盏亮起来的灯。",
      "{place}的夜里很静，静到能听见自己的呼吸。{notes}我想起许多旧事，它们并不伤心，只是沉。",
      "离开{place}的时候，晨光正落在屋檐上。{notes}我知道，这段路以后会在许多个普通的日子里被想起。",
    ],
    endings: [
      "把暖意收好，剩下的交给时间。",
      "愿这地方的灯火，一直亮着。",
    ],
  },
  {
    id: "bai",
    label: "白先勇",
    tag: "细腻 · 感伤 · 繁华",
    note: "看惯繁华，也懂凋零。",
    seeds: [
      "{place}像一场旧梦，醒来时已经灯火阑珊。",
      "我站在{place}的街口，忽然想起许多年前的人。",
      "{place}的美，总带着一点来不及的怅惘。",
    ],
    bodies: [
      "{theme}依然好看，只是看的人换了一批又一批。{notes}那些热闹底下，藏着许多没说出口的话。",
      "{place}的黄昏有一种近乎奢侈的安静。{notes}我站在那里，觉得自己既是过客，又像是归人。",
      "夜里的{place}最动人，灯光旧旧的，人也旧旧的。{notes}我忽然明白，有些地方是用来怀念的。",
    ],
    endings: [
      "记下这一程，像记下一个手势。",
      "繁华会散，记得就好。",
    ],
  },
  {
    id: "borges",
    label: "博尔赫斯",
    tag: "迷宫 · 时间 · 玄思",
    note: "把旅行写成一座小图书馆。",
    seeds: [
      "{place}也许是某个故事里的一个岔路。",
      "我来到{place}，像翻开一本没有目录的书。",
      "{place}的街道彼此相似，又各自通向不同的过去。",
    ],
    bodies: [
      "{theme}在{place}被重复了无数次，每一次都略有不同。{notes}也许旅行不过是一种谨慎的遗忘。",
      "时间在{place}里不是直线。{notes}我看见自己可能经历过的无数个版本，正沿着不同的街巷走远。",
      "{place}的黄昏像一页纸的背面。{notes}我写下的这些字，最终也会变成某条路的注脚。",
    ],
    endings: [
      "地图之外，还有一个{place}。",
      "我已把这段路，借给了未来的自己。",
    ],
  },
  {
    id: "dostoevsky",
    label: "陀翁",
    tag: "灵魂 · 对话 · 张力",
    note: "在一场旅行里追问自己。",
    seeds: [
      "在{place}，我忽然开始追问自己：我究竟为什么来到这里？",
      "{place}的雨落下来，像一场没有答案的对话。",
      "人在{place}，反而更容易听见心里那个声音。",
    ],
    bodies: [
      "{theme}不是风景，而是一个问题。{notes}我一边走，一边和自己争吵，直到黄昏把一切都染成同一种颜色。",
      "在{place}的夜晚，我几乎要承认：旅行解决不了什么。{notes}但它让问题变得诚实。",
      "{place}的人群来来去去，每个人都带着自己的秘密。{notes}我也一样。",
    ],
    endings: [
      "我仍然没有答案，但我至少问过自己。",
      "这场旅行，是一段没有结论的独白。",
    ],
  },
  {
    id: "tolstoy",
    label: "托尔斯泰",
    tag: "长句 · 心理 · 道德",
    note: "把每一次出发都看成一堂人生课。",
    seeds: [
      "在{place}，我开始重新审视那些被我忽略的日常。",
      "{place}让人想起一种更朴素的生活。",
      "旅途中的第几天，我忽然明白{place}教会我的不是看景。",
    ],
    bodies: [
      "{theme}这件事，表面上简单，细想却牵连着许多人的许多日子。{notes}我站在{place}，第一次认真地想到别人。",
      "{place}的风景并不急于讨好我。{notes}它只是存在着，像一句等待被理解的箴言。",
      "离开{place}后，我反复想起那里的光。{notes}也许我们旅行，是为了把自己放回更诚实的位置。",
    ],
    endings: [
      "我带着这些念头回来，像带着一本未读完的书。",
      "此行的意义，也许要很久以后才会完整。",
    ],
  },
  {
    id: "kawabata",
    label: "川端康成",
    tag: "物哀 · 纤细 · 寂",
    note: "安静地看见事物正在消失。",
    seeds: [
      "{place}的安静，像一层薄薄的纱。",
      "在{place}，我看见了最细小的光。",
      "{place}的风景，总让人想到即将失去的事物。",
    ],
    bodies: [
      "{theme}在{place}显得格外干净。{notes}有些东西太好看了，反而让人不敢久看。",
      "傍晚的{place}像一封没有寄出的信。{notes}我坐了很久，只为了等灯亮起来。",
      "{place}的雨落得很轻，轻得像怕打扰谁。{notes}我忽然想，所谓美的深处，也许就是孤独。",
    ],
    endings: [
      "离开时，我把这份安静留在了{place}。",
      "它还在那里，等下一个路过的人。",
    ],
  },
  {
    id: "translation",
    label: "欧美翻译腔",
    tag: "翻译腔 · 夸张 · 一本正经",
    note: "像译制片的旁白一样，把小事说得惊天动地。",
    funny: true,
    seeds: [
      "哦，亲爱的朋友，如果你以为{place}只是一个普通的地方，那你就大错特错了。",
      "我必须坦白地说，当我抵达{place}的那一刻，我的心几乎要停止跳动。",
      "天哪，{place}！我亲爱的上帝啊，这里的一切简直让人无法呼吸。",
    ],
    bodies: [
      "这里的{theme}，以一种近乎残忍的方式击中了我。{notes}哦，你能想象吗？我站在那里，觉得自己正身处一部伟大的电影。",
      "亲爱的，我该怎么向你描述{place}呢？{notes}坦白地说，任何语言在它面前都显得苍白，仿佛连风都经过精心排练。",
      "如果有一天你也来到{place}，请务必停下来看看{theme}。{notes}我发誓，那一刻你会明白，生活远比我们想象的更值得敬畏。",
    ],
    endings: [
      "愿上帝保佑{place}，也保佑每一个正在路上的灵魂。",
      "而我，将带着这份不可思议的记忆，继续我的旅程。",
    ],
  },
  {
    id: "versailles",
    label: "旅行凡尔赛体",
    tag: "凡尔赛 · 低调炫耀 · 云淡风轻",
    note: "假装不炫耀，其实每一句都在炫耀。",
    funny: true,
    seeds: [
      "其实{place}也就是个普通地方，只是我刚好顺路，私人向导非要带我来看看。",
      "本来没打算去{place}的，但包机临时改签，空出了半天，就随便逛逛吧。",
      "说真的，{place}没有大家说得那么夸张，也就是随手拍了几张，居然被夸了一整天。",
    ],
    bodies: [
      "可能是我运气比较好吧，{theme}刚好撞上了。{notes}我全程也没怎么攻略，毕竟有人安排好了一切，这大概就是普通的一天。",
      "我不是要炫耀，但{place}的体验确实挺省心的。{notes}低调度假惯了，反而有点不习惯被人问起。",
      "其实{theme}也就那样，{place}真正厉害的是服务。{notes}管家比我记得还清楚，连我随口说的喜好都提前准备好了。",
    ],
    endings: [
      "低调一点说，这趟真的没什么特别，只是刚好比大多数人舒服了一点点。",
      "好了不说了，再说就像在炫耀了，虽然这真的只是我的日常。",
    ],
  },
  {
    id: "feihua",
    label: "丈育废话文学",
    tag: "废话 · 空洞 · 逻辑清奇",
    note: "说了很多，又好像什么都没说。",
    funny: true,
    seeds: [
      "我来到{place}，发现{place}确实是我来的那个{place}。",
      "关于{place}，我想说的很多，但总结起来就是：它就在那里。",
      "如果你问我{place}怎么样，我只能说，去过的人自然知道，没去过的人说了也白说。",
    ],
    bodies: [
      "{theme}这件事，说重要也重要，说不重要也不重要。{notes}反正来都来了，不来也来了，走的时候自然就走了。",
      "{place}的风景，看的人看了，不看的人也看了。{notes}我看见了一些东西，也看见了一些东西，这些看见的东西，我都看见了。",
      "怎么说呢，{theme}就是那样，不那样也不是这样。{notes}在{place}待的时间不长也不短，刚好够我把它待成一段旅行。",
    ],
    endings: [
      "总之，{place}还是{place}，我还是我，旅行还是旅行。",
      "这篇文章写完了，但它也还没写完，因为它永远都在被继续写着。",
    ],
  },
];

const PLACE_TITLES: Record<string, string> = {
  京都: "KYOTO",
  冰岛: "ICELAND",
  里斯本: "LISBON",
  敦煌: "DUNHUANG",
  东京: "TOKYO",
  巴黎: "PARIS",
  伦敦: "LONDON",
  纽约: "NEW YORK",
  上海: "SHANGHAI",
  大理: "DALI",
  新疆: "XINJIANG",
  西藏: "TIBET",
  曼谷: "BANGKOK",
  巴厘岛: "BALI",
  首尔: "SEOUL",
  伊斯坦布尔: "ISTANBUL",
  札幌: "SAPPORO",
  布达佩斯: "BUDAPEST",
  古多里: "GUDAURI",
  格鲁吉亚古多里: "GUDAURI",
  日本札幌: "SAPPORO",
  匈牙利布达佩斯: "BUDAPEST",
};

const WORLD_DESTINATIONS: { place: string; theme: string }[] = [
  { place: "京都", theme: "雨后的巷子" },
  { place: "冰岛", theme: "黑沙滩与风" },
  { place: "里斯本", theme: "黄色电车" },
  { place: "巴黎", theme: "黄昏的塞纳河" },
  { place: "东京", theme: "霓虹与夜雨" },
  { place: "敦煌", theme: "月牙泉与沙鸣" },
  { place: "大理", theme: "苍山洱海" },
  { place: "伊斯坦布尔", theme: "海峡与猫" },
  { place: "札幌", theme: "雪夜与电视塔" },
  { place: "布达佩斯", theme: "多瑙河两岸" },
  { place: "格鲁吉亚古多里", theme: "高加索雪山" },
];

const ROUTE_CITIES = [
  "京都",
  "冰岛",
  "里斯本",
  "敦煌",
  "巴黎",
  "东京",
  "大理",
  "伊斯坦布尔",
  "札幌",
  "布达佩斯",
  "古多里",
];

const WORK_SAMPLES: { src: string; title: string; caption: string }[] = [
  { src: "/samples/shengcheng17.jpg", title: "西班牙 · 圣家堂", caption: "SAGRADA FAMILIA" },
  { src: "/samples/hean.jpg", title: "匈牙利 · 布达佩斯", caption: "BUDAPEST / DANUBE" },
  { src: "/samples/dianshita.jpg", title: "日本 · 札幌", caption: "SAPPORO / TOWER" },
  { src: "/samples/yueyaquan.jpg", title: "甘肃 · 敦煌", caption: "DUNHUANG / SPRING" },
  { src: "/samples/zuopin9.jpg", title: "摄影作品 · 09", caption: "PHOTOGRAPHY / LANDSCAPE" },
  { src: "/samples/scenery52.jpg", title: "新样章 · 06", caption: "GENERATED / SCENERY" },
];

const SAMPLE_TRIPS: TripCard[] = [
  {
    id: "sample-kyoto",
    number: "NO. 001",
    date: "15 MAY 2026",
    phrase: "QUIET LANES",
    title: "KYOTO",
    subtitle: "lantern / rain / moss",
    place: "京都",
    kind: "空白样张",
  },
  {
    id: "sample-iceland",
    number: "NO. 002",
    date: "08 JAN 2026",
    phrase: "COLD EDGE",
    title: "ICELAND",
    subtitle: "black / sand / wind",
    place: "冰岛",
    kind: "空白样张",
  },
  {
    id: "sample-lisbon",
    number: "NO. 003",
    date: "02 OCT 2025",
    phrase: "YELLOW TRAM",
    title: "LISBON",
    subtitle: "tram / tile / light",
    place: "里斯本",
    kind: "空白样张",
  },
];

const GUIDE_DB: GuideEntry[] = [
  {
    match: ["京都"],
    summary: "古都、町屋和山寺，两天可以走得很慢，也可以很满。",
    transport: "关西机场坐 HARUKA 到京都站约 80 分钟；市内以巴士一日券和地下铁为主，伏见稻荷、清水寺步行最顺。",
    route: "第一天清水寺—二年坂三年坂—八坂神社—祇园；第二天伏见稻荷大社—宇治平等院，傍晚回鸭川散步。",
    tips: ["清水寺和伏见稻荷早上七点前后人最少。", "寺庙和神社大多收现金，提前换一点日元。", "和服体验建议约早上，穿好后直接走二年坂。", "宇治抹茶店下午容易排队，中午先吃再逛平等院。"],
    cost: "两日预算约 600-900 元/人，主要花在交通、门票和餐饮。",
    photo: "清晨的八坂塔、傍晚的鸭川、伏见稻荷的无人千本鸟居。",
    food: "先斗町小馆、锦市场小吃、宇治抹茶甜品。",
  },
  {
    match: ["东京"],
    summary: "城市、美术馆和夜街，两日能覆盖最经典的东京。",
    transport: "成田/羽田机场都有快线进市区；市内用山手线加地铁，买 Suica 或 Pasmo 直接刷。",
    route: "第一天浅草寺—晴空塔—秋叶原—涩谷；第二天明治神宫—表参道—六本木展望台看夜景。",
    tips: ["热门餐厅错开 12:00-13:00 和 18:00-19:00。", "美术馆和展望台官网预约能省排队时间。", "地铁末班约 24:00 前，夜游注意时间。", "便利店取现汇率通常比机场柜台好。"],
    cost: "两日约 800-1300 元/人，住宿占大头。",
    photo: "浅草寺雷门、涩谷十字路口、六本木黄昏。",
    food: "寿司、拉面、居酒屋、百货公司地下的伴手礼。",
  },
  {
    match: ["巴黎"],
    summary: "美术馆与街角咖啡馆之间，两天刚好走完经典线路。",
    transport: "戴高乐机场 RER B 进市区约 40 分钟；市内地铁+步行足够，去凡尔赛需换 RER C。",
    route: "第一天卢浮宫—杜乐丽花园—协和广场—香榭丽舍—凯旋门；第二天奥赛博物馆—圣日耳曼—埃菲尔铁塔夜灯。",
    tips: ["卢浮宫官网提前订票并约早场。", "地铁小偷多，背包前背。", "周日部分商店关门，行程避开。", "博物馆通票对密集看展更划算。"],
    cost: "两日约 1200-1800 元/人，门票和餐饮较高。",
    photo: "蒙马特阶梯、塞纳河日落、铁塔整点闪烁。",
    food: "可颂、蜗牛、鹅肝、法式小馆的当日套餐。",
  },
  {
    match: ["里斯本"],
    summary: "七丘之城，电车与瓷砖，两天适合慢走加看海。",
    transport: "机场地铁红线直达市中心；市内 28 路电车、升降机和步行结合，打车也不贵。",
    route: "第一天阿尔法玛老城—圣胡斯塔升降机—商业广场；第二天贝伦塔—热罗尼莫斯修道院—蛋挞店，傍晚看日落。",
    tips: ["28 路电车早晚人少，中午排队很长。", "老城石板路多，穿防滑鞋。", "贝伦蛋挞店 10 点前去不用排长队。", "很多观景点免费，不用全挤观景台。"],
    cost: "两日约 700-1000 元/人，是西欧较友好的预算。",
    photo: "28 路电车过坡、贝伦塔海边、Miradouro 观景台黄昏。",
    food: "贝伦蛋挞、海鲜饭、Bifana 猪肉包、绿葡萄酒。",
  },
  {
    match: ["冰岛", "雷克雅未克"],
    summary: "荒原、瀑布与温泉，两天适合首都加南岸精华。",
    transport: "凯夫拉维克机场坐 Flybus 进雷克雅未克；环岛自驾租四驱，冬季务必看路况。",
    route: "第一天雷克雅未克市区—蓝湖或天空湖；第二天黄金圈（辛格维利尔—盖歇尔—黄金瀑布）或南岸一日团。",
    tips: ["租车必须买全险，碎石路和强风常见。", "极光季为 9 月-次年 3 月，需晴夜加远离光污染。", "蓝湖门票提前订，现场常满。", "加油站少，过半箱油就补。"],
    cost: "两日约 2500-4000 元/人，餐饮和油价都很高。",
    photo: "黄金瀑布彩虹、黑沙滩浪、苔原公路。",
    food: "羊肉汤、龙虾汤、热狗、Skyr 酸奶。",
  },
  {
    match: ["敦煌"],
    summary: "沙漠里的千年石窟，两天是历史加沙丘的组合。",
    transport: "敦煌机场和火车站离市区都不远；莫高窟在市区东南约 25 公里，可打车或坐景区接驳。",
    route: "第一天莫高窟（提前预约）—敦煌博物馆；第二天鸣沙山月牙泉看日出，傍晚去沙洲夜市。",
    tips: ["莫高窟门票至少提前一周官网预约。", "窟内禁止拍照，带望远镜看得更细。", "鸣沙山下午风大，戴面罩和防沙袋。", "夏季日照强，上午和傍晚才是游玩时间。"],
    cost: "两日约 800-1200 元/人，莫高窟门票占一部分。",
    photo: "鸣沙山驼队剪影、月牙泉全景、莫高窟九层楼。",
    food: "驴肉黄面、杏皮水、胡羊焖饼、烤羊肉。",
  },
  {
    match: ["大理"],
    summary: "苍山洱海之间的慢城，两天适合环湖加古城。",
    transport: "大理站到古城约 40 分钟；环洱海可租车、电瓶车或包车，海西看日出海东看日落。",
    route: "第一天大理古城—崇圣寺三塔—才村码头；第二天环海西路—喜洲古镇—双廊—挖色。",
    tips: ["旺季电瓶车环湖电量不够，选汽车或分两段。", "喜洲 10 点前人少，拍照更干净。", "紫外线强，全年防晒。", "客栈尽量订在古城外环海路，安静又看景。"],
    cost: "两日约 600-1000 元/人，丰俭由人。",
    photo: "喜洲稻田、洱海日出、海东公路日落。",
    food: "喜洲粑粑、乳扇、酸辣鱼、白族三道茶。",
  },
  {
    match: ["伊斯坦布尔"],
    summary: "横跨欧亚的海峡之城，两天能看帝国与市井。",
    transport: "伊斯坦布尔机场地铁 M11 到市中心约 40 分钟；轮渡、有轨电车和步行组合最顺。",
    route: "第一天圣索菲亚—蓝色清真寺—托普卡帕宫—大巴扎；第二天博斯普鲁斯海峡游船—加拉塔塔—独立大街。",
    tips: ["圣索菲亚和托普卡帕宫预约参观，避开周五午祷。", "大巴扎砍价对半起。", "过海峡用伊斯坦布尔交通卡，比单买票划算。", "晚上加拉塔桥下吃鱼三明治更本地。"],
    cost: "两日约 900-1400 元/人，住宿选择多。",
    photo: "加拉塔塔顶黄昏、海峡游船、蓝色清真寺圆顶。",
    food: "烤肉卷、鱼三明治、土耳其软糖、苹果茶。",
  },
  {
    match: ["札幌"],
    summary: "北海道首府，冬天看雪，夏天看城市与花园。",
    transport: "新千岁机场坐 JR 快速到札幌站约 37 分钟；市内地铁南北线、东西线加步行。",
    route: "第一天大通公园—札幌电视塔—狸小路—薄野；第二天白色恋人公园—北海道大学—藻岩山看夜景。",
    tips: ["冬季路面结冰，穿防滑鞋，地铁站内也滑。", "藻岩山缆车傍晚排队，日落后一小时走。", "雪祭和啤酒节期间住宿要提前两三个月订。", "北海道大学食堂对游客开放，性价比高。"],
    cost: "两日约 900-1400 元/人，冬季装备另算。",
    photo: "电视塔与积雪街道、白色恋人公园、藻岩山夜景。",
    food: "味噌拉面、汤咖喱、成吉思汗烤肉、札幌啤酒。",
  },
  {
    match: ["布达佩斯"],
    summary: "多瑙河把城市分成布达与佩斯，两天是河景加泡汤。",
    transport: "机场坐 100E 巴士直达市中心；市内地铁、电车和步行足够。",
    route: "第一天链桥—城堡山—渔人堡—国会大厦夜景；第二天中央市场—英雄广场—塞切尼温泉—多瑙河游船。",
    tips: ["渔人堡清晨人最少，10 点后旅行团多。", "温泉带泳帽和拖鞋，租储物柜。", "游船订日落班次，两岸灯光最出片。", "福林现金少量即可，多数地方可刷卡。"],
    cost: "两日约 700-1100 元/人，温泉门票约百元。",
    photo: "渔人堡日出、国会大厦夜灯、链桥电车。",
    food: "牛肉汤、烟囱卷、鹅肝、匈牙利红烩。",
  },
  {
    match: ["古多里"],
    summary: "格鲁吉亚高加索山脉里的滑雪小镇，冬天最热闹。",
    transport: "第比利斯包车或拼车到古多里约 2-2.5 小时；雪季山路可能限行，提前看天气。",
    route: "第一天到镇后换装备，下午上初级道适应；第二天全天滑雪或坐缆车上高海拔观景。",
    tips: ["滑雪装备现场可租，护具提前确认。", "雪季周末人多，缆车票官网提前订。", "镇上海拔约 2200 米，注意高反。", "自驾进山必须雪胎和四驱。"],
    cost: "两日约 800-1400 元/人，比阿尔卑斯便宜不少。",
    photo: "缆车上的高加索雪峰、日落前的粉雪山谷。",
    food: "Khinkali 灌汤包、Khachapuri 奶酪饼、热红酒。",
  },
  {
    match: ["上海"],
    summary: "外滩、梧桐区和美术馆，两天适合城市漫游。",
    transport: "虹桥/浦东机场都有地铁进市区；市内地铁加步行，梧桐区适合骑车。",
    route: "第一天外滩—南京东路—豫园—北外滩夜景；第二天武康路—安福路—西岸美术馆或浦东美术馆。",
    tips: ["外滩夜景 22:00 后灯会部分关闭。", "热门美术馆周末要预约。", "梧桐区骑车比打车更舒服。", "豫园人多，早去或跳过。"],
    cost: "两日约 800-1500 元/人，住宿价格波动大。",
    photo: "外滩江景、武康大楼、西岸的工业风日落。",
    food: "生煎、小笼、本帮菜、咖啡店与面包店。",
  },
];

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function pad(value: number): string {
  return String(value).padStart(3, "0");
}

function formatDate(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (!match) return "01 JAN 2026";
  const year = match[1];
  const month = Number(match[2]);
  const day = match[3];
  return `${day} ${MONTHS[month - 1] || "JAN"} ${year}`;
}

function fill(text: string, vars: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? key);
}

function derivePhrase(place: string, theme: string): string {
  const map: [string, string][] = [
    ["京都", "QUIET LANES"],
    ["冰岛", "COLD EDGE"],
    ["里斯本", "YELLOW TRAM"],
    ["敦煌", "CRESCENT SPRING"],
    ["大理", "MOUNTAIN AND LAKE"],
    ["新疆", "WIDE SKY"],
    ["西藏", "ROOF OF THE SKY"],
    ["东京", "NEON RAIN"],
    ["巴黎", "LATE LIGHT"],
    ["伦敦", "GREY AFTERNOON"],
    ["纽约", "RIVER OF LIGHTS"],
    ["上海", "OLD SHADOWS"],
    ["曼谷", "HOT EVENING"],
    ["伊斯坦布尔", "STRAIT AND CATS"],
    ["札幌", "TOWER AND SNOW"],
    ["布达佩斯", "DANUBE NIGHT"],
    ["古多里", "CAUCASUS SNOW"],
  ];
  for (const [key, phrase] of map) {
    if (place.includes(key)) return phrase;
  }
  if (theme.includes("海")) return "BY THE SEA";
  if (theme.includes("山")) return "AMONG HILLS";
  if (theme.includes("雪")) return "FIRST SNOW";
  if (theme.includes("雨")) return "AFTER RAIN";
  if (theme.includes("夜")) return "AFTER DARK";
  return "ON THE ROAD";
}

function deriveSubtitle(theme: string): string {
  const words: string[] = [];
  const map: [string, string][] = [
    ["雨", "rain"],
    ["雪", "snow"],
    ["巷", "lane"],
    ["海", "sea"],
    ["山", "mountain"],
    ["湖", "lake"],
    ["风", "wind"],
    ["灯", "lantern"],
    ["猫", "cat"],
    ["黄昏", "dusk"],
    ["夜", "night"],
    ["花", "flower"],
    ["寺", "temple"],
    ["桥", "bridge"],
    ["街", "street"],
    ["咖啡", "coffee"],
    ["食物", "food"],
    ["烟火", "smoke"],
  ];
  for (const [key, word] of map) {
    if (theme.includes(key) && words.length < 3) words.push(word);
  }
  while (words.length < 2) words.push("memory");
  if (words.length === 2) words.push("light");
  return words.slice(0, 3).join(" / ");
}

function deriveSealChars(place: string): string[] {
  const raw = place.replace(/\s/g, "").slice(0, 4);
  if (!raw) return ["旅", "程", "之", "章"];
  const known = ["京都", "冰岛", "里斯本", "敦煌", "东京", "巴黎", "札幌", "布达佩斯", "古多里", "大理", "伊斯坦布尔", "上海", "伦敦", "纽约"];
  const hit = known.find((key) => place.includes(key));
  const base = hit ? hit.replace(/\s/g, "").slice(0, 4) : raw;
  if (base.length <= 2) return [...base, "之", "旅"];
  if (base.length === 3) return [...base, ""];
  return [...base];
}

function buildGuideBody(input: {
  place: string;
  theme: string;
  notes: string;
}): { body: string; sourceNote: string } {
  const place = input.place || "目的地";
  const notes = input.notes.trim();
  const entry = GUIDE_DB.find((g) => g.match.some((m) => place.includes(m)));
  if (entry) {
    const personal =
      notes.length > 0
        ? `\n\n【你的备注】${notes.slice(0, 120)}`
        : "";
    return {
      body: [
        `【一句话定位】${entry.summary}`,
        `【交通】${entry.transport}`,
        `【两日路线】${entry.route}`,
        `【避坑】${entry.tips.map((tip, i) => `${i + 1}. ${tip}`).join("；")}。`,
        `【花费】${entry.cost}`,
        `【拍照】${entry.photo}`,
        `【吃】${entry.food}`,
      ].join("\n") + personal,
      sourceNote: "收录地点 · 本地攻略库",
    };
  }
  return {
    body: [
      `【说明】本地攻略库还没有收录「${place}」。以下是一份通用出发清单，具体路线请以当地官方交通和景区公告为准。`,
      `【签证与入境】先查中国护照是否免签、落地签或需要电子签，预留办理时间。`,
      `【交通】机场或车站到市区提前查官方快线，市内优先地铁和公交。`,
      `【住宿】住在交通枢纽或老城步行区，两日游能省很多通勤。`,
      `【预约】热门博物馆、雪山缆车、温泉和观景台优先官网预约。`,
      `【安全】留意天气预警，陌生路段不要夜间赶路，贵重物品随身。`,
      `【预算】按“住宿 + 市内交通 + 门票 + 餐饮”四块估算，留 20% 余量。`,
    ].join("\n"),
    sourceNote: "通用清单 · 该地点暂未收录专门攻略",
  };
}

function buildFeelingBody(input: {
  place: string;
  theme: string;
  date: string;
  notes: string;
  voice: Voice;
  target: Target;
  targetCount: number;
}): { title: string; body: string; tags: string[] } {
  const place = input.place || "远方";
  const theme = input.theme || "一场旅行";
  const dateText = formatDate(input.date);
  const notesBrief = input.notes.trim().slice(0, 90) || "走了很久，什么也没想明白。";
  const vars = { place, theme, dateText, notes: notesBrief };
  const salt = (place.length + theme.length + notesBrief.length) % 97;
  const seed = fill(input.voice.seeds[salt % input.voice.seeds.length], vars);
  const body = fill(input.voice.bodies[(salt + 1) % input.voice.bodies.length], vars);
  const ending = fill(input.voice.endings[(salt + 2) % input.voice.endings.length], vars);
  const extra = fill(input.voice.bodies[(salt + 3) % input.voice.bodies.length], vars);

  const shortSeed = seed.replace(/[，。！？、：；]/g, " ").trim().slice(0, 14);
  const title =
    input.target === "xhs"
      ? `${place}｜${shortSeed}`
      : `${place}，${theme}`;

  const wantLong = input.targetCount >= 260;
  const paragraphs =
    input.target === "xhs"
      ? wantLong
        ? [seed, body, extra, ending]
        : [seed, body, ending]
      : wantLong
        ? [seed, body, extra, ending]
        : [`${seed}${body}`, ending];

  const tags =
    input.target === "xhs"
      ? [
          `#${place}旅行`,
          "#旅行随感",
          "#在路上",
          "#一个人旅行",
          `#${theme.slice(0, 6)}`,
          "#值得一去的风景",
          "#旅行日记",
        ]
      : [`#${place}`, "#旅行随感"];

  return { title, body: fitToLength(paragraphs.join("\n\n"), input.targetCount), tags };
}

function countChars(text: string): number {
  return text.replace(/\s/g, "").length;
}

function fitToLength(text: string, target: number): string {
  const paragraphs = text
    .split("\n\n")
    .map((p) => p.trim())
    .filter(Boolean);
  const out: string[] = [];
  for (const paragraph of paragraphs) {
    const next = countChars(out.join("")) + countChars(paragraph);
    if (out.length > 0 && next > target * 1.08) break;
    out.push(paragraph);
  }
  return out.length ? out.join("\n\n") : paragraphs[0] || "";
}

function buildResult(input: {
  place: string;
  date: string;
  theme: string;
  notes: string;
  mode: Mode;
  target: Target;
  voice: Voice;
  image?: string;
  nextNumber: number;
  targetCount: number;
}): GeneratedResult {
  const voiceLabel = input.mode === "guide" ? "平实攻略" : input.voice.label;
  const targetLabel = input.mode === "guide" ? "攻略模式" : input.target === "xhs" ? "小红书" : "朋友圈";
  const phrase = derivePhrase(input.place, input.theme);
  const title = PLACE_TITLES[input.place] || "WANDER";
  const card: TripCard = {
    id: `card-${Date.now()}`,
    number: `NO. ${pad(input.nextNumber)}`,
    date: formatDate(input.date),
    phrase,
    title,
    subtitle: deriveSubtitle(input.theme),
    place: input.place,
    kind: input.mode === "guide" ? "攻略" : "随感",
    image: input.image,
  };

  let titles: string[];
  let body: string;
  let tags: string[];
  let sourceNote: string | undefined;

  if (input.mode === "guide") {
    const guide = buildGuideBody(input);
    body = guide.body;
    sourceNote = guide.sourceNote;
    titles = [
      `${input.place}不绕路攻略：路线、交通、避坑一次讲清`,
      `第一次去${input.place}，看这一篇就够了`,
      `${input.place}两日安排｜少走弯路，多留照片`,
    ];
    tags = [
      `#${input.place}攻略`,
      "#旅行攻略",
      "#自由行",
      "#行程分享",
      "#避坑指南",
      `#${input.theme.slice(0, 6)}`,
    ];
  } else {
    const feeling = buildFeelingBody({
      place: input.place,
      theme: input.theme,
      date: input.date,
      notes: input.notes,
      voice: input.voice,
      target: input.target,
      targetCount: input.targetCount,
    });
    titles = [
      feeling.title,
      input.target === "xhs"
        ? `${input.place}｜一段舍不得删掉的记忆`
        : `${input.place}，${input.theme}`,
      input.target === "xhs"
        ? `在${input.place}，我学会了一件事`
        : `关于${input.place}的一点小事`,
    ];
    body = feeling.body;
    tags = feeling.tags;
  }

  const titleOk = titles[0].length <= 24;
  const bodyOk = body.split("\n\n").filter((p) => p.trim()).length >= 2;
  const tagsOk = tags.length >= 5;
  const actualCount = countChars(body);
  const countOk = actualCount >= input.targetCount * 0.55 && actualCount <= input.targetCount * 1.15;
  const checklist = [
    {
      label: "标题长度",
      ok: titleOk,
      detail: titleOk ? "适合发布" : "标题偏长，建议精简到 24 字内",
    },
    {
      label: "正文分段",
      ok: bodyOk,
      detail: bodyOk ? "段落完整" : "建议再分两段，读起来更轻",
    },
    {
      label: "标签数量",
      ok: tagsOk,
      detail: tagsOk ? `${tags.length} 个标签` : "建议加到 5 个以上",
    },
    {
      label: "目标字数",
      ok: countOk,
      detail: `目标 ${input.targetCount} 字，当前约 ${actualCount} 字`,
    },
    {
      label: "发布时间",
      ok: true,
      detail: input.mode === "guide" ? "12:30-13:30 / 20:00-22:00" : "20:00-22:00",
    },
  ];

  return { card, titles, body, tags, checklist, voiceLabel, targetLabel, sourceNote };
}

function StampCard({
  card,
  compact = false,
  animateStamp = false,
}: {
  card: TripCard;
  compact?: boolean;
  animateStamp?: boolean;
}) {
  return (
    <div
      className={`stamp-card ${compact ? "is-compact" : ""} ${animateStamp ? "is-animating" : ""}`}
    >
      <div className="stamp-photo">
        {card.image ? (
          <img src={card.image} alt={card.place} />
        ) : (
          <div className="photo-placeholder">
            <span className="photo-placeholder-en">YOUR PHOTO</span>
            <span className="photo-placeholder-zh">上传你的照片</span>
          </div>
        )}
      </div>
      <div className="stamp-paper">
        <span className="stamp-no">{card.number}</span>
        <div className={`stamp-seal ${card.image ? "has-photo" : ""}`} aria-hidden="true">
          {deriveSealChars(card.place).map((char, index) => (
            <span key={`${char}-${index}`} className="seal-char">
              {char}
            </span>
          ))}
        </div>
        <div className="stamp-caption">
          <strong>{card.title}</strong>
          <em>{card.subtitle}</em>
        </div>
        <div className="stamp-meta">
          <span>{card.date}</span>
          <span>{card.phrase}</span>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [mode, setMode] = useState<Mode>("feeling");
  const [target, setTarget] = useState<Target>("xhs");
  const [voiceId, setVoiceId] = useState("zhang");
  const [place, setPlace] = useState("京都");
  const [date, setDate] = useState("2026-05-15");
  const [theme, setTheme] = useState("雨后的巷子");
  const [notes, setNotes] = useState(
    "在鸭川边坐到天黑，看灯一盏盏亮起来。巷子里有猫，有酒味，有很旧很旧的木门。",
  );
  const [photo, setPhoto] = useState<string | undefined>(undefined);
  const [result, setResult] = useState<GeneratedResult | null>(null);
  const [saved, setSaved] = useState<SavedRecord[]>([]);
  const [copied, setCopied] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [targetCount, setTargetCount] = useState(200);
  const [archiveQuery, setArchiveQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{ src: string; title: string } | null>(null);

  const voice = VOICES.find((v) => v.id === voiceId) || VOICES[0];
  const filteredSaved = saved.filter((record) => {
    const q = archiveQuery.trim().toLowerCase();
    if (!q) return true;
    const hay = [
      record.card.place,
      record.card.date,
      record.card.title,
      record.card.kind,
      record.targetLabel,
      record.voiceLabel,
      ...record.titles,
      record.body,
      ...record.tags,
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });

  useEffect(() => {
    try {
      const rawV2 = window.localStorage.getItem("wander-archive-v2");
      if (rawV2) {
        setSaved(JSON.parse(rawV2));
        return;
      }
      const rawV1 = window.localStorage.getItem("wander-archive-v1");
      if (rawV1) {
        const old = JSON.parse(rawV1) as TripCard[];
        const migrated: SavedRecord[] = old.map((card) => ({
          card,
          titles: [],
          body: "",
          tags: [],
          checklist: [],
          voiceLabel: "旧记录",
          targetLabel: "存档",
          savedAt: new Date().toISOString(),
        }));
        setSaved(migrated);
        window.localStorage.setItem("wander-archive-v2", JSON.stringify(migrated));
      }
    } catch {
      // ignore corrupted local storage
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem("wander-archive-v2", JSON.stringify(saved));
    } catch {
      // ignore quota errors
    }
  }, [saved]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  function handlePhoto(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(typeof reader.result === "string" ? reader.result : undefined);
    reader.readAsDataURL(file);
  }

  function pickDestination() {
    const next = WORLD_DESTINATIONS[Math.floor(Math.random() * WORLD_DESTINATIONS.length)];
    setPlace(next.place);
    setTheme(next.theme);
  }

  function randomVoice() {
    const pool = VOICES.filter((v) => v.funny || mode === "feeling");
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setVoiceId(pick.id);
  }

  function generate() {
    const nextNumber = saved.length + 1;
    setResult(
      buildResult({
        place: place.trim() || "远方",
        date,
        theme: theme.trim() || "一场旅行",
        notes,
        mode,
        target,
        voice,
        image: photo,
        nextNumber,
        targetCount,
      }),
    );
  }

  function saveCard() {
    if (!result) return;
    const record: SavedRecord = { ...result, savedAt: new Date().toISOString() };
    setSaved((prev) => [record, ...prev]);
    setExpandedId(record.card.id);
  }

  function deleteRecord(id: string) {
    setSaved((prev) => prev.filter((record) => record.card.id !== id));
    if (expandedId === id) setExpandedId(null);
  }

  function copyText(text: string) {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      })
      .catch(() => {
        // clipboard may be blocked; keep quiet
      });
  }

  return (
    <main>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#studio">
            <strong>漫游笺</strong>
            <span>WANDER ARCHIVE</span>
          </a>
          <nav className="nav" aria-label="页面导航">
            <a href="#studio">内容工坊</a>
            <a href="#archive">旅行档案</a>
            <a href="#about">关于项目</a>
          </nav>
        </div>
      </header>

      <section className="hero">
        <div className="hero-inner">
          <p className="eyebrow">一个中文系环球旅行爱好者的自留地</p>
          <h1>千山万水，<br />落笔成笺。</h1>
          <p className="hero-sub">
            这里是我的旅行自留地：照片、碎碎念和走过的路，都被收进字里，落成档案。
          </p>
          <p className="hero-sub hero-sub-second">
            对准备出发的人，它也是一套可用的方法：查得到攻略、写得出文案，还能带走一张好看的旅行章。
          </p>
        </div>
        <div className="route-strip" aria-hidden="true">
          <div className="route-track">
            {[...ROUTE_CITIES, ...ROUTE_CITIES].map((city, index) => (
              <span className="route-city" key={`${city}-${index}`}>
                {city}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section id="studio" className="section studio">
        <div className="section-head reveal">
          <p className="eyebrow">01 / CONTENT STUDIO</p>
          <h2>内容工坊</h2>
          <p>
            填下地点、日期和碎碎念，它会生成一张盖章记忆卡，再变成可以直接发布的小红书或朋友圈文案。
          </p>
        </div>

        <div className="studio-grid">
          <div className="panel form-panel">
            <div className="mode-tabs" role="tablist" aria-label="写作模式">
              <button
                className={mode === "guide" ? "is-active" : ""}
                onClick={() => setMode("guide")}
                type="button"
              >
                攻略模式
                <span>平实 · 实用</span>
              </button>
              <button
                className={mode === "feeling" ? "is-active" : ""}
                onClick={() => setMode("feeling")}
                type="button"
              >
                随感模式
                <span>文学 · 有笔调</span>
              </button>
            </div>

            <div className="dest-block">
              <div className="dest-head">
                <span className="label">环球目的地</span>
                <button className="link-button" onClick={pickDestination} type="button">
                  换一个
                </button>
              </div>
              <div className="dest-row">
                {WORLD_DESTINATIONS.map((d) => (
                  <button
                    key={d.place}
                    className={`dest-chip ${place === d.place ? "is-active" : ""}`}
                    onClick={() => {
                      setPlace(d.place);
                      setTheme(d.theme);
                    }}
                    type="button"
                  >
                    {d.place}
                  </button>
                ))}
              </div>
            </div>

            <label className="field">
              <span className="label">目的地</span>
              <input
                className="input"
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                placeholder="例如：京都"
              />
            </label>

            <label className="field">
              <span className="label">旅行日期</span>
              <input
                className="input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>

            <label className="field">
              <span className="label">主题或一句话</span>
              <input
                className="input"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="例如：雨后的巷子"
              />
            </label>

            <label className="field">
              <span className="label">碎碎念 / 记忆素材</span>
              <textarea
                className="textarea"
                rows={5}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="写下当天看到、听到、吃到、想到的任何东西"
              />
            </label>

            <label className="field">
              <span className="label">文案目标字数</span>
              <div className="count-row">
                {[100, 200, 300, 500].map((n) => (
                  <button
                    key={n}
                    className={`count-chip ${targetCount === n ? "is-active" : ""}`}
                    onClick={() => setTargetCount(n)}
                    type="button"
                  >
                    {n}字
                  </button>
                ))}
                <input
                  className="input count-input"
                  type="number"
                  min={50}
                  max={800}
                  step={50}
                  value={targetCount}
                  onChange={(e) => setTargetCount(Number(e.target.value) || 200)}
                />
              </div>
              <span className="label label-soft">生成后会按段落自动收敛到目标附近</span>
            </label>

            <div className="field">
              <span className="label">照片（可选，只在本地预览）</span>
              <label
                className={`dropzone ${dragging ? "is-dragging" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  handlePhoto(e.dataTransfer.files?.[0]);
                }}
              >
                <input
                  className="file-input"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handlePhoto(e.target.files?.[0])}
                />
                {photo ? (
                  <span className="dropzone-filled">
                    <img src={photo} alt="待盖章照片预览" />
                    <span>照片已就位，点击可替换</span>
                  </span>
                ) : (
                  <span className="dropzone-empty">
                    <span className="dropzone-plus" aria-hidden="true">
                      +
                    </span>
                    <strong>点击选择，或把照片拖进来</strong>
                    <span>照片只在本机预览，不会上传</span>
                  </span>
                )}
              </label>
              {photo && (
                <button
                  type="button"
                  className="link-button"
                  onClick={() => setPhoto(undefined)}
                >
                  移除照片
                </button>
              )}
            </div>

            {mode === "feeling" && (
              <>
                <div className="target-tabs" role="tablist" aria-label="发布目标">
                  <button
                    className={target === "xhs" ? "is-active" : ""}
                    onClick={() => setTarget("xhs")}
                    type="button"
                  >
                    小红书文案
                  </button>
                  <button
                    className={target === "moments" ? "is-active" : ""}
                    onClick={() => setTarget("moments")}
                    type="button"
                  >
                    朋友圈文案
                  </button>
                </div>

                <div className="voice-block">
                  <div className="voice-head">
                    <span className="label">选择笔调</span>
                    <button className="link-button" onClick={randomVoice} type="button">
                      随机笔调
                    </button>
                  </div>
                  <div className="voice-group">
                    <span className="voice-group-label">正经笔调</span>
                    <div className="voice-list">
                      {VOICES.filter((v) => !v.funny).map((v) => (
                        <button
                          key={v.id}
                          className={`voice-chip ${voiceId === v.id ? "is-active" : ""}`}
                          onClick={() => setVoiceId(v.id)}
                          type="button"
                        >
                          <strong>{v.label}</strong>
                          <span>{v.tag}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="voice-group">
                    <span className="voice-group-label voice-group-label-funny">
                      搞笑笔调
                    </span>
                    <div className="voice-list">
                      {VOICES.filter((v) => v.funny).map((v) => (
                        <button
                          key={v.id}
                          className={`voice-chip voice-chip-funny ${voiceId === v.id ? "is-active" : ""}`}
                          onClick={() => setVoiceId(v.id)}
                          type="button"
                        >
                          <strong>{v.label}</strong>
                          <span>{v.tag}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="voice-note">{voice.note}</p>
                </div>
              </>
            )}

            <button className="btn btn-primary" onClick={generate} type="button">
              生成记忆卡与文案
            </button>
            <p className="engine-note">本地生成引擎 v0.1 · 可无缝换接真实模型 API</p>
          </div>

          <div className="panel result-panel">
            {result ? (
              <>
                <div className="result-toolbar">
                  <div>
                    <span className="label">{result.targetLabel}</span>
                    <span className="label label-soft">{result.voiceLabel}</span>
                    {result.sourceNote && (
                      <span className="label label-soft source-note">{result.sourceNote}</span>
                    )}
                  </div>
                  <button
                    className="btn btn-ghost"
                    onClick={() => saveCard()}
                    type="button"
                  >
                    保存到档案
                  </button>
                </div>

                <StampCard card={result.card} animateStamp />

                <div className="copy-block">
                  <div className="copy-block-head">
                    <span className="label">标题候选</span>
                    <button
                      className="link-button"
                      onClick={() => copyText(result.titles.join("\n"))}
                      type="button"
                    >
                      {copied ? "已复制" : "复制全部标题"}
                    </button>
                  </div>
                  <ol className="title-list">
                    {result.titles.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ol>
                </div>

                <div className="copy-block">
                  <div className="copy-block-head">
                    <span className="label">正文</span>
                    <button
                      className="link-button"
                      onClick={() => copyText(`${result.titles[0]}\n\n${result.body}\n\n${result.tags.join(" ")}`)}
                      type="button"
                    >
                      {copied ? "已复制" : "复制完整文案"}
                    </button>
                  </div>
                  <pre className="body-output">{result.body}</pre>
                </div>

                <div className="tag-row">
                  {result.tags.map((tag) => (
                    <span key={tag} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>

                <ul className="check-list">
                  {result.checklist.map((item) => (
                    <li key={item.label} className={item.ok ? "is-ok" : ""}>
                      <span className="check-mark">{item.ok ? "✓" : "!"}</span>
                      <span>
                        <strong>{item.label}</strong>
                        <em>{item.detail}</em>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <div className="empty-result">
                <p className="empty-result-no">NO. 00X</p>
                <h3>还没有生成</h3>
                <p>
                  填好左侧的内容，点击“生成记忆卡与文案”即可。
                  随感模式分正经与搞笑两路：正经一路有张爱玲的苍凉、鲁迅的冷峻、川端康成的物哀；
                  搞笑一路有古风小生的风月、欧美翻译腔的夸张、旅行凡尔赛的低调炫耀，还有丈育废话文学。
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="archive" className="section archive">
        <div className="section-head reveal">
          <p className="eyebrow">02 / TRAVEL ARCHIVE</p>
          <h2>旅行档案</h2>
          <p>
            每一段旅行都被收成一张照片加纸面的盖章卡。上面是你的已完成样章，下面是自制档案；
            在工坊里上传照片，就能生成真正属于你的盖章作品。
          </p>
        </div>

        <div className="works-head reveal">
          <h3>我的样章</h3>
          <p>六张已完成的作品：西班牙圣家堂、布达佩斯、札幌、敦煌、摄影作品 09，加一张纯风景新样章。</p>
        </div>
        <div className="works-grid">
          {WORK_SAMPLES.map((work) => (
            <figure key={work.src} className="work-sample">
              <div className="work-sample-photo reveal">
                <button
                  className="work-sample-open"
                  onClick={() => setLightbox({ src: work.src, title: work.title })}
                  type="button"
                  aria-label={`查看${work.title}大图`}
                >
                  <img src={work.src} alt={work.title} />
                  <span className="work-sample-zoom">查看大图</span>
                </button>
                <span className="work-sample-no">ARCHIVE</span>
              </div>
              <figcaption>
                <strong>{work.title}</strong>
                <span>{work.caption}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="works-head works-head-archive reveal">
          <h3>自制档案</h3>
          <p>生成后点击“保存到档案”，记录会存在本机浏览器里，可以按地点、标题或日期搜索。</p>
          {saved.length > 0 && (
            <div className="archive-search">
              <input
                className="input"
                value={archiveQuery}
                onChange={(e) => setArchiveQuery(e.target.value)}
                placeholder="搜索地点、标题、文案关键词…"
              />
              <span className="archive-count">{filteredSaved.length} 条</span>
            </div>
          )}
        </div>
        {saved.length === 0 ? (
          <p className="archive-hint">
            还没有保存的自制档案。生成后点击“保存到档案”，它会出现在这里。
          </p>
        ) : filteredSaved.length === 0 ? (
          <p className="archive-hint">没有找到匹配「{archiveQuery}」的存档。</p>
        ) : (
          <div className="archive-grid">
            {filteredSaved.map((record) => (
              <article key={record.card.id} className="archive-item record-item">
                <StampCard card={record.card} compact />
                <div className="archive-meta">
                  <strong>{record.card.place}</strong>
                  <span>{record.card.kind}</span>
                  <span>{record.card.number}</span>
                </div>
                <div className="record-actions">
                  <button
                    className="link-button"
                    onClick={() =>
                      setExpandedId((prev) =>
                        prev === record.card.id ? null : record.card.id,
                      )
                    }
                    type="button"
                  >
                    {expandedId === record.card.id ? "收起记录" : "查看记录"}
                  </button>
                  <button
                    className="link-button link-button-danger"
                    onClick={() => deleteRecord(record.card.id)}
                    type="button"
                  >
                    删除
                  </button>
                </div>
                {expandedId === record.card.id && (
                  <div className="record-detail">
                    {record.titles.length > 0 && (
                      <ol className="title-list">
                        {record.titles.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ol>
                    )}
                    {record.body ? (
                      <pre className="body-output record-body">{record.body}</pre>
                    ) : (
                      <p className="record-missing">旧记录没有保存完整文案，可以重新生成。</p>
                    )}
                    {record.tags.length > 0 && (
                      <div className="tag-row">
                        {record.tags.map((tag) => (
                          <span key={tag} className="tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    {record.body && (
                      <button
                        className="btn btn-ghost record-copy"
                        onClick={() =>
                          copyText(
                            `${record.titles[0] || record.card.title}\n\n${record.body}\n\n${record.tags.join(" ")}`,
                          )
                        }
                        type="button"
                      >
                        {copied ? "已复制" : "复制完整文案"}
                      </button>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        <div className="works-head works-head-archive reveal">
          <h3>空白样张</h3>
          <p>还没放照片的示例卡，保留排版给你参考。</p>
        </div>
        <div className="archive-grid">
          {SAMPLE_TRIPS.map((card) => (
            <article key={card.id} className="archive-item">
              <StampCard card={card} compact />
              <div className="archive-meta">
                <strong>{card.place}</strong>
                <span>{card.kind}</span>
                <span>{card.number}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="about" className="section about">
        <div className="section-head reveal">
          <p className="eyebrow">03 / HOW IT WORKS</p>
          <h2>项目是怎么工作的</h2>
          <p>一个中文系旅行者，用 AI 工具把自己的记录变成可发布的内容和可保存的档案。</p>
        </div>

        <div className="about-grid">
          <article className="about-step">
            <span className="step-no">01</span>
            <h3>记录</h3>
            <p>地点、日期、照片和碎碎念，先原样收进来，不做加工。</p>
          </article>
          <article className="about-step">
            <span className="step-no">02</span>
            <h3>盖章</h3>
            <p>借用 make-photo-stamp-archive 的视觉语法，把照片和暖白纸面拼成一张档案卡。</p>
          </article>
          <article className="about-step">
            <span className="step-no">03</span>
            <h3>双写</h3>
            <p>攻略模式写实用信息；随感模式按作家笔调写成小红书或朋友圈文案。</p>
          </article>
          <article className="about-step">
            <span className="step-no">04</span>
            <h3>发布</h3>
            <p>标题、正文、标签和发布检查一起生成，复制后就能粘贴到平台。</p>
          </article>
        </div>

        <div className="about-note">
          <h3>把你的照片放进这个项目</h3>
          <p>
            在工坊里直接拖入或上传照片即可生成预览；想要更完整的照片加定制图章作品，
            也可以在对话里发图，我会运行 make-photo-stamp-archive 再放进档案。
          </p>
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-inner">
          <span>漫游笺 · WANDER ARCHIVE</span>
          <span>中文系环球旅行爱好者的自留地 · AI 内容工坊</span>
        </div>
      </footer>

      {lightbox && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
        >
          <button
            className="lightbox-close"
            onClick={() => setLightbox(null)}
            type="button"
            aria-label="关闭大图"
          >
            ×
          </button>
          <img src={lightbox.src} alt={lightbox.title} />
          <span className="lightbox-caption">{lightbox.title}</span>
        </div>
      )}
    </main>
  );
}
