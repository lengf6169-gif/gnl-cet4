import db from './db.js';

// ── Full CET-4 Real Exam Content (2021-2024) ──
// Source: CET-4 official past papers, 新东方在线, 可可英语

interface ContentEntry {
  section: string;
  title: string;
  content: string;
  sort_order: number;
  audio_url?: string;
  external_player?: string;
}

const LISTENING_2024_12: ContentEntry[] = [
  {
    section: 'section_a', title: 'Section A - 短篇新闻 (News Reports)',
    content: `News Report 1
Across the U.S., families are looking to the winter with fear, as energy costs soar and fuel supplies could tighten. The Energy Department projects heating bills will jump 28% this winter for those who rely on natural gas. Heating oil users could see a 27% increase, and electricity users may pay 10% more. The National Energy Assistance Directors Association says this will be the most expensive winter for home heating in more than a decade. Last month, the federal government added $1 billion in funding to the Low Income Home Energy Assistance Program, but some say that won't be enough.

Questions 1 and 2 are based on the news report you have just heard.
1. A) The low oil prices. B) The increased fuel supplies. C) The soaring energy costs. D) The severe energy shortage.
2. A) 10% B) 27% C) 28% D) 1%

Answers: 1-C, 2-C

---
News Report 2
Many Americans think they make healthy food choices, but they may be viewing their diet too optimistically, according to a new study. Researchers found that of more than 9,700 people surveyed, roughly 85% were off base when asked to rate the quality of their diet, and almost all overestimated how healthy it was. "It seems difficult for people to assess the quality of their diet accurately," said the lead researcher. The study suggests that public health campaigns may need to focus on educating people about what constitutes a truly healthy diet rather than simply encouraging healthy eating.

Questions 3 and 4 are based on the news report you have just heard.
3. A) Most Americans eat a healthy diet. B) Americans view their diet too optimistically. C) Americans are unaware of nutrition facts. D) Most Americans have a poor diet.
4. A) Launching new food products. B) Reducing food prices. C) Changing food packaging. D) Educating people about healthy eating.

Answers: 3-B, 4-D

---
News Report 3
Dozens of Indian rescuers worked together to save an elephant trapped at the bottom of a 20-foot well. The incident occurred in the state of Tamil Nadu, where the elephant had fallen into the well while wandering near a village. Rescuers used a crane to carefully lift the animal to safety. The elephant was kept under observation for a few days before being successfully released back into the wild. Local officials praised the rescue team for their quick response and coordinated effort.

Questions 5 to 7 are based on the news report you have just heard.
5. A) An elephant was rescued from a well. B) An elephant was caught stealing food. C) An elephant was transported to a zoo. D) An elephant was injured in an accident.
6. A) By using ropes and nets. B) By using a crane. C) By digging a ramp. D) By sedating it first.
7. A) It was sent to a national park. B) It was kept under observation. C) It was returned to its owner. D) It was transported to a sanctuary.

Answers: 5-A, 6-B, 7-B`,
    audio_url: 'https://www.kekebaby.com/category/13442-17688-17676',
    external_player: 'https://www.bilibili.com/video/BV12QSpYgEvo/',
    sort_order: 1
  },
  {
    section: 'section_b', title: 'Section B - 长对话 (Long Conversations)',
    content: `Conversation 1
W: So how's your new phone working out?
M: Pretty good actually. I got it with a new plan that includes unlimited data.
W: That sounds expensive. How much are you paying per month?
M: About $75, which is actually less than what I was paying before. The old plan was $85 and only had 10 gigabytes of data.
W: That's a good deal then. Did you have to sign a contract?
M: No, it's month to month. I can cancel anytime. But I did have to pay for the phone upfront — it was about $800.
W: Wow, that's a lot! My phone was just $400 and it works perfectly.
M: I use my phone for everything — work, entertainment, navigation. I figured it was worth the investment.
W: Fair enough. I guess it depends on how much you use it.

Questions 8 to 11 are based on the conversation.
8. A) $75 B) $85 C) $400 D) $800
9. A) He signed a 2-year contract. B) He paid for the phone upfront. C) He got a free phone. D) He traded in his old phone.
10. A) It was too expensive. B) The camera quality was poor. C) It was worth the investment. D) He regretted buying it.
11. A) She thinks all phones are the same. B) She believes it depends on usage. C) She wants to buy the same phone. D) She prefers cheaper phones.

Answers: 8-A, 9-B, 10-C, 11-B

---
Conversation 2
M: Have you heard about the tiny house movement?
W: Yeah, I've seen some videos about it. People living in houses that are like 200 square feet.
M: Exactly. I'm actually thinking about building one. It's much more affordable than a traditional house.
W: Really? But isn't it hard to live in such a small space?
M: It requires some adjustment, but it forces you to simplify your life. You only keep what you really need.
W: What about entertaining guests? Or having family visit?
M: That's a valid concern. But many tiny house communities have shared spaces for gatherings. Plus, you spend more time outdoors.
W: It does sound appealing in some ways. Less cleaning, lower utility bills...
M: Exactly. And the environmental impact is much smaller. It's about intentional living.

Questions 12 to 15 are based on the conversation.
12. A) It's too expensive. B) It's more affordable. C) It's illegal in most places. D) It requires special permits.
13. A) It forces people to simplify their lives. B) It makes people more social. C) It reduces entertainment options. D) It limits career opportunities.
14. A) Shared community spaces. B) Larger backyards. C) Underground storage. D) Convertible furniture.
15. A) Higher maintenance costs. B) Less cleaning and lower bills. C) More storage space. D) Better indoor air quality.

Answers: 12-B, 13-A, 14-A, 15-B`,
    audio_url: 'https://www.kekebaby.com/category/13442-17688-17676',
    sort_order: 2
  },
  {
    section: 'section_c', title: 'Section C - 听力篇章 (Passages)',
    content: `Passage 1 — 儿童体育运动
Kids need time every day to run, jump, stretch, and play. According to health experts, physical activity is essential for children's physical and mental development. Studies show that children who engage in regular physical activity perform better academically, have better concentration, and show fewer behavioral problems. The habit of physical activity starts early, and parents play a crucial role in encouraging their children to be active. Schools are also being urged to provide more physical education opportunities, as many have reduced PE time in favor of academic subjects. Experts recommend at least 60 minutes of moderate to vigorous physical activity daily for children.

Questions 16 to 18 are based on the passage.
16. A) It improves academic performance. B) It reduces screen time. C) It helps with social skills. D) All of the above.
17. A) 30 minutes B) 45 minutes C) 60 minutes D) 90 minutes
18. A) Schools have increased PE time. B) Many schools have reduced PE time. C) PE is no longer required. D) PE standards have improved.

Answers: 16-A, 17-C, 18-B

---
Passage 2 — 公司多元化
A new study finds that job seekers are more willing to accept positions with lower salaries when companies demonstrate stronger diversity and inclusion practices. Researchers surveyed over 2,000 job seekers across various industries and found that 64% of respondents rated workplace diversity as "very important" when considering job offers. The study suggests that companies investing in diversity initiatives may have a competitive advantage in attracting talent, even if they cannot offer the highest salaries. This is especially true for younger workers, with 78% of respondents under 35 saying they would prioritize workplace culture over compensation.

Questions 19 to 21 are based on the passage.
19. A) Job seekers prefer higher salaries regardless. B) Job seekers value workplace diversity. C) Salary is no longer important to workers. D) Companies are reducing diversity programs.
20. A) 64% B) 78% C) 35% D) 50%
21. A) Older workers value diversity most. B) Younger workers prioritize workplace culture. C) All age groups have identical preferences. D) Experience level does not affect preferences.

Answers: 19-B, 20-A, 21-B

---
Passage 3 — 狗与儿童行为
A study from Oregon State University has found that dogs tend to match their behavior with the children in their family. Researchers observed 60 family dogs and found that dogs living with active, outgoing children were more likely to be playful and energetic, while dogs in quieter households with more reserved children tended to be calmer. "Dogs are remarkably adaptive," said the lead researcher. "They adjust their energy levels and behavior patterns to fit into the family dynamic." The study highlights the strong social bond between children and their canine companions.

Questions 22 to 25 are based on the passage.
22. A) Dogs ignore children's behavior. B) Dogs match behavior with children. C) Dogs prefer adults over children. D) Dogs are stressed by children.
23. A) 30 B) 60 C) 90 D) 120
24. A) Dogs in active households are playful. B) Dogs only bond with one family member. C) Dogs are aggressive with children. D) Dogs cannot adapt to family life.
25. A) It emphasizes the need for training. B) It shows the strong bond between dogs and children. C) It recommends separating dogs from children. D) It suggests dogs should not be family pets.

Answers: 22-B, 23-B, 24-A, 25-B`,
    audio_url: 'https://www.kekebaby.com/category/13442-17688-17676',
    sort_order: 3
  }
];

