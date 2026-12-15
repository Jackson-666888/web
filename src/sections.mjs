export const lab = `<section class="collection notebook">
<div class="section-head"><h1>实验室</h1><small>LAB / 03</small></div>
<noscript>启用 JavaScript 后就能操作下方实验。<style>.bench{display:none}.experiment{grid-template-columns:1fr}</style></noscript><p class="opening">在这里试试三个产品里的小设计。</p>
<section class="experiment"><div><small>01 / CARDPUTER</small><h2>听错一个字，怎么办？</h2>
<p>遥控器曾把“单片机”听错。于是我让转写结果先停在草稿里，等人按下 Enter。试着修正这条示例。</p><a href="/projects/cardputer-adv/">看真机验证 ↗</a></div>
<form class="bench" id="draft"><label for="speech">模拟转写 · 请把“单片鸡”改成“单片机”</label>
<input id="speech" required maxlength="80" value="帮我查一下单片鸡的型号"><button>确认草稿 ↵</button> <button type="reset">重来</button><output>仅在本页模拟，不会发送消息。</output></form></section>
<section class="experiment"><div><small>02 / REELOPS</small><h2>剪完了，就能发吗？</h2>
<p>在影流里，剪辑和发布是两个独立的决定。即使 AI 已经生成成片，也需要人看过、授权，再安排发布时间。</p><a href="/projects/video-clip-sop/">看影流工作流 ↗</a></div>
<div class="bench" id="review"><small>模拟工作台 / 访谈片段 01</small>
<label><input type="checkbox"> 我已看过成片</label><label><input type="checkbox" disabled> 我同意定时发布</label>
<output>等待审片 · 尚未排期</output></div></section>
<section class="experiment"><div><small>03 / PET DIARY</small><h2>抱着猫，也能称体重</h2><p>猫很少肯在秤上安静地站几秒。抱着它称一次，再自己称一次，就能记下它的体重。</p><a href="/projects/pet-diary/">看宠物日记 ↗</a></div>
<div class="bench" id="weight"><small>试算 · 单位 kg</small><div class="pair"><label>人和猫<input type="number" value="64.3" step="0.1" min="0"></label><label>人<input type="number" value="60" step="0.1" min="0"></label></div><output>猫咪体重 4.3 kg</output></div></section>
</section>`;
export const now = `<section class="collection notebook"><div class="section-head"><h1>近况</h1><small>NOW / 2026.12</small></div>
<p class="opening">最近的动手记录和一篇文章。</p>
<a class="note" href="/lab/"><time>2026.12.14</time><div><h2>把产品里的小设计搬到网页上 ↗</h2><p>这次改个人网站，我加了一个实验室。你可以亲手改一条语音草稿，或者看看剪完的视频为什么还不能发布。</p></div></a>
<a class="note" href="/projects/cardputer-adv/"><time>2026.11.28</time><div><h2>拔掉 USB，用卡片电脑给 Mac 派活 ↗</h2><p>用电池供电，按住按键说话，在设备上确认发送，再翻页看回复。这个流程已经在真机上跑通了。</p></div></a>
<a class="note" href="/articles/one-role-first/"><time>2026.11.13</time><div><h2>公司上了 AI，你的活为什么没少？ ↗</h2><p>我写了篇文章，聊聊从一个岗位、一项任务开始，怎么重新拆解工作。</p></div></a></section>`;
export const searchBox=`<dialog id="finder" aria-label="站内搜索"><form method="dialog"><input type="search" placeholder="搜索项目、文章和实验…" aria-label="搜索关键词" autofocus><button>关闭</button></form><div class="results"></div></dialog>
<dialog id="zoom" aria-label="图片预览"><form method="dialog"><button>关闭</button></form><img alt=""></dialog>`;
export const groups={
 '工作与组织':['one-role-first','ai-resistance-map','good-enough-trap','fix-process-first'],
 'AI 与协作':['task-not-model','what-not-to-do','granularity','top-layer-rules','learning-curve'],
 '产品与商业':['moat-beyond-code','business-model','upgrade-loss','toc-vs-tob']
};
export function topic(a){return Object.keys(groups).find(k=>groups[k].includes(a.id))||'其他'}
export function prose(a){
 const links=[];
 const html=a.html.replace(/<h2([^>]*)>(.*?)<\/h2>/g,(_,attrs,label)=>{
 const id='part-'+(links.length+1);
 links.push(`<a href="#${id}">${label.replace(/<[^>]+>/g,'')}</a>`);
 return `<h2${attrs} id="${id}">${label}</h2>`;
 });
 return `<details class="toc"><summary>本文目录 · ${links.length} 节</summary>${links.join('')}</details>`+html;
}
