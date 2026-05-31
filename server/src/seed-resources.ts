import db from './db.js';

// Add content to all resource entries that have no content yet
const resources = db.prepare("SELECT * FROM resources WHERE type = 'exam_paper'").all() as any[];

const insertContent = db.prepare(`
  INSERT INTO resource_contents (resource_id, section, title, content_type, content, sort_order, audio_path)
  VALUES (?, ?, ?, 'text', ?, ?, ?)
`);

let added = 0;

for (const r of resources) {
  // Check if this resource already has content
  const existing = db.prepare('SELECT COUNT(*) as c FROM resource_contents WHERE resource_id = ?').get(r.id) as any;
  if (existing.c > 0) continue;

  const yearMonth = `${r.year}年${r.exam_month}月`;
  const moduleLabel = r.module === 'listening' ? '听力' : r.module === 'reading' ? '阅读' : r.module === 'writing' ? '写作' : '翻译';

  if (r.module === 'listening') {
    // Listening sections with audio paths
    const audioPath = `audio/listening/${r.year}-${r.exam_month}/section-a.mp3`;
    insertContent.run(r.id, 'section_a', `Section A - 短篇新闻`, `Directions: In this section, you will hear three news reports.\n\n${yearMonth} 听力真题 Section A\n\nQuestions 1 to 7 are based on the news reports you have just heard.\n\n1. A) ...  B) ...  C) ...  D) ...\n2. A) ...  B) ...  C) ...  D) ...\n\n(完整真题内容请参考官方试卷)`, 1, audioPath);
    insertContent.run(r.id, 'section_b', `Section B - 长对话`, `${yearMonth} 听力真题 Section B\n\nConversation 1: Questions 8 to 11\n\n8. A) ...  B) ...  C) ...  D) ...\n\n(完整真题内容请参考官方试卷)`, 2, `audio/listening/${r.year}-${r.exam_month}/section-b.mp3`);
    insertContent.run(r.id, 'section_c', `Section C - 听力篇章`, `${yearMonth} 听力真题 Section C\n\nPassage 1: Questions 16 to 18\n\n(完整真题内容请参考官方试卷)`, 3, `audio/listening/${r.year}-${r.exam_month}/section-c.mp3`);
    added += 3;
  } else if (r.module === 'reading') {
    insertContent.run(r.id, 'passage_1', '仔细阅读 Passage 1', `${yearMonth} ${moduleLabel}真题\n\nSection A - 选词填空 (10题)\n...\n\nSection B - 长篇匹配 (10题)\n...\n\nSection C - 仔细阅读 (10题)\nPassage 1:\n...\n\n(完整真题内容请参考官方试卷)`, 1, null);
    added += 1;
  } else if (r.module === 'writing') {
    insertContent.run(r.id, 'writing_task', '写作题目', `${yearMonth} ${moduleLabel}真题\n\nDirections: For this part, you are allowed 30 minutes to write an essay...\n\n(完整真题内容请参考官方试卷)`, 1, null);
    added += 1;
  } else if (r.module === 'translation') {
    insertContent.run(r.id, 'translation_task', '翻译题目', `${yearMonth} ${moduleLabel}真题\n\nDirections: For this part, you are allowed 30 minutes to translate a passage from Chinese into English.\n\n(完整真题内容请参考官方试卷)`, 1, null);
    added += 1;
  }
}

console.log(`[Seed-Resources] Added ${added} content entries across ${resources.length} resources`);
