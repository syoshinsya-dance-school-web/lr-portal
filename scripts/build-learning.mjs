import {readFile, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {loadCurrent,validateCatalog,loadBaseline,portalListed} from './video-registry.mjs';
import {videoSubmissionItems} from '../assets/new-video-submission.mjs';
const root = new URL('../', import.meta.url);
const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

// Category tiles are the map: they remain visible before videos are delivered.
export function visibleCategories(catalog) {
  return catalog.categories;
}
export function breadcrumbs(items) {
  return `<nav class="breadcrumbs" aria-label="パンくず">${items.map((item, i) => `${i ? '<span aria-hidden="true">›</span>' : ''}${item.href ? `<a href="${escape(item.href)}">${escape(item.title)}</a>` : `<span aria-current="page">${escape(item.title)}</span>`}`).join('')}</nav>`;
}
export function shellPage(title, crumbs, parent, body) {
  return `<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)} | Lr</title>
  <link rel="stylesheet" href="../assets/learning.css">
  <link rel="stylesheet" href="../assets/new-theme.css">
</head>
<body class="new-portal">
  <header><div class="portal-brand"><div class="portal-brand-title"><p>Lr · 講師向け</p><h1>${escape(title)}</h1></div><img class="portal-logo" src="../assets/lr-logo.png" alt="ダンススクールLr" width="352" height="355"></div></header>
  <main>
    ${breadcrumbs(crumbs)}
    ${parent ? `<a class="back" href="${escape(parent.href)}">← ${escape(parent.title)}へ</a>` : ''}
    ${body}
  </main>
  <footer>ダンススクールLr</footer>
</body>
</html>
`;
}
export function detailPage(theme, category, body, script) {
  const lessonExplanation = category.id === "lesson";
  const parent = lessonExplanation ? {title:"手順・ルールの説明",href:"lesson-guide.html"} : {title:category.title,href:`${category.id}.html`};
  const page = shellPage(theme.title,
    [{title:'ポータル',href:'../new/index.html'},{title:'Lrの基本',href:'index.html'},{title:category.title,href:`${category.id}.html`},...(lessonExplanation ? [parent] : []),{title:theme.title}],
    parent,
    body + `<a class="back bottom-back" href="${escape(parent.href)}">← ${escape(parent.title)}へ</a>`);
  return script ? page.replace('</body>',`<script type="module" src="${escape(script)}"></script>\n</body>`) : page;
}
export function systemGuideDialog(prefix, guide) {
  if (!portalListed(guide)) return "";
  if (guide.access.visibility!=="public") throw Error("Protected delivery is not implemented");
  return `<dialog class="system-guide-dialog" id="system-guide-dialog" aria-labelledby="system-guide-title"><h2 id="system-guide-title">基本システム</h2><video controls playsinline preload="metadata" poster="${prefix}${escape(guide.poster.replace('../',''))}" aria-label="Lr基本システム説明動画"><source src="${prefix}${escape(guide.video.replace('../',''))}" type="video/mp4"></video><form method="dialog"><button>閉じる</button></form></dialog>`;
}
export function withSystemGuide(html, prefix, guide) {
  return html.replace('</head>',`<link rel="stylesheet" href="${prefix}assets/system-guide.css">\n</head>`).replace('</body>',`${systemGuideDialog(prefix,guide)}<script type="module" src="${prefix}assets/system-guide.mjs"></script>\n</body>`);
}
export function applyPointHeadings(body,entry) {
  if(!entry || entry.status!=='approved') return body;
  const match=body.match(/<ol class="points">([\s\S]*?)<\/ol>/);
  if(!match) throw Error(`Missing original points: ${entry.id}`);
  let index=0;
  const points=match[1].replace(/<li>([\s\S]*?)<\/li>/g,(_,original)=>{
    const heading=entry.headings[index++];
    if(!heading) throw Error(`Missing approved heading: ${entry.id}`);
    return `<li><strong class="point-heading">${escape(heading)}</strong><div class="point-original">${original}</div></li>`;
  });
  if(index!==3 || entry.headings.length!==3) throw Error(`Expected three approved headings: ${entry.id}`);
  return body.replace(match[0],`<ol class="points">${points}</ol>`);
}
export async function buildLearning() {
  const catalog = validateCatalog(await loadCurrent(),await loadBaseline());
  const system = catalog.standaloneVideos.find(v=>v.id==='system-guide');
  if (catalog.themes.filter(portalListed).some(v=>v.access.visibility!=='public')) throw Error('Protected delivery is not implemented');
  const headings = JSON.parse(await readFile(new URL('content/heading-proposals.json',root),'utf8'));
  const portal = JSON.parse(await readFile(new URL('content/new-portal-data.json',root),'utf8'));
  const entries = [
    {title:'Lrの基本',subtitle:'動画でやり方を確認',icon:'🎓',href:'../basics/index.html',color:'teal'},
    {title:'今日やること',subtitle:'出欠・日報・提出',icon:'✅',href:'after-lesson.html',color:'red'},
    {title:'よくある質問（FAQ）',icon:'❓',href:'faq.html',color:'blue'},
    {title:'申請関係',icon:'📝',href:'apply.html',color:'purple'}
  ];
  const tiles = entries.map(e => `<a class="category-tile tile-${escape(e.color)}" href="${escape(e.href)}"><span class="tile-icon" aria-hidden="true">${e.icon}</span><span>${escape(e.title)}</span>${e.subtitle ? `<small>${escape(e.subtitle)}</small>` : ''}</a>`).join('');
  const top = shellPage('Lr 講師ポータル', [{title:'ポータル'}], null,
    `<p class="lead">必要なときに、動画で確認して、そのまま行動へ。</p><p class="muted">初めての方は、育成担当と「Lrの基本」から確認しましょう。</p><nav class="tile-grid" aria-label="新ポータルの入口">${tiles}</nav><section class="resource-section" aria-label="補助資料"><a class="resource-card" href="manuals.html"><span class="resource-icon" aria-hidden="true">📘</span><span class="resource-copy"><strong>マニュアル・資料</strong><small>元のマニュアルやPDFを確認する</small></span><span class="resource-arrow" aria-hidden="true">›</span></a></section>`);
  await writeFile(new URL('new/index.html',root),top);
  const manualCategory=portal.categories.find(c=>c.id==='manual');
  const manuals=manualCategory.items.filter(item=>['m-1','m-2'].includes(item.id));
  const manualLinks=manuals.map(item=>`<a class="route-tile" href="${escape(item.url)}" target="_blank" rel="noopener noreferrer">${escape(item.id==='m-1'?'感動マニュアル（PDF）':'人気の先生になれるBOOK（PDF）')} <small>Googleドライブで開く（別タブ）</small></a>`).join('');
  await writeFile(new URL('new/manuals.html',root),shellPage('マニュアル・資料',[{title:'ポータル',href:'index.html'},{title:'マニュアル・資料'}],{title:'ポータル',href:'index.html'},`<p class="muted">動画とあわせて、必要なときに元の資料を確認できます。</p><a class="action" href="https://drive.google.com/drive/folders/1jBLJX3Ept1FVi7QTHFfOJE7aPt0pya2n" target="_blank" rel="noopener noreferrer">講師用マニュアル一式を開く（別タブ） →</a><h2>よく使う資料</h2><nav class="tile-grid" aria-label="マニュアルのPDF">${manualLinks}</nav>`));
  const categories = visibleCategories(catalog);
  const lessonExamples = portal.categories.find(item => item.id === "video").items;
  const lessonGuideCount = catalog.themes.filter(t => t.category === "lesson" && portalListed(t)).length;
  const body = categories.length ? `<nav class="tile-grid" aria-label="Lrの基本のカテゴリ">${categories.map(c => `<a class="category-tile tile-${escape(c.color)}" href="${escape(c.id)}.html"><span class="tile-icon" aria-hidden="true">${escape(c.icon)}</span><span>${escape(c.title)}</span><small>${c.id === "lesson" ? `説明 ${lessonGuideCount}本・見本 ${lessonExamples.length}本` : `${catalog.themes.filter(t=>t.category===c.id && portalListed(t)).length}本の動画`}</small>${c.description ? `<small>${escape(c.description)}</small>` : ''}</a>`).join('')}</nav>` : '<p class="muted">公開中のカテゴリはありません。</p>';
  await writeFile(new URL('basics/index.html',root), withSystemGuide(shellPage('🎓 Lrの基本', [{title:'ポータル',href:'../new/index.html'},{title:'Lrの基本'}],{title:'ポータル',href:'../new/index.html'},(portalListed(system) ? '<button class="system-guide-banner" type="button" data-system-guide aria-haspopup="dialog">▶ 基本システム <small>'+escape(system.duration)+'</small></button>' : '')+body),'../',system));
  for (const category of catalog.categories) {
    const themes = catalog.themes.filter(t => t.category === category.id && portalListed(t));
    const cards = list => list.length ? `<nav class="tile-grid" aria-label="${escape(category.title)}のテーマ">${list.map(t => `<a class="theme-tile" href="${escape(t.id)}.html"><img src="${escape(t.poster)}" alt="" width="120" height="68"><span><span class="tile-title">${escape(t.title)}</span><span class="duration">▶ 動画を見る · ${escape(t.duration)}</span></span></a>`).join('')}</nav>` : '';
    let body = cards(themes.filter(t=>!t.group));
    for(const group of (category.groups || []).filter(g=>typeof g==='object')) {
      const groupThemes=themes.filter(t=>t.group===group.id);
      if(groupThemes.length) body+=`<section class="learning-group" aria-labelledby="group-${escape(group.id)}"><h2 id="group-${escape(group.id)}">${escape(group.title)}</h2><p class="muted">${escape(group.description || '')}</p>${group.compact ? `<nav aria-label="${escape(group.title)}">${groupThemes.map(t=>`<a class="back" href="${escape(t.id)}.html">▶ ${escape(t.title)}（前任講師向け・${escape(t.duration)}） →</a>`).join('')}</nav>` : cards(groupThemes)}</section>`;
    }
    if (category.id === 'lesson') {
      const links = lessonExamples.map(item => `<a class="route-tile" href="${escape(item.url)}" target="_blank" rel="noopener noreferrer"><span>${escape(item.title)}</span><small>動画を開く（別タブ）</small></a>`).join('');
      const trail = [{title:'ポータル',href:'../new/index.html'},{title:'Lrの基本',href:'index.html'},{title:'レッスン',href:'lesson.html'}];
      const parent = trail.at(-1);
      await writeFile(new URL('basics/lesson-guide.html',root),shellPage('手順・ルールの説明',[...trail,{title:'手順・ルールの説明'}],parent,body));
      await writeFile(new URL('basics/lesson-examples.html',root),shellPage('見本・実践動画',[...trail,{title:'見本・実践動画'}],parent,`<nav class="tile-grid" aria-label="見本・実践動画">${links}</nav>`));
      body = `<nav class="tile-grid" aria-label="レッスンの動画一覧"><a class="category-tile tile-teal" href="lesson-guide.html"><strong>手順・ルールの説明</strong><small>${lessonGuideCount}本の動画</small></a><a class="category-tile tile-purple" id="lesson-examples" href="lesson-examples.html"><strong>見本・実践動画</strong><small>${lessonExamples.length}本の動画</small></a></nav>`;
    }
    const preview = category.preview ? `<p class="pending-topics">予告：${escape(category.preview)}</p>` : '';
    await writeFile(new URL(`basics/${category.id}.html`,root),shellPage(category.title,[{title:'ポータル',href:'../new/index.html'},{title:'Lrの基本',href:'index.html'},{title:category.title}],{title:'Lrの基本',href:'index.html'},body + preview));
  }
  // Today's work goes directly to verified destinations. Learning stays in Lr basics.
  const today=portal.categories.find(c=>c.id==='today');
  const submitted=videoSubmissionItems(today.items,portal.videoSubmission).filter(i=>i.id.startsWith('t-2'));
  if(submitted.length!==1) throw Error('Review current video submission destinations before generating the single entry');
  const attendance=today.items.find(i=>i.id==='t-1');
  const apply=portal.categories.find(c=>c.id==='apply');
  const kadai=apply.items.find(i=>i.id==='a-1');
  const actions=[{title:'出席をつける',note:'レッスン開始時',icon:'✓',url:attendance.url},{title:'日報を出す',note:'体験があった日・当日中',icon:'✎',dialog:true},{title:'【提出】レッスン動画',note:'当日を含めて3日以内',icon:'↑',url:submitted[0].url},{title:'課題曲を提出する',note:'次の曲へ替わるレッスンの前日まで',icon:'♫',url:kadai.url}];
  const dailyBody=await readFile(new URL('content/nippo-taiken-body.html',root),'utf8');
  const dailyDialog=dailyBody.match(/<dialog[\s\S]*?<\/dialog>/)[0];
  const actionTiles=actions.map(a=>{
    const inside=`<span class="route-icon" aria-hidden="true">${a.icon}</span><span>${escape(a.title)}</span><small>${escape(a.note)}</small>`;
    return a.dialog ? `<button class="route-tile" id="daily-report-action" type="button" aria-haspopup="dialog">${inside}</button>` : `<a class="route-tile" href="${escape(a.url)}">${inside}</a>`;
  }).join('');
  let todayPage=shellPage('今日やること',[{title:'ポータル',href:'index.html'},{title:'今日やること'}],{title:'ポータル',href:'index.html'},`<p class="muted">やることを選ぶと、操作する画面へ進めます。</p><nav class="tile-grid" aria-label="今日やることの操作">${actionTiles}</nav><a class="back bottom-back" href="../basics/tasks.html">やり方を動画で確認する →</a>${dailyDialog}`);
  todayPage=todayPage.replace('</body>','<script type="module" src="../assets/daily-report.mjs"></script>\n</body>');
  await writeFile(new URL('new/after-lesson.html',root),todayPage);
  const applyTiles=apply.items.map(item=>`<a class="route-tile" href="${escape(item.url)}">${escape(item.title)}</a>`).join('');
  await writeFile(new URL('new/apply.html',root),shellPage('申請関係',[{title:'ポータル',href:'index.html'},{title:'申請関係'}],{title:'ポータル',href:'index.html'},`<nav class="tile-grid" aria-label="申請の操作">${applyTiles}</nav>`));
  await writeFile(new URL('new/faq.html',root),shellPage('よくある質問（FAQ）',[{title:'ポータル',href:'index.html'},{title:'よくある質問（FAQ）'}],{title:'ポータル',href:'index.html'},'<p class="muted">生徒に聞かれたとき・対応に迷ったときに確認できます。</p><a class="action" href="https://syoshinsya-dance-school-web.github.io/lr-faq/">FAQを探す・カテゴリを見る →</a><section aria-labelledby="faq-shortcuts"><h2 id="faq-shortcuts">よく使う質問へ</h2><nav class="tile-grid" aria-label="FAQのよく使う質問"><a class="route-tile" href="https://syoshinsya-dance-school-web.github.io/lr-faq/#category=kyukai&amp;question=3-3">振替のルールは？</a><a class="route-tile" href="https://syoshinsya-dance-school-web.github.io/lr-faq/#category=nyukai&amp;question=2-1">退会したいと言われたら？</a><a class="route-tile" href="https://syoshinsya-dance-school-web.github.io/lr-faq/#category=taiken&amp;question=1-1">体験は何回できる？</a></nav></section>'));
  for (const theme of catalog.themes.filter(t=>t.status==='retired')) {
    const category=catalog.categories.find(c=>c.id===theme.category);
    const target=catalog.themes.find(t=>t.video_id===theme.replacement_video_id && portalListed(t));
    const body='<p class="lead">この教材は掲載を終了しました。</p>'+(target ? `<a class="action" href="${escape(target.id)}.html">後継の教材を開く →</a>` : '');
    await writeFile(new URL(`basics/${theme.id}.html`,root),detailPage(theme,category,body));
  }
  for (const theme of catalog.themes.filter(portalListed)) {
    const category = catalog.categories.find(c => c.id === theme.category);
    const detailBody = await readFile(new URL(`content/${theme.id}-body.html`,root),'utf8');
    const detail = detailPage(theme,category,applyPointHeadings(detailBody.replace('覚えるのは、この3つ','ここだけ確認'),headings.find(e=>e.id===theme.id)),theme.id === 'nippo-taiken' ? '../assets/daily-report.mjs' : null);
    await writeFile(new URL(`basics/${theme.id}.html`,root),detail);
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await buildLearning();
