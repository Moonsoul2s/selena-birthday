const CORRECT_PIN='0707';
const $=id=>document.getElementById(id);
const lockScreen=$('lockScreen'),birthdayScreen=$('birthdayScreen'),story=$('story');
const pins=[...document.querySelectorAll('.pin')],unlockBtn=$('unlockBtn'),pinHint=$('pinHint');
const blowBtn=$('blowBtn'),flame=$('flame'),startBtn=$('startBtn');
const editToggle=$('editToggle'),editorPanel=$('editorPanel'),closeEditor=$('closeEditor');
const photoUploader=$('photoUploader'),clearPhotos=$('clearPhotos'),memoryStrip=$('memoryStrip');
const musicUploader=$('musicUploader'),previewMusic=$('previewMusic'),clearMusic=$('clearMusic');
const musicStatus=$('musicStatus'),bgMusic=$('bgMusic'),musicChip=$('musicChip'),musicToggle=$('musicToggle');
const heroUploader=$('heroUploader'),publishHero=$('publishHero'),removeHero=$('removeHero'),heroStatus=$('heroStatus');
const heroPhotoWrap=$('heroPhotoWrap'),heroPhoto=$('heroPhoto'),countdown=$('countdown'),backToTop=$('backToTop');
let db,currentMusicUrl=null,currentHeroPreviewUrl=null;

let sfxContext=null;
function getSfxContext(){
  if(!sfxContext)sfxContext=new (window.AudioContext||window.webkitAudioContext)();
  if(sfxContext.state==='suspended')sfxContext.resume().catch(()=>{});
  return sfxContext;
}
function tone(freq,start,duration,volume=.035,type='sine'){
  try{
    const ctx=getSfxContext(),osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type=type;osc.frequency.value=freq;
    gain.gain.setValueAtTime(0,ctx.currentTime+start);
    gain.gain.linearRampToValueAtTime(volume,ctx.currentTime+start+.015);
    gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+start+duration);
    osc.connect(gain);gain.connect(ctx.destination);
    osc.start(ctx.currentTime+start);osc.stop(ctx.currentTime+start+duration+.02);
  }catch{}
}
function playRomanticIntro(){
  tone(392.00,0,.55,.018,'sine');
  tone(493.88,.18,.58,.018,'sine');
  tone(587.33,.38,.62,.017,'sine');
  tone(659.25,.62,.7,.016,'sine');
  tone(783.99,.92,.75,.014,'sine');
}
function playPreBlowRomance(){
  const notes=[
    [392.00,0.00,.55,.022],
    [493.88,0.38,.55,.021],
    [587.33,0.78,.60,.020],
    [659.25,1.18,.62,.019],
    [587.33,1.62,.55,.018],
    [493.88,2.00,.58,.018],
    [523.25,2.38,.62,.020],
    [659.25,2.82,.65,.021],
    [783.99,3.30,.72,.022],
    [659.25,3.82,.62,.019],
    [587.33,4.20,.72,.018]
  ];
  notes.forEach(([freq,start,duration,volume])=>tone(freq,start,duration,volume,'sine'));
}
function playWelcomeChime(){
  tone(523.25,0,.22,.032,'sine');
  tone(659.25,.09,.26,.03,'sine');
  tone(783.99,.19,.34,.028,'sine');
  tone(1046.5,.33,.42,.022,'sine');
}
function playLoveChime(){
  tone(659.25,0,.24,.028,'sine');
  tone(783.99,.08,.28,.024,'sine');
  tone(987.77,.17,.34,.022,'sine');
}
function playTinyHeart(){
  tone(783.99,0,.12,.018,'sine');
  tone(1046.5,.07,.16,.015,'sine');
}
function playTaDa(){
  tone(523.25,0,.16,.04,'triangle');
  tone(659.25,.08,.18,.04,'triangle');
  tone(783.99,.16,.22,.045,'triangle');
  tone(1046.5,.25,.38,.05,'sine');
}
function playCandlePuff(){
  try{
    const ctx=getSfxContext();
    const len=Math.floor(ctx.sampleRate*.34),buffer=ctx.createBuffer(1,len,ctx.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<len;i++)data[i]=(Math.random()*2-1)*(1-i/len);
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    filter.type='lowpass';filter.frequency.value=1450;
    gain.gain.setValueAtTime(.075,ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.34);
    src.buffer=buffer;src.connect(filter);filter.connect(gain);gain.connect(ctx.destination);src.start();
  }catch{}
}

let lockIntroPlayed=false;
lockScreen?.addEventListener('pointerdown',()=>{
  if(lockIntroPlayed)return;
  lockIntroPlayed=true;
  getSfxContext();
  playRomanticIntro();
},{once:true});

const heroEyebrow=birthdayScreen?.querySelector('.eyebrow');
if(heroEyebrow) heroEyebrow.textContent='December 2 • just for you';

function updateBirthdayCountdown(){
  if(!countdown)return;
  const now=new Date();
  if(now.getMonth()===11&&now.getDate()===2){
    countdown.textContent="It’s your day ♡";
    countdown.classList.add('is-birthday');
    return;
  }
  let target=new Date(now.getFullYear(),11,2,0,0,0,0);
  if(now>target)target=new Date(now.getFullYear()+1,11,2,0,0,0,0);
  const diff=Math.max(0,target-now);
  const days=Math.floor(diff/86400000);
  const hours=Math.floor((diff%86400000)/3600000);
  const mins=Math.floor((diff%3600000)/60000);
  const dayText=days===1?'1 day':days+' days';
  countdown.textContent=dayText+' • '+hours+' hr • '+mins+' min until your day ♡';
}
updateBirthdayCountdown();
setInterval(updateBirthdayCountdown,60000);
const editorHelp=editorPanel?.querySelector('.editor-block .editor-help');
if(editorHelp) editorHelp.textContent='Choose up to 20 photos here whenever you are ready. This private editor only appears in edit mode.';

