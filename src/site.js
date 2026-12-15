const one=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
one('.tools').hidden=false;
const root=document.documentElement;
function theme(value){
 root.dataset.theme=value;
 one('#night').setAttribute('aria-pressed',value==='dark');
 try{localStorage.jzTheme=value}catch{}
}
theme(root.dataset.theme||'light');
one('#night').onclick=()=>theme(root.dataset.theme==='dark'?'light':'dark');

const finder=one('#finder'), input=one('#finder input'), results=one('.results');
let docs;
function search(){
 const terms=input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
 if(!docs)return;
 results.replaceChildren();
 const hits=docs.filter(d=>terms.every(t=>(d.name+d.plain).toLowerCase().includes(t)))
 .sort((a,b)=>Number(b.name.toLowerCase().includes(terms[0]))-Number(a.name.toLowerCase().includes(terms[0])));
 for(const d of hits){
 const a=document.createElement('a'),title=document.createElement('strong'),text=document.createElement('small');
 a.href=d.route;title.textContent=d.name;
 const pos=terms.length?d.plain.toLowerCase().indexOf(terms[0]):-1;
 text.textContent=pos>25?'…'+d.plain.slice(pos-18,pos+60)+'…':d.desc;
 a.append(title,text);results.append(a);
 }
 if(!hits.length)results.textContent='没有找到相关内容，换个关键词试试。';
}
async function openSearch(){
 finder.showModal();input.focus();input.select();
 if(!docs){
 results.textContent='正在载入…';
 try{docs=await (await fetch('/search.json')).json()}catch{results.textContent='暂时无法载入，请稍后重试。';return}
 }
 search();
}
one('#find').onclick=openSearch;
input.oninput=search;
input.onkeydown=e=>{
 if(e.key==="Escape"){e.preventDefault();finder.close();return}
 if(e.key==="Enter"&&!e.isComposing){e.preventDefault();results.querySelector('a')?.click()}
 if(e.key==='ArrowDown'){e.preventDefault();results.querySelector('a')?.focus()}
};
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
 e.preventDefault();if(finder.open)finder.close();else if(!one('dialog[open]'))openSearch()
 }
});
all('dialog').forEach(d=>d.onclick=e=>{if(e.target===d)d.close()});
if(one('.filters')){
 one('.filters').hidden=false;
 all('.filters button').forEach(b=>b.onclick=()=>{
 all('.filters button').forEach(c=>c.setAttribute('aria-pressed',c===b));
 all('.entry').forEach(a=>a.hidden=b.textContent!=='全部'&&a.dataset.topic!==b.textContent);
 one('.section-head small').textContent=all('.entry:not([hidden])').length+' 篇文章';
 });
}
if(one('article')){
 const line=document.createElement('div');line.className='progress';document.body.append(line);
 const update=()=>{const r=one('article').getBoundingClientRect();line.style.transform='scaleX('+Math.min(1,Math.max(0,(innerHeight-r.top)/r.height))+')'};
 addEventListener('scroll',update,{passive:true});new ResizeObserver(update).observe(one('article'));update();
 all('.prose img').forEach(img=>{
 img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','放大查看'+img.alt);
 img.onclick=()=>{one('#zoom img').src=img.src;one('#zoom img').alt=img.alt;one('#zoom').showModal()};
 img.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();img.click()}};
 });
}
const cat=one('#cats');cat.hidden=false;
let count=0;
cat.onclick=()=>one('#meow').textContent=['闹闹：喵。','福福：喵喵！','两只猫都在看你。',''][count++%4];
if(one('#draft')){
 const draft=one('#draft'),hint=one('#draft output'),initial=hint.textContent;
 draft.onsubmit=e=>{
 e.preventDefault();const s=one('#speech').value;
 hint.textContent=s.includes('单片机')&&!s.includes('单片鸡')?'草稿已确认（模拟） · '+s:'再检查一下“单片机”三个字。';
 };
 draft.onreset=draft.oninput=()=>hint.textContent=initial;
 const [watch,approve]=all('#review input');
 one('#review').onchange=()=>{
 approve.disabled=!watch.checked;if(approve.disabled)approve.checked=false;
 one('#review output').textContent=approve.checked?'授权完成 · 可以排期（模拟）':watch.checked?'审片完成 · 等待授权':'等待审片 · 尚未排期';
 };
 one('#weight').oninput=()=>{
 const [a,b]=all('#weight input').map(n=>n.valueAsNumber);
 one('#weight output').textContent=a>b&&b>0?'猫咪体重 '+(a-b).toFixed(2).replace(/0$/,'')+' kg':'请检查两个重量，人和猫的合计应更重。';
 };
}

const copyFeed=one('#copy-feed');
if(copyFeed && navigator.clipboard?.writeText){
 copyFeed.hidden=false;
 copyFeed.onclick=async()=>{
  const status=one('.subscribe [role=status]');
  try{
   await navigator.clipboard.writeText(one('.subscribe a').textContent);
   status.textContent='订阅地址已复制';
  }catch{
   status.textContent='请长按或选中上方地址复制。';
  }
 };
}
