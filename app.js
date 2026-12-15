const $=id=>document.getElementById(id);
const audio=$('audio');let tracks=[],index=-1,shuffle=false,repeat=false,db;
const request=indexedDB.open('MusicOneDB',1);
request.onupgradeneeded=e=>e.target.result.createObjectStore('tracks',{keyPath:'id',autoIncrement:true});
request.onsuccess=async e=>{db=e.target.result;const tx=db.transaction('tracks','readonly');const req=tx.objectStore('tracks').getAll();req.onsuccess=()=>{tracks=req.result||[];render();}};
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2200)}
function format(t){if(!Number.isFinite(t))return'0:00';return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function render(){$('count').textContent=tracks.length+' 首歌曲';$('songs').innerHTML='';if(!tracks.length){$('songs').innerHTML='<div class="empty">还没有歌曲<br><small>点击「添加音乐」导入设备中的音频文件</small></div>';return}tracks.forEach((t,i)=>{const el=document.createElement('div');el.className='song'+(i===index?' active':'');el.innerHTML='<div class="cover">♫</div><div class="song-info"><b></b><small>本地音乐</small></div><button aria-label="播放">▶</button>';el.querySelector('b').textContent=t.name;el.onclick=()=>play(i);$('songs').append(el)})}
async function addFiles(files){for(const f of files){if(!f.type.startsWith('audio/'))continue;await new Promise(resolve=>{const tx=db.transaction('tracks','readwrite');tx.objectStore('tracks').add({name:f.name.replace(/\.[^.]+$/,''),blob:f});tx.oncomplete=resolve})}const req=db.transaction('tracks','readonly').objectStore('tracks').getAll();req.onsuccess=()=>{tracks=req.result||[];render();toast('已添加 '+files.length+' 个文件')}}
function play(i){if(!tracks.length)return;index=(i+tracks.length)%tracks.length;const t=tracks[index];if(audio.src)URL.revokeObjectURL(audio.src);audio.src=URL.createObjectURL(t.blob);$('nowTitle').textContent=t.name;$('nowArtist').textContent='本地音乐';render();audio.play().then(()=>$('play').textContent='Ⅱ').catch(()=>toast('无法播放此音频格式'))}
$('addBtn').onclick=$('emptyAdd').onclick=()=>$('fileInput').click();
$('fileInput').onchange=e=>{if(db)addFiles([...e.target.files]);else toast('音乐库正在初始化，请稍后再试');e.target.value=''};
$('play').onclick=()=>{if(index<0){if(tracks.length)play(0);else toast('请先添加音乐');return}if(audio.paused)audio.play();else audio.pause()};
$('prev').onclick=()=>play(index-1);$('next').onclick=()=>play(index+1);
audio.onplay=()=>$('play').textContent='Ⅱ';audio.onpause=()=>$('play').textContent='▶';audio.ontimeupdate=()=>{$('seek').value=audio.duration?audio.currentTime/audio.duration*100:0;$('currentTime').textContent=format(audio.currentTime);$('duration').textContent=format(audio.duration)};
$('seek').oninput=e=>{if(audio.duration)audio.currentTime=audio.duration*e.target.value/100};
audio.onended=()=>{if(repeat)play(index);else if(shuffle&&tracks.length)play(Math.floor(Math.random()*tracks.length));else if(index<tracks.length-1)play(index+1)};
$('shuffle').onclick=()=>{shuffle=!shuffle;toast(shuffle?'随机播放已开启':'随机播放已关闭')};
$('repeat').onclick=()=>{repeat=!repeat;toast(repeat?'单曲循环已开启':'单曲循环已关闭')};
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