const loveReasons=[
'Anh yêu cách em luôn quan tâm đến mọi người, dù nhiều lúc em không nói ra. 💖',
'Anh yêu nụ cười của em, nhất là những lúc em cười thật tự nhiên và làm anh cũng vui theo. 😊',
'Anh yêu cảm giác những ngày bình thường cũng trở nên đặc biệt hơn khi có em bên cạnh. ✨',
'Anh yêu sự cố gắng và mạnh mẽ của em, dù nhiều lúc em cũng cứng đầu vi ci eo. 😌',
'Anh yêu cả những lúc em giận dỗi rồi tự làm hết việc nhà một mình. Vừa làm anh lo, vừa làm anh thấy em dễ thương không chịu nổi. 🥹',
'Anh yêu cảm giác được có em trong cuộc sống của anh, vì mọi thứ tự nhiên ấm áp hơn. 🤍',
'Anh yêu những lúc em vui vẻ và nói chuyện nhiều, nhìn em lúc đó làm anh thấy nhẹ lòng. 🌷',
'Anh yêu cả những lúc em im im, vì anh biết trong đầu em đang nghĩ cả trăm thứ cùng lúc. 😂',
'Anh yêu cách em vừa mạnh mẽ vừa rất mềm lòng với những người em thương. 🫶',
'Anh yêu cảm giác được ăn cùng em, dù câu hỏi khó nhất vẫn luôn là “hôm nay ăn gì?”. 🍜',
'Anh yêu cách em chăm chút cho những điều nhỏ nhặt mà người khác có thể chẳng để ý. 🌸',
'Anh yêu những lúc em làm bộ không quan tâm nhưng thật ra để ý hết mọi thứ. 👀',
'Anh yêu cách em cố gắng cho gia đình và cho những người em thương. ❤️',
'Anh yêu cả những lúc em hơi khó chiều, vì cuối cùng anh vẫn muốn chiều em thôi. 😏',
'Anh yêu cách em làm cho một căn nhà có cảm giác giống “nhà” hơn. 🏡',
'Anh yêu những lúc em mệt nhưng vẫn cố gắng hoàn thành những gì em cần làm. 🌙',
'Anh yêu cách em khiến anh muốn cố gắng hơn cho tương lai của hai đứa. 🌱',
'Anh yêu những lúc hai đứa không cần làm gì đặc biệt, chỉ ở cạnh nhau thôi cũng đủ vui. ☁️',
'Anh yêu cả mấy lúc em cằn nhằn anh, dù lúc đó anh sẽ không bao giờ thừa nhận điều này đâu. 😂',
'Anh yêu cảm giác sau tất cả những chuyện vui buồn, anh vẫn muốn người bên cạnh mình là em. ♡',
'Anh yêu cái kiểu em nói “không sao” nhưng nhìn mặt là anh biết có sao rất nhiều. 😂',
'Anh yêu những lúc hai đứa ngồi ăn rồi nói đủ thứ chuyện trên trời dưới đất. 🍲',
'Anh yêu cách em chăm chút cho nhà cửa; nhiều thứ em làm anh chỉ nhận ra sau khi nhìn kỹ. 🏠',
'Anh yêu những lúc em đang giận mà vẫn quan tâm anh như bình thường, chỉ là mặt khó ở hơn chút thôi. 😒❤️',
'Anh yêu cách em nhớ những chuyện nhỏ anh nói, kể cả khi chính anh còn quên mất. 🥹',
'Anh yêu những lúc em kể chuyện rồi càng kể càng nhập tâm, còn anh chỉ ngồi nhìn em nói thôi cũng vui. 😂',
'Anh yêu việc mình có thể làm những chuyện rất bình thường cùng nhau mà vẫn thấy nó vui hơn khi có em. 🤍',
'Anh yêu những lúc em mệt nhưng vẫn cố làm cho xong mọi thứ; anh vừa thương vừa muốn bắt em nghỉ cho rồi. 🥺',
'Anh yêu cái kiểu em có ý kiến rất mạnh về một chuyện nhỏ xíu như thể đó là chuyện quan trọng nhất thế giới. 😂',
'Anh yêu cảm giác được về nhà và biết là có em ở đó. 🏠❤️',
'Anh yêu cách em có thể làm anh hết giận chỉ bằng một biểu cảm rất ngốc. 😭',
'Anh yêu cách em để ý xem mọi người đã ăn chưa, ổn không, cần gì không. 🍚',
'Anh yêu những lúc em ngủ ngon lành còn anh nhìn qua thấy yên tâm một cách rất lạ. 🌙',
'Anh yêu cách em nghiêm túc với những điều em thật sự quan tâm. 💪',
'Anh yêu mấy lúc em quyết định một chuyện rất nhanh rồi sau đó quay sang hỏi anh “được không?”. 😂',
'Anh yêu cách em làm những nơi quen thuộc trở nên có kỷ niệm chỉ vì mình từng đi cùng nhau. 📍',
'Anh yêu những lúc em mặc đồ đẹp rồi giả bộ như không biết mình đẹp. 😌',
'Anh yêu cách em vẫn có thể làm anh cười ngay cả khi ngày hôm đó của anh không tốt. ☀️',
'Anh yêu những lúc em cần anh, vì nó làm anh cảm thấy mình có một vị trí thật sự trong cuộc sống của em. 🤍',
'Anh yêu cách em khiến những bữa ăn đơn giản cũng có cảm giác như một buổi hẹn. 🍽️',
'Anh yêu khi em hào hứng kể về một thứ em thích và mắt em tự nhiên sáng lên. ✨',
'Anh yêu những lúc em giả vờ giận lâu nhưng thật ra mềm lòng rất nhanh. 😏',
'Anh yêu cách em lo cho những người thân yêu trước cả khi nghĩ đến bản thân mình. 🫶',
'Anh yêu những khoảnh khắc hai đứa chỉ lái xe đâu đó mà chẳng cần kế hoạch gì lớn. 🚗',
'Anh yêu những lúc mình cùng nhau mua đồ linh tinh mà cuối cùng lại thành một kỷ niệm. 🛒',
'Anh yêu cách em làm anh nhớ rằng đôi khi niềm vui chỉ cần là một bữa ăn ngon và người mình thích ngồi đối diện. 🍜',
'Anh yêu những lúc em không cần nói gì mà anh vẫn biết em muốn được ôm. 🤗',
'Anh yêu cách em cố gắng tự làm mọi thứ, dù đôi khi anh ước em chịu để anh giúp nhiều hơn. 🥹',
'Anh yêu những lúc em tìm anh để kể chuyện đầu tiên, dù đó là chuyện lớn hay chuyện nhỏ. 💬',
'Anh yêu cái cách em có thể khiến anh vừa bực vừa buồn cười trong cùng một phút. 😂',
'Anh yêu những lúc em chuẩn bị đồ đạc kỹ đến mức anh chỉ việc đi theo. 👜',
'Anh yêu cách em khiến anh muốn chụp lại những khoảnh khắc bình thường vì sau này anh biết mình sẽ nhớ. 📸',
'Anh yêu những hôm mình chẳng làm được gì như kế hoạch nhưng cuối cùng vẫn vui vì có nhau. 🤍',
'Anh yêu khi em dựa vào anh, dù chỉ là một chút. 🫶',
'Anh yêu cái mặt của em mỗi khi anh nói đúng điều em đang nghĩ nhưng em không muốn thừa nhận. 😌',
'Anh yêu những lúc em chăm sóc người khác theo cách rất tự nhiên mà không cần ai khen. 🌷',
'Anh yêu cách em luôn muốn mọi thứ tốt hơn cho những người em thương. 💗',
'Anh yêu những cuộc nói chuyện linh tinh trước khi ngủ mà chẳng có chủ đề gì rõ ràng. 🌙',
'Anh yêu những lúc hai đứa cùng mệt nhưng vẫn cố ngồi cạnh nhau thêm chút nữa. 🥱❤️',
'Anh yêu cách em làm anh cảm thấy được nhớ tới trong những chuyện rất nhỏ. 🥰',
'Anh yêu lúc em bảo anh làm gì đó, rồi vài phút sau tự làm luôn vì không chờ nổi. 😂',
'Anh yêu cái tính muốn mọi thứ phải đúng ý em, dù đôi khi anh phải giả vờ đồng ý để được yên thân. 😭',
'Anh yêu những lúc em cười vì chính câu chuyện em kể trước khi anh kịp cười. 😂',
'Anh yêu cách em vẫn có thể đáng yêu ngay cả khi đang khó chịu với anh. 😤❤️',
'Anh yêu những lúc em hỏi ý kiến anh rồi cuối cùng vẫn làm theo ý em. Rất công bằng luôn. 😂',
'Anh yêu cái cách hai đứa có những câu nói mà chỉ hai đứa mới hiểu. 🤫',
'Anh yêu những lúc em làm mặt nghiêm túc nhưng anh nhìn là biết sắp cười. 😏',
'Anh yêu cách em đôi khi biến một chuyện nhỏ thành cả một cuộc họp gia đình. 😂',
'Anh yêu những lúc em nói “em không cần” nhưng anh biết tốt nhất là vẫn nên mua. 😭',
'Anh yêu lúc em cố tỏ ra mạnh mẽ nhưng chỉ cần anh ôm một cái là mềm xuống. 🫂',
'Anh yêu cách em có thể giận anh nhưng vẫn nhớ nhắc anh ăn uống hay làm việc cần làm. 🥹',
'Anh yêu những lúc em làm anh phải xin lỗi nhưng cuối cùng hai đứa lại cười với nhau. 😂',
'Anh yêu khi em hí hửng vì một món nhỏ xíu mà em thích. 🎁',
'Anh yêu cái cách em nhìn anh khi anh làm một chuyện ngốc và em không biết nên cười hay nên la. 😭',
'Anh yêu những lúc em tranh phần làm việc vì nghĩ em làm nhanh hơn anh. Mà nhiều khi đúng thiệt. 😂',
'Anh yêu cách em làm anh quen với việc luôn nghĩ “Selena sẽ thích cái này không ta?”. 💭',
'Anh yêu những lúc em bất ngờ vì một điều nhỏ anh làm cho em. Ánh mắt đó đáng để anh làm thêm nhiều lần nữa. 🥰',
'Anh yêu cách em có thể vui vì một món ăn ngon như thể hôm đó vừa trúng số. 🍰',
'Anh yêu lúc em giận dỗi nhưng vẫn ở gần anh chứ không thật sự muốn đi đâu hết. 🤍',
'Anh yêu những lúc hai đứa chọc nhau tới mức quên mất ban đầu đang nói chuyện gì. 😂',
'Anh yêu cách em đôi khi nói một câu rất bình thường nhưng anh lại nhớ nó cả ngày. 💬',
'Anh yêu những lúc em tự tin, vì anh thích nhìn em biết rõ mình xứng đáng với điều tốt đẹp. ✨',
'Anh yêu cách em quan tâm đến những chi tiết nhỏ làm mọi thứ trở nên đẹp hơn. 🌸',
'Anh yêu những lúc em cần một ngày nghỉ và cuối cùng chịu cho bản thân được nghỉ thật. ☁️',
'Anh yêu cách em làm anh muốn xây một cuộc sống ổn định hơn, không chỉ cho anh mà cho cả hai đứa. 🏡',
'Anh yêu việc mình có quá nhiều chuyện để nhắc lại rồi cười như hai đứa ngốc. 😂',
'Anh yêu khi em kể lại một kỷ niệm cũ và nhớ được những chi tiết anh đã quên. 🥹',
'Anh yêu những lúc mình đi đâu đó rồi tự nhiên cùng nghĩ “lần sau quay lại nha”. 🌎',
'Anh yêu cách em làm cho chữ “chúng ta” trở thành một điều thật sự có ý nghĩa với anh. 🤍',
'Anh yêu những lúc em buồn và vẫn cho anh cơ hội được ở cạnh em. 🫂',
'Anh yêu cách em làm anh hiểu rằng yêu một người không chỉ là những ngày vui. ❤️',
'Anh yêu những lúc mình bất đồng nhưng rồi vẫn tìm cách quay lại nói chuyện với nhau. 🌷',
'Anh yêu cách em đã trở thành một phần trong rất nhiều kế hoạch tương lai của anh mà anh chẳng cần cố nghĩ. 🌱',
'Anh yêu những lúc anh nhìn thấy một thứ dễ thương và người đầu tiên anh muốn gửi cho là em. 🥰',
'Anh yêu cảm giác được biết em thật sự, cả những phần dễ thương lẫn những phần làm anh đau đầu. 😂',
'Anh yêu cách chúng ta vẫn đang học cách hiểu nhau tốt hơn từng ngày. 🤍',
'Anh yêu những kỷ niệm cũ của mình, nhưng anh còn thích ý nghĩ rằng vẫn còn rất nhiều kỷ niệm mới phía trước. 📸',
'Anh yêu việc dù đã trải qua đủ chuyện, anh vẫn có thể nhìn em và nghĩ “ừ, vẫn là em”. ❤️',
'Anh yêu tất cả những phiên bản của em: lúc vui, lúc mệt, lúc giận, lúc mạnh mẽ và cả lúc yếu lòng. 🫶',
'Anh yêu cảm giác được gọi em là người của anh và được là người của em. ♡',
'Và điều thứ 100: anh yêu em không phải vì một lý do duy nhất. Anh yêu cả một trăm điều này, và còn rất nhiều điều anh chưa viết hết được. ❤️'
];

