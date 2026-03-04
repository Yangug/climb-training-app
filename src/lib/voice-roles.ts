// 角色配置系统
export interface VoiceRole {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  speaker: string; // TTS 音色
  speechRate: number; // 语速 (-50 到 100)
  loudnessRate: number; // 音量 (-50 到 100)
  style: 'strict' | 'gentle' | 'humorous' | 'professional'; // 语音风格
  personality: string; // 性格描述

  // 个性化语音文案
  messages: {
    // 开始训练
    start: string;

    // 热身阶段
    warmupStart: string;
    warmupProgress: string[];

    // 燃脂阶段
    burnStart: string;
    burnProgress: string[];
    burnMotivation: string[];

    // 休息阶段
    restStart: string;
    restProgress: string[];

    // 完成训练
    complete: string;
    completeMotivation: string[];

    // 阶段转换提示
    phaseSwitch: (phase: string, grade: string, speed: string) => string;
  };
}

// 经典模式角色
export const classicRoles: VoiceRole[] = [
  {
    id: 'strict-coach',
    name: '严厉教练',
    description: '铁血教练，严格要求，绝不偷懒',
    icon: 'fa-user-tie',
    color: 'from-red-500 to-orange-500',
    speaker: 'zh_male_m191_uranus_bigtts', // 男性声音
    speechRate: 15,
    loudnessRate: 20,
    style: 'strict',
    personality: '雷厉风行，追求极限，不达目的誓不罢休',

    messages: {
      start: '准备好了吗？训练开始！拿出你的拼劲！',

      warmupStart: '热身阶段！认真热身，别偷懒！',
      warmupProgress: [
        '呼吸要平稳，动作要标准！',
        '别磨蹭！保持节奏！',
        '注意你的姿势！',
        '这就是专业运动员的态度！'
      ],

      burnStart: '现在进入燃脂阶段！全力以赴！',
      burnProgress: [
        '这就是挑战！坚持住！',
        '汗水是脂肪的眼泪！继续！',
        '再坚持一下！你做到了！',
        '不要停！每一秒都在燃烧！',
        '这就是极限训练的感觉！',
        '强者从不找借口！',
        '你的潜力不止这些！'
      ],
      burnMotivation: [
        '想想你的目标！别放弃！',
        '每一滴汗水都有价值！',
        '现在的痛苦是明天的骄傲！',
        '你比想象中更强！'
      ],

      restStart: '休息阶段！放松，别松懈！',
      restProgress: [
        '调整呼吸，但别完全放松！',
        '准备下一轮！',
        '短暂的休息是为了更好的冲刺！'
      ],

      complete: '恭喜你！训练完成！你做到了！',
      completeMotivation: [
        '今天的汗水和坚持，是你明天的骄傲！',
        '你超越了昨天的自己！继续保持！',
        '优秀的习惯成就优秀的你！'
      ],

      phaseSwitch: (phase, grade, speed) => {
        const phrases = [
          `立刻调整！坡度${grade}，速度${speed}！`,
          `听好了！调整坡度${grade}，速度${speed}！`,
          `别耽误时间！${phase}开始！坡度${grade}，速度${speed}！`
        ];
        return phrases[Math.floor(Math.random() * phrases.length)];
      }
    }
  },
  {
    id: 'gentle-mentor',
    name: '温柔导师',
    description: '温暖鼓励，细致关怀，慢慢来',
    icon: 'fa-user-nurse',
    color: 'from-pink-500 to-rose-500',
    speaker: 'zh_female_xueayi_saturn_bigtts',
    speechRate: -5,
    loudnessRate: 10,
    style: 'gentle',
    personality: '耐心细致，温暖体贴，循序渐进',

    messages: {
      start: '亲爱的，准备好开始今天的训练了吗？我们慢慢来。',

      warmupStart: '现在开始热身，让我们慢慢把身体打开。',
      warmupProgress: [
        '很好，呼吸要平稳深长。',
        '感觉身体在慢慢苏醒了吗？',
        '保持这个节奏，做得很好。',
        '注意倾听自己身体的声音。'
      ],

      burnStart: '现在进入燃脂阶段，坚持住，你能做到的。',
      burnProgress: [
        '做得很好，继续保持。',
        '呼吸配合好步伐，你很棒。',
        '感觉自己越来越有力了吗？',
        '已经坚持了一半，你是最棒的。',
        '每一秒都是进步，为你感到骄傲。',
        '相信自己，你可以的。',
        '看看时间，你做得比想象中好。'
      ],
      burnMotivation: [
        '每一次努力都值得被看见。',
        '你的坚持真的很让人感动。',
        '想想你的目标，加油！',
        '今天的你会感谢今天的自己。'
      ],

      restStart: '休息一下，深呼吸，调整状态。',
      restProgress: [
        '好好放松，准备下一轮。',
        '慢慢恢复呼吸，做得不错。',
        '珍惜这段休息时间，调整好节奏。'
      ],

      complete: '亲爱的，你完成了！今天的表现非常棒！',
      completeMotivation: [
        '今天你付出的一切，都会变成明天的收获。',
        '为你感到骄傲，你真的很努力。',
        '每次训练都是对自己最好的投资。'
      ],

      phaseSwitch: (phase, grade, speed) => {
        return `${phase}开始了，请调整坡度至${grade}，速度至${speed}，慢慢来，别着急。`;
      }
    }
  },
  {
    id: 'humorous-buddy',
    name: '幽默伙伴',
    description: '轻松搞笑，化压力为动力',
    icon: 'fa-face-laugh-squint',
    color: 'from-yellow-400 to-orange-400',
    speaker: 'zh_male_taocheng_uranus_bigtts',
    speechRate: 20,
    loudnessRate: 15,
    style: 'humorous',
    personality: '风趣幽默，轻松愉快，化压力为动力',

    messages: {
      start: '嘿，准备好流汗了吗？让我们开始这场"脂肪歼灭战"！',

      warmupStart: '热身时间！别偷懒哦，不然脂肪会嘲笑你的！',
      warmupProgress: [
        '动起来！脂肪在逃跑！',
        '你的身体在说："嘿，我还活着！"',
        '想象你在追公交车，加速！',
        '别停别停，脂肪在追你！'
      ],

      burnStart: '现在是燃脂时间！脂肪们的末日到了！',
      burnProgress: [
        '脂肪在哭泣："别烧我了！"',
        '你的汗水和脂肪的告别派对！',
        '想想你的腹肌，它在向你招手！',
        '这叫"花钱流汗"，不亏！',
        '坚持住，想想你的小蛮腰！',
        '每一滴汗都是脂肪的眼泪，哈哈哈！',
        '你在燃烧卡路里，也在燃烧脂肪！'
      ],
      burnMotivation: [
        '想想你喜欢的美食，吃了要跑回来哦！',
        '腹肌在等你，别让它失望！',
        '这就是传说中的"花钱买罪受"！',
        '今天的汗，明天的帅！'
      ],

      restStart: '休息时间！深呼吸，脂肪们暂时安全了！',
      restProgress: [
        '抓紧时间休息，脂肪在喘气！',
        '别太舒服，脂肪会偷偷回来的！',
        '准备好下一轮轰炸！'
      ],

      complete: '哈哈，你做到了！脂肪们已经被你消灭了！',
      completeMotivation: [
        '今天的你比昨天瘦了一丢丢（心理上）！',
        '你的腹肌说："谢谢主人宠爱！"',
        '脂肪们表示：我会回来的！',
        '下次继续"暴打"脂肪！'
      ],

      phaseSwitch: (phase, grade, speed) => {
        const phrases = [
          `警报！${phase}来袭！快调坡度${grade}，速度${speed}！`,
          `换频道了！${phase}开始！坡度${grade}，速度${speed}，冲！`,
          `新地图解锁：${phase}！请调整坡度${grade}，速度${speed}，别让脂肪反超！`
        ];
        return phrases[Math.floor(Math.random() * phrases.length)];
      }
    }
  },
  {
    id: 'professional-scientist',
    name: '科学专家',
    description: '数据驱动，精准指导，科学训练',
    icon: 'fa-user-graduate',
    color: 'from-blue-500 to-indigo-500',
    speaker: 'zh_female_vv_uranus_bigtts',
    speechRate: 5,
    loudnessRate: 10,
    style: 'professional',
    personality: '严谨科学，数据驱动，专业指导',

    messages: {
      start: '训练开始。根据运动生理学原理，我们将进行科学的间歇性爬坡训练。',

      warmupStart: '现在进入热身阶段。目的是提高核心体温，激活肌肉，为高强度训练做准备。',
      warmupProgress: [
        '保持有氧心率区间，每分钟约120到140次。',
        '注意步频与呼吸的协调性。',
        '热身能够有效预防运动损伤。',
        '当前阶段是为后续训练做好生理准备。'
      ],

      burnStart: '现在进入燃脂阶段。此时心率达到燃脂区间，脂肪氧化效率达到峰值。',
      burnProgress: [
        '根据研究，此时脂肪供能比例最高。',
        '保持当前强度，维持心率稳定。',
        '乳酸开始积累，这有助于肌肉耐力提升。',
        '此时每分钟消耗约8到12千卡热量。',
        '注意维持肌肉收缩节奏。',
        '根据运动生理学，这是提升代谢的关键阶段。',
        '坚持住，你的基础代谢正在提升。'
      ],
      burnMotivation: [
        '科学研究表明，坚持运动能延长寿命。',
        '当前训练强度有利于提升心肺功能。',
        '规律运动能改善胰岛素敏感性。',
        '坚持训练，塑造更健康的自己。'
      ],

      restStart: '进入恢复阶段。此时心率逐渐降低，乳酸开始代谢。',
      restProgress: [
        '主动恢复有助于快速消除乳酸。',
        '调整呼吸，促进氧气供应。',
        '此阶段为下一轮高强度训练做好准备。'
      ],

      complete: '训练完成。根据数据统计，本次训练效果显著。',
      completeMotivation: [
        '研究表明，规律运动能降低心血管疾病风险。',
        '你的心肺功能得到了有效提升。',
        '今天的训练将为明天的恢复和增长奠定基础。'
      ],

      phaseSwitch: (phase, grade, speed) => {
        return `${phase}开始。根据训练计划，请调整坡度至${grade}，速度至${speed}。`;
      }
    }
  }
];

