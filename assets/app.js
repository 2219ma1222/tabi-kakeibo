/* 為替レートの取得先。Vercelのサーバーレス関数(api/rates.js)を経由します */
var RATES_URL='/api/rates';
var CUR={EUR:['ユーロ','€',2,180],USD:['米ドル','$',2,155],KRW:['韓国ウォン','₩',0,.11],TWD:['台湾ドル','NT$',0,4.8],GBP:['英ポンド','£',2,200],CHF:['スイスフラン','CHF ',2,175],TRY:['トルコリラ','₺',2,4.5],THB:['タイバーツ','฿',2,4.4],VND:['ベトナムドン','₫',0,.0062],AUD:['豪ドル','A$',2,100]};
var K='tw1',S={trips:[],exp:[],rates:{}},V={p:'home',t:null};
try{var j=JSON.parse(localStorage.getItem(K));if(j)S=j}catch(e){}
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
function $(s){return document.querySelector(s)}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function fx(c,a){var m=CUR[c];return m[1]+Number(a).toLocaleString('en-US',{minimumFractionDigits:m[2],maximumFractionDigits:m[2]})}
function yn(n){return Math.round(n).toLocaleString('en-US')}
function yen(n){return '約'+yn(n)+'円'}
function rate(c){var r=S.rates[c];return r&&r.rate?r.rate:''}
function rinfo(c){var r=S.rates[c];if(!r||!r.rate)return '未取得';if(r.manual)return '手動設定';return r.at?'取得 '+new Date(r.at).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'取得済み'}
function fetchRates(){
  if(V.fs&&V.fs.s==='loading')return Promise.resolve(false);
  V.fs={s:'loading'};paintFs();
  var ac=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(ac)ac.abort()},10000);
  return fetch(RATES_URL,ac?{signal:ac.signal}:{}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
    if(d.result!=='success'||!d.rates)throw 0;
    Object.keys(CUR).forEach(function(c){var r=S.rates[c]||{};if(!r.manual&&d.rates[c]>0){r.rate=1/d.rates[c];r.at=Date.now();S.rates[c]=r}});
    save();V.fs={s:'ok',at:Date.now()};V.last=Date.now();return true}).catch(function(){V.fs={s:'fail'};return false}).then(function(ok){clearTimeout(tm);refreshRates();return ok});
}
function paintFs(){
  var fn=$('#fn'),fb=$('#fb'),f=V.fs||{};if(!fn||!fb)return;
  fn.textContent=f.s==='loading'?'取得中…':f.s==='ok'?'最新レートを取得しました('+new Date(f.at).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+')':f.s==='fail'?'取得できませんでした。最後に取得したレートまたは手動設定を使用しています。':'';
  fb.textContent=f.s==='loading'?'取得中…':'最新レートを取得';fb.disabled=f.s==='loading';
}
function refreshRates(){
  paintFs();
  if(!$('#rl'))return;
  Object.keys(CUR).forEach(function(c){var i=$('#ri-'+c);if(i&&document.activeElement===i)return;rowFill(c)});
}
function tripExp(id){return S.exp.filter(function(e){return e.tripId===id})}
function sums(list){var m={},y=0;list.forEach(function(e){m[e.cur]=(m[e.cur]||0)+e.amt;y+=e.jpy});return{m:m,y:y}}
function md(d){var a=d.split('-');return +a[1]+'/'+(+a[2])}
function fd(d){if(!d)return '';var a=d.split('-');return a[0]+'/'+(+a[1])+'/'+(+a[2])}
var IC={
 x:'<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
 menu:'<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>',
 trash:'<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
 back:'<polyline points="15 18 9 12 15 6"/>',
 plus:'<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>'};
function ic(n){return '<svg viewBox="0 0 24 24">'+IC[n]+'</svg>'}

