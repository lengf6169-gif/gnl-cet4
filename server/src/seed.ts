import db from './db.js';
import { migrate } from './migrate.js';
import { TASKS } from './data/plan.js';

console.log('[Seed] Starting seed...');

// 1. Run migration (drops and recreates if needed)
migrate();

// 2. Clear existing data
db.exec('DELETE FROM check_ins');
db.exec('DELETE FROM study_sessions');
db.exec('DELETE FROM resource_contents');
db.exec('DELETE FROM resources');
db.exec('DELETE FROM mock_results');
db.exec('DELETE FROM tasks');
db.exec('DELETE FROM user_settings');

// 3. Seed tasks
const insertTask = db.prepare(`
  INSERT INTO tasks (day_number, phase, module, title, description, planned_minutes, sort_order, is_weekend_only)
  VALUES (@day_number, @phase, @module, @title, @description, @planned_minutes, @sort_order, @is_weekend_only)
`);

for (const task of TASKS) {
  insertTask.run(task);
}
console.log(`[Seed] Inserted ${TASKS.length} tasks`);

// 4. Seed resources (metadata)
const insertResource = db.prepare(`
  INSERT INTO resources (module, year, exam_month, title, type, has_audio, file_path)
  VALUES (@module, @year, @exam_month, @title, @type, @has_audio, @file_path)
`);

const years = [2021, 2022, 2023, 2024, 2025];
const months = ['06', '12'];
const modules = ['listening', 'reading', 'writing', 'translation'] as const;
const moduleLabels: Record<string, string> = {
  listening: '听力真题', reading: '阅读真题', writing: '写作真题', translation: '翻译真题'
};

for (const mod of modules) {
  for (const year of years) {
    for (const month of months) {
      // Skip future exams
      if (year === 2025 && month === '12') continue;
      if (year === 2026) continue;

      const hasAudio = mod === 'listening' ? 1 : 0;
      insertResource.run({
        module: mod,
        year,
        exam_month: month,
        title: `${year}年${month}月 ${moduleLabels[mod]}`,
        type: 'exam_paper',
        has_audio: hasAudio,
        file_path: `exams/${mod}/${year}-${month}.json`
      });
    }
  }
}

// 5. Seed technique articles
const techniqueTitles: Record<string, string> = {
  listening: '🎧 听力解题技巧 — 烤鸭TV视听一致法',
  reading: '📖 阅读解题技巧 — 先题后文+分值策略',
  writing: '✍️ 写作高分技巧 — 三段式模板+高级替换词',
  translation: '🌏 翻译抢分技巧 — 三步翻译法+高频主题词'
};

for (const mod of modules) {
  insertResource.run({
    module: mod,
    year: 2025,
    exam_month: null,
    title: techniqueTitles[mod],
    type: 'technique',
    has_audio: 0,
    file_path: `techniques/${mod}.md`
  });
}

console.log('[Seed] Inserted resources (exam papers + techniques)');

// 6. Seed some sample resource content for listening (so AudioPlayer has something to demo)
const insertContent = db.prepare(`
  INSERT INTO resource_contents (resource_id, section, title, content_type, content, sort_order, audio_path)
  VALUES (@resource_id, @section, @title, @content_type, @content, @sort_order, @audio_path)
`);

