import db from './db.js';
import { migrate } from './migrate.js';

console.log('[Seed-Links] Seeding resource links...');
migrate();

// Clear existing
db.exec('DELETE FROM resource_links');

const insert = db.prepare(`INSERT INTO resource_links (resource_id, label, url, description, link_type, sort_order) VALUES (?, ?, ?, ?, ?, ?)`);

// Get all resources
const resources = db.prepare("SELECT * FROM resources").all() as any[];

interface LinkDef { label: string; url: string; description: string; type: 'download'|'video'|'audio'|'article'|'tool'; }

// ═══ Free download links per exam paper ═══
const DOWNLOAD_LINKS: Record<string, string> = {
  '2025-06': 'https://pan.quark.cn/s/bb53999ec769',
  '2024-12': 'https://pan.quark.cn/s/d694f3b94d7d',
  '2024-06': 'https://pan.quark.cn/s/454e5fe40bd8',
  '2023-12': 'https://pan.quark.cn/s/2067e868c094',
  '2023-06': 'https://pan.quark.cn/s/97bdd645116c',
  '2023-03': 'https://pan.quark.cn/s/8ba5dcb85b75',
  '2022-12': 'https://pan.quark.cn/s/b261732d2502',
  '2022-09': 'https://pan.quark.cn/s/b261732d2502',
  '2022-06': 'https://pan.quark.cn/s/affe302c8b02',
  '2021-12': 'https://pan.quark.cn/s/0830a479ba93',
  '2021-06': 'https://pan.quark.cn/s/9182a7284400',
};

const BAIDU_LINK = 'https://pan.baidu.com/s/1zYLoMUK3jFQR0UYtVjUEsA?pwd=6666';
const KEKE_AUDIO = 'https://www.kekebaby.com/category/13442-17688-17676';
const XIMALAYA = 'https://www.ximalaya.com/creation/61470480';
const NEWORIENTAL = 'https://cet4.koolearn.com/20250514/920129.html';

for (const r of resources) {
  if (r.type !== 'exam_paper') continue;
  const key = `${r.year}-${r.exam_month}`;
  const dl = DOWNLOAD_LINKS[key];

  // Download link (Quark)
  if (dl) {
    insert.run(r.id, '夸克网盘下载', dl, `免费下载 ${r.title}（含真题+解析+音频PDF）`, 'download', 1);
  }

  // Baidu
  if (r.year <= 2024) {
    insert.run(r.id, '百度网盘下载', BAIDU_LINK, '百度网盘备用下载链接', 'download', 2);
  }

  // Audio for listening
  if (r.module === 'listening') {
    insert.run(r.id, '可可英语在线听', KEKE_AUDIO + '?year=' + r.year, '在线播放听力音频（带同步字幕）', 'audio', 3);
    insert.run(r.id, '喜马拉雅FM', XIMALAYA, '历年四级听力音频合辑', 'audio', 4);
  }

  // Article for reading/writing/translation
  if (r.module !== 'listening') {
    insert.run(r.id, '新东方在线真题', NEWORIENTAL, '在线查看真题+解析', 'article', 3);
  }
}

// ═══ B站 + 网络视频链接 for technique articles ═══
const techniques = db.prepare("SELECT * FROM resources WHERE type = 'technique'").all() as any[];

const VIDEO_LINKS: Record<string, LinkDef[]> = {
  listening: [
    { label:'B站：烤鸭TV四级听力合集', url:'https://search.bilibili.com/all?keyword=烤鸭TV+四级听力', description:'视听一致原则，最实用的听力技巧', type:'video' },
    { label:'B站：四级听力邪修大法', url:'https://www.bilibili.com/video/BV1435J6qEdp/', description:'基础差也能拿分！蒙题+猜答案技巧', type:'video' },
    { label:'B站：四级考前急救29分钟速通', url:'https://www.bilibili.com/video/BV1mv26BCE1Q/', description:'写作听力翻译阅读四大题型抢分', type:'video' },
    { label:'B站：四级听力真题带练', url:'https://search.bilibili.com/all?keyword=四级听力真题+带练+2024', description:'跟着视频做真题，效果翻倍', type:'video' },
    { label:'可可英语在线播放', url:KEKE_AUDIO, description:'历年听力真题在线播放+同步字幕', type:'audio' },
  ],
  reading: [
    { label:'B站：四级阅读1小时速通', url:'https://www.bilibili.com/video/BV1WVkQB9EV2/', description:'学不会你来打我！阅读全题型速成', type:'video' },
    { label:'B站：四级选词填空得分技巧', url:'https://www.bilibili.com/video/BV1VeVp6xEy9/', description:'词性判断+蒙题策略，稳拿基础分', type:'video' },
    { label:'B站：四级长篇匹配技巧', url:'https://search.bilibili.com/all?keyword=四级+长篇匹配+技巧', description:'送分题！先读题干再定位', type:'video' },
    { label:'新东方在线：四级阅读真题解析', url:'https://cet4.koolearn.com/zhenti/', description:'逐题解析+解题思路', type:'article' },
  ],
  writing: [
    { label:'B站：一周速通四级', url:'https://www.bilibili.com/video/BV1APSwBAE7A/', description:'全套冲刺攻略+写作模板分享', type:'video' },
    { label:'B站：四级作文模板速成', url:'https://search.bilibili.com/all?keyword=四级作文+模板+速成+万能', description:'三段式模板，背下来就能套', type:'video' },
    { label:'B站：四级写作万能句型', url:'https://search.bilibili.com/all?keyword=四级写作+万能句型+高分', description:'高级替换词+开头结尾模板', type:'video' },
    { label:'新东方在线：四级写作范文', url:'https://cet4.koolearn.com/zuowen/', description:'历年满分范文参考', type:'article' },
  ],
  translation: [
    { label:'B站：四级翻译保命技巧', url:'https://search.bilibili.com/all?keyword=四级翻译+保命+技巧', description:'不会的词怎么替换+三步翻译法', type:'video' },
    { label:'B站：中国文化翻译高频词', url:'https://search.bilibili.com/all?keyword=四级翻译+中国文化+高频词', description:'传统文化主题必学词汇', type:'video' },
    { label:'新东方在线：四级翻译真题', url:'https://cet4.koolearn.com/fanyi/', description:'历年翻译真题+参考译文', type:'article' },
  ],
};

for (const tech of techniques) {
  const links = VIDEO_LINKS[tech.module] || [];
  links.forEach((link, i) => {
    insert.run(tech.id, link.label, link.url, link.description, link.type, i + 1);
  });
}

const total = (db.prepare('SELECT COUNT(*) as c FROM resource_links').get() as any).c;
console.log(`[Seed-Links] Done! ${total} resource links added.`);