const loveSection=document.querySelector('.love-section');
if(loveSection){
  const eyebrow=loveSection.querySelector('.eyebrow');
  const title=loveSection.querySelector('h3');
  const grid=loveSection.querySelector('.love-grid');
  const note=loveSection.querySelector('.tap-note');
  if(eyebrow) eyebrow.textContent='A few little truths';
  if(title) title.textContent='100 Things I Love About You';
  if(note) note.textContent='Tap each card ♡';
  if(grid){
    grid.innerHTML=loveReasons.map((reason,i)=>`<button class="love-card"><span class="front">${String(i+1).padStart(2,'0')}</span><span class="back">${reason}</span></button>`).join('');
  }
}

const letterSection=document.querySelector('.letter-section');
if(letterSection){
  const eyebrow=letterSection.querySelector('.eyebrow');
  const title=letterSection.querySelector('h3');
  if(eyebrow) eyebrow.textContent='For you';
  if(title) title.textContent='My Birthday Letter';
}

function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open('selenaBirthdayDB',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('assets'))r.result.createObjectStore('assets')};r.onsuccess=()=>{db=r.result;resolve(db)};r.onerror=()=>reject(r.error)})}
function dbSet(k,v){return new Promise((resolve,reject)=>{const tx=db.transaction('assets','readwrite');tx.objectStore('assets').put(v,k);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
function dbGet(k){return new Promise((resolve,reject)=>{const tx=db.transaction('assets','readonly'),r=tx.objectStore('assets').get(k);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
function dbDelete(k){return new Promise((resolve,reject)=>{const tx=db.transaction('assets','readwrite');tx.objectStore('assets').delete(k);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}

pins.forEach((input,i)=>{input.addEventListener('input',()=>{input.value=input.value.replace(/\D/g,'').slice(0,1);if(input.value&&i<pins.length-1)pins[i+1].focus()});input.addEventListener('keydown',e=>{if(e.key==='Backspace'&&!input.value&&i>0)pins[i-1].focus()})});
function unlock(){const value=pins.map(p=>p.value).join('');if(value===CORRECT_PIN){getSfxContext();playPreBlowRomance();lockScreen.classList.remove('active');birthdayScreen.classList.add('active');blowBtn.disabled=true;blowBtn.textContent='A little moment for you… ♡';setTimeout(()=>{if(!candleOut){blowBtn.disabled=false;blowBtn.textContent='Blow out the candle 🎂';startBlowListening()}},5000);launchConfetti()}else{document.querySelector('.lock-card').classList.add('shake');pinHint.textContent='Not quite... try the date again ♡';setTimeout(()=>document.querySelector('.lock-card').classList.remove('shake'),360)}}
unlockBtn.addEventListener('click',unlock);pins[pins.length-1].addEventListener('keydown',e=>{if(e.key==='Enter')unlock()});

let micStream=null,micContext=null,micFrame=null,blowHits=0,candleOut=false;

function extinguishCandle(){
  if(candleOut)return;
  candleOut=true;
  playCandlePuff();
  setTimeout(playTaDa,180);
  flame.classList.add('out');
  blowBtn.textContent='Wish made ♡';
  blowBtn.disabled=true;
  stopBlowListening();
  setTimeout(()=>startBtn.classList.remove('hidden'),450);
}

function stopBlowListening(){
  if(micFrame)cancelAnimationFrame(micFrame);
  micFrame=null;
  if(micStream)micStream.getTracks().forEach(track=>track.stop());
  micStream=null;
  if(micContext&&micContext.state!=='closed')micContext.close().catch(()=>{});
  micContext=null;
}

async function startBlowListening(){
  if(candleOut||micStream||!navigator.mediaDevices?.getUserMedia)return;
  try{
    micStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    micContext=new (window.AudioContext||window.webkitAudioContext)();
    await micContext.resume();
    const source=micContext.createMediaStreamSource(micStream);
    const analyser=micContext.createAnalyser();
    analyser.fftSize=1024;
    analyser.smoothingTimeConstant=.25;
    source.connect(analyser);
    const data=new Uint8Array(analyser.fftSize);
    blowBtn.textContent='Blow out the candle 🎂';
    const listen=()=>{
      if(candleOut||!micContext)return;
      analyser.getByteTimeDomainData(data);
      let sum=0;
      for(let i=0;i<data.length;i++){const x=(data[i]-128)/128;sum+=x*x}
      const rms=Math.sqrt(sum/data.length);
      if(rms>.11)blowHits++;else blowHits=Math.max(0,blowHits-1);
      if(blowHits>=5){extinguishCandle();return}
      micFrame=requestAnimationFrame(listen);
    };
    listen();
  }catch(e){
    stopBlowListening();
    blowBtn.textContent='Tap to make a wish ✨';
  }
}

blowBtn.addEventListener('click',async()=>{
  if(candleOut)return;
  if(!micStream){
    await startBlowListening();
    if(!micStream)extinguishCandle();
  }else{
    extinguishCandle();
  }
});

birthdayScreen.addEventListener('click',()=>{
  if(!candleOut&&!micStream&&!blowBtn.disabled)startBlowListening();
},{once:true});
startBtn.addEventListener('click',async()=>{playLoveChime();birthdayScreen.classList.remove('active');story.classList.remove('hidden');window.scrollTo({top:0,behavior:'instant'});if(bgMusic.src){try{await bgMusic.play();musicChip.classList.remove('paused');musicToggle.textContent='Ⅱ'}catch{musicChip.classList.add('paused');musicToggle.textContent='▶'}}});
document.querySelectorAll('.love-card').forEach(card=>card.addEventListener('click',()=>{card.classList.toggle('flipped');playTinyHeart()}));

function launchConfetti(){const layer=$('confettiLayer'),palette=['#d78f99','#d8b77a','#f4c8cf','#e9ded9','#a85f69'];for(let i=0;i<52;i++){const bit=document.createElement('span');bit.className='confetti';bit.style.left=`${Math.random()*100}%`;bit.style.top=`${-10-Math.random()*30}px`;bit.style.background=palette[Math.floor(Math.random()*palette.length)];bit.style.animationDelay=`${Math.random()*.7}s`;bit.style.animationDuration=`${2.1+Math.random()*1.8}s`;layer.appendChild(bit);setTimeout(()=>bit.remove(),4300)}}

function renderPhotos(files){if(!files?.length)return;memoryStrip.innerHTML='';const captions=['Still one of my favorite days.','This one always makes me smile.','Just us being us.','More of this, please.','A moment I never want to forget.','My favorite person.','One for the memory book.','Always us. ♡'];files.slice(0,20).forEach((file,i)=>{const url=URL.createObjectURL(file),article=document.createElement('article');article.className=`polaroid ${i%2?'tilt-right':'tilt-left'}`;article.innerHTML=`<div class="photo"><img src="${url}" alt="Memory ${i+1}"></div><p>${captions[i]||'Another little memory I love. ♡'}</p>`;memoryStrip.appendChild(article)})}
async function loadSavedPhotos(){if(!editMode)return loadPublishedPhotos();const photos=await dbGet('photos');if(photos?.length){pendingPhotos=photos;renderPhotos(photos)}}
let pendingPhotos=[];
photoUploader.addEventListener('change',async()=>{const files=[...photoUploader.files].slice(0,20);if(!files.length)return;pendingPhotos=files;await dbSet('photos',files);renderPhotos(files);photoPublishStatus.textContent=files.length+' photo(s) ready to publish.'});
clearPhotos.addEventListener('click',async()=>{await dbDelete('photos');pendingPhotos=[];location.reload()});

function blobToBase64(blob){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]||'');r.onerror=()=>reject(new Error('Could not read photo.'));r.readAsDataURL(blob)})}
async function compressPhoto(file){
 const bmp=await createImageBitmap(file);let w=bmp.width,h=bmp.height,s=Math.min(1,1000/Math.max(w,h));w=Math.round(w*s);h=Math.round(h*s);
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(bmp,0,0,w,h);bmp.close?.();
 let q=.86,blob=await new Promise(x=>cv.toBlob(x,'image/jpeg',q));while(blob&&blob.size>1200000&&q>.58){q-=.07;blob=await new Promise(x=>cv.toBlob(x,'image/jpeg',q))}
 if(!blob||blob.size>1350000)throw new Error('Photo is too large.');return blob;
}
let birthdayAdminToken=sessionStorage.getItem('birthdayAdminToken')||'';
async function birthdayApi(path,opts={}){const res=await fetch(path,{...opts,headers:{'content-type':'application/json',...(birthdayAdminToken?{authorization:'Bearer '+birthdayAdminToken}:{}),...(opts.headers||{})}});const j=await res.json().catch(()=>({}));if(!res.ok)throw new Error(j.error||'Request failed');return j}
async function ensureBirthdayAdmin(){if(birthdayAdminToken)return true;const password=prompt('Birthday admin password');if(!password)return false;const j=await birthdayApi('/api/admin/login',{method:'POST',body:JSON.stringify({password})});birthdayAdminToken=j.token;sessionStorage.setItem('birthdayAdminToken',birthdayAdminToken);return true}
async function publishPhotos(){
 try{
  if(!pendingPhotos.length){const saved=await dbGet('photos');if(saved?.length)pendingPhotos=saved}
  if(!pendingPhotos.length){photoPublishStatus.textContent='Choose photos first.';return}
  if(!await ensureBirthdayAdmin())return;
  publishPhotosBtn.disabled=true;photoPublishStatus.textContent='Publishing…';

  const meta=await fetch('/api/media-versions',{cache:'no-store'}).then(r=>r.json());
  const emptySlots=[];
  for(let slot=1;slot<=20;slot++){
    if(!meta.settings?.['media_memory'+slot+'_version'])emptySlots.push(slot);
  }
  if(!emptySlots.length){
    photoPublishStatus.textContent='All 20 photo slots are already full.';
    return;
  }

  const toPublish=pendingPhotos.slice(0,emptySlots.length);
  for(let i=0;i<toPublish.length;i++){
    const slot=emptySlots[i];
    const blob=await compressPhoto(toPublish[i]);
    const base64=await blobToBase64(blob);
    await birthdayApi('/api/admin/media/memory'+slot,{method:'POST',body:JSON.stringify({mime:blob.type,base64})});
  }

  await dbDelete('photos');
  pendingPhotos=[];
  photoUploader.value='';
  photoPublishStatus.textContent='Published ✓ Added '+toPublish.length+' new photo(s). Existing photos were kept.';
  await loadCaptionEditors();
 }catch(e){photoPublishStatus.textContent=e.message}finally{publishPhotosBtn.disabled=false}
}
async function loadHeroPhoto(){
  try{
    const j=await fetch('/api/media-versions',{cache:'no-store'}).then(r=>r.json());
    const v=j.settings?.media_hero_version;
    if(!v){heroPhotoWrap?.classList.add('hidden');return false}
    if(heroPhoto){heroPhoto.src='/api/site-media/hero?v='+encodeURIComponent(v);heroPhoto.style.objectPosition='50% 50%'}
    heroPhotoWrap?.classList.remove('hidden');
    return true;
  }catch{return false}
}

async function loadPublishedPhotos(){
 if(editMode)return;
 try{const j=await fetch('/api/media-versions',{cache:'no-store'}).then(r=>r.json());const items=[];for(let i=1;i<=20;i++){const v=j.settings?.['media_memory'+i+'_version'];if(v)items.push({slot:i,url:'/api/site-media/memory'+i+'?v='+encodeURIComponent(v)})}if(!items.length)return;
 const captions=['Still one of my favorite days.','This one always makes me smile.','Just us being us.','More of this, please.','A moment I never want to forget.','My favorite person.','One for the memory book.','Always us. ♡'];memoryStrip.innerHTML='';items.forEach((x,i)=>{const slot=x.slot;const a=document.createElement('article');a.className='polaroid '+(i%2?'tilt-right':'tilt-left');const saved=j.settings?.['media_memory'+slot+'_caption'];const pos=(j.settings?.['media_memory'+slot+'_position']||'50,50').split(',');const ox=Math.max(0,Math.min(100,Number(pos[0])||50)),oy=Math.max(0,Math.min(100,Number(pos[1])||50));a.innerHTML='<div class="photo"><img src="'+x.url+'" alt="Memory '+slot+'" style="object-position:'+ox+'% '+oy+'%"></div><p>'+(saved||captions[i]||'Another little memory I love. ♡')+'</p>';memoryStrip.appendChild(a)})
 }catch{}
}

function applyMusicFile(file){if(currentMusicUrl)URL.revokeObjectURL(currentMusicUrl);currentMusicUrl=URL.createObjectURL(file);bgMusic.src=currentMusicUrl;musicChip.classList.remove('hidden');musicStatus.textContent=`Loaded: ${file.name}`}
async function loadPublishedMusic(){
  if(editMode)return false;
  try{
    const meta=await fetch('/api/media-versions',{cache:'no-store'}).then(r=>r.json());
    const v=meta.settings?.music_version;
    if(!v)return false;
    bgMusic.src='/api/music?v='+encodeURIComponent(v);
    musicChip.classList.remove('hidden');
    musicStatus.textContent='Published music ready.';
    return true;
  }catch{return false}
}
async function loadSavedMusic(){
  if(!editMode)return loadPublishedMusic();
  const music=await dbGet('music');
  if(music)applyMusicFile(music);
}
musicUploader.addEventListener('change',async()=>{const file=musicUploader.files[0];if(!file)return;if(!/audio\/mpeg|audio\/mp3/i.test(file.type||'')&&!/\.mp3$/i.test(file.name||'')){musicStatus.textContent='Please choose an MP3 file.';return}await dbSet('music',file);applyMusicFile(file);musicStatus.textContent='Ready to publish: '+file.name});
previewMusic.addEventListener('click',async()=>{if(!bgMusic.src){musicStatus.textContent='Upload the song first.';return}if(bgMusic.paused){await bgMusic.play();previewMusic.textContent='Pause preview';musicChip.classList.remove('paused')}else{bgMusic.pause();previewMusic.textContent='Preview music';musicChip.classList.add('paused')}});
clearMusic.addEventListener('click',async()=>{bgMusic.pause();await dbDelete('music');bgMusic.removeAttribute('src');musicChip.classList.add('hidden');musicStatus.textContent='No audio uploaded yet.'});
musicToggle.addEventListener('click',async()=>{if(bgMusic.paused){await bgMusic.play();musicToggle.textContent='Ⅱ';musicChip.classList.remove('paused')}else{bgMusic.pause();musicToggle.textContent='▶';musicChip.classList.add('paused')}});

async function publishMusicToR2(){
  try{
    const music=await dbGet('music');
    if(!music){musicStatus.textContent='Choose an MP3 first.';return}
    if(music.size>25*1024*1024){musicStatus.textContent='MP3 must be under 25 MB.';return}
    if(!await ensureBirthdayAdmin())return;
    publishMusicBtn.disabled=true;
    musicStatus.textContent='Publishing music…';
    let res=await fetch('/api/admin/music',{method:'PUT',headers:{'authorization':'Bearer '+birthdayAdminToken,'content-type':'audio/mpeg'},body:music});
    if(res.status===401){
      sessionStorage.removeItem('birthdayAdminToken');birthdayAdminToken='';
      if(!await ensureBirthdayAdmin())return;
      res=await fetch('/api/admin/music',{method:'PUT',headers:{'authorization':'Bearer '+birthdayAdminToken,'content-type':'audio/mpeg'},body:music});
    }
    const j=await res.json().catch(()=>({}));
    if(!res.ok)throw new Error(j.error||'Music publish failed.');
    musicStatus.textContent='Published ✓ Music is live on the real website.';
  }catch(e){musicStatus.textContent=e.message}
  finally{publishMusicBtn.disabled=false}
}
const publishMusicBtn=document.createElement('button');
publishMusicBtn.type='button';
publishMusicBtn.className='secondary-btn editor-action';
publishMusicBtn.textContent='Publish Music';
publishMusicBtn.addEventListener('click',publishMusicToR2);

const editMode=new URLSearchParams(location.search).get('edit')==='1';

heroUploader?.addEventListener('change',()=>{
  const file=heroUploader.files?.[0];
  if(!file)return;
  if(currentHeroPreviewUrl)URL.revokeObjectURL(currentHeroPreviewUrl);
  currentHeroPreviewUrl=URL.createObjectURL(file);
  if(heroPhoto){heroPhoto.src=currentHeroPreviewUrl;heroPhoto.style.objectPosition='50% 50%'}
  heroPhotoWrap?.classList.remove('hidden');
  if(heroStatus)heroStatus.textContent='Ready to publish: '+file.name;
});

publishHero?.addEventListener('click',async()=>{
  try{
    const file=heroUploader?.files?.[0];
    if(!file){heroStatus.textContent='Choose a hero photo first.';return}
    if(!await ensureBirthdayAdmin())return;
    publishHero.disabled=true;heroStatus.textContent='Publishing hero photo…';
    const blob=await compressPhoto(file),base64=await blobToBase64(blob);
    await birthdayApi('/api/admin/media/hero',{method:'POST',body:JSON.stringify({mime:blob.type,base64})});
    heroStatus.textContent='Published ✓ Hero photo is live.';
    await loadHeroPhoto();
  }catch(e){heroStatus.textContent=e.message}
  finally{publishHero.disabled=false}
});

removeHero?.addEventListener('click',async()=>{
  try{
    if(!confirm('Remove the hero photo from the live website?'))return;
    if(!await ensureBirthdayAdmin())return;
    removeHero.disabled=true;heroStatus.textContent='Removing hero photo…';
    await birthdayApi('/api/admin/media/hero',{method:'DELETE'});
    heroPhotoWrap?.classList.add('hidden');
    heroPhoto?.removeAttribute('src');
    heroStatus.textContent='Hero photo removed.';
  }catch(e){heroStatus.textContent=e.message}
  finally{removeHero.disabled=false}
});

backToTop?.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
window.addEventListener('scroll',()=>{
  if(!backToTop)return;
  backToTop.classList.toggle('show',!story.classList.contains('hidden')&&window.scrollY>650);
},{passive:true});

const captionPresets=[
'Still one of my favorite smiles. ♡',
'You looked so beautiful here.',
'This picture is so you.',
'Your smile made this whole moment better.',
'You make simple moments look special.',
'One of my favorite pictures of you.',
'You looked so happy here, and I love that.',
'This is the kind of smile I never get tired of.',
'You somehow make every place look better.',
'You were glowing in this one. ✨',
'This picture still makes me stop and look.',
'You make ordinary days feel special.',
'One of those moments where you were just being you.',
'You looked way too cute here.',
'I love this little expression on your face.',
'This is one of my favorite versions of you.',
'You made this day one to remember.',
'You looked peaceful here, and I love that.',
'This photo feels warm because of you.',
'You have no idea how pretty you looked here.',
'This smile deserves its own spot here. ♡',
'You looked so confident in this one.',
'I love how happy you look here.',
'You make even random pictures feel worth keeping.',
'This is such a Selena picture.',
'You looked beautiful without even trying.',
'One of those photos that captures your energy perfectly.',
'I love the way you looked at this moment.',
'You made this place feel brighter.',
'Your smile is still my favorite part of this picture.',
'You looked so comfortable and happy here.',
'This one shows exactly why I love taking pictures of you.',
'You were the best part of this day.',
'One of those moments where you looked completely yourself.',
'I love how soft and happy you look here.',
'You somehow make every photo feel more alive.',
'This one just feels like you. ♡',
'I could look at this smile all day.',
'You looked so good here I had to keep this one.',
'This picture reminds me how lucky I am to know you.',
'I love seeing you this happy.',
'You made this moment feel special without even trying.',
'This is one of those pictures I will always keep.',
'You looked adorable here and you know it. 😌',
'I love your face in this one.',
'You were glowing and probably did not even notice.',
'This photo captures one of my favorite things about you: your smile.',
'You looked so genuinely happy here.',
'Just you being beautiful and making it look easy.',
'This is one of those pictures that instantly makes me smile.',
'You were the whole reason this moment felt special.',
'My favorite person, looking like herself. ♡',
'A little moment I never want to forget.',
'I would choose this moment again.',
'One for our little memory book. ♡',
'One of my favorite places: next to you.',
'Just us being us.',
'Always us. ♡'
];

let savedCaptionBySlot={};
const captionEditorsBySlot=new Map();

function refreshCaptionOptions(){
  const used=new Set(Object.values(savedCaptionBySlot).filter(Boolean));
  captionEditorsBySlot.forEach((editor,slot)=>{
    const current=savedCaptionBySlot[slot]||'';
    const select=editor.select;
    const previous=select.value;
    select.innerHTML='';
    const first=document.createElement('option');
    first.value=''; first.textContent='Choose a caption';
    select.appendChild(first);
    captionPresets.forEach(t=>{
      if(used.has(t)&&t!==current)return;
      const o=document.createElement('option');
      o.value=t; o.textContent=t;
      select.appendChild(o);
    });
    if(current&&captionPresets.includes(current))select.value=current;
    else if(previous&&[...select.options].some(o=>o.value===previous))select.value=previous;
  });
}

const captionPanel=document.createElement('div');
captionPanel.style.cssText='display:grid;gap:14px;margin-top:16px';

function makeCaptionEditor(slot,url,current,position='50,50'){
  const box=document.createElement('div');
  box.style.cssText='border:1px solid #ead9dc;border-radius:16px;padding:12px;background:#fffafa;display:grid;gap:9px';
  const frame=document.createElement('div');
  frame.style.cssText='width:100%;aspect-ratio:4/5;overflow:hidden;border-radius:12px;background:#eee;touch-action:none;cursor:grab;position:relative';
  const img=document.createElement('img');
  img.src=url; img.alt='Memory '+slot;
  img.draggable=false;
  img.style.cssText='width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;user-select:none';
  const pos=String(position||'50,50').split(',');
  let x=Math.max(0,Math.min(100,Number(pos[0])||50));
  let y=Math.max(0,Math.min(100,Number(pos[1])||50));
  const applyPos=()=>img.style.objectPosition=x+'% '+y+'%';
  applyPos();
  frame.appendChild(img);
  let dragging=false,lastX=0,lastY=0;
  frame.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;frame.setPointerCapture?.(e.pointerId);frame.style.cursor='grabbing'});
  frame.addEventListener('pointermove',e=>{if(!dragging)return;const rect=frame.getBoundingClientRect();x=Math.max(0,Math.min(100,x+(e.clientX-lastX)/Math.max(1,rect.width)*100));y=Math.max(0,Math.min(100,y+(e.clientY-lastY)/Math.max(1,rect.height)*100));lastX=e.clientX;lastY=e.clientY;applyPos()});
  const endDrag=()=>{dragging=false;frame.style.cursor='grab'};
  frame.addEventListener('pointerup',endDrag);frame.addEventListener('pointercancel',endDrag);
  const dragHint=document.createElement('small');dragHint.textContent='Drag photo to adjust what shows in the frame';dragHint.style.color='#816d73';
  const title=document.createElement('strong'); title.textContent='Photo '+slot;
  const select=document.createElement('select');
  select.style.cssText='width:100%;padding:10px;border:1px solid #ddd;border-radius:10px;background:white';
  const first=document.createElement('option'); first.value=''; first.textContent='Choose a caption'; select.appendChild(first);
  captionPresets.forEach(t=>{const o=document.createElement('option');o.value=t;o.textContent=t;if(t===current)o.selected=true;select.appendChild(o)});
  const input=document.createElement('input');
  input.type='text'; input.maxLength=160; input.placeholder='Or write your own caption…';
  input.value=current&&!captionPresets.includes(current)?current:'';
  input.style.cssText='width:100%;box-sizing:border-box;padding:10px;border:1px solid #ddd;border-radius:10px';
  select.addEventListener('change',()=>{if(select.value)input.value=select.value});
  const savePos=document.createElement('button');savePos.type='button';savePos.className='secondary-btn editor-action';savePos.textContent='Save Position';
  const save=document.createElement('button'); save.type='button'; save.className='secondary-btn editor-action'; save.textContent='Save Caption';
  const deletePhoto=document.createElement('button');deletePhoto.type='button';deletePhoto.className='secondary-btn editor-action';deletePhoto.textContent='Delete Photo';deletePhoto.style.color='#a23b4a';
  const msg=document.createElement('p'); msg.className='editor-status';
  savePos.addEventListener('click',async()=>{try{if(!await ensureBirthdayAdmin())return;savePos.disabled=true;msg.textContent='Saving position…';await birthdayApi('/api/admin/position/memory'+slot,{method:'POST',body:JSON.stringify({x,y})});msg.textContent='Position saved ✓';}catch(e){msg.textContent=e.message}finally{savePos.disabled=false}});
  save.addEventListener('click',async()=>{try{if(!await ensureBirthdayAdmin())return;save.disabled=true;msg.textContent='Saving caption…';const caption=input.value.trim()||select.value;await birthdayApi('/api/admin/caption/memory'+slot,{method:'POST',body:JSON.stringify({caption})});savedCaptionBySlot[slot]=caption;refreshCaptionOptions();msg.textContent='Caption saved ✓';}catch(e){msg.textContent=e.message}finally{save.disabled=false}});
  deletePhoto.addEventListener('click',async()=>{try{if(!confirm('Delete this photo from the live website?'))return;if(!await ensureBirthdayAdmin())return;deletePhoto.disabled=true;msg.textContent='Deleting photo…';await birthdayApi('/api/admin/media/memory'+slot,{method:'DELETE'});delete savedCaptionBySlot[slot];msg.textContent='Deleted ✓';await loadCaptionEditors();}catch(e){msg.textContent=e.message}finally{deletePhoto.disabled=false}});
  box.append(frame,dragHint,title,select,input,savePos,save,deletePhoto,msg);
  captionEditorsBySlot.set(slot,{select,input});
  return box;
}

async function loadCaptionEditors(){
  if(!editMode)return;
  try{
    const j=await fetch('/api/media-versions',{cache:'no-store'}).then(r=>r.json());
    captionPanel.innerHTML='';
    captionEditorsBySlot.clear();
    savedCaptionBySlot={};
    for(let i=1;i<=20;i++){
      const v=j.settings?.['media_memory'+i+'_version'];
      if(!v)continue;
      const current=j.settings?.['media_memory'+i+'_caption']||'';
      savedCaptionBySlot[i]=current;
      const position=j.settings?.['media_memory'+i+'_position']||'50,50';
      captionPanel.appendChild(makeCaptionEditor(i,'/api/site-media/memory'+i+'?v='+encodeURIComponent(v),current,position));
    }
    refreshCaptionOptions();
  }catch{}
}

const photoPublishStatus=document.createElement('p');photoPublishStatus.className='editor-status';photoPublishStatus.textContent='Choose photos, then publish them to the live website.';
const publishPhotosBtn=document.createElement('button');publishPhotosBtn.type='button';publishPhotosBtn.className='secondary-btn editor-action';publishPhotosBtn.textContent='Publish Photos';publishPhotosBtn.addEventListener('click',publishPhotos);
if(editMode){editToggle.classList.remove('hidden');photoUploader?.parentElement?.append(publishPhotosBtn,photoPublishStatus,captionPanel);musicStatus?.parentElement?.append(publishMusicBtn);loadCaptionEditors()}
editToggle.addEventListener('click',()=>editorPanel.classList.remove('hidden'));
closeEditor.addEventListener('click',()=>editorPanel.classList.add('hidden'));

(async()=>{try{await openDB();await Promise.all([loadSavedPhotos(),loadSavedMusic(),loadHeroPhoto()])}catch(e){console.warn('Asset loading unavailable:',e)}})();
