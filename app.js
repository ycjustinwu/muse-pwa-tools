'use strict';
const $=s=>document.querySelector(s),app=$('#app'),title=$('#title'),back=$('#back');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){localStorage.setItem(k,JSON.stringify(v))}};
const money=(n,c='HK$')=>c+Number(n||0).toLocaleString('en-HK',{minimumFractionDigits:2,maximumFractionDigits:2});
const maps=q=>`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
function backup(key,label){return `<div class="panel"><h3>備份</h3><button onclick="exportData('${key}','${label}')">匯出備份</button><label>匯入備份<input type="file" accept=".json" onchange="importData(event,'${key}')"></label></div>`}
window.exportData=(key,label)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(store.get(key,null),null,2)],{type:'application/json'}));a.download=label+'-backup.json';a.click()};
window.importData=(e,key)=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{store.set(key,JSON.parse(t));location.reload()}).catch(()=>alert('檔案格式不正確'))};
const tools=[
['asia-miles','✈️','Asia Miles 換票搜尋','seats.aero 免費版查詢連結'],
['hk-position','🇭🇰','港股倉位計算','連每手股數'],
['fx','💱','匯率換算','即時匯率'],
['lcsd','🏊','康文署興趣班搜尋','SmartPLAY 課程'],
['lunch','🍱','Lunch','同事預付扣餐'],
['travel','🧳','旅行記帳','分帳及匯出'],
['travel-share','🎒','旅行記帳（分享版）','空白分享版'],
['us-position','🇺🇸','美股倉位計算','R 風險計股數'],
['weather','🌦️','天氣預報','天文台及 Open-Meteo'],
['transport','🚌','香港交通','巴士港鐵到站'],
['traffic','🚨','香港突發交通','運輸署事故'],
['dictionary','📖','英漢字典','英文查義及收藏'],
['food','🍜','周圍輕鬆食','附近餐廳及喜愛分店']];
function home(){title.textContent='Justin 小工具';back.hidden=true;app.innerHTML=`<div class="grid">${tools.map(t=>`<a class="card" href="#/${t[0]}"><div class="emoji">${t[1]}</div><b>${t[2]}</b><p>${t[3]}</p></a>`).join('')}</div><div class="panel"><h3>全部資料備份</h3><button onclick="exportAll()">匯出全部</button><label>匯入全部<input type="file" accept=".json" onchange="importAll(event)"></label></div>`}
window.exportAll=()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k)}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,2)],{type:'application/json'}));a.download='justin-tools-backup.json';a.click()};
window.importAll=e=>{e.target.files[0].text().then(t=>{const o=JSON.parse(t);Object.entries(o).forEach(([k,v])=>localStorage.setItem(k,v));location.reload()})};
function page(name,html){title.textContent=name;back.hidden=false;app.innerHTML=html;window.scrollTo(0,0)}
back.onclick=()=>location.hash='#/';
/* Asia Miles */
function asiaMiles(){const watch=store.get('miles-watch',[]);page('Asia Miles 換票搜尋',`<div class="panel"><p class="muted">使用 seats.aero 免費版（約未來60日）；結果為快取資料，兌換前須在國泰核實。</p><div class="row"><div><label>出發</label><input id="o" value="HKG"></div><div><label>目的地機場碼</label><input id="d" placeholder="NGO / KIX / NRT"></div></div><label>日期</label><input id="dt" type="date"><button id="go">開啟免費查詢</button><button class="secondary" id="add">加入關注</button><div id="w">${watch.map((x,i)=>`<div class="item">${esc(x)} <button class="secondary" onclick="delWatch(${i})">刪除</button></div>`).join('')}</div></div><div class="panel"><h3>2026-12-16 快照（已過時，僅供參考）</h3><p>2027年1月 HKG 出發：名古屋選擇最多，經濟直航13,000里、商務直航33,000里；大阪、東京亦有位。請重新查詢。</p></div>${backup('miles-watch','asia-miles')}`);
$('#dt').value=new Date(Date.now()+30*864e5).toISOString().slice(0,10);
const url=()=>`https://seats.aero/search?min_seats=1&applicable_cabin=any&additional_days=true&additional_days_num=7&date=${$('#dt').value}&origins=${encodeURIComponent($('#o').value.toUpperCase())}&destinations=${encodeURIComponent($('#d').value.toUpperCase())}`;
$('#go').onclick=()=>{if(!$('#d').value)return alert('請輸入目的地');open(url(),'_blank')};
$('#add').onclick=()=>{watch.push(`${$('#o').value.toUpperCase()}→${$('#d').value.toUpperCase()} ${$('#dt').value}`);store.set('miles-watch',watch);asiaMiles()}}
window.delWatch=i=>{const w=store.get('miles-watch',[]);w.splice(i,1);store.set('miles-watch',w);asiaMiles()};
/* Position */
function position(hk){page(hk?'港股倉位計算':'美股倉位計算',`<div class="panel"><label>${hk?'股票代號（可選）':'Ticker（可選）'}</label><input id="tk"><div class="row"><div><label>入場價</label><input id="entry" type="number" step="any"></div><div><label>止蝕價</label><input id="stop" type="number" step="any"></div></div><div class="row"><div><label>風險 R（${hk?'HK$':'US$'}）</label><input id="r" type="number" step="any"></div><div><label>或資金及 R%</label><input id="cap" type="number" placeholder="資金"><input id="rp" type="number" placeholder="R %" style="margin-top:6px"></div></div>${hk?'<label>每手股數</label><input id="lot" type="number" value="100">':''}<button id="calc">計算</button><div id="out" class="result"></div><p class="muted">股價請手動輸入核實；此工具不作投資決定。</p></div>`);
$('#calc').onclick=()=>{const e=+$('#entry').value,s=+$('#stop').value;let r=+$('#r').value;if(!r&&$('#cap').value)r=$('#cap').value*$('#rp').value/100;if(!(e>s&&r>0))return $('#out').textContent='請檢查入場價、止蝕價及 R（止蝕須低於入場）。';let sh=Math.floor(r/(e-s));let extra='';if(hk){const lot=+$('#lot').value||1,lots=Math.floor(sh/lot);sh=lots*lot;extra=`\n手數：${lots} 手（每手 ${lot} 股）${lots?'':'\n不足一手；一手風險 '+money(lot*(e-s))}`}$('#out').innerHTML=`<p class="big">${sh.toLocaleString()} 股</p>倉位金額：${money(sh*e,hk?'HK$':'US$')}<br>每股風險：${(e-s).toFixed(4)}<br>實際總風險：${money(sh*(e-s),hk?'HK$':'US$')}${esc(extra)}<br>1R / 2R / 3R 目標：${(e+(e-s)).toFixed(2)} / ${(e+2*(e-s)).toFixed(2)} / ${(e+3*(e-s)).toFixed(2)}`}}
/* FX */
async function fx(){const cur=['HKD','JPY','CNY','TWD','USD','EUR','GBP','KRW','THB','AUD','CAD','SGD'];page('匯率換算',`<div class="panel"><div class="row"><div><label>金額</label><input id="amt" type="number" value="10000"></div><div><label>由</label><select id="from">${cur.map(c=>`<option ${c=='JPY'?'selected':''}>${c}</option>`).join('')}</select></div><div><label>至</label><select id="to">${cur.map(c=>`<option ${c=='HKD'?'selected':''}>${c}</option>`).join('')}</select></div></div><button id="swap" class="secondary">⇄ 互換</button><div id="out" class="big">載入匯率…</div><p id="note" class="muted"></p></div>`);
let rates=store.get('fx-rates',null);
try{const r=await fetch('https://api.frankfurter.app/latest?from=HKD');const j=await r.json();rates={...j.rates,HKD:1};store.set('fx-rates',rates);$('#note').textContent='Frankfurter 匯率 '+j.date}catch{$('#note').textContent=rates?'離線：使用上次匯率':'無法取得匯率，請檢查網絡'}
const calc=()=>{if(!rates)return;const v=$('#amt').value*rates[$('#to').value]/rates[$('#from').value];$('#out').textContent=`${$('#to').value} ${v.toLocaleString(undefined,{maximumFractionDigits:2})}`};
['amt','from','to'].forEach(id=>$('#'+id).oninput=calc);$('#swap').onclick=()=>{[$('#from').value,$('#to').value]=[$('#to').value,$('#from').value];calc()};calc()}
/* LCSD */
function lcsd(){page('康文署興趣班搜尋',`<div class="panel"><p class="muted">搜尋康文署社區康樂體育活動；報名及付款在 SmartPLAY 完成。</p><label>關鍵字</label><input id="q" placeholder="獨木舟 / 游泳 / 帆船"><div class="chips"><button data-q="獨木舟">獨木舟</button><button data-q="游泳">游泳</button><button data-q="帆船">帆船</button><button data-q="羽毛球">羽毛球</button></div><label>年齡</label><input id="age" type="number" placeholder="9 或 12"><button id="go">在 SmartPLAY 搜尋</button><div id="out"></div></div>`);
const go=()=>{const q=$('#q').value;$('#out').innerHTML=`<p><a target="_blank" href="https://www.smartplay.lcsd.gov.hk/programme/search?keyword=${encodeURIComponent(q)}&lang=tc">開啟 SmartPLAY「${esc(q)}」搜尋 ↗</a></p><p class="muted">註：靜態 PWA 受跨來源限制，未能直接讀取康文署每日 JSON 全表；連結會帶關鍵字到官方搜尋。</p>`};
$('#go').onclick=go;document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{$('#q').value=b.dataset.q;go()})}
/* Lunch */
function lunch(){let d=store.get('lunch',{people:[],tx:[]});const bal=id=>d.tx.filter(t=>t.pid==id).reduce((s,t)=>s+t.amount,0);
page('Lunch',`<div class="panel"><div class="muted">同事預付總餘額</div><div class="big">${money(d.people.reduce((s,p)=>s+bal(p.id),0))}</div>
${d.people.map(p=>`<div class="item"><b>${esc(p.name)}</b> <span class="${bal(p.id)<100?'low':''}">${money(bal(p.id))}${bal(p.id)<100?'（餘額偏低）':''}</span><br><button class="secondary" onclick="lunchTop('${p.id}')">充值</button><button class="secondary" onclick="lunchDel('${p.id}')">刪除</button></div>`).join('')||'<p>未有同事。</p>'}
<h3>新增同事</h3><div class="row"><input id="name" placeholder="名字"><input id="init" type="number" value="500"></div><button id="add">新增（起初餘額）</button></div>
<div class="panel"><h3>記一餐</h3><label>餐廳／備註</label><input id="note"><label>全部同價（HK$）</label><input id="same" type="number" placeholder="例如 58"><div id="checks">${d.people.map(p=>`<label><input type="checkbox" class="who" value="${p.id}" checked style="width:auto"> ${esc(p.name)} <input type="number" class="amt" data-id="${p.id}" placeholder="個別價（可選）" style="width:130px;display:inline"></label>`).join('')}</div><button id="meal">確認扣餐費</button><button class="secondary" id="copy">複製結餘訊息</button></div>
<div class="panel"><h3>記錄</h3>${[...d.tx].reverse().slice(0,100).map(t=>`<div class="item">${esc(t.date)} ${esc(d.people.find(p=>p.id==t.pid)?.name||'')} ${esc(t.note)} <b>${money(t.amount)}</b></div>`).join('')}</div>${backup('lunch','lunch')}`);
$('#add').onclick=()=>{if(!$('#name').value)return;const id=Date.now()+'';d.people.push({id,name:$('#name').value});d.tx.push({pid:id,amount:+$('#init').value||0,note:'起初餘額',date:new Date().toISOString().slice(0,10)});store.set('lunch',d);lunch()};
$('#meal').onclick=()=>{const same=+$('#same').value;document.querySelectorAll('.who:checked').forEach(c=>{const ind=+document.querySelector(`.amt[data-id="${c.value}"]`).value;const a=ind||same;if(a>0)d.tx.push({pid:c.value,amount:-a,note:$('#note').value||'午餐',date:new Date().toISOString().slice(0,10)})});store.set('lunch',d);lunch()};
$('#copy').onclick=()=>navigator.clipboard.writeText(d.people.map(p=>`${p.name}：${money(bal(p.id))}`).join('\n')).then(()=>alert('已複製'))}
window.lunchTop=id=>{const a=+prompt('充值金額','500');if(!(a>0))return;const d=store.get('lunch',{people:[],tx:[]});d.tx.push({pid:id,amount:a,note:'充值',date:new Date().toISOString().slice(0,10)});store.set('lunch',d);lunch()};
window.lunchDel=id=>{if(!confirm('刪除此同事及記錄？'))return;const d=store.get('lunch',{people:[],tx:[]});d.people=d.people.filter(p=>p.id!=id);d.tx=d.tx.filter(t=>t.pid!=id);store.set('lunch',d);lunch()};
/* Travel */
function travel(share){const key=share?'travel-share':'travel';let d=store.get(key,{trips:[],exp:[]});const rates={JPY:.05,CNY:1.08,TWD:.24,USD:7.8,EUR:8.4,GBP:9.9,KRW:.0056,THB:.22,HKD:1};
page(share?'旅行記帳（分享版）':'旅行記帳',`<div class="panel"><h3>旅行</h3><div class="row"><input id="trip" placeholder="旅行名稱"><button id="addTrip">新增</button></div><div>${d.trips.map(t=>esc(t)).join('、')}</div>
<h3>新增支出</h3><label>相片收據（只預覽，不保存；金額請核對手入）</label><input type="file" accept="image/*" id="photo"><img id="prev" style="max-width:100%;border-radius:10px">
<div class="row"><div><label>日期</label><input id="date" type="date"></div><div><label>項目／商戶</label><input id="item"></div></div>
<div class="row"><div><label>金額</label><input id="amt" type="number" step="any"></div><div><label>貨幣</label><select id="cur">${Object.keys(rates).map(c=>`<option>${c}</option>`).join('')}</select></div><div><label>匯率（每單位兌HK$）</label><input id="rate" type="number" step="any"></div></div>
<div class="row"><div><label>分類</label><select id="cat"><option>餐飲</option><option>交通</option><option>住宿</option><option>購物</option><option>門票／活動</option><option>其他</option></select></div><div><label>付款人</label><input id="payer" placeholder="${share?'付款人 A':'名字'}"></div></div>
<label><input type="checkbox" id="nosplit" style="width:auto"> 唔使分帳</label><br><button id="add">儲存支出</button></div>
<div class="panel"><h3>總計 ${money(d.exp.reduce((s,e)=>s+e.hkd,0))}</h3>${[...d.exp].reverse().map((e,i)=>`<div class="item">${esc(e.date)} ${esc(e.item)}（${esc(e.cat)}） ${e.cur} ${e.amt} = ${money(e.hkd)} · ${esc(e.payer)}${e.nosplit?' · 唔使分帳':''} <button class="secondary" onclick="delExp('${key}',${d.exp.length-1-i},${share})">刪除</button></div>`).join('')}
<button id="csv">匯出 Excel（CSV）</button></div>${backup(key,key)}`);
$('#date').value=new Date().toISOString().slice(0,10);const setRate=()=>$('#rate').value=rates[$('#cur').value];$('#cur').onchange=setRate;setRate();
$('#photo').onchange=e=>{if(e.target.files[0])$('#prev').src=URL.createObjectURL(e.target.files[0])};
$('#addTrip').onclick=()=>{if($('#trip').value){d.trips.push($('#trip').value);store.set(key,d);travel(share)}};
$('#add').onclick=()=>{const amt=+$('#amt').value;if(!amt||!$('#item').value)return alert('請填項目及金額');d.exp.push({date:$('#date').value,item:$('#item').value,amt,cur:$('#cur').value,hkd:amt*(+$('#rate').value||rates[$('#cur').value]),cat:$('#cat').value,payer:$('#payer').value,nosplit:$('#nosplit').checked});store.set(key,d);travel(share)};
$('#csv').onclick=()=>{const csv='日期,項目,分類,金額,貨幣,港幣,付款人,唔使分帳\n'+d.exp.map(e=>[e.date,e.item,e.cat,e.amt,e.cur,e.hkd.toFixed(2),e.payer,e.nosplit?'是':''].map(x=>`"${String(x).replace(/"/g,'""')}"`).join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download=key+'.csv';a.click()}}
window.delExp=(key,i,share)=>{const d=store.get(key,{trips:[],exp:[]});d.exp.splice(i,1);store.set(key,d);travel(share)};
/* Weather */
async function weather(){page('天氣預報',`<div class="panel"><h3>香港天文台</h3><div id="hk">載入中…</div></div><div class="panel"><h3>其他城市（Open-Meteo）</h3><div class="row"><input id="city" placeholder="Fukuoka"><button id="go">查詢</button></div><div id="out"></div></div>`);
try{const j=await(await fetch('https://data.weather.gov.hk/weatherAPI/opendata/weather.php?dataType=rhrread&lang=tc')).json();const t=j.temperature.data.find(x=>x.place=='香港天文台')||j.temperature.data[0];$('#hk').innerHTML=`<p class="big">${t.value}°C</p>${esc(t.place)} · 濕度 ${j.humidity.data[0].value}%<br><span class="muted">更新 ${esc(j.updateTime)}</span>`}catch{$('#hk').textContent='無法取得天文台資料（可能離線）。'}
$('#go').onclick=async()=>{try{const g=await(await fetch('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent($('#city').value))).json();const p=g.results[0];const w=await(await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,relative_humidity_2m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`)).json();$('#out').innerHTML=`<p class="big">${w.current.temperature_2m}°C</p>${esc(p.name)} 濕度 ${w.current.relative_humidity_2m}%<br>今日 ${w.daily.temperature_2m_min[0]}–${w.daily.temperature_2m_max[0]}°C，降雨機率 ${w.daily.precipitation_probability_max[0]}%`}catch{$('#out').textContent='找不到城市或網絡失敗。'}}}
/* Transport */
function transport(){const fav=store.get('transport-fav',[]);page('香港交通',`<div class="panel"><h3>港鐵到站</h3><div class="row"><input id="line" placeholder="路線碼 TWL/KTL/ISL" value="TWL"><input id="sta" placeholder="站碼 CEN/MOK/KOB" value="MOK"></div><button id="mtr">查詢港鐵</button><div id="mout"></div></div>
<div class="panel"><h3>巴士路線</h3><div class="row"><select id="co"><option value="kmb">九巴</option><option value="ctb">城巴</option></select><input id="route" placeholder="路線，例如 1A / 118"></div><button id="bus">查詢路線及車站</button><div id="bout"></div><p class="muted">到站時間以運輸署／巴士公司即時資料為準；如 API 暫時不可用，可用 Google 地圖連結查看。</p></div>${backup('transport-fav','transport')}`);
$('#mtr').onclick=async()=>{try{const j=await(await fetch(`https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php?line=${$('#line').value.toUpperCase()}&sta=${$('#sta').value.toUpperCase()}`)).json();const d=Object.values(j.data)[0];const fmt=a=>(a||[]).map(x=>`${x.dest} ${x.time}（${x.ttnt}分鐘）`).join('<br>')||'無資料';$('#mout').innerHTML=`<p><b>上行</b><br>${fmt(d.UP)}</p><p><b>下行</b><br>${fmt(d.DOWN)}</p>`}catch{$('#mout').textContent='查詢失敗，請核對路線／站碼。'}};
$('#bus').onclick=async()=>{const r=$('#route').value.toUpperCase();try{let stops;if($('#co').value=='kmb'){const j=await(await fetch(`https://data.etabus.gov.hk/v1/transport/kmb/route-stop/${r}/outbound/1`)).json();stops=j.data}else{const j=await(await fetch(`https://rt.data.gov.hk/v2/transport/citybus/route-stop/CTB/${r}/outbound`)).json();stops=j.data}$('#bout').innerHTML=stops.slice(0,30).map((s,i)=>`<div class="item">站 ${i+1}：${esc(s.stop)} <a target="_blank" href="${maps('巴士站 '+s.stop+' '+r)}">地圖</a></div>`).join('')||'無資料'}catch{$('#bout').innerHTML=`查詢失敗。<a target="_blank" href="${maps(r+' 巴士路線 香港')}">在 Google 地圖查看</a>`}}}
/* Traffic */
async function traffic(){page('香港突發交通',`<div class="panel"><button id="re">重新整理</button><div id="out">載入運輸署資料…</div></div>`);
const load=async()=>{try{const t=await(await fetch('https://resource.data.one.gov.hk/td/tc/specialtrafficnews.xml')).text();const x=new DOMParser().parseFromString(t,'text/xml');const msgs=[...x.querySelectorAll('message')];$('#out').innerHTML=msgs.length?msgs.map(m=>{const txt=m.querySelector('ChinText')?.textContent||m.querySelector('ChinShort')?.textContent||'';return `<div class="item">${esc(txt)}<br><span class="muted">${esc(m.querySelector('ReferenceDate')?.textContent||'')}</span> <a target="_blank" href="${maps(txt.slice(0,40)+' 香港')}">地圖</a></div>`}).join(''):'現時無特別交通消息。'}catch{$('#out').textContent='無法取得運輸署資料（可能離線或跨來源限制）。'}};$('#re').onclick=load;load()}
/* Dictionary */
function dictionary(){let fav=store.get('dict-fav',[]);page('英漢字典',`<div class="panel"><div class="row"><input id="w" placeholder="English word"><button id="go">查詢</button></div><div id="out"></div><h3>收藏</h3><div>${fav.map(esc).join('、')}</div></div>${backup('dict-fav','dictionary')}`);
$('#go').onclick=async()=>{const w=$('#w').value.trim();try{const j=await(await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(w))).json();const e=j[0];$('#out').innerHTML=`<p class="big">${esc(e.word)}</p><p>${esc(e.phonetic||'')}</p>${e.meanings.map(m=>`<p><b>${esc(m.partOfSpeech)}</b><br>${m.definitions.slice(0,3).map(d=>esc(d.definition)).join('<br>')}</p>`).join('')}<button id="fav">收藏</button> <a target="_blank" href="https://dictionary.cambridge.org/dictionary/english-chinese-traditional/${encodeURIComponent(w)}">劍橋英漢詞典 ↗</a>`;$('#fav').onclick=()=>{if(!fav.includes(w)){fav.push(w);store.set('dict-fav',fav);dictionary()}}}catch{$('#out').innerHTML=`找不到或離線。<a target="_blank" href="https://dictionary.cambridge.org/dictionary/english-chinese-traditional/${encodeURIComponent(w)}">在劍橋詞典查看</a>`}}}
/* Food */
function food(){let fav=store.get('food-fav',[]);page('周圍輕鬆食',`<div class="panel"><p class="muted">即場搵附近餐廳，大人小朋友都得；評分請㩒 Google 地圖查看。</p><div class="row"><input id="area" placeholder="地區／商場，例如 九龍灣"><select id="kind"><option>餐廳</option><option>茶餐廳</option><option>粉麵</option><option>壽司</option><option>快餐</option></select></div><button id="search">搜尋</button><button class="secondary" id="near">用我位置</button><button class="secondary" id="random">求其揀一間</button><div id="out"></div></div>
<div class="panel"><h3>喜愛餐廳／搵分店</h3><div class="row"><input id="brand" placeholder="品牌名稱"><button id="addFav">加入喜愛</button></div>${fav.map((f,i)=>`<div class="item"><b>${esc(f)}</b> <a target="_blank" href="${maps(f+' 香港 分店')}">搵分店（地圖）</a> <button class="secondary" onclick="delFoodFav(${i})">刪除</button></div>`).join('')}</div>${backup('food-fav','food-favourites')}`);
const show=q=>{$('#out').innerHTML=`<p><a target="_blank" href="${maps(q)}">在 Google 地圖查看「${esc(q)}」評分及位置 ↗</a></p>`};
$('#search').onclick=()=>show(`${$('#area').value} ${$('#kind').value}`);
$('#random').onclick=()=>show(`${$('#area').value||'附近'} ${['茶餐廳','粉麵','日本菜','西餐','快餐'][Math.floor(Math.random()*5)]}`);
$('#near').onclick=()=>navigator.geolocation?.getCurrentPosition(p=>show(`${$('#kind').value} near ${p.coords.latitude},${p.coords.longitude}`),()=>alert('未能取得位置'));
$('#addFav').onclick=()=>{if($('#brand').value){fav.push($('#brand').value);store.set('food-fav',fav);food()}}}
window.delFoodFav=i=>{const f=store.get('food-fav',[]);f.splice(i,1);store.set('food-fav',f);food()};
const routes={'':home,'asia-miles':asiaMiles,'hk-position':()=>position(true),'fx':fx,'lcsd':lcsd,'lunch':lunch,'travel':()=>travel(false),'travel-share':()=>travel(true),'us-position':()=>position(false),'weather':weather,'transport':transport,'traffic':traffic,'dictionary':dictionary,'food':food};
function route(){const k=location.hash.replace('#/','');(routes[k]||home)()}
addEventListener('hashchange',route);route();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
let deferred;addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('#install').hidden=false});
$('#install').onclick=()=>deferred?.prompt();