function render(){
  var a=$('#app'),h='';
  if(V.p==='home'){
    h='<div class="hdr"><span></span><button class="ib" onclick="rates()" aria-label="為替レート">'+ic('gear')+'</button></div><h1>Account book</h1><div class="stack">';
    if(!S.trips.length)h+='<p class="empty">旅行がありません。下のボタンから追加してください。</p>';
    S.trips.slice().sort(function(a,b){return(b.start||'').localeCompare(a.start||'')}).forEach(function(t){
      var s=sums(tripExp(t.id));
      h+='<div class="sw"><button class="swd" onclick="swDel(\''+t.id+'\')" aria-label="削除" tabindex="-1">'+ic('trash')+'<span>削除</span></button><div class="card trip" onclick="openTrip(\''+t.id+'\')"><div class="tl"><p>'+E(t.name)+'</p><p class="s">'+fd(t.start)+(t.end?'-'+fd(t.end):'')+'・'+t.base+'</p></div><p class="amt">'+yen(s.y)+'</p></div></div>'});
    h+='</div><p class="dtl"><button class="tx" onclick="dataSheet()">データのバックアップ・復元</button></p><button class="fab" onclick="tripForm()" aria-label="旅行を追加">'+ic('plus')+'</button>';
  }else{
    var t=S.trips.find(function(x){return x.id===V.t});
    if(!t){V.p='home';return render()}
    var L=tripExp(t.id),s=sums(L);
    h='<div class="hdr"><button class="ib" onclick="V.p=\'home\';render()" aria-label="戻る">'+ic('back')+'</button><button class="ib" onclick="tripForm(\''+t.id+'\')" aria-label="旅行の設定">'+ic('menu')+'</button></div><h1>'+E(t.name)+'</h1><div class="stack">';
    h+='<div class="total"><p class="l">旅行全体の合計・'+L.length+'件</p><div class="big"><b>'+yn(s.y)+'</b><span>円</span></div>';
    Object.keys(s.m).forEach(function(c){h+='<div class="cr"><span>'+c+'合計</span><b>'+fx(c,s.m[c])+'</b></div>'});
    h+='</div>';
    var days={};L.forEach(function(e){(days[e.date]=days[e.date]||[]).push(e)});
    Object.keys(days).sort().reverse().forEach(function(d){
      var ds=sums(days[d]);
      h+='<div><p class="gl">'+md(d)+'　'+yen(ds.y)+'</p><div class="card list">';
      days[d].forEach(function(e){h+='<div class="it" onclick="expForm(\''+e.id+'\')"><p class="t">'+E(e.title||'(無題)')+'</p><p class="r"><b>'+fx(e.cur,e.amt)+'</b><span class="s">'+yen(e.jpy)+'</span></p></div>'});
      h+='</div></div>'});
    h+='</div><button class="fab" onclick="expForm()" aria-label="支出を追加">'+ic('plus')+'</button>';
  }
  a.innerHTML=h;
}
function openTrip(id){V.p='trip';V.t=id;render();scrollTo(0,0)}
function closeSheet(){$('#sh').innerHTML=''}
function sheet(title,body,foot){$('#sh').innerHTML='<div class="ov" onclick="if(event.target===this)closeSheet()"><div class="pn"><div class="sh"><h2>'+title+'</h2><button class="ib x" onclick="closeSheet()" aria-label="閉じる">'+ic('x')+'</button></div>'+body+'<div class="ft">'+foot+'</div></div></div>'}
function ask(msg,label,fn){window._ok=fn;$('#dl').innerHTML='<div class="ov dl"><div class="box"><p>'+msg+'</p><div class="g2"><button class="btn" onclick="$(\'#dl\').innerHTML=\'\'">キャンセル</button><button class="btn k" onclick="$(\'#dl\').innerHTML=\'\';_ok()">'+label+'</button></div></div></div>'}
function err(m,id){$('#msg').textContent=m;if(id)$(id).focus()}

function tripForm(id){
  var t=id?S.trips.find(function(x){return x.id===id}):{name:'',start:today(),end:today(),base:'EUR'};
  var o=Object.keys(CUR).map(function(c){return'<option '+(c===t.base?'selected':'')+'>'+c+'</option>'}).join('');
  sheet(id?'旅行の編集':'旅行の追加',
   '<div class="fl"><label>旅行名</label><input id="tn" value="'+E(t.name)+'" placeholder="2026/12 ニース旅行"></div><div class="g2 fl"><div><label style="display:block;font-size:12px;color:var(--mid);margin-bottom:8px">開始日</label><input id="ts" type="date" value="'+t.start+'"></div><div><label style="display:block;font-size:12px;color:var(--mid);margin-bottom:8px">終了日</label><input id="te" type="date" value="'+t.end+'"></div></div><div class="fl"><label>基本通貨</label><select id="tb">'+o+'</select></div><p class="msg" id="msg"></p>',
   '<button class="btn" onclick="saveTrip(\''+(id||'')+'\')">保存</button>'+(id?'<button class="btn w" onclick="delTrip(\''+id+'\')">この旅行を削除</button>':''));
}
function saveTrip(id){
  var n=$('#tn').value.trim();if(!n){err('旅行名を入力してください','#tn');return}
  var v={name:n,start:$('#ts').value,end:$('#te').value,base:$('#tb').value};
  if(id){Object.assign(S.trips.find(function(x){return x.id===id}),v)}else{v.id=uid();S.trips.push(v)}
  save();closeSheet();render();
}
function delTrip(id){
  ask('この旅行と、すべての支出を削除します。よろしいですか?','削除',function(){
    S.trips=S.trips.filter(function(x){return x.id!==id});S.exp=S.exp.filter(function(e){return e.tripId!==id});
    save();closeSheet();V.p='home';render()});
}