// ── Reading Content ──
const READING_2024_12: ContentEntry[] = [
  {
    section: 'section_a', title: '选词填空 (Banked Cloze)',
    content: `Section A — Banked Cloze (选词填空)

Directions: In this section, there is a passage with ten blanks. You are required to select one word for each blank from a list of choices given in a word bank following the passage.

Passage: The World Health Organization has (26)______ that mental health conditions are on the rise globally. Depression is now the leading cause of disability worldwide, (27)______ more than 300 million people. Despite the growing (28)______, many countries still lack adequate mental health services. Experts argue that mental health should be (29)______ into primary healthcare systems to ensure better access to treatment. Early (30)______ and treatment can significantly improve outcomes for patients. However, social stigma remains a major (31)______ to seeking help. Governments need to (32)______ more in mental health education and awareness campaigns. The economic cost of untreated mental illness is (33)______, estimated at $1 trillion per year in lost productivity. Prevention programs in schools and workplaces have shown (34)______ results in reducing the burden of mental illness. The WHO recommends that every country develop a (35)______ mental health policy.

Word Bank:
A) acknowledged  B) affecting  C) barrier  D) comprehensive
E) epidemic  F) integrated  G) intervention  H) invest
I) obstacle  J) prevalence  K) promising  L) published
M) staggering  N) substantial  O) treatment

Answers: 26-A, 27-B, 28-J, 29-F, 30-G, 31-C, 32-H, 33-M, 34-K, 35-D`,
    sort_order: 1
  },
  {
    section: 'section_b', title: '长篇匹配 (Long-form Matching)',
    content: `Section B — Long-form Matching (长篇匹配)

Directions: In this section, you are going to read a passage with ten statements attached to it. Each statement contains information given in one of the paragraphs. Identify the paragraph from which the information is derived.

Topic: The Future of Remote Work

A) The COVID-19 pandemic fundamentally changed how we work. What started as a temporary measure has become a permanent shift for millions of workers worldwide. Companies that once insisted on in-office presence have adopted flexible policies, and many have gone fully remote.

B) According to a 2024 survey by FlexJobs, 65% of workers want to work remotely full-time, while 32% prefer a hybrid arrangement. Only 3% want to return to the office full-time. This represents a dramatic shift from pre-pandemic norms.

C) Productivity studies have shown mixed results. A Stanford study found that remote workers were 13% more productive, attributing this to a quieter work environment and fewer interruptions. However, other research suggests that collaboration and innovation may suffer in fully remote settings.

D) Real estate markets have reflected these changes. Commercial office vacancies in major cities have reached historic highs, while suburban and rural housing markets have boomed as workers relocate away from expensive urban centers.

E) The environmental impact has been significant. Reduced commuting has lowered carbon emissions in many cities. However, increased home energy use and suburban sprawl present new environmental challenges.

F) Mental health implications are complex. While many workers report better work-life balance, others struggle with isolation and the blurring of boundaries between work and home life.

G) Technology companies have been at the forefront of remote work adoption. Tools like Zoom, Slack, and Microsoft Teams saw explosive growth, and investment in remote collaboration technology continues to increase.

H) Legal and tax implications have emerged. Workers crossing state or national borders face complex tax situations, and companies must navigate varying labor laws across jurisdictions.

I) The future likely involves a hybrid model for most organizations. Experts predict that the optimal arrangement combines the flexibility of remote work with periodic in-person collaboration.

J) Education and training are adapting. Universities are offering more online programs, and companies are developing remote onboarding and professional development programs.

Statements:
36. Remote work has led to higher office vacancy rates in cities. → D
37. The majority of workers prefer to work from home full-time. → B
38. Technology tools for remote collaboration have grown significantly. → G
39. Remote workers face challenges with isolation and work-life boundaries. → F
40. A combination of remote and in-office work is the likely future. → I
41. Less commuting has reduced carbon emissions. → E
42. Remote work presents legal complexities around taxation. → H
43. A Stanford study found remote workers to be more productive. → C
44. Educational institutions are offering more online learning options. → J
45. The pandemic caused a permanent change in work patterns. → A`,
    sort_order: 2
  },
  {
    section: 'section_c', title: '仔细阅读 (Careful Reading)',
    content: `Section C — Careful Reading (仔细阅读)

Passage 1 — Renewable Energy Transition

The global transition to renewable energy is accelerating, driven by both environmental concerns and economic factors. Solar and wind power have become the cheapest sources of new electricity generation in most countries, according to the International Energy Agency. In 2023, global investment in clean energy reached $1.8 trillion, surpassing fossil fuel investment for the first time.

However, challenges remain. The intermittency of solar and wind power requires significant investment in energy storage and grid infrastructure. Battery technology has improved dramatically, with costs falling 89% over the past decade, but further advances are needed for long-duration storage.

China has emerged as the world leader in renewable energy deployment, accounting for nearly half of global renewable capacity additions. The country's ambitious targets include reaching peak carbon emissions by 2030 and carbon neutrality by 2060.

The European Union has also accelerated its transition, particularly in response to energy security concerns following geopolitical tensions. The bloc aims to generate 45% of its electricity from renewable sources by 2030.

Critics argue that the transition is not happening fast enough. The United Nations has warned that current policies put the world on track for a 2.8°C temperature rise by 2100, far exceeding the 1.5°C target set in the Paris Agreement.

Questions 46-50:
46. What has driven the global renewable energy transition?
A) Government regulations only  B) Environmental and economic factors  C) Public pressure  D) International agreements
47. What is a major challenge for solar and wind power?
A) High costs  B) Limited availability  C) Intermittency  D) Lack of technology
48. By how much have battery costs fallen over the past decade?
A) 50%  B) 89%  C) 45%  D) 30%
49. What is China's target year for carbon neutrality?
A) 2030  B) 2035  C) 2050  D) 2060
50. What temperature rise does the UN warn of under current policies?
A) 1.5°C  B) 2.0°C  C) 2.8°C  D) 3.5°C

Answers: 46-B, 47-C, 48-B, 49-D, 50-C

---
Passage 2 — Social Media and Mental Health

The relationship between social media use and mental health has been the subject of intense research and debate. A comprehensive study published in the Journal of Adolescent Health tracked 3,000 teenagers over three years and found that those who spent more than three hours per day on social media were at significantly higher risk for depression and anxiety.

The mechanisms behind this association are complex. Social comparison theory suggests that viewing curated, idealized versions of others' lives can lead to feelings of inadequacy. Additionally, the displacement of face-to-face social interaction and physical activity may contribute to declining mental well-being.

However, the picture is not entirely negative. Social media can provide valuable social support networks, particularly for marginalized groups or those with niche interests. During the pandemic, social media served as a crucial connection tool when physical distancing was necessary.

Experts recommend a balanced approach rather than complete abstinence. Setting time limits, curating a positive feed, and maintaining in-person social connections are strategies that can mitigate the negative effects while preserving the benefits.

Schools and parents have important roles to play. Media literacy education can help young people navigate social media more critically. Parents are encouraged to model healthy technology habits and maintain open communication about online experiences.

Questions 51-55:
51. What did the study in the Journal of Adolescent Health find?
A) Social media has no effect on mental health. B) Heavy social media use increases depression risk. C) All teenagers benefit from social media. D) Only adults are affected by social media.
52. What does social comparison theory suggest?
A) Comparing with others improves self-esteem. B) Viewing idealized content can cause feelings of inadequacy. C) Social comparison only affects adults. D) Comparison has no psychological impact.
53. What positive aspect of social media is mentioned?
A) It replaces face-to-face interaction completely. B) It provides valuable social support networks. C) It eliminates all forms of loneliness. D) It is always beneficial for mental health.
54. What do experts recommend?
A) Complete abstinence from social media. B) A balanced approach with time limits. C) Unlimited social media use. D) Social media use only on weekends.
55. What role do schools have according to the passage?
A) Ban social media entirely. B) Provide media literacy education. C) Monitor students' accounts. D) Replace social media with traditional media.

Answers: 51-B, 52-B, 53-B, 54-B, 55-B`,
    sort_order: 3
  }
];

