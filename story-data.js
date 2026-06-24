(function () {
  "use strict";

  const C = (text, replyEn, replyZh, effects) => ({
    text,
    replyEn,
    replyZh,
    effects
  });

  const V = (word, uk, us, definition, zh, original, example, collocations, category, day) => ({
    word,
    uk,
    us,
    definition,
    zh,
    original,
    example,
    collocations,
    category,
    day
  });

  const E = (phrase, meaning, usage, example, category, day) => ({
    phrase,
    meaning,
    usage,
    example,
    category,
    day
  });

  const L = (phrase, phonetic, explanation, day) => ({
    phrase,
    phonetic,
    explanation,
    day
  });

  const rawDays = [
    {
      day: 1,
      title: "Rain on Broad Street",
      zhTitle: "宽街的雨",
      theme: "arrival",
      rows: [
        { scene: "Oxford Station", speaker: "Narrator", en: "The train doors opened on rain fine enough to look like breath on glass.", zh: "列车门打开时，雨细得像玻璃上的一层呼吸。" },
        { scene: "Oxford Station", speaker: "Eleanor", en: "You must be the visiting writer. I recognised the suitcase with the impossible yellow ribbon.", zh: "你一定就是那位访问写作者。我认出了那只系着夸张黄丝带的行李箱。" },
        { scene: "Oxford Station", speaker: "You", en: "My aunt said subtle luggage gets lost. Apparently dignity was optional.", zh: "我姨妈说，低调的行李容易丢。看来体面倒是可选项。" },
        {
          scene: "Oxford Station",
          speaker: "Eleanor",
          en: "Then your aunt has already outwitted Oxford. Come on—the city is prettier before your socks surrender.",
          zh: "那你姨妈已经胜过牛津一筹了。走吧——趁袜子还没向雨水投降，这座城会更好看。",
          learn: { vocabulary: ["outwit"], expressions: ["come on"], listening: ["must be the"] },
          choices: [
            C("Offer her the umbrella.", "Share it with me. I refuse to begin our acquaintance as a weather casualty.", "和我一起撑吧。我可不想让我们的相识从天气事故开始。", { warmth: 2, courage: 1 }),
            C("Make a joke about British weather.", "Careful. We call this atmosphere, then charge visitors extra for it.", "小心，我们把这叫作氛围，然后向游客额外收费。", { wit: 2, curiosity: 1 })
          ]
        },
        { scene: "Frideswide Square", speaker: "Eleanor", en: "I’m Eleanor Vale, second-year English literature student, occasional student-paper writer, chronic over-committer.", zh: "我叫埃莉诺·维尔，英语文学系二年级，偶尔给学生报写稿，也是长期承诺过量患者。" },
        { scene: "Frideswide Square", speaker: "You", en: "And I’m a Chinese English major here for seven days, hoping to learn how this city speaks. No pressure at all.", zh: "而我是来这里交换七天的中国英语专业学生，想听懂这座城市如何说话。完全没有压力。" },
        { scene: "Frideswide Square", speaker: "Eleanor", en: "That is exactly the sort of sentence Oxford punishes with a meaningful bell.", zh: "这种句子，牛津通常会用意味深长的钟声来惩罚。" },
        {
          scene: "Frideswide Square",
          speaker: "You",
          en: "What would you write about if you only had a week?",
          zh: "如果你只有一周，你会写什么？",
          choices: [
            C("Ask about the people rather than the buildings.", "Good answer. Stones perform for cameras; people reveal themselves when they think no one is taking notes.", "好答案。石头会对镜头表演，人却会在以为没人记录时显露自己。", { connection: 2, insight: 1 }),
            C("Say you want a mystery.", "Oxford can spare you several. Most begin with a locked door and end with committee minutes.", "牛津可以匀给你好几个。大多从一扇锁门开始，以委员会纪要结束。", { curiosity: 2, wit: 1 })
          ]
        },
        { scene: "Carfax", speaker: "Eleanor", en: "I would write about what the city edits out: cleaners at dawn, kitchens after midnight, promises made under bad umbrellas.", zh: "我会写这座城删掉的部分：黎明时的清洁工、午夜后的厨房，还有破伞下许下的承诺。" },
        { scene: "Carfax", speaker: "Busker", en: "Requests cost a pound. Heartbreak costs two.", zh: "点歌一英镑，失恋两英镑。" },
        { scene: "Carfax", speaker: "Eleanor", en: "Ignore Jamie. He has monetised emotional damage with alarming efficiency.", zh: "别理杰米。他把情感创伤变现得惊人地高效。" },
        {
          scene: "Carfax",
          speaker: "Eleanor",
          en: "Though he did once play through a hailstorm because a bride asked for one more song.",
          zh: "不过有一次，一位新娘请他再弹一首，他真的顶着冰雹弹完了。",
          choices: [
            C("Drop two pounds into the case.", "Generous. Should I be worried that you’re budgeting for heartbreak already?", "真大方。我是不是该担心，你已经提前给失恋留预算了？", { warmth: 1, romance: 1 }),
            C("Request something cheerful.", "Sensibly evasive. I’m beginning to see how you survive deadlines.", "明智的回避。我开始明白你是怎么熬过截稿日的了。", { wit: 1, steadiness: 1 })
          ]
        },
        { scene: "Covered Market", speaker: "You", en: "This place smells like coffee, flowers, and somebody else’s excellent lunch.", zh: "这里闻起来像咖啡、鲜花，还有别人那份特别诱人的午餐。" },
        { scene: "Covered Market", speaker: "Eleanor", en: "The official Oxford fragrance. The unofficial one is wet wool in a library.", zh: "这是牛津官方香气。非官方的是图书馆里的湿羊毛味。" },
        { scene: "Covered Market", speaker: "Narrator", en: "She bought two cardamom buns and tore the warmer one in half before offering it.", zh: "她买了两个豆蔻面包，把更热的那个掰成两半递给你。" },
        {
          scene: "Covered Market",
          speaker: "Eleanor",
          en: "First local rule: never conduct a serious conversation on an empty stomach.",
          zh: "本地第一条规则：绝不要空着肚子谈严肃的事。",
          choices: [
            C("Take the shared half.", "Excellent. You pass the first test, which I invented three seconds ago.", "很好。你通过了第一项测试——它是我三秒前刚发明的。", { warmth: 2, playfulness: 1 }),
            C("Insist she keep the warm piece.", "That is either kindness or a strategic attempt to make me like you. Unfortunately, both work.", "这要么是体贴，要么是你想让我喜欢你的策略。遗憾的是，两种都奏效。", { warmth: 2, romance: 1 })
          ]
        },
        { scene: "Radcliffe Square", speaker: "You", en: "I’ve seen this dome in a hundred photographs. None of them included you laughing at my wet hair.", zh: "我在上百张照片里见过这座圆顶。可没有一张拍到你笑我头发湿透的样子。" },
        { scene: "Radcliffe Square", speaker: "Eleanor", en: "Photographs are selective. That’s why cities look dignified and people look prepared.", zh: "照片总会筛选现实。所以城市显得庄严，人看起来也总像准备充分。" },
        { scene: "Radcliffe Square", speaker: "Porter", en: "Vale, your mysterious envelope is still at the lodge.", zh: "维尔，你那封神秘信件还在门房。" },
        {
          scene: "College Lodge",
          speaker: "Eleanor",
          en: "It arrived without a stamp this morning. My name, my college, and handwriting I almost recognise.",
          zh: "它今早送到，没有邮票。写着我的名字和学院，字迹我几乎认得。",
          learn: { vocabulary: ["anonymous"], expressions: ["ring a bell"], listening: ["without a"] },
          choices: [
            C("Offer to leave her privacy.", "Stay. If it is dreadful, I’ll need a witness. If it is dull, I’ll need entertainment.", "留下吧。要是内容糟糕，我需要证人；要是无聊，我需要娱乐。", { trust: 2, warmth: 1 }),
            C("Ask whether she wants backup.", "Backup sounds less intrusive than curiosity, so yes. I accept your diplomatic wording.", "“支援”听起来比“好奇”少些冒犯，所以好。我接受你这套外交辞令。", { trust: 1, courage: 1 })
          ]
        },
        { scene: "College Lodge", speaker: "Eleanor", en: "It says, ‘Before the week is over, publish the letter Oxford chose to forget.’", zh: "上面写着：“在这一周结束前，发表那封牛津选择遗忘的信。”" },
        { scene: "College Lodge", speaker: "You", en: "That is either a compelling invitation or an unusually literate threat.", zh: "这要么是个极有吸引力的邀请，要么是个文笔异常好的威胁。" },
        { scene: "College Lodge", speaker: "Eleanor", en: "There’s a clipping inside—from the Cherwell flood protests, twenty-five years ago.", zh: "里面还有一张剪报——关于二十五年前切尔韦尔河洪水抗议。" },
        {
          scene: "College Lodge",
          speaker: "You",
          en: "And someone circled the name Marianne Vale.",
          zh: "而且有人圈出了玛丽安·维尔这个名字。",
          choices: [
            C("Ask gently if Marianne is family.", "My mother. She never mentioned a protest, or a letter, or why she left Oxford without graduating.", "是我母亲。她从没提过抗议、信，或她为什么没毕业就离开牛津。", { trust: 2, tenderness: 1 }),
            C("Focus on finding the original clipping.", "Practical. I like that. The Bodleian archive opens at nine, and I know a librarian who owes me tea.", "很实际。我喜欢。博德利档案馆九点开门，我认识一位欠我一杯茶的馆员。", { curiosity: 2, resolve: 1 })
          ]
        },
        { scene: "College Quad", speaker: "Eleanor", en: "You arrived twelve minutes ago and already my family history has recruited you.", zh: "你才到十二分钟，我的家族史就已经把你招募进来了。" },
        { scene: "College Quad", speaker: "Narrator", en: "Rain threaded silver lines through the lamplight as the college bell struck six.", zh: "雨在灯光里织出银线，学院钟敲了六下。" },
        { scene: "College Quad", speaker: "Eleanor", en: "Tomorrow, we look for the forgotten letter. Tonight, I’ll show you the least intimidating pub in Oxford.", zh: "明天，我们去找那封被遗忘的信。今晚，我带你去牛津最不吓人的酒吧。" },
        { scene: "College Quad", speaker: "Eleanor", en: "And for the record, I’m glad the yellow ribbon brought you to the right platform.", zh: "还有，郑重声明一下：我很高兴那条黄丝带把你带到了正确的站台。" }
      ]
    },
    {
      day: 2,
      title: "Margins and Headlines",
      zhTitle: "页边与头条",
      theme: "investigation",
      rows: [
        { scene: "Turl Street Café", speaker: "Narrator", en: "By eight-thirty, Eleanor had occupied a corner table with three newspapers and a pot of tea strong enough to arbitrate disputes.", zh: "八点半时，埃莉诺已经占据咖啡馆角落，桌上摆着三份报纸和一壶浓得足以调停争端的茶。" },
        { scene: "Turl Street Café", speaker: "Eleanor", en: "Good morning. I ordered you coffee and reserved the right to judge how much sugar you add.", zh: "早上好。我替你点了咖啡，并保留评判你加多少糖的权利。" },
        { scene: "Turl Street Café", speaker: "You", en: "That sounds less like hospitality and more like peer review.", zh: "这听起来不像待客，更像同行评审。" },
        {
          scene: "Turl Street Café",
          speaker: "Eleanor",
          en: "Oxford rarely distinguishes between the two. Here—the old protest made the front page for one day, then vanished.",
          zh: "牛津很少区分这两者。你看——那场旧抗议只上了一天头版，之后就消失了。",
          learn: { vocabulary: ["scrutiny"], expressions: ["make the front page"], listening: ["for a day"] },
          choices: [
            C("Read the local report first.", "Starting close to the ground. Sensible—the national papers often flatten a place into a symbol.", "先从本地读起。明智——全国性报纸常把一个地方压扁成符号。", { insight: 2, news: 1 }),
            C("Compare three headlines.", "You’re suspicious of framing already. I may have found my favourite research partner.", "你已经开始怀疑叙事框架了。我可能找到了最喜欢的研究搭档。", { curiosity: 2, romance: 1 })
          ]
        },
        { scene: "Turl Street Café", speaker: "Eleanor", en: "The city called the flooding exceptional. Residents called it the third time in six years.", zh: "市里称那次洪水“异常”，居民却说那是六年里的第三次。" },
        { scene: "Turl Street Café", speaker: "You", en: "One word protects a reputation; the other exposes a pattern.", zh: "一个词保护名声，另一个词揭露规律。" },
        { scene: "Turl Street Café", speaker: "Eleanor", en: "Exactly. News is often a contest over which pattern becomes visible.", zh: "没错。新闻往往是在争夺：究竟哪种规律能被看见。" },
        {
          scene: "Turl Street Café",
          speaker: "You",
          en: "Would your mother have been quoted as a student or as a resident?",
          zh: "你母亲当时会以学生身份被引用，还是居民？",
          choices: [
            C("Suggest she may have bridged both worlds.", "That sounds like her. She can belong everywhere in a room and nowhere once she leaves it.", "这很像她。她在一个房间里可以属于所有地方，一离开却又像哪里都不属于。", { empathy: 2, trust: 1 }),
            C("Ask what Eleanor remembers about her mother’s Oxford stories.", "Only details: burnt toast, a blue bicycle, bells at two in the morning. Never the reason she came home.", "只有细节：烤焦的吐司、蓝色自行车、凌晨两点的钟声。唯独没有她回家的原因。", { trust: 2, connection: 1 })
          ]
        },
        { scene: "Bodleian Admissions", speaker: "Eleanor", en: "The archive has rules: clean hands, pencils only, and no dramatic revelations near the manuscripts.", zh: "档案馆有规矩：双手干净，只能用铅笔，而且不得在手稿旁发生戏剧性顿悟。" },
        { scene: "Bodleian Admissions", speaker: "Librarian Noor", en: "Miss Vale, dramatic revelations are permitted. Coffee is not.", zh: "维尔小姐，戏剧性顿悟可以。咖啡不行。" },
        { scene: "Bodleian Admissions", speaker: "Eleanor", en: "Noor, this is my visiting accomplice. We need the Greyfriars community collection from 2001.", zh: "努尔，这是我的外来同谋。我们想查2001年的格雷弗里尔斯社区档案。" },
        {
          scene: "Weston Library",
          speaker: "Eleanor",
          en: "Box twelve contains meeting notes, petitions, and—according to this catalogue—private correspondence withheld by request.",
          zh: "第十二箱里有会议记录、请愿书，以及——按目录所写——应要求暂不公开的私人通信。",
          choices: [
            C("Ask who made the request.", "The donor’s name is sealed, but the restriction expired last month. Convenient timing, isn’t it?", "捐赠者姓名被封存，但限制上个月到期。时机真巧，不是吗？", { curiosity: 2, resolve: 1 }),
            C("Check the accession dates.", "You noticed the later addition. Someone inserted material in 2014, long after the protest.", "你注意到了后补日期。有人在2014年加入了材料，远晚于那场抗议。", { insight: 2, news: 1 })
          ]
        },
        { scene: "Weston Library", speaker: "You", en: "The folder marked ‘Correspondence’ is empty except for a carbon-paper stain.", zh: "标着“通信”的文件夹是空的，只留下一块复写纸的痕迹。" },
        { scene: "Weston Library", speaker: "Eleanor", en: "So the catalogue remembers a letter the box no longer has.", zh: "也就是说，目录记得一封信，而箱子已经不记得了。" },
        { scene: "Weston Library", speaker: "Narrator", en: "Between two petitions, a pencilled note read: Ask Thomas Reed about the second copy.", zh: "两份请愿书之间，有行铅笔字：“向托马斯·里德询问第二份副本。”" },
        {
          scene: "Weston Library",
          speaker: "Eleanor",
          en: "Thomas Reed taught environmental policy here. He retired after a dispute with the college.",
          zh: "托马斯·里德曾在这里教环境政策。他和学院发生争执后退休了。",
          learn: { vocabulary: ["contentious"], expressions: ["at the heart of"], listening: ["after a"] },
          choices: [
            C("Propose contacting him today.", "Direct and slightly reckless. I approve more than I should.", "直接，而且有点冒险。我赞成得超过了应有程度。", { courage: 2, romance: 1 }),
            C("Suggest verifying the dispute first.", "Cautious, but not timid. There’s a useful difference.", "谨慎，但不胆怯。这两者之间有个很重要的区别。", { steadiness: 2, trust: 1 })
          ]
        },
        { scene: "Weston Library", speaker: "You", en: "The student paper has digitised issues from that year. We might find his name before lunch.", zh: "学生报把那年的期刊数字化了。午饭前也许就能找到他的名字。" },
        { scene: "Weston Library", speaker: "Eleanor", en: "You say ‘before lunch’ with the confidence of someone who has never met an archive printer.", zh: "你说“午饭前”时那股自信，一看就没和档案馆打印机打过交道。" },
        { scene: "Cherwell Newsroom", speaker: "Maya", en: "Eleanor! I need six hundred words on tonight’s climate assembly, and no, a mysterious family letter is not an excuse.", zh: "埃莉诺！今晚气候大会要六百字。还有，神秘家书不能当借口。" },
        {
          scene: "Cherwell Newsroom",
          speaker: "Eleanor",
          en: "Maya edits the paper with compassion, caffeine, and threats arranged in that order.",
          zh: "玛雅编辑报纸靠的是同情心、咖啡因和威胁，顺序就是这样。",
          choices: [
            C("Volunteer to help cover the assembly.", "You realise unpaid journalism is how Oxford tests romantic judgement?", "你知道吗？牛津就是用无偿新闻工作来测试一个人的恋爱判断力。", { news: 2, warmth: 1 }),
            C("Offer to search the digital archive while she reports.", "A division of labour. Responsible, efficient, and disappointingly difficult to flirt with.", "分工合作。负责、高效，而且让人失望地很难拿来调情。", { resolve: 2, romance: 1 })
          ]
        },
        { scene: "Cherwell Newsroom", speaker: "Eleanor", en: "The 2001 editorial accuses Reed of exaggerating flood risk to alarm donors.", zh: "2001年的社论指责里德夸大洪水风险，借此惊动捐赠者。" },
        { scene: "Cherwell Newsroom", speaker: "You", en: "But the next winter, the lowest streets flooded exactly as his model predicted.", zh: "可第二年冬天，最低洼的街道正如他的模型预测般被淹。" },
        { scene: "Cherwell Newsroom", speaker: "Eleanor", en: "And the correction is buried on page nine beneath a rowing result.", zh: "而更正声明被埋在第九版，压在赛艇结果下面。" },
        {
          scene: "Town Hall Assembly",
          speaker: "You",
          en: "The room is packed. Students at the front, residents along the walls, councillors near the exit.",
          zh: "会场挤满了人。学生在前排，居民沿墙站着，议员们靠近出口。",
          choices: [
            C("Sit beside an elderly resident.", "That’s Mrs Evans. She organised sandbags in 2001. She may remember Marianne.", "那是埃文斯太太。2001年她组织过沙袋防洪。她也许记得玛丽安。", { connection: 2, climate: 1 }),
            C("Stand where Eleanor can see the whole room.", "You found the reporter’s angle. Also, conveniently, the place beside me.", "你找到了记者的观察角度。也很巧，是我身边的位置。", { news: 1, romance: 2 })
          ]
        },
        { scene: "Town Hall Assembly", speaker: "Eleanor", en: "When officials say resilience, ask who is expected to absorb the damage.", zh: "当官员谈“韧性”时，要问清楚：究竟是谁被要求承受损失。" },
        { scene: "Town Hall Assembly", speaker: "Narrator", en: "Mrs Evans watched Eleanor for a long moment, then pressed a folded address into her hand.", zh: "埃文斯太太凝视埃莉诺片刻，随后把一张折好的地址塞进她手里。" },
        { scene: "Town Hall Steps", speaker: "Eleanor", en: "She said Thomas Reed lives in Iffley and still keeps every letter that mattered.", zh: "她说托马斯·里德住在伊夫利，而且仍保存着每一封重要的信。" },
        { scene: "Town Hall Steps", speaker: "Eleanor", en: "Tomorrow we visit him. Tonight, can we walk without investigating anything at all?", zh: "明天我们去拜访他。今晚，我们能不能只散步，什么都不调查？" }
      ]
    },
    {
      day: 3,
      title: "The River Remembers",
      zhTitle: "河流记得",
      theme: "climate",
      rows: [
        { scene: "Christ Church Meadow", speaker: "Narrator", en: "Morning mist hovered over the meadow, softening towers, cattle, and every sensible reason to hurry.", zh: "晨雾浮在草地上，柔化了塔楼、牛群，也柔化了所有应该匆忙的理由。" },
        { scene: "Christ Church Meadow", speaker: "Eleanor", en: "I promised not to investigate during our walk, so naturally I brought a map of historic flood levels.", zh: "我答应散步时不调查，所以我理所当然带了一张历史洪水水位图。" },
        { scene: "Christ Church Meadow", speaker: "You", en: "Your definition of restraint is unexpectedly well laminated.", zh: "你对“克制”的定义，居然还过了塑。" },
        {
          scene: "Christ Church Meadow",
          speaker: "Eleanor",
          en: "Look at the marks. The river has exceeded the supposed once-in-a-century line four times since 1998.",
          zh: "看这些标记。自1998年以来，河水已经四次超过所谓的“百年一遇”线。",
          learn: { vocabulary: ["unprecedented"], expressions: ["a wake-up call"], listening: ["four times since"] },
          choices: [
            C("Ask how people downstream are adapting.", "Raised sockets, removable doors, community WhatsApp groups. Adaptation is often ingenious and unfairly expensive.", "抬高插座、可拆门板、社区聊天群。适应办法往往很聪明，也贵得不公平。", { climate: 2, empathy: 1 }),
            C("Ask what the map leaves out.", "Groundwater, insurance refusals, the week a damp house takes to smell normal again. Maps prefer clean edges.", "地下水、保险拒赔，还有潮湿房屋恢复正常气味要花的一周。地图喜欢干净的边界。", { insight: 2, climate: 1 })
          ]
        },
        { scene: "Christ Church Meadow", speaker: "Eleanor", en: "My mother used to say a forecast is not pessimism; it is a form of care.", zh: "我母亲以前常说，预警不是悲观，而是一种关怀。" },
        { scene: "Christ Church Meadow", speaker: "You", en: "That sounds like someone who wanted people to have time to move what they loved.", zh: "听起来，她只是想让人们有时间搬走自己珍爱的东西。" },
        { scene: "Christ Church Meadow", speaker: "Eleanor", en: "You make her sound brave without making her sound simple. Thank you.", zh: "你让她听起来勇敢，却没有把她说得简单。谢谢你。" },
        {
          scene: "Iffley Road",
          speaker: "You",
          en: "Thomas Reed’s house is the one with rain gauges instead of garden ornaments.",
          zh: "托马斯·里德的房子，就是那栋不用花园摆件、改摆雨量计的。",
          choices: [
            C("Let Eleanor knock first.", "If I lose my nerve, remind me I mocked your suitcase. Shame is an excellent fuel.", "如果我临阵退缩，就提醒我曾嘲笑你的行李箱。羞耻是很好的燃料。", { trust: 2, steadiness: 1 }),
            C("Knock together.", "On three, then. It feels less like trespassing if we’re synchronised.", "那就数到三一起敲。动作同步的话，擅闯感会少一点。", { courage: 1, connection: 2 })
          ]
        },
        { scene: "Thomas Reed’s House", speaker: "Eleanor", en: "Professor Reed? I’m Marianne Vale’s daughter.", zh: "里德教授？我是玛丽安·维尔的女儿。" },
        { scene: "Thomas Reed’s House", speaker: "Thomas Reed", en: "You have her eyes and none of her patience. Come in before the rain reaches us.", zh: "你的眼睛像她，耐心却一点也不像。趁雨还没追上来，进屋吧。" },
        { scene: "Thomas Reed’s Study", speaker: "Eleanor", en: "Did my mother write the letter mentioned in the archive catalogue?", zh: "档案目录里提到的那封信，是我母亲写的吗？" },
        {
          scene: "Thomas Reed’s Study",
          speaker: "Eleanor",
          en: "Please don’t protect me with half an answer. I’ve had enough of being protected by silence.",
          zh: "请别用半个答案来保护我。我已经受够了沉默式的保护。",
          choices: [
            C("Support Eleanor’s request directly.", "Thank you. I needed someone in the room to say silence has a cost.", "谢谢。我需要房间里有人说出来：沉默是有代价的。", { trust: 2, courage: 1 }),
            C("Ask Reed what risk the truth still carries.", "That’s fair. I want the whole truth, including what it might break.", "问得公平。我想要完整的真相，也包括它可能打破什么。", { insight: 2, steadiness: 1 })
          ]
        },
        { scene: "Thomas Reed’s Study", speaker: "You", en: "Reed says the letter named a college donor who pressured researchers to soften their flood report.", zh: "里德说，那封信点名了一位学院捐赠者；此人曾施压研究人员淡化洪水报告。" },
        { scene: "Thomas Reed’s Study", speaker: "Eleanor", en: "And my mother was the research assistant who refused to alter the figures.", zh: "而我母亲就是那个拒绝修改数据的研究助理。" },
        { scene: "Thomas Reed’s Study", speaker: "Narrator", en: "Reed unlocked a metal cashbox and removed an envelope protected by two layers of waxed cloth.", zh: "里德打开一只金属钱箱，取出一个用两层蜡布包好的信封。" },
        {
          scene: "Thomas Reed’s Study",
          speaker: "Eleanor",
          en: "This is her handwriting. The same sharp M, the same way every final line climbs uphill.",
          zh: "这是她的字。尖尖的M，还有每一行末尾总会向上扬的习惯。",
          learn: { vocabulary: ["corroborate"], expressions: ["on the record"], listening: ["same way every"] },
          choices: [
            C("Suggest reading it privately first.", "Yes. Before it becomes evidence, I need one minute for it to be my mother’s voice.", "好。在它成为证据以前，我想先用一分钟，只把它当作母亲的声音。", { tenderness: 2, trust: 1 }),
            C("Ask whether Reed has corroborating records.", "You’re protecting the story from becoming gossip. She would have respected that.", "你是在保护这件事，不让它沦为传闻。她会尊重这一点。", { news: 2, resolve: 1 })
          ]
        },
        { scene: "Iffley Lock", speaker: "You", en: "We can sit here until you’re ready. The river appears to have cleared its schedule.", zh: "我们可以在这里坐到你准备好。河流看起来已经清空了日程。" },
        { scene: "Iffley Lock", speaker: "Eleanor", en: "The letter says she leaked the unedited report after every formal route failed.", zh: "信里说，在所有正式渠道都失败后，她泄露了未经删改的报告。" },
        { scene: "Iffley Lock", speaker: "Mrs Evans", en: "That report gave us two days’ warning. Two days saved photographs, pets, and one very stubborn piano.", zh: "那份报告给了我们两天预警。两天救下了照片、宠物，还有一架特别固执的钢琴。" },
        {
          scene: "Iffley Lock",
          speaker: "Eleanor",
          en: "Then why was Marianne blamed for causing panic instead of credited with preventing harm?",
          zh: "那为什么玛丽安被指责制造恐慌，却没有因避免损失而得到肯定？",
          choices: [
            C("Say institutions defend themselves first.", "I know. I just hate how ordinary that answer is.", "我知道。我只是讨厌这个答案如此寻常。", { resolve: 2, empathy: 1 }),
            C("Say the public record can still be corrected.", "Can it? Then help me do it carefully enough that no one can bury it again.", "真的可以吗？那就帮我把它做得足够严谨，让谁都无法再次掩埋。", { courage: 2, connection: 1 })
          ]
        },
        { scene: "Iffley Lock", speaker: "Eleanor", en: "Maya will publish if we verify the donor’s intervention and give the college a right of reply.", zh: "如果我们核实捐赠者的干预，并给学院回应权，玛雅就会刊登。" },
        { scene: "Iffley Lock", speaker: "You", en: "Reed has draft reports. Mrs Evans has the warning leaflet. The archive may hold committee minutes.", zh: "里德有报告草稿，埃文斯太太有预警传单，档案馆可能还有委员会纪要。" },
        { scene: "Iffley Lock", speaker: "Eleanor", en: "Listen to you building a case beside a lock gate. Oxford has corrupted you efficiently.", zh: "听听你，在水闸旁就开始搭建证据链。牛津腐化你的效率真高。" },
        {
          scene: "Iffley Lock",
          speaker: "You",
          en: "Maybe I had a persuasive guide.",
          zh: "也许是因为我的向导很有说服力。",
          choices: [
            C("Tell her you admire her persistence.", "Don’t say that while looking at me like that. I’m trying to maintain investigative standards.", "别用那种眼神说这种话。我正努力维持调查标准。", { romance: 2, warmth: 1 }),
            C("Tell her she makes difficult truths feel possible.", "That may be the kindest thing anyone has said to me all year.", "这可能是今年别人对我说过的最温柔的话。", { warmth: 2, connection: 1 })
          ]
        },
        { scene: "Iffley Lock", speaker: "Eleanor", en: "The rain is getting heavier. We should head back before the path disappears.", zh: "雨越来越大了。趁小路还没消失，我们该回去了。" },
        { scene: "River Path", speaker: "Narrator", en: "Halfway to town, both phones sounded a flood alert at exactly the same moment.", zh: "走到半路，两人的手机在同一瞬间响起洪水警报。" },
        { scene: "River Path", speaker: "Eleanor", en: "The community hall is opening as a shelter. The article can wait; people can’t.", zh: "社区礼堂正开放作临时避难所。文章可以等，人不能。" },
        { scene: "River Path", speaker: "Eleanor", en: "Stay close. The water rises faster where the path bends.", zh: "跟紧我。小路转弯的地方，水涨得更快。" }
      ]
    },
    {
      day: 4,
      title: "What We Carry",
      zhTitle: "我们所携带的",
      theme: "warmth",
      rows: [
        { scene: "Community Hall", speaker: "Narrator", en: "By dawn, the community hall held forty camp beds, six anxious dogs, and the relentless brightness of emergency lighting.", zh: "到黎明时，社区礼堂里有四十张行军床、六只焦虑的狗，还有应急灯不肯停歇的刺眼白光。" },
        { scene: "Community Hall", speaker: "Eleanor", en: "You’ve been making tea for three hours. At this point, you qualify for honorary citizenship.", zh: "你已经泡了三个小时的茶。照这样下去，你有资格获荣誉市民身份了。" },
        { scene: "Community Hall", speaker: "You", en: "I’ve learned the strategic difference between ‘strong’ and ‘builder’s’. It feels like fieldwork.", zh: "我已经学会“浓茶”和“建筑工人茶”之间的战略差异了。感觉像田野调查。" },
        {
          scene: "Community Hall",
          speaker: "Eleanor",
          en: "Mrs Evans says the eastern flats need blankets, batteries, and someone who can make Mr Khan accept help.",
          zh: "埃文斯太太说东边公寓需要毯子、电池，还有一个能让汗先生接受帮助的人。",
          choices: [
            C("Carry supplies with Eleanor.", "Good. You take the batteries; I’ll take the blankets and pretend this is a normal fourth date.", "好。你拿电池，我拿毯子，然后假装这是一次正常的第四次约会。", { warmth: 2, romance: 1 }),
            C("Stay to coordinate the supply list.", "You’re good at seeing the whole room. I’ll text you when stubbornness becomes a medical emergency.", "你很擅长看清全局。等固执升级成医疗急症，我就给你发消息。", { steadiness: 2, connection: 1 })
          ]
        },
        { scene: "Osney Flats", speaker: "Eleanor", en: "The water stopped below the sockets. That is the sort of sentence people call lucky when they’re exhausted.", zh: "水停在插座下面。人累到极点时，才会把这种情况叫作幸运。" },
        { scene: "Osney Flats", speaker: "You", en: "Luck should not depend on which floor you can afford.", zh: "幸运不该取决于一个人负担得起住几楼。" },
        { scene: "Osney Flats", speaker: "Eleanor", en: "Write that down. Not for the article—for yourself.", zh: "把这句话记下来。不是为了文章，是为了你自己。" },
        {
          scene: "Osney Flats",
          speaker: "You",
          en: "Mr Khan has put all his family photographs on top of the wardrobe.",
          zh: "汗先生把所有全家福都放到了衣柜顶上。",
          choices: [
            C("Ask before moving anything else.", "Exactly. Help without consent can become another thing done to someone.", "没错。未经同意的帮助，也可能变成又一件强加给别人的事。", { empathy: 2, warmth: 1 }),
            C("Offer to scan the photographs later.", "That’s practical kindness—the kind that survives after the dramatic moment passes.", "这是实用的善意——戏剧性时刻过去后，它还能留下。", { warmth: 2, connection: 1 })
          ]
        },
        { scene: "Osney Flats", speaker: "Eleanor", en: "My mother kept our photographs in biscuit tins. I thought she was eccentric; perhaps she was preparing.", zh: "我母亲把照片装在饼干铁盒里。我以前以为她古怪，也许她只是在做准备。" },
        { scene: "Osney Flats", speaker: "Mr Khan", en: "Your mother brought hot food here during the old flood. Terrible soup, excellent company.", zh: "你母亲在那次老洪水时送过热食来。汤难喝得很，人却陪得特别好。" },
        { scene: "Osney Flats", speaker: "Eleanor", en: "I keep meeting versions of her that she never brought home.", zh: "我不断遇见不同版本的她，而这些版本她从未带回家。" },
        {
          scene: "Osney Flats",
          speaker: "Eleanor",
          en: "What if publishing the letter turns her into a symbol and takes the person away again?",
          zh: "如果发表那封信让她变成一个符号，反而再次夺走了真实的她呢？",
          learn: { vocabulary: ["nuance"], expressions: ["more than a headline"], listening: ["what if publishing"] },
          choices: [
            C("Promise to preserve her contradictions.", "Then include the bad soup. She would complain, but she would be recognisable.", "那就把难喝的汤也写进去。她会抱怨，但人们会认出真实的她。", { trust: 2, news: 1 }),
            C("Suggest Eleanor write the personal section.", "That frightens me, which is probably why I should consider it.", "这让我害怕，也许正因如此，我才应该认真考虑。", { courage: 2, connection: 1 })
          ]
        },
        { scene: "Community Hall Kitchen", speaker: "You", en: "Maya says the college has issued a statement calling the old allegations unsubstantiated.", zh: "玛雅说，学院发表声明，称旧指控“缺乏依据”。" },
        { scene: "Community Hall Kitchen", speaker: "Eleanor", en: "They replied before we sent our questions. Someone knows we found the letter.", zh: "我们还没发问题，他们就回应了。有人知道我们找到了信。" },
        { scene: "Community Hall Kitchen", speaker: "Narrator", en: "A volunteer set down soup, bread, and two dry jumpers donated by strangers.", zh: "一名志愿者放下汤、面包，还有两件陌生人捐来的干毛衣。" },
        {
          scene: "Community Hall Kitchen",
          speaker: "Eleanor",
          en: "Put this on. Your noble wet-coat routine is becoming medically unconvincing.",
          zh: "穿上这个。你那套高尚的湿外套坚持法，医学上越来越站不住脚。",
          choices: [
            C("Wear the oversized Oxford jumper.", "It’s dreadful. You look like a very earnest sofa, and somehow I adore it.", "太糟了。你看起来像一张特别认真的沙发，而我居然很喜欢。", { romance: 2, playfulness: 1 }),
            C("Give the drier jumper to someone else.", "Kind, but take mine then. I’m not letting generosity turn into hypothermia.", "善良，但那你穿我的。我不会让慷慨变成低体温症。", { warmth: 2, trust: 1 })
          ]
        },
        { scene: "Community Hall Kitchen", speaker: "You", en: "Your sleeve is soaked through. You’re hardly an impartial judge.", zh: "你的袖子都湿透了。你可算不上公正的裁判。" },
        { scene: "Community Hall Kitchen", speaker: "Eleanor", en: "I have never claimed impartiality where you’re concerned.", zh: "牵涉到你时，我从没声称自己公正。" },
        { scene: "Community Hall", speaker: "Maya", en: "We found committee minutes. The donor attended a closed meeting the night before Marianne was dismissed.", zh: "我们找到委员会纪要了。玛丽安被解雇前一晚，那位捐赠者参加了一场闭门会议。" },
        {
          scene: "Community Hall",
          speaker: "Eleanor",
          en: "That links the pressure to the decision, but it still doesn’t prove what was said in the room.",
          zh: "这把施压和决定联系起来了，但仍不能证明房间里具体说了什么。",
          choices: [
            C("Recommend precise, limited wording.", "Yes: state what the records show, state what they don’t, and let the gap remain visible.", "对：写清记录证明了什么，也写清没证明什么，让空白保持可见。", { news: 2, integrity: 1 }),
            C("Suggest finding another attendee.", "There were five people. Two are dead, one refuses interviews, and one is still on the college board.", "当时有五个人。两个已去世，一个拒绝采访，还有一个仍在学院董事会。", { curiosity: 2, resolve: 1 })
          ]
        },
        { scene: "Community Hall", speaker: "Eleanor", en: "The fifth was Dr Helen Shaw. She runs a climate charity in London now.", zh: "第五个人是海伦·肖博士。她现在在伦敦经营一家气候慈善机构。" },
        { scene: "Community Hall", speaker: "You", en: "I can request an interview. If she declines, at least the question is on record.", zh: "我可以申请采访。即使她拒绝，至少问题会留下记录。" },
        { scene: "Community Hall", speaker: "Eleanor", en: "You keep finding doors after I decide the corridor has ended.", zh: "每当我以为走廊已经到头，你总能找到另一扇门。" },
        {
          scene: "Community Hall",
          speaker: "You",
          en: "And you keep walking through them before I can pretend to be brave.",
          zh: "而你总在我来得及假装勇敢之前，就先走了进去。",
          choices: [
            C("Reach for her hand.", "Your hand is freezing. Keep holding mine until I can decide whether this is medical or reckless.", "你的手冰凉。继续握着吧，等我判断这究竟是医疗需要还是鲁莽。", { romance: 3, warmth: 1 }),
            C("Offer a quiet smile instead.", "That look is unfairly reassuring. I may borrow it for the difficult phone call.", "你这个眼神让人安心得不讲道理。那通难打的电话里，我可能要借用一下。", { trust: 2, tenderness: 1 })
          ]
        },
        { scene: "Community Hall", speaker: "Eleanor", en: "Dr Shaw replied. She will speak off the record at five, in the Botanic Garden.", zh: "肖博士回复了。她愿意五点在植物园私下谈。" },
        { scene: "Botanic Garden Gate", speaker: "Narrator", en: "By late afternoon, the rain had stopped, leaving every leaf outlined in light.", zh: "傍晚前，雨停了，每片叶子的边缘都勾着一圈亮光。" },
        { scene: "Botanic Garden Gate", speaker: "Eleanor", en: "If she confirms it, everything changes. If she doesn’t, I still have to decide what kind of daughter tells this story.", zh: "如果她证实，一切都会改变；如果不证实，我仍得决定，要以怎样的女儿身份讲这个故事。" },
        { scene: "Botanic Garden Gate", speaker: "Eleanor", en: "Whatever happens in there, don’t let me turn certainty into cruelty.", zh: "无论里面发生什么，别让我把笃定变成残酷。" }
      ]
    },
    {
      day: 5,
      title: "The Cost of Silence",
      zhTitle: "沉默的代价",
      theme: "truth",
      rows: [
        { scene: "Botanic Garden", speaker: "Narrator", en: "Dr Shaw waited beneath the glasshouse awning, holding an umbrella she had forgotten to open.", zh: "肖博士等在温室雨棚下，手里握着一把忘了打开的伞。" },
        { scene: "Botanic Garden", speaker: "Eleanor", en: "Thank you for meeting us. We need to understand what happened at the closed meeting in 2001.", zh: "谢谢您愿意见面。我们需要弄清2001年那场闭门会议发生了什么。" },
        { scene: "Botanic Garden", speaker: "You", en: "We will not attribute anything without your explicit agreement.", zh: "未经您明确同意，我们不会把任何话归于您名下。" },
        {
          scene: "Botanic Garden",
          speaker: "Eleanor",
          en: "But I won’t pretend this is abstract. Marianne Vale was my mother.",
          zh: "但我也不会假装这只是抽象议题。玛丽安·维尔是我的母亲。",
          learn: { vocabulary: ["accountability"], expressions: ["break the silence"], listening: ["won’t pretend this"] },
          choices: [
            C("Let the silence settle.", "Thank you for not rescuing the room from discomfort. Sometimes that is where the truth begins.", "谢谢你没有急着把房间从不适中解救出来。有时真相正从那里开始。", { steadiness: 2, trust: 1 }),
            C("Remind Shaw that the records already show pressure.", "Clear, not aggressive. You gave her a way to answer the evidence rather than my anger.", "清楚，却不咄咄逼人。你让她可以回应证据，而不是只回应我的愤怒。", { news: 2, empathy: 1 })
          ]
        },
        { scene: "Botanic Garden", speaker: "Eleanor", en: "Shaw says the donor threatened to withdraw funding unless the flood projections were revised downward.", zh: "肖博士说，那位捐赠者威胁撤资，除非把洪水预测数字向下修改。" },
        { scene: "Botanic Garden", speaker: "You", en: "And the committee chose the grant over the warning.", zh: "而委员会在资助和预警之间选择了资助。" },
        { scene: "Botanic Garden", speaker: "Eleanor", en: "She signed the minutes, then watched Marianne take the blame alone.", zh: "她在会议纪要上签了字，然后看着玛丽安独自承担责任。" },
        {
          scene: "Botanic Garden",
          speaker: "You",
          en: "Shaw is willing to confirm the pressure on the record, but not the donor’s exact words.",
          zh: "肖博士愿意实名证实施压存在，但不会确认捐赠者的原话。",
          choices: [
            C("Accept the boundary and document it.", "That protects the article and respects the risk she is taking now.", "这既保护文章，也尊重她现在承担的风险。", { integrity: 2, news: 1 }),
            C("Ask for a signed written statement.", "She agreed. You made the request sound like a safeguard, not a trap.", "她答应了。你让这个要求听起来像保障，而不是陷阱。", { resolve: 2, steadiness: 1 })
          ]
        },
        { scene: "Botanic Garden", speaker: "Eleanor", en: "I thought confirmation would feel like relief. It feels more like finding the floor is exactly where you feared.", zh: "我以为得到证实会让人解脱。可感觉更像发现地板果然就在你害怕的位置。" },
        { scene: "Botanic Garden", speaker: "Dr Shaw", en: "Your mother asked me to speak then. I told myself I had a career to protect.", zh: "你母亲当时请我开口。我却告诉自己，我得保护职业生涯。" },
        { scene: "Botanic Garden", speaker: "Eleanor", en: "I appreciate your honesty now. I cannot make it arrive twenty-five years earlier.", zh: "我感谢您现在的诚实。但我无法让它提前二十五年到来。" },
        {
          scene: "Botanic Garden",
          speaker: "Eleanor",
          en: "Come with me. If I stay, I’ll either forgive too quickly or say something designed only to wound.",
          zh: "陪我走。如果留下，我要么会原谅得太快，要么会说些只为伤人的话。",
          choices: [
            C("Leave quietly with her.", "You always know when presence is more useful than a speech.", "你总知道，什么时候陪在身边比发表讲话更有用。", { tenderness: 2, trust: 1 }),
            C("Ask Shaw to send the statement to Maya.", "Practical even in retreat. Good—the story should keep moving while I learn how to breathe.", "退场时仍然实际。很好——在我重新学会呼吸时，报道也该继续向前。", { resolve: 2, connection: 1 })
          ]
        },
        { scene: "Magdalen Walk", speaker: "You", en: "We can stop. There is no deadline more important than you being able to stand inside your own feelings.", zh: "我们可以停下来。没有任何截稿时间，比你能好好待在自己的情绪里更重要。" },
        { scene: "Magdalen Walk", speaker: "Eleanor", en: "That is infuriatingly kind. I was prepared to argue with urgency.", zh: "这话温柔得让人生气。我本来已经准备好和“紧急”争论了。" },
        { scene: "Magdalen Walk", speaker: "Narrator", en: "Wind shook droplets from the branches, briefly turning the path into a curtain of light.", zh: "风把枝头水珠摇落，短暂地把小路变成一帘亮光。" },
        {
          scene: "Magdalen Walk",
          speaker: "Eleanor",
          en: "My mother is alive, you know. We speak every Sunday about groceries, neighbours, and anything except what matters.",
          zh: "你知道，我母亲还活着。我们每周日通话，谈杂货、邻居，以及所有不重要的事。",
          choices: [
            C("Ask whether she wants to call Marianne.", "Yes. No. Perhaps I want to stop rehearsing a perfect question first.", "想。不想。也许我该先停止排练那个完美的问题。", { courage: 2, empathy: 1 }),
            C("Say she can choose the pace.", "Thank you. Choice feels unfamiliar when a secret has set the pace for years.", "谢谢。当一个秘密掌控节奏多年后，选择反而显得陌生。", { trust: 2, tenderness: 1 })
          ]
        },
        { scene: "Magdalen Walk", speaker: "You", en: "You do not have to solve your whole relationship in one phone call.", zh: "你不必用一通电话解决整段母女关系。" },
        { scene: "Magdalen Walk", speaker: "Eleanor", en: "No, but I can begin with one honest sentence: ‘I found your letter.’", zh: "是的，但我可以从一句诚实的话开始：“我找到你的信了。”" },
        { scene: "Cherwell Newsroom", speaker: "Maya", en: "The college wants forty-eight hours to respond and hints at legal action if we name the donor.", zh: "学院要求四十八小时回应，并暗示如果点名捐赠者，就会采取法律行动。" },
        {
          scene: "Cherwell Newsroom",
          speaker: "Eleanor",
          en: "Forty-eight hours pushes publication beyond the anniversary and lets them shape the first headline.",
          zh: "四十八小时会把发表拖过周年日，也让他们抢先塑造第一个标题。",
          choices: [
            C("Recommend giving a firm midnight deadline.", "Fair notice, clear limit, documented request. That is defensible.", "充分告知、明确时限、留存请求。这样站得住脚。", { news: 2, integrity: 1 }),
            C("Recommend publishing without the donor’s name.", "Safer, but the mechanism of influence still has to be visible. Let’s draft both versions.", "更安全，但影响发生的机制仍须可见。我们两个版本都起草。", { steadiness: 2, insight: 1 })
          ]
        },
        { scene: "Cherwell Newsroom", speaker: "Eleanor", en: "Maya says my personal section is powerful. I hear every sentence as an accusation against my mother.", zh: "玛雅说我的个人部分很有力量。可我听每一句，都像对母亲的指控。" },
        { scene: "Cherwell Newsroom", speaker: "You", en: "Then revise the target. Write about the silence imposed around her, not the silence she carried home.", zh: "那就调整指向。写强加在她周围的沉默，而不是她带回家的沉默。" },
        { scene: "Cherwell Newsroom", speaker: "Eleanor", en: "That distinction may save the piece. It may also save Sunday’s phone call.", zh: "这个区别也许能救这篇文章，也可能救下周日那通电话。" },
        {
          scene: "Cherwell Newsroom",
          speaker: "You",
          en: "Your byline should come first. This is your reporting and your history.",
          zh: "你的署名应该在前。这是你的报道，也是你的历史。",
          choices: [
            C("Insist on Eleanor as lead writer.", "Then we put both names on it, side by side. I’m done making courage look solitary.", "那就把两个人的名字并排放上去。我不想再把勇气写成孤身一人。", { connection: 3, romance: 1 }),
            C("Suggest a shared byline.", "Side by side feels right. Not because I need credit—because I want the record to show I wasn’t alone.", "并排很合适。不是因为我需要功劳，而是我想让记录证明，我不是一个人。", { connection: 2, trust: 1 })
          ]
        },
        { scene: "Cherwell Newsroom", speaker: "Eleanor", en: "You have red pen on your cheek. Hold still.", zh: "你脸上沾了红笔。别动。" },
        { scene: "Cherwell Newsroom", speaker: "Narrator", en: "Her thumb brushed your cheek and remained there one breath longer than necessary.", zh: "她的拇指擦过你的脸颊，比必要的时间多停留了一次呼吸。" },
        { scene: "Cherwell Newsroom", speaker: "Eleanor", en: "I keep waiting for this week to become less intense, and then you look at me.", zh: "我一直等这一周变得没那么强烈，可你一看我，一切又重新开始。" },
        { scene: "Cherwell Newsroom", speaker: "Eleanor", en: "If I kiss you now, promise we can still fact-check the final paragraph afterwards.", zh: "如果我现在吻你，答应我之后我们还能核查最后一段事实。" }
      ]
    },
    {
      day: 6,
      title: "Byline",
      zhTitle: "署名",
      theme: "publication",
      rows: [
        { scene: "Cherwell Newsroom", speaker: "Narrator", en: "At 6:12 a.m., the newsroom printer began producing pages that smelled of warm paper and irreversible decisions.", zh: "清晨六点十二分，编辑部打印机吐出一页页带着热纸张和不可逆决定气味的稿件。" },
        { scene: "Cherwell Newsroom", speaker: "Eleanor", en: "The college response admits ‘procedural shortcomings’ and denies that funding influenced the science.", zh: "学院回应承认“程序缺陷”，但否认资助影响了科学结论。" },
        { scene: "Cherwell Newsroom", speaker: "You", en: "Shaw’s signed statement directly contradicts the second half.", zh: "肖博士的签字声明直接反驳了后半句。" },
        {
          scene: "Cherwell Newsroom",
          speaker: "Eleanor",
          en: "Then we publish both, link the documents, and let readers see the conflict rather than hiding it in adjectives.",
          zh: "那就两者都发，附上文件链接，让读者看见冲突，而不是把它藏进形容词里。",
          learn: { vocabulary: ["transparency"], expressions: ["set the record straight"], listening: ["rather than hiding"] },
          choices: [
            C("Check every quotation one last time.", "You take the first half; I’ll take the second. Whoever finishes last buys breakfast.", "你核前半，我核后半。最后完成的人买早餐。", { integrity: 2, teamwork: 1 }),
            C("Check the links and document dates.", "Good. A beautiful argument collapses if the evidence leads to a broken page.", "很好。如果证据链接是坏的，再漂亮的论证也会倒塌。", { news: 2, steadiness: 1 })
          ]
        },
        { scene: "Cherwell Newsroom", speaker: "Eleanor", en: "Headline: ‘The Warning Oxford Buried’. Too dramatic?", zh: "标题：“牛津埋葬的预警”。会不会太戏剧化？" },
        { scene: "Cherwell Newsroom", speaker: "You", en: "The records were withheld, the correction was buried, and the risk returned. It earns the verb.", zh: "记录被扣下，更正被埋没，风险又卷土重来。这个动词配得上。" },
        { scene: "Cherwell Newsroom", speaker: "Eleanor", en: "Published. There. The world appears offensively unchanged.", zh: "发布了。好了。世界看起来令人恼火地毫无变化。" },
        {
          scene: "Cherwell Newsroom",
          speaker: "You",
          en: "Give it thirty seconds.",
          zh: "给它三十秒。",
          choices: [
            C("Refresh the page with her.", "Three hundred views. One correction request. Two marriage proposals, neither addressed to me.", "三百次浏览。一条更正请求。两次求婚，可惜都不是写给我的。", { playfulness: 2, news: 1 }),
            C("Close the laptop and breathe.", "You’re right. Publication is an event; consequences are a weather system.", "你说得对。发表是一件事件，后果却是一整套天气系统。", { steadiness: 2, warmth: 1 })
          ]
        },
        { scene: "Cherwell Newsroom", speaker: "Eleanor", en: "My mother has called four times. I have spent years wanting this conversation and six minutes avoiding it.", zh: "我母亲打了四次电话。我盼这场对话盼了很多年，却又躲了六分钟。" },
        { scene: "Cherwell Newsroom", speaker: "Maya", en: "Take the call somewhere quiet. I’ll handle the inbox and the people typing in capital letters.", zh: "找个安静地方接吧。我来处理收件箱，还有那些全用大写字母打字的人。" },
        { scene: "College Garden", speaker: "Eleanor", en: "She said she is proud of the reporting and furious that I used a photograph she hates.", zh: "她说她为报道骄傲，也气我用了那张她讨厌的照片。" },
        {
          scene: "College Garden",
          speaker: "Eleanor",
          en: "Then she apologised—not for leaving Oxford, but for teaching me that difficult truths should be carried alone.",
          zh: "然后她道歉了——不是为离开牛津，而是为让我学会了困难的真相应当独自承担。",
          choices: [
            C("Tell Eleanor that cycle ended with her.", "With us, perhaps. You kept reaching for the weight before I could hide it.", "也许是和我们一起结束的。每次我还没来得及藏起重量，你就伸手来接。", { connection: 3, tenderness: 1 }),
            C("Ask how she feels now.", "Lighter, sadder, and strangely hungry. Apparently emotional repair requires toast.", "更轻松、更难过，也莫名很饿。看来情感修复需要吐司。", { empathy: 2, warmth: 1 })
          ]
        },
        { scene: "College Garden", speaker: "You", en: "Breakfast, then. The loser of the fact-checking race owes you.", zh: "那就去吃早餐。事实核查比赛输的人欠你一顿。" },
        { scene: "College Garden", speaker: "Eleanor", en: "You lost deliberately. Your last quotation was checked twice before mine.", zh: "你是故意输的。你的最后一条引语比我的还早核完两遍。" },
        { scene: "College Garden", speaker: "Narrator", en: "She kissed you beneath a cedar while the college bells scattered pigeons into the pale sky.", zh: "她在雪松下吻了你，学院钟声把鸽群惊散进苍白天空。" },
        {
          scene: "College Garden",
          speaker: "Eleanor",
          en: "For accuracy: that was not gratitude. It was peer-reviewed desire.",
          zh: "为保证准确：刚才那不是感激，而是经过同行评审的喜欢。",
          choices: [
            C("Request a replication study.", "Methodologically sound. We may need a larger sample before breakfast.", "方法上很严谨。早餐前，我们或许需要扩大样本量。", { romance: 3, playfulness: 1 }),
            C("Say the findings are conclusive.", "Bold claim. I’ll allow it, provided the research continues.", "大胆的结论。我可以接受，前提是研究继续。", { romance: 3, confidence: 1 })
          ]
        },
        { scene: "Covered Market", speaker: "You", en: "The article is being quoted by the regional news. They kept your line about forecasts being care.", zh: "地方新闻正在引用这篇文章。他们保留了你那句“预警是一种关怀”。" },
        { scene: "Covered Market", speaker: "Eleanor", en: "That was my mother’s line. I’m glad her clearest sentence travelled farther than the accusation.", zh: "那是我母亲的话。我很高兴，她最清醒的句子比指控传得更远。" },
        { scene: "Covered Market", speaker: "Jamie", en: "Famous journalists! Heartbreak rates have risen to three pounds due to inflation.", zh: "著名记者来了！受通胀影响，失恋收费涨到三英镑。" },
        {
          scene: "Covered Market",
          speaker: "Eleanor",
          en: "Jamie is playing at the college garden party tonight. We could attend as two people with no documents to verify.",
          zh: "杰米今晚在学院花园派对演奏。我们可以作为两个无需核查文件的人去参加。",
          choices: [
            C("Accept and ask her to dance.", "I dance with excessive confidence and limited evidence. You have been warned.", "我跳舞时信心过剩，证据不足。你已经得到警告。", { romance: 2, joy: 1 }),
            C("Suggest a quiet walk after the party.", "Both, then. I want music, and afterwards I want a piece of Oxford no one else is using.", "那就都要。先听音乐，之后我想要一小块没有别人占用的牛津。", { romance: 2, connection: 1 })
          ]
        },
        { scene: "College Garden Party", speaker: "Eleanor", en: "I borrowed this dress from Maya. She says investigative triumph requires green silk.", zh: "这条裙子是向玛雅借的。她说调查胜利需要绿色丝绸。" },
        { scene: "College Garden Party", speaker: "You", en: "Maya’s editorial standards remain impeccable.", zh: "玛雅的编辑标准依然无可挑剔。" },
        { scene: "College Garden Party", speaker: "Eleanor", en: "Be careful. Compliments delivered that calmly can alter a person’s evening.", zh: "小心。如此平静地说出的赞美，会改变一个人的整个夜晚。" },
        {
          scene: "College Garden Party",
          speaker: "You",
          en: "Then let me be clear: you are impossible to look away from.",
          zh: "那我说清楚：我根本无法把目光从你身上移开。",
          choices: [
            C("Hold out your hand for the dance.", "One song. Unless it is good, in which case I reserve the right to renegotiate.", "一首。除非歌很好听，那我保留重新谈判的权利。", { romance: 3, joy: 1 }),
            C("Offer her the yellow suitcase ribbon as a bracelet.", "This is absurd, bright, and unmistakably yours. Tie it properly—I’m keeping it.", "它荒唐、明亮，而且一看就属于你。系好一点——我要留下它。", { romance: 3, symbolism: 1 })
          ]
        },
        { scene: "College Garden Party", speaker: "Eleanor", en: "Tomorrow is your last day. I have been editing that fact out of every conversation.", zh: "明天是你最后一天。我一直从每场对话里删掉这个事实。" },
        { scene: "New College Lane", speaker: "Narrator", en: "After midnight, they walked beneath the Bridge of Sighs while the city reduced itself to footsteps and lamps.", zh: "午夜后，两人走过叹息桥下，整座城缩减成脚步声与街灯。" },
        { scene: "New College Lane", speaker: "Eleanor", en: "I don’t want to turn seven days into a promise neither of us can keep.", zh: "我不想把七天变成一个我们都守不住的承诺。" },
        { scene: "New College Lane", speaker: "Eleanor", en: "But I also don’t want caution to become another respectable name for fear.", zh: "可我也不想让“谨慎”变成恐惧的另一个体面名字。" }
      ]
    },
    {
      day: 7,
      title: "The Letter We Choose",
      zhTitle: "我们选择的那封信",
      theme: "connection",
      rows: [
        { scene: "Port Meadow", speaker: "Narrator", en: "On the seventh morning, the sky cleared so completely that Oxford looked newly translated.", zh: "第七天清晨，天空彻底放晴，牛津像被重新翻译了一遍。" },
        { scene: "Port Meadow", speaker: "Eleanor", en: "I brought breakfast, two pens, and a refusal to behave tragically before ten.", zh: "我带了早餐、两支笔，以及一项拒绝在十点前表现得悲情的决定。" },
        { scene: "Port Meadow", speaker: "You", en: "Excellent. I left my tragic monologue beside the hotel kettle.", zh: "很好。我把悲情独白落在酒店水壶旁边了。" },
        {
          scene: "Port Meadow",
          speaker: "Eleanor",
          en: "Then help me with something practical. The paper wants a follow-up explaining what changes now.",
          zh: "那就帮我做件实际的事。报社想要一篇后续，解释接下来会改变什么。",
          learn: { vocabulary: ["reconciliation"], expressions: ["where do we go from here"], listening: ["wants a follow-up"] },
          choices: [
            C("Focus on the independent review.", "Yes. Accountability needs dates, names, and a mechanism—not merely a solemn paragraph.", "对。问责需要日期、姓名和机制，而不只是一段庄严文字。", { news: 2, resolve: 1 }),
            C("Focus on residents’ flood protections.", "Good. The old wrongdoing matters because the present water is still rising.", "好。旧日错误之所以重要，是因为今天的水位仍在上涨。", { climate: 2, empathy: 1 })
          ]
        },
        { scene: "Port Meadow", speaker: "Eleanor", en: "The college has announced an independent review and emergency grants for affected residents.", zh: "学院已宣布独立审查，并为受灾居民提供紧急补助。" },
        { scene: "Port Meadow", speaker: "You", en: "A response is not repair, but it can be the first measurable step.", zh: "回应不等于修复，但它可以成为第一个可衡量的步骤。" },
        { scene: "Port Meadow", speaker: "Eleanor", en: "You always give hope a job description. I love that about you.", zh: "你总会给希望写一份岗位说明。我喜欢你这一点。" },
        {
          scene: "Port Meadow",
          speaker: "You",
          en: "Was that your first unqualified use of the word love?",
          zh: "这是你第一次不加限定地使用“喜欢”这个词吗？",
          choices: [
            C("Tease her gently.", "The statement stands. No amendment, footnote, or embarrassed retraction.", "这项陈述有效。不修改、不加脚注，也不尴尬撤回。", { romance: 3, playfulness: 1 }),
            C("Answer with honest affection.", "Then let me be equally precise: I love the person you are when no one is asking you to be brave.", "那我也说得同样准确：我爱那个没人要求你勇敢时的你。", { romance: 3, tenderness: 1 })
          ]
        },
        { scene: "Port Meadow", speaker: "Eleanor", en: "My mother is coming this afternoon. She wants to see the archive and meet Mrs Evans.", zh: "我母亲今天下午会来。她想看看档案，也想见埃文斯太太。" },
        { scene: "Port Meadow", speaker: "Mrs Evans", en: "Tell Marianne the piano survived, though it has never forgiven middle C.", zh: "告诉玛丽安，那架钢琴活下来了，只是从未原谅中央C。" },
        { scene: "Port Meadow", speaker: "Eleanor", en: "Mrs Evans has invited everyone to tea. Apparently historical repair requires several cakes.", zh: "埃文斯太太邀请所有人喝茶。显然，历史修复需要好几块蛋糕。" },
        {
          scene: "Port Meadow",
          speaker: "Eleanor",
          en: "Will you come? Not as a reporter. As the person I want beside me when the room becomes complicated.",
          zh: "你会来吗？不是以记者身份，而是作为那个当房间变复杂时，我希望陪在身边的人。",
          choices: [
            C("Promise to be there.", "Good. You don’t have to speak. Just touch my hand if I start turning into an interview.", "好。你不必说话。如果我开始把谈话变成采访，就碰一下我的手。", { trust: 3, connection: 1 }),
            C("Ask what support would feel useful.", "That question is the support. But yes—sit close, and remind me pauses are not failures.", "这个问题本身就是支持。不过，是的——坐近些，提醒我停顿并不等于失败。", { empathy: 2, trust: 1 })
          ]
        },
        { scene: "Weston Library", speaker: "You", en: "Noor has placed the copied letter beside the restored catalogue entry.", zh: "努尔把信件复印件放在修复后的目录条目旁。" },
        { scene: "Weston Library", speaker: "Eleanor", en: "Marianne asked that the original remain closed for five years, but the transcript can be read today.", zh: "玛丽安要求原件再封存五年，但文字转录今天就可以公开阅读。" },
        { scene: "Weston Library", speaker: "Narrator", en: "Mother and daughter stood over the same page, their matching hands resting on opposite edges.", zh: "母女俩站在同一页纸前，相似的手分别按在纸张两端。" },
        {
          scene: "Weston Library",
          speaker: "Eleanor",
          en: "She says she did not tell me because she feared I would inherit her anger before I had a life of my own.",
          zh: "她说，她没告诉我，是怕我还没有自己的生活，就先继承了她的愤怒。",
          choices: [
            C("Say protection and harm can coexist.", "She heard that. So did I. It gave us a sentence neither of us had to win.", "她听进去了，我也是。它给了我们一句不需要任何一方获胜的话。", { empathy: 2, reconciliation: 1 }),
            C("Leave space for them to answer each other.", "Thank you. The silence felt different this time—not sealed, just unfinished.", "谢谢。这次的沉默不一样——不是封闭，只是尚未说完。", { tenderness: 2, trust: 1 })
          ]
        },
        { scene: "Weston Library", speaker: "You", en: "Marianne has written a new note for the archive: ‘A warning belongs to everyone it may save.’", zh: "玛丽安为档案馆写了新的注释：“预警属于每一个可能因此得救的人。”" },
        { scene: "Weston Library", speaker: "Eleanor", en: "Noor placed it at the front. Not hidden in correspondence. Not buried beneath rowing.", zh: "努尔把它放在最前面。不是藏进通信档，也不是埋在赛艇新闻下。" },
        { scene: "Mrs Evans’s House", speaker: "Marianne", en: "You must be the yellow-ribbon writer. Eleanor has mentioned you with suspicious frequency.", zh: "你一定就是那位黄丝带作家。埃莉诺提到你的频率很可疑。" },
        {
          scene: "Mrs Evans’s House",
          speaker: "Eleanor",
          en: "Mother, please allow me to construct my own romantic embarrassment.",
          zh: "妈妈，请允许我自行构建我的浪漫尴尬。",
          choices: [
            C("Admit you are very fond of Eleanor.", "Very fond? After all my courageous specificity? We will revise that wording later.", "“很喜欢”？在我如此勇敢且具体之后？这个措辞我们稍后要修改。", { romance: 2, playfulness: 1 }),
            C("Say Eleanor changed your week and your plans.", "That is inconveniently true for both of us. Stay near me while we work out the consequences.", "这对我们两个人都麻烦地真实。我们一起弄清后果时，请留在我身边。", { romance: 3, connection: 1 })
          ]
        },
        { scene: "Mrs Evans’s House", speaker: "Eleanor", en: "The famous terrible soup was lentil, over-salted, and apparently served with revolutionary confidence.", zh: "那锅著名的难喝汤是扁豆汤，盐放多了，却显然带着革命般的自信端上桌。" },
        { scene: "Mrs Evans’s House", speaker: "You", en: "Every archive needs sensory evidence.", zh: "每个档案都需要感官证据。" },
        { scene: "Mrs Evans’s House", speaker: "Eleanor", en: "My mother laughed at that. I had forgotten how young she sounds when she laughs without caution.", zh: "我母亲被逗笑了。我都忘了，她毫无顾忌地笑时，听起来多么年轻。" },
        {
          scene: "Radcliffe Square",
          speaker: "You",
          en: "My train leaves at eight. I can change it, but I don’t want a grand gesture to make the decision for us.",
          zh: "我的火车八点开。我可以改签，但不想让一个盛大的姿态替我们做决定。",
          choices: [
            C("Ask what Eleanor truly wants.", "I want a real next step, not a beautiful scene that collapses after the credits.", "我想要一个真实的下一步，而不是片尾字幕后就崩塌的美丽场景。", { trust: 2, maturity: 1 }),
            C("Share the options you can realistically offer.", "Thank you. Romance improves when logistics are invited into the room.", "谢谢。把现实安排请进房间后，浪漫反而会变得更好。", { steadiness: 2, connection: 1 })
          ]
        },
        { scene: "Radcliffe Square", speaker: "Eleanor", en: "There is a three-month reporting fellowship opening here. Maya sent me the link before breakfast.", zh: "这里有一个三个月的报道驻留项目正在招募。玛雅早餐前就把链接发给我了。" },
        { scene: "Radcliffe Square", speaker: "Narrator", en: "Evening light warmed the stone as bicycles rang through the square and the city resumed its ordinary life.", zh: "暮光把石墙染暖，自行车铃穿过广场，城市重新开始它平常的生活。" },
        { scene: "Radcliffe Square", speaker: "Eleanor", en: "Apply from the station if you must. Leave tonight if you need. Just do not confuse distance with an ending.", zh: "如果必须，就在车站申请；如果需要，今晚就走。只是别把距离误认成结局。" },
        { scene: "Radcliffe Square", speaker: "Eleanor", en: "The forgotten letter is public now. Ours can be the one we choose to keep writing.", zh: "那封被遗忘的信如今已经公开。而我们的这封，可以由我们选择继续写下去。" }
      ]
    }
  ];

  const vocabulary = [
    V("outwit", "/ˌaʊtˈwɪt/", "/ˌaʊtˈwɪt/", "to defeat someone by thinking more cleverly", "以智取胜", "Your aunt has already outwitted Oxford.", "The residents outwitted the bureaucracy by keeping meticulous records.", ["outwit an opponent", "cleverly outwit", "outwit the system"], "communication", 1),
    V("anonymous", "/əˈnɒnɪməs/", "/əˈnɑːnɪməs/", "with the name of the person responsible not known", "匿名的", "The anonymous envelope carried no stamp.", "An anonymous source supplied the missing document.", ["anonymous letter", "remain anonymous", "anonymous source"], "investigation", 1),
    V("serendipity", "/ˌserənˈdɪpəti/", "/ˌserənˈdɪpəti/", "the chance occurrence of a happy or useful discovery", "意外发现美好事物的运气", "Meeting Eleanor felt less like planning than serendipity.", "By serendipity, we found the witness in the market.", ["pure serendipity", "a stroke of serendipity", "serendipitous discovery"], "connection", 1),
    V("tentative", "/ˈtentətɪv/", "/ˈtentətɪv/", "not certain or fixed; cautious", "暂定的；试探性的", "Her first smile was tentative but genuine.", "We made a tentative plan to meet after the interview.", ["tentative agreement", "tentative smile", "tentative conclusion"], "communication", 1),
    V("disarming", "/dɪsˈɑːmɪŋ/", "/dɪsˈɑːrmɪŋ/", "making someone feel less suspicious or guarded", "消除戒心的；令人放松的", "Eleanor’s humour was direct and disarming.", "His disarming honesty changed the tone of the meeting.", ["disarming smile", "disarming honesty", "utterly disarming"], "connection", 1),
    V("quaint", "/kweɪnt/", "/kweɪnt/", "attractively unusual or old-fashioned", "古雅别致的", "The lane was quaint without feeling staged.", "We found a quaint café behind the college chapel.", ["quaint village", "quaint custom", "charmingly quaint"], "place", 1),
    V("perceptive", "/pəˈseptɪv/", "/pərˈseptɪv/", "quick to notice and understand things", "敏锐的；有洞察力的", "That is a perceptive question for someone who just arrived.", "Her perceptive comment exposed the flaw in the headline.", ["highly perceptive", "perceptive observation", "perceptive reader"], "communication", 1),
    V("itinerary", "/aɪˈtɪnərəri/", "/aɪˈtɪnəreri/", "a planned route or list of activities for a journey", "行程；旅行计划", "The mysterious letter destroyed our tidy itinerary.", "Please send me the final itinerary before Friday.", ["travel itinerary", "detailed itinerary", "revise an itinerary"], "travel", 1),
    V("acclimatise", "/əˈklaɪmətaɪz/", "/əˈklaɪmətaɪz/", "to become accustomed to a new place or situation", "适应新环境", "Coffee helped me acclimatise to Oxford’s wet morning.", "Give yourself a day to acclimatise to the time difference.", ["acclimatise to change", "gradually acclimatise", "time to acclimatise"], "travel", 1),

    V("scrutiny", "/ˈskruːtəni/", "/ˈskruːtəni/", "careful and detailed examination", "仔细审查", "The old article did not withstand fresh scrutiny.", "Public spending should be open to scrutiny.", ["close scrutiny", "under scrutiny", "withstand scrutiny"], "news", 2),
    V("discrepancy", "/dɪˈskrepənsi/", "/dɪˈskrepənsi/", "a difference between things that should match", "差异；不一致", "There was a discrepancy between the report and the correction.", "The auditor found a discrepancy in the dates.", ["significant discrepancy", "explain a discrepancy", "discrepancy between"], "investigation", 2),
    V("impartial", "/ɪmˈpɑːʃl/", "/ɪmˈpɑːrʃl/", "not favouring one side", "公正的；不偏不倚的", "A reporter should be fair even when complete impartiality is difficult.", "The dispute needs an impartial reviewer.", ["impartial advice", "remain impartial", "impartial investigation"], "news", 2),
    V("rhetoric", "/ˈretərɪk/", "/ˈretərɪk/", "language intended to persuade, sometimes without enough substance", "修辞；华而不实的言辞", "The council’s rhetoric about resilience lacked a funding plan.", "Voters are tired of rhetoric without action.", ["political rhetoric", "empty rhetoric", "heated rhetoric"], "news", 2),
    V("allegation", "/ˌæləˈɡeɪʃn/", "/ˌæləˈɡeɪʃn/", "a claim that someone has done something wrong, not yet proven", "指控；未经证实的说法", "The college called the donor’s intervention an allegation.", "The organisation promised to investigate the allegation.", ["serious allegation", "deny an allegation", "unsubstantiated allegation"], "news", 2),
    V("verify", "/ˈverɪfaɪ/", "/ˈverɪfaɪ/", "to check that something is true or accurate", "核实；验证", "We must verify the donor’s role before publication.", "Can you verify the quotation against the recording?", ["independently verify", "verify a claim", "verify the accuracy"], "investigation", 2),
    V("archive", "/ˈɑːkaɪv/", "/ˈɑːrkaɪv/", "a collection of historical records; to store records", "档案；归档", "The archive remembered a letter the box no longer held.", "The university will archive the interviews for future research.", ["digital archive", "archive material", "consult an archive"], "investigation", 2),
    V("redaction", "/rɪˈdækʃn/", "/rɪˈdækʃn/", "the removal of sensitive text before publication", "删节；敏感信息遮盖", "One heavy redaction concealed the attendee’s name.", "The document was released with several redactions.", ["heavy redaction", "redaction process", "request redaction"], "news", 2),
    V("stakeholder", "/ˈsteɪkhəʊldə/", "/ˈsteɪkhoʊldər/", "a person or group affected by or involved in a decision", "利益相关者", "Residents were treated as stakeholders only after the flood.", "All key stakeholders should be consulted.", ["key stakeholder", "stakeholder engagement", "consult stakeholders"], "professional", 2),

    V("unprecedented", "/ʌnˈpresɪdentɪd/", "/ʌnˈpresɪdentɪd/", "never known or experienced before", "史无前例的", "Officials called the rainfall unprecedented.", "The city faced unprecedented demand for emergency housing.", ["unprecedented scale", "unprecedented event", "almost unprecedented"], "climate", 3),
    V("mitigate", "/ˈmɪtɪɡeɪt/", "/ˈmɪtɪɡeɪt/", "to reduce the harmful effect of something", "减轻；缓解", "Wetland restoration can mitigate flood risk.", "Extra insulation helps mitigate rising energy costs.", ["mitigate risk", "mitigate the impact", "measures to mitigate"], "climate", 3),
    V("resilience", "/rɪˈzɪliəns/", "/rɪˈzɪliəns/", "the ability to recover from difficulty or change", "韧性；恢复力", "When officials say resilience, ask who absorbs the damage.", "Community networks improve resilience during emergencies.", ["build resilience", "climate resilience", "remarkable resilience"], "climate", 3),
    V("inundate", "/ˈɪnʌndeɪt/", "/ˈɪnʌndeɪt/", "to cover a place with water; to overwhelm with a large amount", "淹没；使不堪重负", "Low-lying homes were inundated after midnight.", "The newsroom was inundated with messages.", ["inundated with requests", "inundate an area", "severely inundated"], "climate", 3),
    V("watershed", "/ˈwɔːtəʃed/", "/ˈwɔːtərʃed/", "land draining into a river; a major turning point", "流域；转折点", "The inquiry could become a watershed for research ethics.", "The ruling marked a watershed in environmental policy.", ["watershed moment", "river watershed", "major watershed"], "climate", 3),
    V("projection", "/prəˈdʒekʃn/", "/prəˈdʒekʃn/", "an estimate of a future situation based on current information", "预测；推算", "The original flood projection was revised downward.", "Current projections show heavier winter rainfall.", ["climate projection", "revised projection", "long-term projection"], "climate", 3),
    V("exacerbate", "/ɪɡˈzæsəbeɪt/", "/ɪɡˈzæsərbeɪt/", "to make a problem worse", "使恶化；加剧", "Paving over gardens can exacerbate surface flooding.", "A delayed response would exacerbate public distrust.", ["exacerbate inequality", "exacerbate the problem", "further exacerbate"], "climate", 3),
    V("viable", "/ˈvaɪəbl/", "/ˈvaɪəbl/", "capable of working successfully", "可行的", "The council needs a viable plan, not another slogan.", "Remote work is a viable option for the winter.", ["commercially viable", "viable solution", "remain viable"], "professional", 3),
    V("contingency", "/kənˈtɪndʒənsi/", "/kənˈtɪndʒənsi/", "a possible future event and a plan for dealing with it", "意外情况；应急方案", "The hall opened under the city’s flood contingency plan.", "We need a contingency in case the train is cancelled.", ["contingency plan", "allow for contingencies", "emergency contingency"], "climate", 3),

    V("nuance", "/ˈnjuːɑːns/", "/ˈnuːɑːns/", "a subtle difference in meaning or feeling", "细微差别；微妙之处", "The article needed enough nuance to show Marianne as a person.", "Her answer had more nuance than the headline suggested.", ["subtle nuance", "lack nuance", "capture the nuance"], "communication", 4),
    V("compassionate", "/kəmˈpæʃənət/", "/kəmˈpæʃənət/", "showing sympathy and a desire to help", "有同情心的；体恤的", "The shelter manager was calm and compassionate.", "A compassionate response can still set firm boundaries.", ["compassionate care", "compassionate approach", "deeply compassionate"], "warmth", 4),
    V("consent", "/kənˈsent/", "/kənˈsent/", "permission given freely and knowingly", "同意；许可", "Help without consent can become another imposition.", "The interview cannot be recorded without consent.", ["informed consent", "give consent", "without consent"], "warmth", 4),
    V("tangible", "/ˈtændʒəbl/", "/ˈtændʒəbl/", "clear and real enough to be noticed or touched", "切实的；有形的", "Dry blankets offered tangible relief.", "The policy has brought tangible benefits to residents.", ["tangible result", "tangible evidence", "make tangible"], "professional", 4),
    V("solidarity", "/ˌsɒlɪˈdærəti/", "/ˌsɑːlɪˈdærəti/", "unity and mutual support within a group", "团结；相互支持", "The crowded hall became an improvised lesson in solidarity.", "Workers gathered in solidarity with the dismissed staff.", ["show solidarity", "community solidarity", "in solidarity with"], "warmth", 4),
    V("vulnerable", "/ˈvʌlnərəbl/", "/ˈvʌlnərəbl/", "easily harmed physically or emotionally", "脆弱的；易受伤害的", "Ground-floor residents were especially vulnerable to rising water.", "The system must protect vulnerable users.", ["highly vulnerable", "vulnerable to", "most vulnerable"], "climate", 4),
    V("improvise", "/ˈɪmprəvaɪz/", "/ˈɪmprəvaɪz/", "to create or perform using what is available", "临时凑成；即兴处理", "Volunteers improvised a charging station from spare cables.", "We had to improvise when the venue lost power.", ["improvise a solution", "skilfully improvise", "improvise with"], "professional", 4),
    V("equitable", "/ˈekwɪtəbl/", "/ˈekwɪtəbl/", "fair and reasonable, taking different needs into account", "公平合理的", "Flood protection must be effective and equitable.", "They proposed a more equitable funding model.", ["equitable access", "equitable solution", "fair and equitable"], "climate", 4),
    V("restore", "/rɪˈstɔː/", "/rɪˈstɔːr/", "to return something to a good or earlier condition", "恢复；修复", "Scanning the photographs could help restore what damp had damaged.", "The apology helped restore trust.", ["restore confidence", "fully restore", "restore a building"], "warmth", 4),

    V("accountability", "/əˌkaʊntəˈbɪləti/", "/əˌkaʊntəˈbɪləti/", "the duty to explain decisions and accept responsibility", "问责；责任承担", "Accountability requires more than a carefully worded apology.", "The review is meant to strengthen public accountability.", ["public accountability", "demand accountability", "accountability mechanism"], "news", 5),
    V("integrity", "/ɪnˈteɡrəti/", "/ɪnˈteɡrəti/", "honesty and strong moral principles", "正直；诚信", "The investigation tested both personal and institutional integrity.", "She handled the confidential material with integrity.", ["professional integrity", "academic integrity", "act with integrity"], "professional", 5),
    V("disclose", "/dɪsˈkləʊz/", "/dɪsˈkloʊz/", "to make information known", "披露；公开", "Shaw agreed to disclose the pressure she witnessed.", "Applicants must disclose any conflict of interest.", ["publicly disclose", "disclose information", "failure to disclose"], "news", 5),
    V("substantiate", "/səbˈstænʃieɪt/", "/səbˈstænʃieɪt/", "to provide evidence proving that something is true", "证实；证明", "The minutes helped substantiate part of the allegation.", "The newspaper could not substantiate the claim.", ["substantiate a claim", "fully substantiated", "evidence to substantiate"], "investigation", 5),
    V("retract", "/rɪˈtrækt/", "/rɪˈtrækt/", "to formally withdraw a statement", "撤回；收回", "The editor refused to retract a factually supported paragraph.", "The journal retracted the inaccurate article.", ["retract a statement", "formally retract", "demand a retraction"], "news", 5),
    V("attribute", "/əˈtrɪbjuːt/", "/əˈtrɪbjuːt/", "to say that words or actions belong to a particular person or cause", "把……归于；注明来源", "We will not attribute the quotation without permission.", "The report attributes the delay to staff shortages.", ["attribute a quote", "widely attributed to", "attribute success to"], "news", 5),
    V("confidentiality", "/ˌkɒnfɪdenʃiˈæləti/", "/ˌkɑːnfɪdenʃiˈæləti/", "the state of keeping private information secret", "保密；机密性", "The source requested confidentiality until the statement was signed.", "Doctors have a duty of confidentiality.", ["strict confidentiality", "maintain confidentiality", "breach confidentiality"], "professional", 5),
    V("grievance", "/ˈɡriːvəns/", "/ˈɡriːvəns/", "a complaint about unfair treatment", "申诉；不满", "Marianne’s grievance was recorded as a performance issue.", "Employees can raise a formal grievance.", ["formal grievance", "air a grievance", "grievance procedure"], "professional", 5),
    V("reconcile", "/ˈrekənsaɪl/", "/ˈrekənsaɪl/", "to restore a relationship or make differing facts compatible", "和解；调和", "Eleanor had to reconcile the public hero with the private mother.", "It is difficult to reconcile these two accounts.", ["reconcile differences", "reconcile with", "hard to reconcile"], "connection", 5),

    V("transparency", "/trænsˈpærənsi/", "/trænsˈperənsi/", "openness that allows decisions to be examined", "透明度；公开性", "Linking the source documents improved transparency.", "The charity promised greater financial transparency.", ["full transparency", "lack of transparency", "promote transparency"], "news", 6),
    V("irreversible", "/ˌɪrɪˈvɜːsəbl/", "/ˌɪrɪˈvɜːrsəbl/", "impossible to change back", "不可逆转的", "The printed pages smelled of irreversible decisions.", "Some forms of habitat loss are irreversible.", ["irreversible damage", "largely irreversible", "potentially irreversible"], "professional", 6),
    V("contradiction", "/ˌkɒntrəˈdɪkʃn/", "/ˌkɑːntrəˈdɪkʃn/", "a difference between statements that cannot both be true", "矛盾；相互冲突", "Shaw’s statement exposed a direct contradiction.", "There is an obvious contradiction in the two policies.", ["direct contradiction", "apparent contradiction", "contradiction between"], "news", 6),
    V("credibility", "/ˌkredəˈbɪləti/", "/ˌkredəˈbɪləti/", "the quality of being trusted and believed", "可信度；公信力", "Publishing the documents strengthened the article’s credibility.", "The error damaged the organisation’s credibility.", ["gain credibility", "undermine credibility", "source credibility"], "news", 6),
    V("circulate", "/ˈsɜːkjəleɪt/", "/ˈsɜːrkjəleɪt/", "to pass information from person to person", "传播；传阅", "The story began to circulate beyond Oxford.", "Please circulate the agenda before the meeting.", ["widely circulate", "circulate a document", "rumours circulate"], "communication", 6),
    V("backlash", "/ˈbæklæʃ/", "/ˈbæklæʃ/", "a strong negative reaction to a change or event", "强烈反对；反弹", "The newsroom prepared for a backlash after publication.", "The proposal triggered a public backlash.", ["face a backlash", "political backlash", "backlash against"], "news", 6),
    V("definitive", "/dɪˈfɪnətɪv/", "/dɪˈfɪnətɪv/", "final, authoritative, or providing a clear answer", "最终的；权威的", "No single document was definitive, but together they formed a pattern.", "The test offers no definitive answer.", ["definitive proof", "definitive account", "far from definitive"], "investigation", 6),
    V("meticulous", "/məˈtɪkjələs/", "/məˈtɪkjələs/", "extremely careful about small details", "一丝不苟的", "Their final fact-check was meticulous.", "She keeps meticulous records of every expense.", ["meticulous attention", "meticulous research", "meticulously prepared"], "professional", 6),
    V("repercussions", "/ˌriːpəˈkʌʃnz/", "/ˌriːpərˈkʌʃnz/", "indirect and often unwelcome consequences", "后果；连锁影响", "Publication had repercussions far beyond the college.", "The decision may have serious repercussions.", ["serious repercussions", "long-term repercussions", "repercussions for"], "news", 6),

    V("reconciliation", "/ˌrekənsɪliˈeɪʃn/", "/ˌrekənsɪliˈeɪʃn/", "the restoration of a friendly relationship after conflict", "和解；修复关系", "Their conversation was a beginning, not a complete reconciliation.", "The programme supports reconciliation between divided communities.", ["national reconciliation", "path to reconciliation", "promote reconciliation"], "connection", 7),
    V("candid", "/ˈkændɪd/", "/ˈkændɪd/", "honest and direct, even about difficult subjects", "坦率的", "Eleanor gave a candid answer about what she wanted.", "Thank you for your candid feedback.", ["candid conversation", "candid assessment", "remarkably candid"], "communication", 7),
    V("mutual", "/ˈmjuːtʃuəl/", "/ˈmjuːtʃuəl/", "shared by two or more people", "相互的；共同的", "Their attraction had become mutual and impossible to edit out.", "The partnership is based on mutual respect.", ["mutual trust", "mutual benefit", "mutual understanding"], "connection", 7),
    V("sustainable", "/səˈsteɪnəbl/", "/səˈsteɪnəbl/", "able to continue over time without causing unacceptable harm", "可持续的", "They wanted a romantic plan that was hopeful and sustainable.", "The city needs a sustainable transport strategy.", ["environmentally sustainable", "sustainable growth", "long-term sustainable"], "climate", 7),
    V("commitment", "/kəˈmɪtmənt/", "/kəˈmɪtmənt/", "a firm decision or willingness to give time and effort", "承诺；投入", "A realistic commitment mattered more than a dramatic promise.", "The role requires a two-year commitment.", ["long-term commitment", "demonstrate commitment", "firm commitment"], "connection", 7),
    V("ambiguity", "/ˌæmbɪˈɡjuːəti/", "/ˌæmbɪˈɡjuːəti/", "the quality of having more than one possible meaning", "模糊；歧义", "They accepted some ambiguity without treating it as failure.", "The contract contains dangerous ambiguity.", ["deliberate ambiguity", "remove ambiguity", "tolerate ambiguity"], "communication", 7),
    V("closure", "/ˈkləʊʒə/", "/ˈkloʊʒər/", "a sense that a difficult experience has been resolved", "了结感；释怀", "The archive offered recognition, not perfect closure.", "An apology does not always bring closure.", ["seek closure", "emotional closure", "sense of closure"], "connection", 7),
    V("prospect", "/ˈprɒspekt/", "/ˈprɑːspekt/", "the possibility that something will happen", "可能性；前景", "The prospect of returning made departure less final.", "There is little prospect of an immediate agreement.", ["exciting prospect", "future prospects", "prospect of"], "professional", 7),
    V("deliberate", "/dɪˈlɪbərət/", "/dɪˈlɪbərət/", "carefully considered and intentional", "深思熟虑的；故意的", "Their next step was deliberate rather than impulsive.", "The pause was deliberate, not uncertain.", ["deliberate choice", "deliberate attempt", "calm and deliberate"], "communication", 7),
    V("enduring", "/ɪnˈdjʊərɪŋ/", "/ɪnˈdʊrɪŋ/", "lasting for a long time", "持久的；长久的", "They hoped seven intense days could become an enduring connection.", "The book has enduring appeal.", ["enduring relationship", "enduring legacy", "most enduring"], "connection", 7)
  ];
  const expressions = [
    E("From what I can tell", "据我目前了解", "Use it to make a careful observation without claiming certainty.", "From what I can tell, the local report is based on first-hand accounts.", "news", 3),
    E("The report suggests that", "报道显示／暗示", "Use it when evidence supports a conclusion but does not prove it completely.", "The report suggests that repeated flooding is no longer exceptional.", "news", 3),
    E("It is worth noting that", "值得注意的是", "Introduce an important fact that may change how an issue is understood.", "It is worth noting that residents were consulted only after the decision.", "news", 3),
    E("I would take that claim with caution", "我会谨慎看待那个说法", "A calm way to question a claim without dismissing it outright.", "I would take that claim with caution until we see the original data.", "news", 3),
    E("The evidence points to", "证据指向", "Summarise the most likely conclusion supported by several facts.", "The evidence points to a pattern rather than a single accident.", "news", 3),
    E("There are two sides to this", "这件事有两个层面", "Acknowledge complexity before presenting contrasting views.", "There are two sides to this: speed matters, but so does public trust.", "news", 3),
    E("That needs more context", "那需要更多背景信息", "Ask for surrounding facts before accepting a statement.", "A dramatic figure can mislead us; that needs more context.", "news", 3),
    E("The source appears reliable", "这个来源看起来可靠", "Give a measured assessment of credibility.", "The source appears reliable because the documents can be independently checked.", "news", 3),
    E("We should distinguish fact from opinion", "我们应区分事实与观点", "Useful when discussing headlines, commentary, and evidence.", "We should distinguish fact from opinion before sharing the story.", "news", 3),
    E("I may be wrong, but", "我也许不对，不过", "A natural hedge that leaves room for correction.", "I may be wrong, but the headline seems stronger than the evidence.", "news", 3),
    E("The broader picture is", "更宏观的情况是", "Move from one example to the larger pattern.", "The broader picture is that communities face unequal levels of risk.", "news", 3),
    E("What matters here is", "这里真正重要的是", "Focus a discussion on its central human or factual issue.", "What matters here is whether people had enough warning.", "news", 3),

    E("climate resilience", "气候韧性", "The ability of people and places to prepare for and recover from climate impacts.", "Climate resilience begins with listening to the communities already adapting.", "climate", 6),
    E("a just transition", "公正转型", "A shift to cleaner systems that does not abandon workers or vulnerable groups.", "A just transition asks who pays, who benefits, and who gets heard.", "climate", 6),
    E("shared responsibility", "共同责任", "Responsibility distributed among governments, organisations, communities, and individuals.", "Climate action is a shared responsibility, though power is not shared equally.", "climate", 6),
    E("adapt to a changing climate", "适应不断变化的气候", "Describe practical preparation for climate effects already occurring.", "Cities must adapt to a changing climate while reducing future harm.", "climate", 6),
    E("reduce our carbon footprint", "减少碳足迹", "Lower the greenhouse-gas impact of activities and consumption.", "Better transport can help us reduce our carbon footprint without isolating people.", "climate", 6),
    E("protect vulnerable communities", "保护脆弱社区", "Prioritise people with fewer resources or greater exposure to harm.", "Good policy must protect vulnerable communities before the next emergency.", "climate", 6),
    E("long-term consequences", "长期后果", "Effects that continue or emerge far beyond an immediate decision.", "Short-term savings can create long-term consequences for public safety.", "climate", 6),
    E("energy transition", "能源转型", "The move from high-carbon energy toward cleaner sources and systems.", "The energy transition must be fast, credible, and fair.", "climate", 6),
    E("extreme weather is becoming more frequent", "极端天气正变得更频繁", "A clear way to describe a changing risk pattern without sensationalism.", "Extreme weather is becoming more frequent, so old assumptions need revising.", "climate", 6),
    E("there is no single solution", "没有单一解决方案", "Recognise that a complex problem needs several coordinated responses.", "There is no single solution, but that is not an excuse for inaction.", "climate", 6),
    E("act before the damage is irreversible", "在损害不可逆前采取行动", "Stress prevention while keeping the tone factual.", "We should act before the damage is irreversible and choices become narrower.", "climate", 6),
    E("turn concern into practical action", "把担忧转化为实际行动", "Move a conversation from anxiety to specific next steps.", "The essay should turn concern into practical action people can understand.", "climate", 6),

    E("Take your time", "慢慢来，不着急", "Offer space without withdrawing your attention.", "Take your time. I am not going anywhere.", "warmth", 2),
    E("I’m here if you want to talk", "如果你想聊，我就在这里", "A gentle offer that does not force disclosure.", "I’m here if you want to talk, or if you simply want company.", "warmth", 2),
    E("You don’t have to carry it alone", "你不必独自承担", "Reassure someone that support is available.", "You don’t have to carry it alone just because you have carried it quietly.", "warmth", 2),
    E("That sounds really difficult", "那听起来真的很难", "Validate an experience before giving advice.", "That sounds really difficult. Thank you for trusting me with it.", "warmth", 2),
    E("It makes sense that you feel that way", "你有这种感受很正常", "Show that an emotion is understandable in context.", "It makes sense that you feel that way after such an uncertain week.", "warmth", 2),
    E("I’m glad you told me", "我很高兴你愿意告诉我", "Reward honesty with warmth rather than judgement.", "I’m glad you told me; I would rather know the true sentence.", "warmth", 2),
    E("There is no need to apologise", "不用道歉", "Remove unnecessary guilt in a calm, caring way.", "There is no need to apologise for needing a quiet evening.", "warmth", 2),
    E("Be gentle with yourself", "对自己温柔一点", "Encourage self-compassion without sounding clinical.", "Be gentle with yourself; courage can be tired too.", "warmth", 2),
    E("We can sit in silence", "我们可以安静地坐着", "Offer companionship without demanding conversation.", "We can sit in silence until the rain becomes less crowded.", "warmth", 2),
    E("You matter to me", "你对我很重要", "A direct but restrained statement of care.", "You matter to me, whatever tomorrow asks us to call this.", "warmth", 7),

    E("I feel at ease with you", "和你在一起我很自在", "Describe emotional comfort naturally and without exaggeration.", "I feel at ease with you, even when neither of us knows what to say.", "connection", 4),
    E("You make this place feel familiar", "你让这个地方变得熟悉", "Connect affection with a shared place or routine.", "You make this place feel familiar in a way maps never could.", "connection", 4),
    E("I’d like to know you better", "我想更了解你", "Express interest clearly but gently.", "I’d like to know you better, beyond books and borrowed umbrellas.", "connection", 4),
    E("Let’s keep in touch", "我们保持联系吧", "A natural invitation to continue a relationship after parting.", "Let’s keep in touch, not as a polite promise but as a real habit.", "connection", 7),
    E("I’ll remember this", "我会记住这一刻", "Mark a shared moment without making it theatrical.", "I’ll remember this whenever rain reaches the library windows.", "connection", 7),
    E("You’ve changed the way I see things", "你改变了我看待事物的方式", "Thank someone for a lasting change in perspective.", "You’ve changed the way I see things, especially the quiet details.", "connection", 7),
    E("I wish we had more time", "真希望我们有更多时间", "Express regret while valuing the time already shared.", "I wish we had more time, though perhaps that is why every hour mattered.", "connection", 7),
    E("There is something I want to tell you", "有件事我想告诉你", "Open an intimate or important conversation.", "There is something I want to tell you before the cab arrives.", "connection", 7),
    E("Until we meet again", "直到我们再次相见", "A literary but still natural farewell when reunion is hoped for.", "Until we meet again, keep one page unfinished for me.", "connection", 7),
    E("Write to me when you get home", "到家后写信给我", "A warm, concrete way to keep a connection alive.", "Write to me when you get home, even if the first letter is only one line.", "connection", 7)
  ];
  const listening = [
    L("must be the", "/məs(t) bi ðə/", "In quick speech, “must” often loses a clear final /t/ before /b/.", 1),
    L("come on", "/kʌm‿ɒn/", "The final consonant links smoothly into the following vowel.", 1),
    L("without a", "/wɪˈðaʊtə/", "The final /t/ links to the weak article /ə/.", 2),
    L("for a day", "/fər‿ə deɪ/", "“For” becomes weak /fə/ or /fər/ before a vowel.", 3),
    L("after a", "/ˈɑːftər‿ə/", "A linking /r/ may be heard in non-rhotic British speech before a vowel.", 3),
    L("four times since", "/fɔː taɪmz sɪns/", "The plural /z/ flows into the following /s/ cluster.", 6),
    L("same way every", "/seɪm weɪ‿ˈevri/", "The vowel-ending word “way” connects directly to “every”.", 4),
    L("what if publishing", "/wɒt‿ɪf ˈpʌblɪʃɪŋ/", "Final /t/ links into the vowel in “if”.", 6),
    L("won’t pretend this", "/wəʊn(t) prɪˈtend ðɪs/", "The /t/ in “won’t” may be unreleased before /p/.", 6),
    L("rather than hiding", "/ˈrɑːðə ðən ˈhaɪdɪŋ/", "“Than” is usually weak /ðən/ when unstressed.", 6),
    L("wants a follow-up", "/wɒnts‿ə ˈfɒləʊ ʌp/", "The consonant cluster links into the weak article /ə/.", 6),
    L("an old book", "/ən‿əʊld bʊk/", "The weak article joins the vowel at the start of “old”.", 5),
    L("open a new life", "/ˈəʊpən‿ə njuː laɪf/", "The final /n/ links into weak /ə/.", 5),
    L("kind of", "/ˈkaɪndəv/", "In natural speech, “of” becomes a very short /əv/.", 2),
    L("a cup of tea", "/ə ˌkʌpə ˈtiː/", "“Of” weakens and joins the surrounding consonants.", 3),
    L("tell me about it", "/tel mi‿əˈbaʊt‿ɪt/", "Two consonant-to-vowel links keep the phrase flowing.", 3),
    L("a bit of rain", "/ə ˌbɪtə ˈreɪn/", "“Of” may reduce almost entirely to /ə/.", 2),
    L("could you", "/kʊdʒu/", "/d/ and /j/ often merge into /dʒ/ in connected speech.", 1),
    L("would you", "/wʊdʒu/", "/d/ plus /j/ commonly becomes /dʒ/.", 4),
    L("did you", "/dɪdʒu/", "The words often blend into two quick syllables.", 4),
    L("don’t you", "/dəʊntʃu/", "/t/ plus /j/ commonly becomes /tʃ/.", 5),
    L("have to", "/ˈhæftə/", "The /v/ is often devoiced to /f/, and “to” weakens to /tə/.", 6),
    L("going to", "/ˈɡəʊɪŋ tə/", "“To” is normally weak /tə/ unless emphasised.", 5),
    L("want to", "/ˈwɒnə/", "Informal speech may reduce the phrase to /ˈwɒnə/.", 5),
    L("there is", "/ðeər‿ɪz/", "A linking /r/ connects “there” and “is” in British speech.", 3),
    L("more important", "/mɔːr‿ɪmˈpɔːtənt/", "A linking /r/ appears before the vowel in “important”.", 6),
    L("as soon as", "/əz ˈsuːn‿əz/", "Both instances of “as” often use weak /əz/.", 7),
    L("keep in touch", "/kiːp‿ɪn tʌtʃ/", "Final /p/ links into the vowel in “in”.", 7),
    L("write to me", "/ˈraɪt tə mi/", "Unstressed “to” becomes /tə/.", 7),
    L("until we meet again", "/ənˈtɪl wi miːt‿əˈɡen/", "The initial vowel is weak, and “meet” links into “again”.", 7)
  ];

  const nextRegularId = (dayIndex, rowIndex) => {
    const day = rawDays[dayIndex];
    if (rowIndex + 1 < day.rows.length) {
      return `d${day.day}-n${String(rowIndex + 2).padStart(2, "0")}`;
    }
    if (dayIndex + 1 < rawDays.length) {
      return `d${rawDays[dayIndex + 1].day}-n01`;
    }
    return "ending-selector";
  };

  const days = rawDays.map((day, dayIndex) => ({
    day: day.day,
    title: day.title,
    zhTitle: day.zhTitle,
    theme: day.theme,
    nodes: day.rows.map((row, rowIndex) => {
      const next = nextRegularId(dayIndex, rowIndex);
      const node = {
        id: `d${day.day}-n${String(rowIndex + 1).padStart(2, "0")}`,
        day: day.day,
        scene: row.scene,
        speaker: row.speaker,
        en: row.en,
        zh: row.zh,
        next
      };
      if (row.learn) node.learn = row.learn;
      if (row.choices) {
        node.choices = row.choices.map((choice) => ({ ...choice, next }));
      }
      return node;
    })
  }));

  const endingNodes = [
    {
      id: "ending-selector",
      day: 7,
      scene: "Ending Selector",
      speaker: "Eleanor",
      en: "Seven days ago, you arrived with a yellow ribbon. Now tell me which tomorrow you want us to try.",
      zh: "七天前，你带着一条黄丝带来到这里。现在告诉我，你想和我一起尝试哪一种明天。",
      next: "ending-quiet",
      choices: [
        C("Stay in Oxford and write beside her.", "Then stay. We’ll make a life from honest sentences, late tea, and the courage to revise.", "那就留下。我们用诚实的句子、深夜的茶，还有不断修改的勇气，写出共同的生活。", { ending: "quiet", romance: 5 }),
        C("Ask her to travel and report with you.", "Yes. Let’s follow the stories that refuse to stay buried—and come home to each other between trains.", "好。我们去追那些不肯被埋没的故事，并在每趟列车之间回到彼此身边。", { ending: "brave", romance: 5 }),
        C("Promise to return after finishing your book.", "I can wait for a true promise. Just leave the yellow ribbon with me, so Oxford knows where to send you back.", "我愿意等一个真实的承诺。把黄丝带留给我，好让牛津知道该把你送回哪里。", { ending: "return", romance: 5 })
      ]
    },
    {
      id: "ending-quiet",
      day: 7,
      scene: "Ending: A Shared Address",
      speaker: "Eleanor",
      en: "By Michaelmas, your desk faced mine beneath a window full of rain, and every finished page was celebrated with a kiss.",
      zh: "到米迦勒学期时，你的书桌已在雨窗下与她相对；每写完一页，都用一个吻庆祝。",
      next: null
    },
    {
      id: "ending-brave",
      day: 7,
      scene: "Ending: The Open Road",
      speaker: "Eleanor",
      en: "Your first joint byline appeared above a story from the coast; beneath it, in pencil, she wrote: next stop, wherever you are.",
      zh: "你们第一次联名报道刊登在一篇海岸故事上；她在下方用铅笔写道：下一站，你在哪里，我就去哪里。",
      next: null
    },
    {
      id: "ending-return",
      day: 7,
      scene: "Ending: The Yellow Ribbon",
      speaker: "Eleanor",
      en: "When you returned in spring, she was waiting on the platform with the ribbon around her wrist and your name already on her lips.",
      zh: "春天你归来时，她站在站台上，黄丝带系在腕间，而你的名字早已停在她唇边。",
      next: null
    }
  ];
  endingNodes[0].choices[0].next = "ending-quiet";
  endingNodes[0].choices[1].next = "ending-brave";
  endingNodes[0].choices[2].next = "ending-return";

  const lastDay = days[days.length - 1];
  if (lastDay) lastDay.nodes.push(...endingNodes);

  const allNodes = days.flatMap((day) => day.nodes);
  const counts = {
    days: days.length,
    storyNodes: allNodes.length,
    coreStoryNodes: rawDays.reduce((sum, day) => sum + day.rows.length, 0),
    eleanorLines: allNodes.filter((node) => node.speaker === "Eleanor").length,
    choicePoints: allNodes.filter((node) => Array.isArray(node.choices)).length,
    choiceOptions: allNodes.reduce((sum, node) => sum + (node.choices ? node.choices.length : 0), 0),
    vocabulary: vocabulary.length,
    expressions: expressions.length,
    listening: listening.length,
    expressionCategories: expressions.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {}),
    canonicalPathLines: 0
  };

  const nodeMap = new Map(allNodes.map((node) => [node.id, node]));
  let cursor = "d1-n01";
  const visited = new Set();
  while (cursor && nodeMap.has(cursor) && !visited.has(cursor)) {
    visited.add(cursor);
    const node = nodeMap.get(cursor);
    cursor = node.choices && node.choices.length ? node.choices[0].next : node.next;
  }
  counts.canonicalPathLines = visited.size;

  window.OXFORD_DATA = { days, vocabulary, expressions, listening, counts };
})();