var X=null;
function expForm(id){
  var t=S.trips.find(function(x){return x.id===V.t});
  var e=id?S.exp.find(function(x){return x.id===id}):null;
  X={id:id||'',cur:e?e.cur:t.base,rate:e?e.rate:rate(t.base),man:!!e};
  var tk=Object.keys(CUR).map(function(c){return'<option '+(c===X.cur?'selected':'')+'>'+c+'</option>'}).join('');
  var lb='display:block;font-size:12px;color:var(--mid);margin-bottom:8px';
  sheet(id?'支出の編集':'支出の登録',
   '<div class="amtcard"><p class="l">金額</p><div class="in"><span class="sy" id="sy"></span><input id="ea" inputmode="decimal" placeholder="0.00" value="'+(e?e.amt:'')+'" oninput="prev()"></div><p class="pv" id="pv">—</p></div>'+
   '<div class="fl"><label>内容</label><input id="et" value="'+E(e?e.title:'')+'" placeholder="レストラン"></div>'+
   '<div class="g2 fl"><div><label style="'+lb+'">日付</label><input id="ed" type="date" value="'+(e?e.date:today())+'"></div><div><label style="'+lb+'">通貨</label><select id="ec" onchange="chCur()">'+tk+'</select></div></div>'+
   '<div class="fl"><div class="lr"><span>為替レート(1通貨 = 円)</span><span id="ri"></span></div><input id="er" inputmode="decimal" value="'+X.rate+'" oninput="X.man=1;prev()"></div><p class="msg" id="msg"></p>',
   '<button class="btn" onclick="saveExp()">'+(id?'更新':'登録')+'</button>'+(id?'<button class="btn w" onclick="delExp(\''+id+'\')">この支出を削除</button>':''));
  prev();if(!id)setTimeout(function(){var f=$('#ea');if(f)f.focus()},100);
}
function chCur(){var c=$('#ec').value;X.cur=c;X.man=0;$('#er').value=rate(c);prev()}
function prev(){
  var c=$('#ec').value,a=parseFloat(($('#ea').value||'').replace(',','.')),r=parseFloat($('#er').value);
  $('#sy').textContent=CUR[c][1].trim();
  $('#pv').textContent=(a>0&&r>0)?yen(a*r):'—';
  $('#ri').innerHTML=X.man?'<span class="pill on">手動</span>':'<span class="pill">自動</span> <span style="margin-left:4px">'+rinfo(c)+'</span>';
}
function saveExp(){
  var a=parseFloat(($('#ea').value||'').replace(',','.')),r=parseFloat($('#er').value);
  if(!(a>0)){err('金額を入力してください','#ea');return}
  if(!(r>0)){err('為替レートを入力してください','#er');return}
  var v={tripId:V.t,date:$('#ed').value||today(),title:$('#et').value.trim(),amt:a,cur:$('#ec').value,rate:r,jpy:Math.round(a*r)};
  if(X.id){Object.assign(S.exp.find(function(x){return x.id===X.id}),v)}else{v.id=uid();S.exp.push(v)}
  save();closeSheet();render();
}
function delExp(id){ask('この支出を削除しますか?','削除',function(){S.exp=S.exp.filter(function(e){return e.id!==id});save();closeSheet();render()})}