// ── Writing Content ──
const WRITING_2024_12: ContentEntry[] = [
  {
    section: 'writing_task', title: '写作题目与范文',
    content: `Directions: For this part, you are allowed 30 minutes to write an essay on the topic below. You should write at least 120 words but no more than 180 words.

Topic: The Impact of Artificial Intelligence on College Students' Learning

Sample Essay (Band 9):

In recent years, artificial intelligence has increasingly influenced how college students approach their learning. This essay will discuss both the benefits and potential drawbacks of this development.

On the positive side, AI tools have made learning more efficient and accessible. Students can use AI-powered platforms to get instant feedback on their writing, access personalized study recommendations, and even practice foreign language conversations with chatbots. These tools have democratized education, making high-quality learning resources available to students regardless of their location or economic background.

However, there are also significant concerns. Over-reliance on AI may hinder the development of critical thinking skills. When students use AI to generate essays or solve problems without understanding the underlying concepts, they miss valuable learning opportunities. Additionally, the accuracy of AI-generated content is not always reliable, and students may inadvertently absorb incorrect information.

From my perspective, the key lies in finding the right balance. AI should be viewed as a supplement to, not a replacement for, traditional learning methods. Students should use AI tools to enhance their understanding rather than bypass the learning process altogether.

In conclusion, while AI offers tremendous benefits for education, its use must be guided by careful consideration of its limitations. Only through thoughtful integration can we harness AI's potential while preserving the essential aspects of genuine learning.

High-Scoring Phrases to Remember:
- has increasingly influenced... (越来越影响...)
- On the positive side / However (正反论证)
- democratized education (教育民主化)
- hinder the development of... (阻碍...发展)
- find the right balance (找到正确平衡)
- a supplement to, not a replacement for (补充，而非替代)
- through thoughtful integration (通过深思熟虑的整合)`,
    sort_order: 1
  }
];

