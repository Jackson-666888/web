import {lab,now,searchBox,topic,prose} from './src/sections.mjs';
const index=[];
const tags={'video-clip-sop':'开源','pet-diary':'自用','cardputer-adv':'真机验证'};
import {readFileSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
import {data,covers,extras,thumbnails} from './src/content.mjs';
// 已下线的文章：正文保留在 content.mjs，不生成页面；想重新上线就从这里删掉对应 id
const offline=['good-enough-trap','granularity','fix-process-first','business-model','top-layer-rules','learning-curve','upgrade-loss','toc-vs-tob'];
offline.forEach(id=>rmSync('./articles/'+id,{recursive:true,force:true}));
const projects=data.projects,articles=data.articles.filter(a=>!offline.includes(a.id));
articles.sort((a,b)=>b.date.localeCompare(a.date));
const host='https://jacksonzheng.com';
const header=readFileSync('src/header.html','utf8');
const contact=header.split('<address>')[1].split('</address>')[0];
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const minutes=a=>Math.max(1,Math.ceil(a.html.replace(/<[^>]*>|\s/g,'').length/400))+' 分钟';
const path=p=>'/'+(p.date?'articles':'projects')+'/'+p.id+'/';
const pages=[];
const author={'@type':'Person',name:'Jackson Zheng',url:host+'/about/',jobTitle:'AI 产品经理'};
const legacy=Object.fromEntries([...projects,...articles].map(p=>[(p.date?'article':'project')+'/'+p.id,path(p)]));
Object.assign(legacy,{lab:"/lab/",now:"/now/",about:'/about/',projects:'/projects/',articles:'/articles/',writing:'/articles/'});
const footer=`<footer>
<span>© 2026 Jackson Zheng</span>
<nav aria-label="联系方式"><a href="mailto:hi@jacksonzheng.com">Email ↗</a><a href="https://github.com/Jackson-666888">GitHub ↗</a><a href="${contact.split('href="')[2].split('"')[0]}">小红书 ↗</a></nav>
<div class="hello"><button hidden id="cats" aria-label="和闹闹、福福打招呼">/ᐠ｡ꞈ｡ᐟ&#92;</button><span id="meow" aria-live="polite"></span></div>
</footer>`;
const subscribe=`<details class="subscribe"><summary>订阅文章</summary>
<p>把下面的地址添加到 RSS 阅读器，就能在里面看到新文章。</p>
<a href="/feed.xml">${host}/feed.xml</a> <button hidden id="copy-feed">复制地址</button><span role="status"></span></details>`;
function page(route,section,name,desc,body,item){
 const url=host+route,title=name?name+' — Jackson Zheng':'Jackson Zheng — AI 产品经理 × 独立创造者';
 const schema=item?.date?{'@type':'Article',headline:name,description:desc,datePublished:item.date.replaceAll('.','-'),author,url,image:url+'cover.jpg'}:section==='about'?author:{'@type':'WebPage',name:title,description:desc,url,author};
 const plain=body.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
 if(item||['lab','now','about'].includes(section))index.push({route,name,desc,plain});
 const dir='.'+route;
 mkdirSync(dir,{recursive:true});
 pages.push({route,title:name||'Jackson Zheng',section});
 writeFileSync(dir+'index.html',`<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}"><link rel="alternate" type="application/rss+xml" href="/feed.xml" title="Jackson Zheng 的文章">
<meta property="og:type" content="${item?.date?'article':'website'}"><meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${url}cover.jpg"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org',...schema})}</script>
${route==='/'?`<script>function migrate(){const target=new Map(Object.entries(${JSON.stringify(legacy)})).get(location.hash.slice(1));if(target)location.replace(target+location.search)}migrate();addEventListener('hashchange',migrate)</script>`:''}
<script>try{document.documentElement.dataset.theme=localStorage.jzTheme||'light'}catch{}</script>
<link rel="stylesheet"  href="/src/style.css">
</head><body id="top" data-page="${section}">
${header.replace('data-nav="'+section+'"','data-nav="'+section+'" aria-current="page"')}
<main${item?' id="reader"':''}>${body.replaceAll('src="media/','src="/media/')}</main>
${footer}${searchBox}<script src="/src/site.js" defer></script></body></html>`);
}
const cardTags={'video-clip-sop':'AI AGENT / VIDEO','pet-diary':'iOS / SwiftUI','cardputer-adv':'ESP32-S3 / GROK BOT'};
const summaries={
 'video-clip-sop':'用 AI 把课程、直播和访谈剪成竖屏短视频，审片后定时发布。',
 'pet-diary':'拍几张照片，说几句话，让 AI 用闹闹和福福的口吻写日记。',
 'cardputer-adv':'倾斜机身移动光标，或按住按键，用语音给电脑上的 Grok Bot 派活。'
};
const cards='<div class="cards">'+projects.map(p=>`<a class="card" href="${path(p)}"><div class="meta badge">${cardTags[p.id]||p.tag}<b>${tags[p.id]}</b></div>${thumbnails[p.id]}<h3>${p.id==='cardputer-adv'?'Cardputer ADV':p.title}</h3><p>${summaries[p.id]||p.intro}</p></a>`).join('')+'</div>';
const entry=a=>`<a class="entry" data-topic="${topic(a)}" href="${path(a)}"><time datetime="${a.date.replaceAll('.','-')}">${a.date}</time><strong>${a.title}</strong><small>${a.tag} · 约 ${minutes(a)}</small></a>`;
const picks=[['cardputer-adv','Cardputer ADV','/media/adv/cardputer.webp'],['video-clip-sop','影流 ReelOps',''],['pet-diary','宠物日记','/media/pet/icon.webp']];
const intro='我做 AI 产品，也写代码。这里有我做的剪辑工具、宠物日记和语音遥控器，以及我对 AI 如何改变工作的思考。';
page('/','home','',intro,`<div id="landing">
<div class="hero"><div class="stage">
<img class="fallback" src="/media/adv/cardputer.webp" alt="Cardputer ADV">
<canvas aria-label="Cardputer ADV 点阵图"></canvas>
<h1><span class="first">Jackson</span> <span class="last">Zheng</span></h1>
<p class="role">AI 产品经理 × 独立创造者<small>做产品，写代码，研究 AI 如何改变工作。</small></p>
</div><div class="bar">
<span id="counts"><a href="#featured">${projects.length} 个项目 ↓</a> · <a href="#latest">${articles.length} 篇文章 ↓</a></span>
<div class="switch" role="group" aria-label="切换展示项目" hidden>${picks.map(([id,title,img],i)=>`<button data-img="${img}" data-title="${title}" data-href="/projects/${id}/" aria-label="展示${title}">0${i+1}</button>`).join('')}</div>
<a id="spotlight" aria-live="polite" href="/projects/cardputer-adv/">Cardputer ADV ↗</a></div></div>
<section class="collection" id="featured"><div class="section-head"><h2>精选项目</h2><a class="more-link" href="/projects/">全部项目 ↗</a></div>${cards}</section>
<section class="collection" id="latest"><div class="section-head"><h2>最新文章</h2></div>${articles.slice(0,5).map(entry).join('')}<a class="more-link" href="/articles/">查看全部 ${articles.length} 篇 →</a></section></div>
<script src="/src/hero.js" defer></script>`);
for(const [key,label,list,html] of [['projects','项目',projects,cards],['articles','文章',articles,articles.map(entry).join('')]]){
 page('/'+key+'/',key,label,list.slice(0,3).map(p=>p.title).join(' · '),`<section class="collection"><div class="section-head"><h1>${label}</h1><small>${list.length} ${key==='projects'?'个项目':'篇文章'}</small></div>${key==='articles'?subscribe+'<div class="filters" hidden>'+['全部',...new Set(articles.map(topic))].map(t=>'<button aria-pressed="'+(t==='全部')+'">'+t+'</button>').join('')+'</div>':''}${html}</section>`);
}
page('/lab/','lab','实验室','亲手试试语音草稿、审片授权和猫咪体重计算。',lab);
page('/now/','now','近况','最近的产品实验、真机验证与写作。',now);
page('/about/','about','关于我',intro,`<section id="page-about"><h1>关于我</h1><div class="about-text">
<p class="about-role">你好，我是 Jackson。</p><p>我是一名 AI 产品经理，也给自己和家人做工具。</p>
<p>我和女朋友给闹闹、福福拍了很多照片，却很少整理。于是我做了<a href="/projects/pet-diary/">宠物日记</a>。现在选几张照片，说几句话，就能读到两只猫写的日记。</p>
<p>做<a href="/projects/video-clip-sop/">视频剪辑工具</a>和<a href="/projects/cardputer-adv/">语音遥控器</a>时，我反复琢磨同一个问题。哪些事可以交给 AI，哪些决定得留给人？</p>
<p class="about-more">我把这些思考写成了<a href="/articles/">文章</a>。如果你也在做 AI 产品，欢迎来聊聊。</p></div>
<section class="contact"><h3>联系方式</h3><div>${contact}</div></section></section>`);
const casesById={
 'video-clip-sop':['选片可以交给 AI，发布权留给人。即使视频已经剪好，也要有人看过、授权，才能进入定时发布队列。',['长录像','AI 选片与剪辑','人工审片','授权定时发布'],'发布后的反馈'],
 'pet-diary':['既要像猫在说话，也要忠于当天发生的事。照片拍不到的细节，可以用一句口述补上。',['选照片','口述当天的事','生成猫咪日记','一起翻手账'],'我的分工与验收'],
 'cardputer-adv':['真机测试时，语音识别把“单片机”听错了。我保留了草稿确认这一步，按下 Enter 才会把指令发给 Grok Bot。',['按住说话','本地转写','核对草稿','确认发送','屏幕看回复'],'真机验证']
};
function projectBody(p){
 const [decision,steps,ending]=casesById[p.id];
 return `${covers[p.id]}${p.repo?`<p class="resources"><a href="${p.site}">项目官网 ↗</a><a href="${p.repo}">GitHub 仓库 ↗</a></p>`:''}
 <div class="decision"><strong>设计取舍</strong>${decision}</div>
 <h2>01 / 为什么做</h2><p>${p.problem}</p>
 <h2>02 / 怎么用</h2><div class="steps">${steps.map(s=>'<span>'+s+'</span>').join(' → ')}</div>
 <p>${p.solution}</p>${extras[p.id]||''}
 <h2>03 / ${ending}</h2><p>${p.metric}</p>`;
}
const related=l=>(l=l.filter(Boolean)).length?`<aside class="related"><small>延伸阅读</small>
 ${l.map(a=>`<a href="${path(a)}">${a.title} ↗</a>`).join('')}
 </aside>`:'';
for(const list of [projects,articles])list.forEach((p,i)=>{
 const article=!!p.date,section=article?'articles':'projects',label=article?'文章':'项目';
 const adjacent=(a,next)=>a?`<a class="${next?'next':'prev'}" href="${path(a)}"><small>${next?'下一':'上一'}${article?'篇':'个项目'}</small>${a.title}</a>`:'';
 page(path(p),section,p.title,p.intro,`<a class="back" href="/${section}/">← 全部${label}</a>
 <article><div class="meta">${p.tag}${article?' / '+p.date+' / 约 '+minutes(p):''}</div>
 <h1>${p.title}</h1><p class="lead">${p.intro}</p>
 <div class="prose">${article?prose(p):projectBody(p)}</div></article>
 ${related(article?[projects[{'what-not-to-do':0,'task-not-model':2,'top-layer-rules':0,'upgrade-loss':1,'granularity':1,'fix-process-first':0,'learning-curve':2}[p.id]],(far=>far.find(a=>topic(a)===topic(p))||far[0])(articles.filter(a=>a!==p&&a!==list[i+1]&&a!==list[i-1]))]:[articles.find(a=>a.id===['what-not-to-do','upgrade-loss','task-not-model'][i])])}<div class="share"><a href="/about/">Jackson Zheng ↗</a><button class="copy" hidden aria-live="polite">复制链接</button></div>
 <nav class="pager" aria-label="相邻内容">${adjacent(list[i-1],false)}${adjacent(list[i+1],true)}</nav>
 <script>const copy=document.querySelector('.copy');copy.hidden=false;copy.onclick=async()=>{try{await navigator.clipboard.writeText(location.href);copy.textContent='已复制 ✓';setTimeout(()=>copy.textContent='复制链接',2000)}catch{prompt('请复制链接',location.href)}}</script>`,p);
});
writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(p=>'<url><loc>'+host+p.route+'</loc></url>').join('\n')}</urlset>`);
writeFileSync('feed.xml',`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Jackson Zheng 的文章</title><link>${host}/articles/</link><description>${intro}</description>${articles.map(a=>`<item><title>${esc(a.title)}</title><link>${host+path(a)}</link><guid>${host+path(a)}</guid><pubDate>${new Date(a.date.replaceAll('.','-')+'T00:00:00Z').toUTCString()}</pubDate><description>${esc(a.intro)}</description></item>`).join('\n')}</channel></rss>`);
writeFileSync('robots.txt','User-agent: *\nAllow: /\nSitemap: '+host+'/sitemap.xml\n');
writeFileSync('search.json',JSON.stringify(index));
export {pages};