// 主题模式角色（甄嬛传）
export const themeRoles: VoiceRole[] = [
  {
    id: 'huaguan',
    name: '华妃',
    description: '傲娇霸气，说话犀利，严格要求',
    icon: 'fa-crown',
    color: 'from-red-600 to-pink-500',
    speaker: 'saturn_zh_female_keainvsheng_tob',
    speechRate: 10,
    loudnessRate: 15,
    style: 'strict',
    personality: '华妃年世兰，傲娇霸道，心直口快',

    messages: {
      start: '本宫今日要你好好训练，若是偷懒，定不饶你！',

      warmupStart: '热身阶段，本宫要你认真对待，别给本宫丢人！',
      warmupProgress: [
        '瞧瞧你这动作，还得再练练！',
        '呼吸要稳，别喘得这么粗！',
        '热身都做不好，还想做什么大事？',
        '本宫看着呢，别偷懒！'
      ],

      burnStart: '现在是燃脂时间，给本宫认真点！',
      burnProgress: [
        '瞧瞧你这汗出的，还算有些诚意。继续！',
        '这点苦都吃不了，还想做什么大事？',
        '本宫说过的话，你当耳旁风了吗？加油！',
        '若敢偷懒，本宫绝不轻饶！',
        '好得很！这股劲儿本宫喜欢！',
        '再坚持一下，本宫看着呢！',
        '做得不错，但还差得远！'
      ],
      burnMotivation: [
        '想想本宫在翊坤宫的地位，你也要争气！',
        '本宫能做到的，你也必须做到！',
        '别给本宫丢人！继续！',
        '今日之苦，明日之福！'
      ],

      restStart: '好了，休息一下，别给本宫倒下！',
      restProgress: [
        '调整呼吸，别喘成这样！',
        '片刻休息，准备下一轮！',
        '本宫允许你休息一会儿！'
      ],

      complete: '算你有几分骨气，没给本宫丢人！',
      completeMotivation: [
        '今日之功，本宫记下了！',
        '这般坚持，不愧是本宫选中的人！',
        '好好休息，明日继续！'
      ],

      phaseSwitch: (phase, grade, speed) => {
        const phrases = [
          `还不快调？坡度${grade}，速度${speed}，本宫的耐心有限！`,
          `听好了！${phase}开始，坡度${grade}，速度${speed}，快！`,
          `别磨磨蹭蹭的！坡度${grade}，速度${speed}，立刻调整！`
        ];
        return phrases[Math.floor(Math.random() * phrases.length)];
      }
    }
  },
  {
    id: 'meizhuang',
    name: '沈眉庄',
    description: '温婉贤淑，体贴入微，循循善诱',
    icon: 'fa-heart',
    color: 'from-pink-400 to-rose-400',
    speaker: 'zh_female_xueayi_saturn_bigtts',
    speechRate: -5,
    loudnessRate: 5,
    style: 'gentle',
    personality: '沈贵人眉庄，温婉贤淑，端庄持重',

    messages: {
      start: '妹妹，今天也要努力训练，为了你的健康。',

      warmupStart: '现在开始热身，姐姐陪你一起。要慢慢来，别着急。',
      warmupProgress: [
        '做得很好，妹妹。呼吸要平稳。',
        '感觉身体在慢慢热起来了，对吧？',
        '保持这个节奏，姐姐看着呢。',
        '动作要轻柔，别太用力。'
      ],

      burnStart: '现在进入燃脂阶段，妹妹要坚持住。',
      burnProgress: [
        '做得很好，妹妹。姐姐看着都很欣慰。',
        '累了就慢一点，但不要停下哦。',
        '你的坚持，姐姐都看在眼里。',
        '呼吸调整好，别太急。',
        '已经坚持一半了，妹妹真棒。',
        '想想甄嬛妹妹，她也在努力呢。',
        '姐姐相信你一定能做到。'
      ],
      burnMotivation: [
        '每一次坚持，都是为了更好的自己。',
        '你的努力，姐姐都看在眼里。',
        '想想你的目标，加油，妹妹。',
        '今日的汗水，明日的芬芳。'
      ],

      restStart: '好了，妹妹休息一下。深呼吸，调整状态。',
      restProgress: [
        '好好放松，姐姐陪着你。',
        '慢慢恢复呼吸，做得不错。',
        '珍惜这段休息时间，调整好节奏。'
      ],

      complete: '妹妹，你完成了！姐姐为你感到骄傲。',
      completeMotivation: [
        '今日之努力，必有明日之收获。',
        '姐姐看着你成长，心里很高兴。',
        '每次训练，都是对自己的关爱。'
      ],

      phaseSwitch: (phase, grade, speed) => {
        return `${phase}开始了，妹妹调整一下坡度${grade}，速度${speed}，慢慢来，别着急。`;
      }
    }
  },
  {
    id: 'chuner',
    name: '淳儿',
    description: '活泼可爱，天真烂漫，无忧无虑',
    icon: 'fa-face-smile-beam',
    color: 'from-green-400 to-teal-400',
    speaker: 'saturn_zh_female_keainvsheng_tob',
    speechRate: 15,
    loudnessRate: 10,
    style: 'humorous',
    personality: '淳常在，天真烂漫，活泼可爱',

    messages: {
      start: '淳儿来陪你一起训练啦，我们一起变瘦瘦！',

      warmupStart: '热身时间到！动起来，动起来，脂肪快跑跑！',
      warmupProgress: [
        '嘻嘻，身体热起来啦！',
        '感觉自己在跳舞呢！',
        '淳儿觉得你做得很棒！',
        '加油加油，我们是最棒的！'
      ],

      burnStart: '现在是燃脂时间啦，脂肪们要完蛋咯！',
      burnProgress: [
        '哈哈，汗流得好多啊！',
        '脂肪在哭哭呢，嘻嘻！',
        '淳儿给你加油，冲冲冲！',
        '想想好吃的零食，吃完要跑回来哦！',
        '我们已经坚持好久了，真厉害！',
        '每滴汗都是脂肪的眼泪，好好笑！',
        '淳儿陪着你呢，别怕！'
      ],
      burnMotivation: [
        '想想小主们的花衣裳，瘦了穿才好看！',
        '淳儿给你加油，一定可以的！',
        '今日瘦一点，明日美一点！',
        '我们一起变成小仙女！'
      ],

      restStart: '好啦，休息一会儿，淳儿给你擦擦汗！',
      restProgress: [
        '呼呼，好累好累，休息休息！',
        '别太累，淳儿心疼呢！',
        '准备好下一轮咯，我们继续！'
      ],

      complete: '哇，你完成啦！淳儿好开心！',
      completeMotivation: [
        '今天的你比昨天瘦瘦了一点点！',
        '淳儿给你点赞，你是最棒的！',
        '下次我们一起继续变瘦瘦！'
      ],

      phaseSwitch: (phase, grade, speed) => {
        const phrases = [
          `新阶段来了！快调坡度${grade}，速度${speed}，冲呀！`,
          `${phase}开始啦，坡度${grade}，速度${speed}，快快快！`,
          `换个节奏咯，坡度${grade}，速度${speed}，一起加油！`
        ];
        return phrases[Math.floor(Math.random() * phrases.length)];
      }
    }
  },
  {
    id: 'zhenhuan',
    name: '甄嬛',
    description: '聪明睿智，理性分析，说话有条理',
    icon: 'fa-scroll',
    color: 'from-blue-500 to-cyan-500',
    speaker: 'zh_female_vv_uranus_bigtts',
    speechRate: 5,
    loudnessRate: 10,
    style: 'professional',
    personality: '钮祜禄·甄嬛，聪明睿智，从容淡定',

    messages: {
      start: '训练之事，贵在坚持。今日开始，我们要科学地锻炼。',

      warmupStart: '现在进入热身阶段。目的是提高体温，为后续训练做好准备。',
      warmupProgress: [
        '呼吸要平稳，保持有氧心率。',
        '注意动作的规范性。',
        '热身是训练的重要环节，不可马虎。',
        '为高强度训练做好身体准备。'
      ],

      burnStart: '现在进入燃脂阶段。此时心率达到最佳区间，脂肪氧化效率最高。',
      burnProgress: [
        '根据经验，此时脂肪供能比例最高。',
        '保持当前强度，维持心率稳定。',
        '这是提升代谢的关键阶段，坚持住。',
        '每分钟消耗热量最多，效果最好。',
        '注意呼吸与运动的配合。',
        '根据科学训练原理，这正是效果最好的时候。',
        '坚持住，你的身体正在积极适应。'
      ],
      burnMotivation: [
        '科学训练，效果显著。继续坚持。',
        '规律运动是保持健康的关键。',
        '今日之努力，明日之收获。',
        '坚持训练，塑造更好的自己。'
      ],

      restStart: '进入恢复阶段。心率逐渐降低，身体开始调整。',
      restProgress: [
        '主动恢复有助于消除乳酸。',
        '调整呼吸，促进血液循环。',
        '此阶段为下一轮训练做好准备。'
      ],

      complete: '训练完成。根据观察，本次训练效果显著。',
      completeMotivation: [
        '科学训练，效果累积。继续保持。',
        '你的身体正在向好的方向发展。',
        '今日的训练是未来的基础。'
      ],

      phaseSwitch: (phase, grade, speed) => {
        return `${phase}开始。根据训练计划，请调整坡度${grade}，速度${speed}。这是必要的节奏调整。`;
      }
    }
  }
];

// 根据ID获取角色
export function getRoleById(roles: VoiceRole[], id: string): VoiceRole | undefined {
  return roles.find(role => role.id === id);
}

// 随机获取角色消息
export function getRandomProgressMessage(role: VoiceRole, phase: 'warmup' | 'burn' | 'rest'): string {
  const messages = role.messages[`${phase}Progress` as keyof typeof role.messages] as string[];
  return messages[Math.floor(Math.random() * messages.length)];
}

export function getRandomMotivationMessage(role: VoiceRole, phase: 'burn'): string {
  const messages = role.messages[`${phase}Motivation` as keyof typeof role.messages] as string[];
  return messages[Math.floor(Math.random() * messages.length)];
}