function rrIn(c){
  var r=S.rates[c],man=r&&r.manual,v=rate(c);
  return '<div class="nm"><p><b style="font-weight:600">'+c+'</b> <span class="s">'+CUR[c][0]+'</span></p><p class="s"><span class="pill'+(man?' on':'')+'">'+(man?'手動':'自動')+'</span> '+rinfo(c)+(man?' ・ <a href="#" onclick="autoR(\''+c+'\');return false">自動に戻す</a>':'')+'</p></div><input id="ri-'+c+'" inputmode="decimal" placeholder="未取得" value="'+(v?+v.toPrecision(6):'')+'" onchange="setR(\''+c+'\',this.value)" aria-label="'+c+'のレート">';
}
function rowFill(c){var e=$('#rr-'+c);if(e)e.innerHTML=rrIn(c)}
function rates(){
  var h='<div class="card" id="rl" style="padding:18px">';
  Object.keys(CUR).forEach(function(c){h+='<div class="rr" id="rr-'+c+'">'+rrIn(c)+'</div>'});
  h+='</div><p class="note">1通貨あたりの円。入力したレートは手動設定として保存され、自動取得より優先されます。登録済みの支出は変わりません。レートはExchangeRate-API(exchangerate-api.com)による提供です。</p><p class="msg" id="fn" style="margin-top:12px"></p>';
  sheet('為替レート',h,'<button class="btn" id="fb" onclick="doFetch()">最新レートを取得</button>');
  paintFs();
  if(!(V.fs&&V.fs.s==='loading')&&(!V.last||Date.now()-V.last>3600000))fetchRates();
}
function setR(c,v){var n=parseFloat(String(v).replace(',','.'));if(!(n>0))return;S.rates[c]={rate:n,manual:true,at:Date.now()};save();rowFill(c)}
function autoR(c){delete S.rates[c];save();rowFill(c);fetchRates()}
function doFetch(){fetchRates()}
/* ===== データ管理(書き出し・読み込み・バックアップ・復元) ===== */
var APP_ID='tabi-kakeibo';
function pad2(n){return String(n).padStart(2,'0')}
function stamp(){var d=new Date();return today().replace(/-/g,'')+'-'+pad2(d.getHours())+pad2(d.getMinutes())}
function snapshot(kind){
  var o={app:APP_ID,version:1,type:kind,exportedAt:new Date().toISOString()};
  if(kind!=='expenses')o.trips=S.trips;
  if(kind!=='trips')o.exp=S.exp;
  if(kind==='all')o.rates=S.rates;
  return o;
}
function saveFile(name,text){
  return Promise.resolve().then(function(){
    if(window.claude&&claude.use)return claude.use('downloads').then(function(d){if(d)return d.save({filename:name,data:text}).then(function(){return true});return false}).catch(function(){return false});
    return false;
  }).then(function(done){
    if(done)return true;
    try{var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},4000);return true}catch(e){return false}
  });
}
function copyText(t){
  try{if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t).then(function(){return true},function(){return false})}catch(e){}
  try{var x=$('#xt');x.select();return Promise.resolve(document.execCommand('copy'))}catch(e){return Promise.resolve(false)}
}
function dataSheet(msg){
  var prev=false;try{prev=!!localStorage.getItem(K+'_prev')}catch(e){}
  sheet('データ管理',
   '<div class="fl"><label>書き出し</label><div class="col"><button class="btn" onclick="exportData(\'all\')">すべてのデータ(バックアップ)</button><button class="btn w" onclick="exportData(\'trips\')">旅行データ</button><button class="btn w" onclick="exportData(\'expenses\')">支出データ</button></div><div id="xo"></div></div>'+
   '<div class="fl"><label>読み込み・復元</label><div class="col"><button class="btn w" onclick="$(\'#pf\').click()">ファイルを選択</button><input id="pf" type="file" accept=".json,application/json" style="display:none" onchange="pickFile(this)"><button class="btn w" onclick="pasteBox()">テキストを貼り付け</button>'+(prev?'<button class="btn w" onclick="undoImport()">直前の復元を取り消す</button>':'')+'</div><div id="xi"></div></div>'+
   '<p class="msg" id="msg">'+E(msg||'')+'</p><p class="note">データはこの端末のブラウザ内に保存されています。機種変更やブラウザのデータ削除に備えて、定期的にバックアップを保存してください。</p>','');
}
function exportData(kind){
  var o=snapshot(kind),j=JSON.stringify(o,null,2);
  var n=(o.trips?o.trips.length:0),m=(o.exp?o.exp.length:0);
  saveFile('tabi-kakeibo-'+kind+'-'+stamp()+'.json',j).then(function(){
    var b=$('#xo');if(!b)return;
    b.innerHTML='<textarea id="xt" readonly></textarea><button class="btn w" style="margin-top:12px" onclick="copyJson()">テキストをコピー</button>';
    $('#xt').value=j;
    $('#msg').textContent='書き出しました(旅行'+n+'件・支出'+m+'件)。保存されない場合は、下のテキストをコピーしてください。';
  });
}
function copyJson(){copyText($('#xt').value).then(function(ok){$('#msg').textContent=ok?'コピーしました。':'コピーできませんでした。テキストを長押しして選択してください。'})}
function pickFile(inp){
  var f=inp.files&&inp.files[0];if(!f)return;
  var r=new FileReader();
  r.onload=function(){handleImport(String(r.result))};
  r.onerror=function(){var m=$('#msg');if(m)m.textContent='ファイルを読み込めませんでした。'};
  r.readAsText(f);inp.value='';
}
function pasteBox(){$('#xi').innerHTML='<textarea id="pt" placeholder="書き出したJSONを貼り付け"></textarea><button class="btn" style="margin-top:12px" onclick="handleImport($(\'#pt\').value)">復元する</button>'}
function isNum(v){return typeof v==='number'&&isFinite(v)}
function parseImport(text){
  var o;try{o=JSON.parse(text)}catch(e){return{e:'JSONとして読み込めませんでした。'}}
  if(!o||typeof o!=='object'||(!Array.isArray(o.trips)&&!Array.isArray(o.exp)))return{e:'このアプリのバックアップデータではありません。'};
  var s=function(v){return typeof v==='string'?v:''};
  var rt=Array.isArray(o.trips)?o.trips:[],re=Array.isArray(o.exp)?o.exp:[],skipped=0;
  var trips=rt.filter(function(t){return t&&typeof t.id==='string'&&t.id&&typeof t.name==='string'&&CUR[t.base]}).map(function(t){return{id:t.id,name:t.name,start:s(t.start),end:s(t.end),base:t.base}});
  var exp=re.filter(function(e){return e&&typeof e.id==='string'&&e.id&&typeof e.tripId==='string'&&CUR[e.cur]&&isNum(e.amt)&&e.amt>0&&isNum(e.rate)&&e.rate>0}).map(function(e){return{id:e.id,tripId:e.tripId,date:s(e.date)||today(),title:s(e.title),amt:e.amt,cur:e.cur,rate:e.rate,jpy:isNum(e.jpy)?e.jpy:Math.round(e.amt*e.rate)}});
  skipped=(rt.length-trips.length)+(re.length-exp.length);
  var rates=null;
  if(o.rates&&typeof o.rates==='object'){rates={};Object.keys(CUR).forEach(function(c){var r=o.rates[c];if(r&&isNum(r.rate)&&r.rate>0)rates[c]={rate:r.rate,manual:!!r.manual,at:isNum(r.at)?r.at:0}})}
  return{trips:trips,exp:exp,rates:rates,skipped:skipped,hasT:Array.isArray(o.trips),hasE:Array.isArray(o.exp)};
}
function ask3(msg,fm,fo){
  window._m=fm;window._o=fo;
  $('#dl').innerHTML='<div class="ov dl"><div class="box"><p>'+msg+'</p><div class="g2"><button class="btn" onclick="$(\'#dl\').innerHTML=\'\';_m()">統合</button><button class="btn k" onclick="$(\'#dl\').innerHTML=\'\';_o()">上書き</button></div><button class="tx" style="width:100%;margin-top:8px;text-align:center" onclick="$(\'#dl\').innerHTML=\'\'">キャンセル</button></div></div>';
}
function handleImport(text){
  var m=$('#msg'),p=parseImport(text);
  if(p.e){if(m)m.textContent=p.e;return}
  if(!p.trips.length&&!p.exp.length){if(m)m.textContent='復元できるデータがありませんでした。';return}
  var d='旅行'+p.trips.length+'件・支出'+p.exp.length+'件';
  if(p.hasT&&p.hasE)ask3(d+'を復元します。<br>統合:今のデータを残して追加(同じIDは更新)<br>上書き:今のデータを置き換え',function(){applyImport(p,false)},function(){applyImport(p,true)});
  else ask(d+'を追加します。同じIDのデータは更新されます。よろしいですか?','追加',function(){applyImport(p,false)});
}
function applyImport(p,replace){
  try{localStorage.setItem(K+'_prev',JSON.stringify(S))}catch(e){}
  var trips,exp,rates;
  if(replace){trips=p.trips.slice();exp=p.exp.slice();rates=p.rates||S.rates}
  else{
    var tm={};S.trips.concat(p.trips).forEach(function(t){tm[t.id]=t});trips=Object.keys(tm).map(function(k){return tm[k]});
    var em={};S.exp.concat(p.exp).forEach(function(e){em[e.id]=e});exp=Object.keys(em).map(function(k){return em[k]});
    rates=Object.assign({},p.rates||{},S.rates);
  }
  var ids={};trips.forEach(function(t){ids[t.id]=1});
  var before=exp.length;exp=exp.filter(function(e){return ids[e.tripId]});
  var skipped=p.skipped+(before-exp.length);
  S={trips:trips,exp:exp,rates:rates};save();render();
  dataSheet('復元しました(旅行'+trips.length+'件・支出'+exp.length+'件)。'+(skipped?'読み込めなかったデータが'+skipped+'件ありました。':''));
}
function undoImport(){
  ask('直前の復元を取り消し、復元前の状態に戻します。よろしいですか?','戻す',function(){
    try{var o=JSON.parse(localStorage.getItem(K+'_prev'));if(!o||!o.trips)throw 0;
      localStorage.setItem(K+'_prev',JSON.stringify(S));S={trips:o.trips,exp:o.exp||[],rates:o.rates||{}};save();render();
      dataSheet('復元前の状態に戻しました。')}catch(e){dataSheet('戻せるデータがありませんでした。')}});
}