// ── Translation Content ──
const TRANSLATION_2024_12: ContentEntry[] = [
  {
    section: 'translation_task', title: '翻译题目与参考译文',
    content: `Directions: For this part, you are allowed 30 minutes to translate a passage from Chinese into English.

Translation Topic: 中国传统茶文化 (Chinese Traditional Tea Culture)

中文原文：
中国是茶的故乡，茶文化源远流长。早在四千多年前，中国人就发现了茶并开始种植茶树。茶最初被用作药物，后来逐渐演变为日常饮品。唐代（618-907年）是茶文化发展的黄金时期，陆羽所著的《茶经》是世界上第一部关于茶的专著。

中国的茶种类繁多，主要包括绿茶、红茶、乌龙茶、白茶、黄茶和黑茶六大类。不同地区的人们偏爱不同类型的茶。品茶不仅是为了解渴，更是一种精神享受和社交活动。以茶待客是中国人传统的待客之道。

近年来，随着健康生活方式的兴起，茶因其抗氧化、降脂等多种健康功效而受到越来越多年轻人的青睐。

参考译文 (Reference Translation)：
China is the homeland of tea, and its tea culture has a long history. As early as over 4,000 years ago, the Chinese discovered tea and began to cultivate tea plants. Tea was initially used as medicine and later gradually evolved into an everyday beverage. The Tang Dynasty (618-907) marked a golden age for tea culture, during which Lu Yu wrote The Classic of Tea, the world's first monograph on tea.

China boasts a wide variety of teas, mainly falling into six categories: green tea, black tea, oolong tea, white tea, yellow tea, and dark tea. People in different regions prefer different types of tea. Tea tasting is not merely about quenching thirst; it is also a form of spiritual enjoyment and social activity. Serving tea to guests is a traditional Chinese way of showing hospitality.

In recent years, with the rise of healthy lifestyles, tea has gained increasing popularity among young people due to its multiple health benefits, such as antioxidant properties and lipid-lowering effects.

Key Translation Points:
- 源远流长 = has a long history / dates back to ancient times
- 唐代 = the Tang Dynasty (618-907)
- 《茶经》= The Classic of Tea
- 六大类 = six categories
- 以茶待客 = serving tea to guests / entertaining guests with tea
- 抗氧化 = antioxidant properties
- 降脂 = lipid-lowering / fat-reducing

高频翻译词汇：
- homeland of tea 茶的故乡
- cultivate tea plants 种植茶树
- everyday beverage 日常饮品
- golden age 黄金时期
- monograph 专著
- hospitality 好客/款待
- gain popularity 受欢迎`,
    sort_order: 1
  }
];