// Get first listening resource
const firstListening = db.prepare("SELECT id FROM resources WHERE module='listening' AND type='exam_paper' LIMIT 1").get() as { id: number } | undefined;
if (firstListening) {
  const sections = [
    { section: 'section_a', title: 'Section A - 短篇新闻', content: 'Directions: In this section, you will hear three news reports. At the end of each news report, you will hear two or three questions. Both the news report and the questions will be spoken only once.\n\nQuestions 1 and 2 are based on the news report you have just heard.\n\n1. A) The impact of AI on education.\n   B) A new discovery in archaeology.\n   C) The latest climate change report.\n   D) An international sports event.\n\n2. A) It will create new job opportunities.\n   B) It may replace traditional teaching methods.\n   C) It has been widely adopted in schools.\n   D) It requires significant investment.', audio: 'audio/listening/2021-06/section-a.mp3' },
    { section: 'section_b', title: 'Section B - 长对话', content: 'Conversation 1\n\nQuestions 8 to 11 are based on the conversation you have just heard.\n\n8. A) Registering for a course.\n   B) Applying for a scholarship.\n   C) Preparing for an interview.\n   D) Planning a graduation trip.\n\n9. A) It requires a recommendation letter.\n   B) The deadline has already passed.\n   C) The professor is on sabbatical.\n   D) There are no available slots.', audio: 'audio/listening/2021-06/section-b.mp3' },
    { section: 'section_c', title: 'Section C - 听力篇章', content: 'Passage 1\n\nQuestions 16 to 18 are based on the passage you have just heard.\n\n16. A) The history of tea cultivation.\n   B) The benefits of meditation.\n   C) The importance of sleep for students.\n   D) Recent studies on memory retention.\n\n17. A) It improves concentration and reduces stress.\n   B) It requires at least 8 hours of practice.\n   C) It is more effective than physical exercise.\n   D) It has been proven ineffective by researchers.', audio: 'audio/listening/2021-06/section-c.mp3' }
  ];

  for (const s of sections) {
    insertContent.run({
      resource_id: firstListening.id,
      section: s.section,
      title: s.title,
      content_type: 'text',
      content: s.content,
      sort_order: sections.indexOf(s) + 1,
      audio_path: s.audio
    });
  }
}

// 7. Seed technique content (embedded directly)
const techniques = db.prepare("SELECT id, module FROM resources WHERE type='technique'").all() as { id: number; module: string }[];

const techniqueContent: Record<string, string> = {
  listening: `# 🎧 听力解题技巧 — 烤鸭TV视听一致法

## 核心原则：视听一致

**耳朵听到的信息与眼睛看到的信息（选项）越一致，越容易成为正确答案。**

## 视听一致三步法

### 1. 纵向审题（排除法）
- 各选项之间**反复出现的词**通常是话题中心词，不具区分力
- 但可作为**定位词**帮助把握听力节奏

### 2. 横向划词（圈出核心）
- **划实不划虚**：只划名词、动词、形容词
- **否定词必须划**：not, never, hardly, seldom 等
- **组合概念**：adj.+n. / n.+n. / n.+v.

### 3. 默念发音
- 划好关键词后心中默念，确保音频播放时瞬间反应

## 做题原则
| 情况 | 做法 |
|------|------|
| 听到的与选项完全相符 | ✅ 直接选它 |
| 多个选项都听到 | 选关键词被提及最多的 |
| 关键词一样多 | 听问题再判断 |

## 关键信号词（答案出现概率 >70%）
- **转折词**：but / however / nevertheless / actually
- **因果词**：because / so / therefore / as a result
- **建议词**：Why not... / You'd better... / should

## 正确 vs 错误选项特征
✅ 视听一致 | ✅ 同转一致 | ✅ 逻辑词后 | ✅ 积极向上
❌ 直接被否定 | ❌ 与原文反义 | ❌ 部分信息未提及 | ❌ 答非所问

## 训练方法
每天1套真题：盲听做题 → 对照原文标信号词 → 0.75倍速跟读 → 原速再听

> B站搜索「烤鸭TV 四级听力」查看完整视频教程`,

  reading: `# 📖 阅读解题技巧 — 先题后文+分值策略

## 做题顺序（严格执行）
1. **仔细阅读**（10题 × 14.2分 = 142分）← 分值最高，先做！
2. **长篇匹配**（10题 × 7.1分 = 71分）
3. **选词填空**（10题 × 3.55分 = 35分）← 分值最低，放最后！

## 仔细阅读（先题后文法）
1. 看题干，划出定位词（人名、地名、数字、专有名词）
2. 回原文快速定位到相关段落
3. 对比选项和原文，找同义改写
4. **题目按文章顺序出题**，做完1题再做下1题

## 长篇匹配（送分题）
1. 先读10个题干，划关键词（专有名词、数字优先）
2. 脑海中形成关键词印象
3. 快速扫读每个段落的首尾句
4. 对比选项，找同义替换
5. 一个段落可能对应多个选项（或零个）

## 选词填空（保底策略）
1. 先给所有备选词标注词性（n./v./adj./adv.）
2. 读文章，判断空格需要什么词性
3. 从对应词性的词中选最合适的
4. **时间不够统一蒙一个选项**，至少得1分

## 避坑三原则
- ❌ 不选含绝对化词汇的选项（only/must/never/always）
- ❌ 不选无中生有的信息
- ❌ 不过度推断，答案必须在原文有依据`,

  writing: `# ✍️ 写作高分技巧 — 三段式模板+高级替换词

## 万能三段式模板

**开头段（2-3句）：**
> Nowadays, the issue of [话题] has aroused widespread attention.
> As far as I am concerned, [你的观点].

**中间段（3-4句）：**
> Firstly, [论点1]. (具体展开1-2句)
> Secondly, [论点2]. (具体展开1-2句)
> In addition, [论点3]. (具体展开1-2句)

**结尾段（2句）：**
> Therefore / In conclusion, [总结观点].
> Only in this way can we [展望未来/呼吁行动].

## 高级替换词（必须掌握）
| 基础词 | → | 替换词 |
|--------|---|--------|
| important | → | significant / crucial / essential |
| many | → | numerous / a great number of |
| think | → | believe / argue / hold the view that |
| because | → | due to / owing to / on account of |
| good | → | beneficial / positive / favorable |
| bad | → | harmful / detrimental / negative |
| I | → | the author / this essay |

## 评分关键
1. **结构完整 > 语法正确 > 词汇高级**
2. 宁可写简单句也要避免语法错误！
3. 卷面整洁、字迹工整很加分

## 高频话题准备
- 科技类：AI的影响、在线学习
- 社会类：大学生时间管理、低碳生活
- 文化类：传统文化保护`,

  translation: `# 🌏 翻译抢分技巧 — 三步翻译法+高频主题词

## 三步翻译法
1. **找主干（主谓宾）** → 先翻译核心句
2. **补修饰（定语/状语）** → 追加修饰成分
3. **通读检查** → 确保语法正确、语句通顺

## 核心原则
- 不会的词用**上位词替换**或**解释性翻译**
- 中文长句 → 英文短句组合
- 被动语态提升客观性：「人们广泛使用...」→ ...is widely used

## 高频主题词（必须会拼写）

### 传统文化
- Spring Festival / lunar calendar / 24 solar terms
- tea culture / calligraphy / Confucianism
- paper cutting / shadow play / Peking Opera
- 一带一路 = the Belt and Road Initiative

### 现代发展
- high-speed rail / mobile payment
- sharing economy / e-commerce
- rural revitalization / poverty alleviation
- carbon neutrality / sustainable development

### 新兴概念
- metaverse / artificial intelligence
- digital economy / 5G network
- livestreaming / short video platforms

## 长句处理示例
中文：位于中国西南部的四川省以其丰富的自然资源和独特的文化传统而闻名于世。

拆分为短句：
1. Sichuan Province is located in southwestern China.
2. It is famous for its rich natural resources.
3. It is also known for its unique cultural traditions.`
};