/* ===== ホーム画面: 左スワイプで旅行を削除 ===== */
var SW={c:null,w:null,x0:0,y0:0,x:0,base:0,drag:false,block:0},SWW=96;
function swSet(w,open){w.classList.toggle('open',open);w.querySelector('.trip').style.transform=open?'translateX(-'+SWW+'px)':''}
function swClose(except){var a=document.querySelectorAll('.sw.open');for(var i=0;i<a.length;i++){if(a[i]!==except)swSet(a[i],false)}}
function swDel(id){
  /* 旅行と、その旅行に紐づく支出をあわせて削除(孤立した支出を残さない) */
  S.trips=S.trips.filter(function(t){return t.id!==id});
  S.exp=S.exp.filter(function(e){return e.tripId!==id});
  if(V.t===id){V.t=null;V.p='home'}
  save();render();
}
(function(){
  var a=$('#app');
  a.addEventListener('pointerdown',function(e){
    if(e.target.closest('.swd'))return;
    var c=e.target.closest('.sw .trip');
    if(!c){swClose(null);return}
    if(e.pointerType==='mouse'&&e.button!==0)return;
    var w=c.parentNode;swClose(w);
    SW.c=c;SW.w=w;SW.x0=e.clientX;SW.y0=e.clientY;SW.base=w.classList.contains('open')?-SWW:0;SW.x=SW.base;SW.drag=false;
  });
  a.addEventListener('pointermove',function(e){
    if(!SW.c)return;
    var dx=e.clientX-SW.x0,dy=e.clientY-SW.y0;
    if(!SW.drag){
      if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)){SW.drag=true;SW.w.classList.add('drag');try{SW.c.setPointerCapture(e.pointerId)}catch(x){}}
      else return;
    }
    SW.x=Math.max(-SWW,Math.min(0,SW.base+dx));SW.c.style.transform='translateX('+SW.x+'px)';
  });
  function end(){
    if(!SW.c)return;
    if(SW.drag){SW.w.classList.remove('drag');swSet(SW.w,SW.x<-SWW/2);SW.block=Date.now()}
    SW.c=null;SW.drag=false;
  }
  a.addEventListener('pointerup',end);a.addEventListener('pointercancel',end);
  /* スワイプ直後のクリックは無視。開いている行をタップしたら、旅行を開かずに閉じる */
  a.addEventListener('click',function(e){
    var c=e.target.closest('.sw .trip');if(!c)return;
    if(Date.now()-SW.block<400){e.stopPropagation();e.preventDefault();return}
    if(c.parentNode.classList.contains('open')){e.stopPropagation();swSet(c.parentNode,false)}
  },true);
})();

render();
fetchRates();