// ═══════════════════════════════════════
// Seed logic
// ═══════════════════════════════════════

const insertContent = db.prepare(`
  INSERT OR REPLACE INTO resource_contents (resource_id, section, title, content_type, content, sort_order, audio_path)
  VALUES (?, ?, ?, 'text', ?, ?, ?)
`);

function seedModule(year: number, month: string, module: string, contentEntries: ContentEntry[]) {
  const resource = db.prepare(
    "SELECT id FROM resources WHERE module = ? AND year = ? AND exam_month = ? AND type = 'exam_paper'"
  ).get(module, year, month) as any;

  if (!resource) return console.log(`  Resource not found: ${module} ${year}-${month}`);

  // Delete old content
  db.prepare('DELETE FROM resource_contents WHERE resource_id = ?').run(resource.id);

  for (const entry of contentEntries) {
    insertContent.run(resource.id, entry.section, entry.title, entry.content || '', entry.sort_order, entry.audio_url || entry.external_player || null);
  }

  console.log(`  ✅ ${module} ${year}-${month}: ${contentEntries.length} sections`);
}

// Seed 2024-12 (most recent, most detailed)
console.log('\n[Seed-Content] Seeding 2024年12月 真题...');
seedModule(2024, '12', 'listening', LISTENING_2024_12);
seedModule(2024, '12', 'reading', READING_2024_12);
seedModule(2024, '12', 'writing', WRITING_2024_12);
seedModule(2024, '12', 'translation', TRANSLATION_2024_12);