for (const tech of techniques) {
  const content = techniqueContent[tech.module] || '';
  db.prepare(`
    INSERT INTO resource_contents (resource_id, section, title, content_type, content, sort_order, audio_path)
    VALUES (?, 'main', ?, 'markdown', ?, 1, NULL)
  `).run(tech.id, tech.module === 'listening' ? '听力技巧' : tech.module === 'reading' ? '阅读技巧' : tech.module === 'writing' ? '写作技巧' : '翻译技巧', content);
}

console.log('[Seed] Inserted resource contents');

// 8. Seed user settings
db.prepare(`
  INSERT OR REPLACE INTO user_settings (id, start_date, target_score, baseline_listening, baseline_reading, baseline_writing, baseline_total, daily_goal_hours)
  VALUES (1, '2026-05-30', 425.0, 87.0, 132.0, 116.0, 337.0, 4.5)
`).run();

console.log('[Seed] Seeded user settings');

// 9. Print summary
const counts = {
  tasks: (db.prepare('SELECT COUNT(*) as c FROM tasks').get() as any).c,
  resources: (db.prepare('SELECT COUNT(*) as c FROM resources').get() as any).c,
  contents: (db.prepare('SELECT COUNT(*) as c FROM resource_contents').get() as any).c,
};

console.log(`\n[Seed] Done! Summary:`);
console.log(`  Tasks: ${counts.tasks}`);
console.log(`  Resources: ${counts.resources}`);
console.log(`  Contents: ${counts.contents}`);