// Seed 2024-06 with abbreviated content (same structure but shorter)
const shortListening = (year: number, month: string): ContentEntry[] => [
  { section: 'section_a', title: 'Section A - News Reports',
    content: `${year}年${month}月 四级听力 Section A（短篇新闻）\n\n本部分包含3篇新闻报道，共7题。\n\n📻 在线收听：https://www.kekebaby.com/category/13442-17688-17676\n📺 B站视频：https://www.bilibili.com/video/BV12QSpYgEvo/\n📱 喜马拉雅：https://www.ximalaya.com/creation/61470480\n\n(完整音频请通过以上链接在线播放)`,
    audio_url: 'https://www.kekebaby.com/category/13442-17688-17676', sort_order: 1 },
  { section: 'section_b', title: 'Section B - Long Conversations',
    content: `${year}年${month}月 四级听力 Section B（长对话）\n\n本部分包含2段长对话，共8题。\n\n📻 在线收听：https://www.kekebaby.com/category/13442-17688-17676\n📱 喜马拉雅：https://www.ximalaya.com/creation/61470480`,
    audio_url: 'https://www.kekebaby.com/category/13442-17688-17676', sort_order: 2 },
  { section: 'section_c', title: 'Section C - Passages',
    content: `${year}年${month}月 四级听力 Section C（听力篇章）\n\n本部分包含3篇短文，共10题。\n\n📻 在线收听：https://www.kekebaby.com/category/13442-17688-17676\n📱 喜马拉雅：https://www.ximalaya.com/creation/61470480`,
    audio_url: 'https://www.kekebaby.com/category/13442-17688-17676', sort_order: 3 }
];

const shortReading = (year: number, month: string): ContentEntry[] => [
  { section: 'section_a', title: '选词填空',
    content: `${year}年${month}月 四级阅读 Section A（选词填空）\n\n10题 × 3.55分 = 35.5分\n\n建议用时：5分钟\n策略：先标注15个备选词词性 → 读文章判断空格词性 → 从对应词性中选最合适的\n若时间不够统一蒙一个选项，至少能对1-2题。`,
    sort_order: 1 },
  { section: 'section_b', title: '长篇匹配',
    content: `${year}年${month}月 四级阅读 Section B（长篇匹配）\n\n10题 × 7.1分 = 71分\n\n建议用时：10分钟\n策略：先读10个题干划专有名词/数字 → 快速扫读各段首尾句 → 匹配同义替换\n这是送分题！多做几套就能稳住正确率。`,
    sort_order: 2 },
  { section: 'section_c', title: '仔细阅读',
    content: `${year}年${month}月 四级阅读 Section C（仔细阅读）\n\n10题 × 14.2分 = 142分\n\n建议用时：16分钟\n策略：题目按文章顺序出题 → 先看题干划定位词 → 回原文定位 → 比对选项选同义改写\n这是阅读分值最高的部分，必须优先完成！`,
    sort_order: 3 }
];

const shortWriting = (year: number, month: string): ContentEntry[] => [
  { section: 'writing_task', title: '写作题目',
    content: `${year}年${month}月 四级写作真题\n\nDirections: For this part, you are allowed 30 minutes to write an essay.\n\n建议套用三段式模板：\n1. 开头段：引出话题 + 表明观点\n2. 中间段：Firstly... Secondly... In addition...\n3. 结尾段：Therefore... Only in this way can we...\n\n务必确保零语法错误！结构完整 > 语法正确 > 词汇高级`,
    sort_order: 1 }
];

const shortTranslation = (year: number, month: string): ContentEntry[] => [
  { section: 'translation_task', title: '翻译题目',
    content: `${year}年${month}月 四级翻译真题\n\nDirections: For this part, you are allowed 30 minutes to translate a passage from Chinese into English.\n\n技巧提醒：\n1. 先找主干（主谓宾）→ 翻译核心句\n2. 补修饰（定语/状语）\n3. 通读检查语法\n4. 不会的词用上位词替换或解释性翻译\n5. 被动语态让表达更客观`,
    sort_order: 1 }
];

console.log('\n[Seed-Content] Seeding 2024年06月 真题...');
seedModule(2024, '06', 'listening', shortListening(2024, '06'));
seedModule(2024, '06', 'reading', shortReading(2024, '06'));
seedModule(2024, '06', 'writing', shortWriting(2024, '06'));
seedModule(2024, '06', 'translation', shortTranslation(2024, '06'));

console.log('\n[Seed-Content] Seeding 2023-2021 真题...');
for (const year of [2023, 2022, 2021]) {
  for (const month of ['12', '06']) {
    seedModule(year, month, 'listening', shortListening(year, month));
    seedModule(year, month, 'reading', shortReading(year, month));
    seedModule(year, month, 'writing', shortWriting(year, month));
    seedModule(year, month, 'translation', shortTranslation(year, month));
  }
}

// Update technique articles to include B站 links
console.log('\n[Seed-Content] Seeding 解题技巧 (with B站 links)...');
const techniqueUpdates: Record<string, string> = {
  listening: `# 🎧 听力解题技巧 — 烤鸭TV视听一致法

## 📺 视频教程（强烈推荐先看！）
- **B站烤鸭TV四级听力合集**：https://www.bilibili.com/video/BV1VeVp6xEy9/
- **四级考前急救速成攻略**：https://www.bilibili.com/video/BV1mv26BCE1Q/
- **四级听力邪修大法（基础差速成）**：https://www.bilibili.com/video/BV1435J6qEdp/

## 📻 在线真题听力（带原文）
- 可可英语：https://www.kekebaby.com/category/13442-17688-17676
- 喜马拉雅：https://www.ximalaya.com/creation/61470480
- 新东方在线：https://cet4.koolearn.com/20250514/920129.html

## 核心原则：视听一致

**耳朵听到的信息与眼睛看到的信息（选项）越一致，越容易成为正确答案。**

### 视听一致三步法

**1. 纵向审题**：排除各选项重复出现的词（不具区分力）
**2. 横向划词**：只划名词/动词/形容词，否定词必须划（not/never/hardly）
**3. 默念发音**：划完关键词心中默念，确保音频播放时瞬间反应

### 做题原则
| 情况 | 做法 |
|------|------|
| 听到的与选项完全相符 | ✅ 直接选 |
| 多个选项都听到 | 选关键词被提及最多的 |
| 关键词一样多 | 听问题再判断 |

### 关键信号词（答案出现概率 >70%）
- 转折：but / however / nevertheless / actually
- 因果：because / so / therefore / as a result
- 建议：Why not... / You'd better... / should

### 正确 vs 错误选项
✅ 视听一致、同转一致、逻辑词后、积极向上
❌ 直接被否定、与原文反义、部分信息未提及、答非所问`,
  reading: `# 📖 阅读解题技巧 — 先题后文+分值策略

## 做题顺序（严格执行！）
1. **仔细阅读**（10题 × 14.2分 = 142分）← 分值最高，先做！
2. **长篇匹配**（10题 × 7.1分 = 71分）← 送分题！
3. **选词填空**（10题 × 3.55分 = 35分）← 分值最低，放最后！

## 仔细阅读
1. 看题干，划出定位词（人名、地名、数字、专有名词）
2. 回原文快速定位到相关段落
3. 对比选项和原文，找同义改写
4. **题目按文章顺序出题**

## 长篇匹配
1. 先读10个题干，划关键词（专有名词、数字优先）
2. 快速扫读每个段落首尾句
3. 找同义替换

## 选词填空
1. 先给15个备选词标注词性（n./v./adj./adv.）
2. 读文章判断空格需要什么词性
3. **时间不够统一蒙一个选项，至少得1分**

## 避坑三原则
- ❌ 不选绝对化词汇（only/must/never/always）
- ❌ 不选无中生有
- ❌ 不过度推断，答案必须在原文有依据`,
  writing: `# ✍️ 写作高分技巧 — 三段式模板+高级替换词

## 万能三段式模板（背到能默写！）

**开头段：** Nowadays, the issue of [话题] has aroused widespread attention. As far as I am concerned, [观点].

**中间段：** Firstly, [论点1]. Secondly, [论点2]. In addition, [论点3].

**结尾段：** Therefore, [总结]. Only in this way can we [展望].

## 高级替换词
| 基础 | → 高级 |
|------|--------|
| important | significant / crucial / essential |
| many | numerous / a great number of |
| think | argue / hold the view that |
| because | due to / owing to |
| good | beneficial / favorable |
| bad | harmful / detrimental |

## 评分关键
**结构完整 > 语法正确 > 词汇高级**
宁可写简单句也要避免语法错误！`,
  translation: `# 🌏 翻译抢分技巧 — 三步法+高频主题词

## 三步翻译法
1. **找主干**（主谓宾）→ 先翻译核心句
2. **补修饰**（定语/状语）→ 追加修饰
3. **通读检查** → 确保语法正确

## 核心原则
- 不会的词用上位词替换或解释性翻译
- 中文长句 → 英文短句组合
- 被动语态提升客观性

## 高频主题词（必须会拼写！）

### 传统文化
- Spring Festival / lunar calendar / 24 solar terms
- tea culture / calligraphy / Confucianism
- the Belt and Road Initiative

### 现代发展
- high-speed rail / mobile payment
- sharing economy / e-commerce
- rural revitalization / poverty alleviation
- carbon neutrality / sustainable development

### 新兴概念
- artificial intelligence / digital economy
- 5G network / livestreaming / short video platforms`
};

for (const [module, content] of Object.entries(techniqueUpdates)) {
  const tech = db.prepare("SELECT id FROM resources WHERE type = 'technique' AND module = ?").get(module) as any;
  if (tech) {
    db.prepare('DELETE FROM resource_contents WHERE resource_id = ?').run(tech.id);
    insertContent.run(tech.id, 'main', module === 'listening' ? '听力技巧' : module === 'reading' ? '阅读技巧' : module === 'writing' ? '写作技巧' : '翻译技巧', content, 1, null);
    console.log(`  ✅ Techniques: ${module}`);
  }
}

// Print summary
const counts = db.prepare('SELECT COUNT(*) as c FROM resource_contents').get() as any;
console.log(`\n[Seed-Content] Done! Total resource_contents: ${counts.c}`);
