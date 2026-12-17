/* Game mini vừa học vừa chơi: dùng chung kho câu hỏi của các bài học */
(function(){
const G={};window.GAMES=G;
const GQ=6,LIV=5;           // mỗi game ~6 câu, 5 trái tim: chơi nhiều hơn học, sai chỉ mất chút xíu
let C;                      // window.IC3, nạp lúc mở game
let timers=[],raf=null,keyH=null,music=null;
const $=s=>document.querySelector(s);

/* ================= ÂM THANH ================= */
let AC,master;
function ac(){if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.9;master.connect(AC.destination)}if(AC.state==='suspended')AC.resume();return AC}
const on=()=>C&&C.sound();
function tone(f,t,d,type='triangle',v=.2,dest){const a=ac(),o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,a.currentTime+t);g.gain.setValueAtTime(.0001,a.currentTime+t);g.gain.exponentialRampToValueAtTime(v,a.currentTime+t+.015);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+t+d);o.connect(g).connect(dest||master);o.start(a.currentTime+t);o.stop(a.currentTime+t+d+.05);return o}
function noise(t,d,v=.3,hp=800){const a=ac(),n=a.sampleRate*d,b=a.createBuffer(1,n,a.sampleRate),ch=b.getChannelData(0);for(let i=0;i<n;i++)ch[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type='highpass';f.frequency.value=hp;const g=a.createGain();g.gain.value=v;s.connect(f).connect(g).connect(master);s.start(a.currentTime+t)}
const SFX={
 ok(){[784,988,1319].forEach((f,i)=>tone(f,i*.07,.18,'square',.08));tone(1568,.21,.3,'triangle',.12)},
 bad(){tone(220,0,.18,'sawtooth',.12);tone(165,.15,.3,'sawtooth',.12)},
 pop(){noise(0,.12,.5,1500);tone(900,0,.06,'square',.06)},
 tick(){tone(1800,0,.03,'square',.05)},
 whoosh(){noise(0,.4,.25,300);const o=tone(300,0,.4,'sawtooth',.05);o.frequency.exponentialRampToValueAtTime(1200,AC.currentTime+.4)},
 crash(){noise(0,.5,.5,100);tone(90,0,.4,'square',.12)},
 piece(){tone(660,0,.08,'triangle',.15);tone(990,.06,.12,'triangle',.15)},
 coin(){tone(988,0,.08,'square',.08);tone(1319,.08,.25,'square',.08)},
 win(){[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,i*.12,.25,'square',.08));tone(1047,.75,.8,'triangle',.15)},
 lose(){[523,466,415,392].forEach((f,i)=>tone(f,i*.22,.3,'triangle',.15))},
 bell(){[0,.9].forEach(t=>[[880,1],[1760,.5],[2430,.35],[3520,.2],[4950,.12]].forEach(([f,v])=>tone(f,t,2.2,'sine',.16*v)));noise(0,.08,.25,3000)},
 go(){[0,.5,1].forEach(t=>tone(440,t,.25,'square',.1));tone(880,1.5,.6,'square',.12)}
};
function sfx(k){if(!on())return;try{SFX[k]()}catch(e){}}

/* nhạc nền vui nhộn, tự sinh */
const SONGS={
 happy:{bpm:132,mel:[72,76,79,76,74,77,81,77,72,76,79,84,83,79,76,74],bass:[48,48,53,53,48,48,55,55]},
 race:{bpm:168,mel:[76,76,79,76,81,79,76,74,76,76,79,83,81,79,76,79],bass:[45,45,45,52,43,43,43,50]},
 calm:{bpm:108,mel:[67,72,76,72,69,72,77,72,67,71,74,79,77,74,71,67],bass:[48,48,45,45,41,41,43,43]},
 tense:{bpm:120,mel:[69,0,72,0,76,0,72,0,68,0,71,0,76,0,71,0],bass:[45,45,45,45,44,44,44,44]}};
const mf=n=>440*2**((n-69)/12);
function startMusic(name){stopMusic();if(!on()||!G.musicOn)return;try{ac()}catch(e){return}const S=SONGS[name]||SONGS.happy;const step=60/S.bpm/2;let i=0;const bus=AC.createGain();bus.gain.value=.35;bus.connect(master);
 const tick=()=>{if(!on()||!G.musicOn)return;const n=S.mel[i%S.mel.length];if(n)tone(mf(n),0,step*.9,'square',.05,bus);if(i%2===0){const b=S.bass[(i/2|0)%S.bass.length];tone(mf(b),0,step*1.8,'triangle',.12,bus)}if(i%4===0)noise(0,.05,.06,4000);if(i%8===4)noise(0,.12,.08,1200);i++};
 tick();music={id:setInterval(tick,step*1000),bus}}
function stopMusic(){if(music){clearInterval(music.id);try{music.bus.disconnect()}catch(e){}music=null}}
G.musicOn=(()=>{try{return localStorage.getItem('ic3nhi_music')!=='0'}catch(e){return true}})();
/* ================= KHO CÂU HỎI ================= */
const strip=h=>String(h).replace(/<[^>]*>/g,'').trim();
function bankOf(L){const out=[];L.quiz.forEach(q=>{
  if(q.t==='one'&&!q.img)out.push({q:q.q,o:q.o.slice(),a:q.a});
  if(q.t==='multi'){const good=q.a[Math.random()*q.a.length|0];const wr=q.o.map((_,k)=>k).filter(k=>!q.a.includes(k));const ks=C.shuffle([good,...wr]).slice(0,4);if(!ks.includes(good))ks[0]=good;out.push({q:q.q.replace(/\s*\(chọn \d\)/i,''),o:ks.map(k=>q.o[k]),a:ks.indexOf(good)})}
  if(q.t==='match')q.p.forEach((p,k)=>{const others=C.shuffle(q.p.map((_,j)=>j).filter(j=>j!==k)).slice(0,2);const ks=C.shuffle([k,...others]);out.push({q:`"${strip(p[0])}" là gì?`,o:ks.map(j=>q.p[j][1]),a:ks.indexOf(k)})});
 });return out}
// câu ngắn, dễ đọc cho học sinh lớp 5
const easy=q=>q.q.length<=80&&q.o.every(o=>String(o).length<=46);
// kho câu hỏi game: nửa câu của bài hiện tại, nửa câu ôn các bài đã học trước đó
function bank(lid){const L=C.LESSONS.find(l=>l.id===lid);
 if(lid==='all'||!L)return C.shuffle([].concat(...C.LESSONS.map(bankOf)).filter(easy));
 const cur=bankOf(L);let A=C.shuffle(cur.filter(easy));if(A.length<4)A=A.concat(C.shuffle(cur.filter(q=>!easy(q))));
 const B=C.shuffle([].concat(...C.LESSONS.filter(l=>l.o<L.o).map(bankOf)).filter(easy));
 const out=[];while(A.length||B.length){if(A.length)out.push(A.shift());if(B.length)out.push(B.shift());if(out.length>=40)break}
 return out}
// trộn đáp án, giữ đáp án đúng, cắt còn n lựa chọn
function prep(q,n){let ks=q.o.map((_,k)=>k);const wr=C.shuffle(ks.filter(k=>k!==q.a)).slice(0,n-1);ks=C.shuffle([q.a,...wr]);return{q:q.q,o:ks.map(k=>q.o[k]),a:ks.indexOf(q.a)}}

const KEYWORDS={
 b14:[['BROWSER','Chương trình giúp em truy cập các trang Web (Trình duyệt Web)'],['URL','Địa chỉ duy nhất của mỗi trang Web'],['ADDRESS BAR','Nơi nhập địa chỉ trang Web, ở phần đầu cửa sổ trình duyệt'],['SEARCH BOX','Khung để gõ từ khoá tìm kiếm'],['SAFARI','Trình duyệt Web của Apple'],['FIREFOX','Trình duyệt Web của Mozilla'],['CHROME','Trình duyệt Web của Google'],['EDGE','Trình duyệt Web của Microsoft'],['TITLE','Tiêu đề trang Web, mô tả ngắn gọn nội dung trang'],['ENTER','Phím em nhấn sau khi gõ URL']],
 b15:[['TAB','Thẻ trình duyệt, giúp mở nhiều trang Web cùng lúc'],['NEW TAB','Ctrl + T dùng để mở cái này'],['CLOSE','Ctrl + W dùng để làm việc này với thẻ (tiếng Anh)'],['WINDOW','Cửa sổ trình duyệt (tiếng Anh)'],['BROWSER','Trình duyệt Web (tiếng Anh)']],
 b17:[['TEXT','Văn bản, thông tin làm từ chữ viết và kí tự (tiếng Anh)'],['IMAGE','Hình ảnh, những gì ta thấy bằng mắt (tiếng Anh)'],['FONT','Phông chữ (tiếng Anh)'],['FORMAT','Định dạng, làm đẹp tài liệu (tiếng Anh)'],['DOCUMENT','Tài liệu (tiếng Anh)'],['PRESENTATION','Bản trình chiếu (tiếng Anh)'],['SLIDE','Một trang chiếu trong bản trình chiếu'],['FILE','Tập tin, tài liệu tạo ra từ chương trình máy tính'],['POWERPOINT','Phần mềm tạo bản trình chiếu của Microsoft']],
 b16:[['HISTORY','Lịch sử duyệt Web, mở bằng Ctrl + H'],['BOOKMARKS','Tên của tính năng đánh dấu trang trong Google Chrome'],['FAVORITES','Tên của tính năng đánh dấu trang trong Microsoft Edge'],['DONE','Nút em chọn để hoàn thành đánh dấu trang'],['FOLDER','Thư mục để cất trang đã đánh dấu (tiếng Anh)'],['BOOKMARK BAR','Thanh chứa các trang Web đã được đánh dấu']]};
/* Từ khoá tiếng Anh ngắn gọn cho từng bài: [TỪ, nghĩa tiếng Việt ngắn] (vòng quay + lật thẻ) */
const KW={
 b01:[['MOUSE','Chuột'],['KEYBOARD','Bàn phím'],['MONITOR','Màn hình'],['PRINTER','Máy in'],['SPEAKER','Loa'],['WEBCAM','Máy quay'],['USB','Cổng USB'],['HEADSET','Tai nghe có micro']],
 b03:[['SOFTWARE','Phần mềm'],['WINDOWS','HĐH của Microsoft'],['LINUX','HĐH mã nguồn mở'],['ANDROID','HĐH điện thoại'],['APP','Ứng dụng'],['WORD','Phần mềm soạn thảo']],
 b05:[['FILE','Tập tin'],['FOLDER','Thư mục'],['PDF','Đuôi tài liệu PDF'],['ZIP','Tập tin nén'],['RENAME','Đổi tên'],['DELETE','Xoá']],
 b07:[['PHONE','Điện thoại'],['TABLET','Máy tính bảng'],['LAPTOP','Máy tính xách tay'],['CHARGER','Bộ sạc'],['BATTERY','Pin'],['ZOOM','Phóng to']],
 b08:[['INTERNET','Mạng toàn cầu'],['WIFI','Mạng không dây'],['ROUTER','Bộ phát Wifi'],['NETWORK','Mạng'],['CABLE','Dây cáp'],['DATA','Dữ liệu']],
 b09:[['MEDIA','Truyền thông'],['SAFE','An toàn'],['FRIEND','Bạn bè'],['KIND','Tử tế'],['HELP','Giúp đỡ'],['REPORT','Báo cáo']],
 b10:[['PASSWORD','Mật khẩu'],['SECRET','Bí mật'],['STRONG','Mạnh'],['WEAK','Yếu'],['NAME','Tên'],['ADDRESS','Địa chỉ']],
 b11:[['SECURITY','Bảo mật'],['VIRUS','Phần mềm độc hại'],['LOCK','Khoá'],['CLEAN','Vệ sinh'],['BAG','Túi, balo'],['SHUT DOWN','Tắt máy']],
 b12:[['HEALTH','Sức khoẻ'],['POSTURE','Tư thế'],['BREAK','Nghỉ giải lao'],['SCREEN TIME','Thời gian dùng màn hình'],['CHAIR','Cái ghế'],['EYES','Đôi mắt']],
 b13:[['WEBSITE','Trang Web'],['WEBPAGE','Một trang thông tin'],['SEARCH','Tìm kiếm'],['GOOGLE','Công cụ tìm kiếm'],['RESEARCH','Nghiên cứu'],['ONLINE','Trực tuyến']],
 b14:[['BROWSER','Trình duyệt'],['URL','Địa chỉ trang Web'],['CHROME','Trình duyệt của Google'],['SAFARI','Trình duyệt của Apple'],['EDGE','Trình duyệt của Microsoft'],['TITLE','Tiêu đề']],
 b15:[['TAB','Thẻ trình duyệt'],['NEW TAB','Thẻ mới'],['CLOSE','Đóng'],['WINDOW','Cửa sổ'],['OPEN','Mở']],
 b16:[['HISTORY','Lịch sử'],['BOOKMARK','Đánh dấu trang'],['FAVORITES','Mục yêu thích'],['DONE','Xong'],['STAR','Ngôi sao']],
 b17:[['TEXT','Văn bản'],['IMAGE','Hình ảnh'],['FONT','Phông chữ'],['DOCUMENT','Tài liệu'],['SLIDE','Trang chiếu'],['FORMAT','Định dạng']],
 b18:[['SAVE','Lưu'],['OPEN','Mở'],['NEW','Tạo mới'],['TEMPLATE','Mẫu có sẵn'],['BLANK','Trang trắng'],['PRINT','In']],
 b19:[['FILE','Thẻ File'],['TITLE','Thanh tiêu đề'],['RIBBON','Thanh lệnh'],['SCREENTIP','Mẹo màn hình'],['BACKSTAGE','Hậu trường'],['TOOLBAR','Thanh công cụ']],
 b20:[['TAB','Thẻ'],['GROUP','Nhóm lệnh'],['ICON','Biểu tượng'],['HOME','Thẻ Trang chủ'],['INSERT','Thẻ Chèn'],['MORE','Thêm']],
 b21:[['ENTER','Xuống dòng'],['DELETE','Xoá bên phải'],['BACKSPACE','Xoá bên trái'],['SHIFT','Phím viết hoa'],['FIND','Tìm kiếm'],['CURSOR','Con trỏ']],
 b22:[['POWERPOINT','Phần mềm trình chiếu'],['SLIDE','Trang chiếu'],['PROJECTOR','Máy chiếu'],['SCREEN','Màn chiếu'],['TEMPLATE','Mẫu'],['PLACEHOLDER','Khung nhập']],
 b23:[['SAVE','Lưu'],['CLOSE','Đóng'],['RECENT','Gần đây'],['BROWSE','Duyệt tìm'],['BLANK','Bài trống'],['EXIT','Thoát']],
 b24:[['TITLE','Tiêu đề'],['AGENDA','Mục lục'],['SUMMARY','Tóm tắt'],['CONTENT','Nội dung'],['FONT SIZE','Cỡ chữ']],
 b25:[['NEW SLIDE','Slide mới'],['DELETE','Xoá'],['SORTER','Sắp xếp'],['MOVE','Di chuyển'],['SELECT','Chọn']],
 b26:[['PICTURE','Hình ảnh'],['INSERT','Chèn'],['IMAGES','Nhóm hình ảnh'],['FONT','Phông chữ'],['COLOR','Màu sắc']],
 b27:[['DOCUMENT','Tài liệu'],['CAPS LOCK','Phím chữ in hoa'],['ESC','Phím huỷ'],['TAB','Phím lùi vào'],['ENTER','Phím xuống dòng'],['ESSAY','Bài luận']]};
const lsUpTo=lid=>{const L=C.LESSONS.find(l=>l.id===lid);return lid==='all'||!L?C.LESSONS:C.LESSONS.filter(l=>l.o<=L.o)};
// từ khoá: ưu tiên bài hiện tại, thêm từ các bài trước
function kwPool(lid,n){const cur=C.shuffle((KW[lid]||[]).slice());const old=C.shuffle([].concat(...lsUpTo(lid).filter(l=>l.id!==lid).map(l=>KW[l.id]||[])));const seen=new Set(),out=[];
 const take=a=>{for(const w of a){if(out.length>=n)break;if(!seen.has(w[0])){seen.add(w[0]);out.push(w)}}};
 const half=Math.ceil(n/2);take(cur.slice(0,old.length?half:n));take(old);take(cur);return C.shuffle(out)}

const PUZZLE_IMG={b14:'s14',b15:'s20',b16:'s29',all:'s12'};

/* ================= KHUNG CHUNG ================= */
const GAMELIST=[
 {id:'dua-xe',name:'Đua xe tri thức',icon:'🏎️',color:'linear-gradient(135deg,#ff4d4d,#ff9f43)',desc:'Lái xe vào làn có đáp án đúng để tăng tốc, về đích trước xe Robot!'},
 {id:'chuong-vang',name:'Leo tháp chuông vàng',icon:'🔔',color:'linear-gradient(135deg,#ffc93c,#ff9f43)',desc:'Trả lời đúng liên tiếp để leo lên đỉnh tháp và rung chuông vàng!'},
 {id:'vong-quay',name:'Vòng quay từ khoá',icon:'🎡',color:'linear-gradient(135deg,#2ecf9a,#3aa0ff)',desc:'Quay vòng quay, đoán từng chữ cái của từ khoá tin học.'},
 {id:'ban-bong',name:'Bắn bóng bay',icon:'🎈',color:'linear-gradient(135deg,#8a6cff,#ff6bd5)',desc:'Chạm vào quả bóng mang đáp án đúng trước khi bóng bay mất!'},
 {id:'khung-long',name:'Khủng long chạy',icon:'🦖',color:'linear-gradient(135deg,#2ecf9a,#7bd35a)',desc:'Chạy chạm vào hộp đáp án đúng, nhảy qua hộp đáp án sai!'},
 {id:'cau-ca',name:'Câu cá tri thức',icon:'🎣',color:'linear-gradient(135deg,#25b0e8,#3a6cff)',desc:'Thả cần câu trúng con cá mang đáp án đúng, coi chừng cá mập!'},
 {id:'phi-thuyen',name:'Phi thuyền bắn thiên thạch',icon:'🚀',color:'linear-gradient(135deg,#3b2d8f,#8a6cff)',desc:'Lái phi thuyền, bắn trúng thiên thạch có đáp án đúng!'},
 {id:'ran',name:'Rắn săn mồi',icon:'🐍',color:'linear-gradient(135deg,#7bd35a,#25b0a8)',desc:'Điều khiển rắn ăn quả có đáp án đúng để dài ra!'},
 {id:'chuot-chui',name:'Đập chuột chũi',icon:'🔨',color:'linear-gradient(135deg,#ff9f43,#c0753a)',desc:'Đập thật nhanh vào chú chuột mang đáp án đúng!'},
 {id:'lat-the',name:'Lật thẻ trí nhớ',icon:'🃏',color:'linear-gradient(135deg,#ff6b8b,#ffb020)',desc:'Lật thẻ tìm cặp từ tiếng Anh và nghĩa tiếng Việt. Ai nhớ giỏi nhất?'},
 {id:'to-mau',name:'Tô màu vui nhộn',icon:'🖍️',color:'linear-gradient(135deg,#3ccf91,#ffd43b)',desc:'Trả lời đúng để mở hộp màu mới, tô thật đẹp bức tranh!'},
 {id:'ve-tranh',name:'Hoạ sĩ nhí',icon:'🎨',color:'linear-gradient(135deg,#8a6cff,#3aa0ff)',desc:'Vẽ tranh theo đề bài, trả lời đúng để mở thêm màu và hình dán!'},
 {id:'xep-hinh',hidden:true,name:'Xếp hình bí ẩn',icon:'🧩',color:'linear-gradient(135deg,#ff9f43,#ff6b8b)',desc:'Trả lời đúng để nhận mảnh ghép, ghép lại thành bức tranh trong bài học.'}];
G.list=GAMELIST.filter(g=>!g.hidden);   // bỏ hidden:true để mở lại game
const UNLOCK_ALL=true;   // TẠM THỜI mở khoá tất cả game để xem thử; đổi thành false để khoá lại
const done=lid=>{if(UNLOCK_ALL)return true;const p=C.prog();const ok=id=>!!(p.lessons[id]&&p.lessons[id].perfect);return lid==='all'?C.LESSONS.every(l=>ok(l.id)):ok(lid)};
G.unlockedLesson=lid=>{C=C||window.IC3;return done(lid)};
function stop(){if(G._rs){removeEventListener('resize',G._rs);G._rs=null}if(G._ku){removeEventListener('keyup',G._ku);G._ku=null}timers.forEach(t=>{clearInterval(t);clearTimeout(t)});timers=[];if(raf)cancelAnimationFrame(raf);raf=null;if(keyH)removeEventListener('keydown',keyH);keyH=null;stopMusic()}
G.stop=stop;
const later=(f,ms)=>{const t=setTimeout(f,ms);timers.push(t);return t};
const every=(f,ms)=>{const t=setInterval(f,ms);timers.push(t);return t};
function saveBest(gid,lid,score){const p=C.prog();p.games=p.games||{};const k=gid+':'+lid;const old=p.games[k]||0;if(score>old)p.games[k]=score;C.saveProg(p);return{best:Math.max(old,score),rec:score>old&&old>0}}
const bestOf=(gid,lid)=>((C.prog().games||{})[gid+':'+lid])||0;

function shell(g,lid,inner){const L=C.LESSONS.find(l=>l.id===lid);
 C.app.innerHTML=`<div class="gm-top"><button class="btn ghost" id="gback">← Danh sách game</button><span class="chip">${g.icon} ${g.name}</span><span class="chip">📚 ${L?L.n:''}</span><span class="sp"></span><button class="chip" id="gmus">${G.musicOn?'🎵 Nhạc: bật':'🔇 Nhạc: tắt'}</button></div><div class="gm-stage" style="--gc:${g.color}">${inner}</div>`;
 $('#gback').onclick=()=>{stop();C.go('game-'+lid)};
 $('#gmus').onclick=()=>{G.musicOn=!G.musicOn;try{localStorage.setItem('ic3nhi_music',G.musicOn?'1':'0')}catch(e){}$('#gmus').textContent=G.musicOn?'🎵 Nhạc: bật':'🔇 Nhạc: tắt';if(G.musicOn)startMusic(G.cur);else stopMusic()}}
function endScreen(g,lid,score,title,sub,good,flag){stop();const b=saveBest(g.id,lid,score);const rw=reward(score,flag);if(good){sfx('win');C.confetti()}else sfx('lose');
 const st=C.app.querySelector('.gm-stage');if(!st)return;st.innerHTML=`<div class="gm-end"><div style="max-width:190px;margin:auto">${C.owl(good?'grad':'sad')}</div><h2>${title}</h2><p>${sub}</p><div class="gm-score">${score} điểm</div><p>Kỷ lục của em: <b>${b.best}</b>${b.rec?' · 🚀 Kỷ lục mới!':''}</p><p class="gm-coin">+${rw.coins} 🪙 xu · Em đang có <b>${rw.total}</b> xu</p>${rw.nb.map(x=>`<div class="gm-badge">${x.icon} Huy hiệu mới: <b>${x.name}</b></div>`).join('')}<div class="row"><button class="btn sun" id="again">🔁 Chơi lại</button><button class="btn" id="other">🎮 Chọn game khác</button><button class="btn ghost" id="toshop">🛍️ Cửa hàng</button></div></div>`;$('#toshop').onclick=()=>C.go('game-shop');if(rw.nb.length)later(()=>sfx('coin'),600);
 $('#again').onclick=()=>play(g,lid);$('#other').onclick=()=>C.go('game-'+lid)}
function qPanel(q,colors){return `<div class="gm-q">${C.esc(q.q)}</div><div class="gm-opts">${q.o.map((o,k)=>`<div class="gm-opt" style="--oc:${colors[k]}"><b>${'ABCD'[k]}</b><span>${C.esc(o)}</span></div>`).join('')}</div>`}
const COL=['#3aa0ff','#ff6b8b','#2ecf9a','#ffb020'];

/* danh sách game theo bài: mở khoá khi trắc nghiệm đúng 100% */
G.cards=(f)=>{C=C||window.IC3;return C.LESSONS.filter(f||(()=>1)).map(L=>{const u=done(L.id);return`<button class="isl" style="background:${L.color};min-height:150px;${u?'':'filter:grayscale(.7);opacity:.75'}" data-gl="${L.id}"><span class="big">${u?'🎮':'🔒'}</span><span class="n">${L.n}</span><h3>Game: ${L.title}</h3><p>${u?G.list.length+' trò chơi đang chờ em!':'Làm trắc nghiệm đúng 100% để mở khoá.'}</p><span class="st" style="font-size:16px">${u?'▶ Chọn game':'🔒 Chưa mở khoá'}</span></button>`}).join('')};
G.open=function(rest){C=window.IC3;stop();if(rest==='shop')return shopPage();const L=C.LESSONS.find(l=>l.id===rest);if(!L)return hub();
 if(!done(L.id)){C.app.innerHTML=`<div class="gm-top"><button class="btn ghost" id="gback">← Game mini</button></div><section class="card hero"><div><span class="chip">🔒 ${L.n}</span><h1 style="margin-top:10px">Game: ${L.title}</h1><p>Em hãy học <b>${L.n}</b> rồi làm trắc nghiệm đúng <b>100%</b> để mở khoá ${G.list.length} trò chơi nhé!</p><button class="btn sun" id="tolesson">📖 Học ${L.n}</button></div><div class="gm-hero" style="background:${L.color};filter:grayscale(.6)"><span>🔒</span></div></section>`;$('#gback').onclick=()=>C.go('game');$('#tolesson').onclick=()=>C.go(L.id);return}
 C.app.innerHTML=`<div class="gm-top"><button class="btn ghost" id="gback">← Trang chủ</button><span class="chip">${L.icon} ${L.n}</span></div><section class="sec" style="margin-top:0"><h2>🎮 Chọn trò chơi em thích nhé!</h2><div class="row" style="justify-content:flex-start">${G.shopBtn()}</div><p style="color:var(--mute);font-weight:700;margin-top:-6px">Câu hỏi trong game lấy từ ${L.n}: ${C.esc(L.title)}</p><div class="grid">${G.list.map(g=>`<button class="isl" style="background:${g.color};min-height:170px" data-g="${g.id}"><span class="big">${g.icon}</span><span class="n">Game mini</span><h3>${g.name}</h3><p>${g.desc}</p><span class="st" style="font-size:16px">🏅 Kỷ lục: ${bestOf(g.id,L.id)}</span></button>`).join('')}</div></section>`;
 $('#gshop').onclick=()=>C.go('game-shop');$('#gback').onclick=()=>C.go('');C.app.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{try{ac()}catch(e){}play(G.list.find(x=>x.id===b.dataset.g),L.id)})};
function hub(){C.app.innerHTML=`<div class="gm-top"><button class="btn ghost" id="gback">← Trang chủ</button></div><section class="sec" style="margin-top:0"><h2>🎮 Game mini vừa học vừa chơi</h2><div class="row" style="justify-content:flex-start">${G.shopBtn()}</div><div class="grid">${G.cards()}</div></section>`;$('#gshop').onclick=()=>C.go('game-shop');
 $('#gback').onclick=()=>C.go('');C.app.querySelectorAll('[data-gl]').forEach(b=>b.onclick=()=>C.go('game-'+b.dataset.gl))}
function play(g,lid){stop();({'xep-hinh':puzzle,'dua-xe':race,'ban-bong':balloons,'vong-quay':wheel,'chuong-vang':tower,'khung-long':dino,'cau-ca':fishing,'phi-thuyen':space,'ran':snake,'chuot-chui':mole,'lat-the':memory,'to-mau':coloring,'ve-tranh':drawing})[g.id](g,lid);scrollTo(0,0)}

/* tiện ích cho các game hành động */
function cvsSetup(){const cv=$('#cv'),x=cv.getContext('2d');const o={cv,x,W:0,H:0};const fit=()=>{const r=cv.getBoundingClientRect(),d=devicePixelRatio||1;o.W=r.width;o.H=r.height;cv.width=o.W*d;cv.height=o.H*d;x.setTransform(d,0,0,d,0,0)};fit();if(G._rs)removeEventListener('resize',G._rs);G._rs=fit;addEventListener('resize',fit);return o}
const hudH=T=>`<div class="hud"><span class="chip">❓ Câu <b id="hq">1</b>/${T}</span><span class="chip">⭐ <b id="hs">0</b></span><span class="chip" id="hl">${'❤️'.repeat(LIV)}</span></div><div id="qp"></div>`;
const setHud=(qn,T,score,lives)=>{const a=$('#hq'),b=$('#hs'),c=$('#hl');if(a)a.textContent=Math.min(qn+1,T);if(b)b.textContent=score;if(c)c.textContent='❤️'.repeat(Math.max(0,lives))+'🤍'.repeat(Math.max(0,LIV-lives))};
const markOpts=(q,k)=>C.app.querySelectorAll('#qp .gm-opt').forEach((o,j)=>o.classList.add(j===q.a?'ok':j===k?'bad':'dim'));
const fin=(g,lid,score,lives,T)=>endScreen(g,lid,score+(lives>0?lives*10:0),lives>0?'Hoàn thành rồi! 🎉':'Hết lượt mất rồi!',lives>0?`Em vượt qua ${T} câu hỏi, còn ${lives} trái tim (thưởng ${lives*10} điểm).`:'Cố gắng hơn lần sau nhé!',lives>0);
function countdown(cb){let c=3;const cd=$('#cd');if(!cd)return cb();cd.textContent=c;sfx('go');const t=every(()=>{c--;const e=$('#cd');if(!e)return clearInterval(t);e.textContent=c>0?c:'BẮT ĐẦU!';if(c<=0){clearInterval(t);later(()=>{$('#cd')?.remove();cb()},500)}},500)}
function txt(x,t,X,Y,size=26,col='#fff'){x.font=`800 ${size}px "Baloo 2",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineWidth=5;x.strokeStyle='#1d2a4d';x.strokeText(t,X,Y);x.fillStyle=col;x.fillText(t,X,Y)}

/* ================= KHỦNG LONG CHẠY ================= */
function dino(g,lid){G.cur='race';const SK=skin('dino');const qs=bank(lid).map(q=>prep(q,3));const T=Math.min(GQ,qs.length);let qn=0,score=0,lives=LIV,q=null,items=[],fx=[],over=false,started=false,shake=0,dy=0,vy=0,tt=0,road=0;
 shell(g,lid,hudH(T)+`<p class="gm-tip">Chạy <b>chạm vào</b> hộp có đáp án đúng, <b>nhảy qua</b> hộp sai! Bấm NHẢY, phím Space hoặc chạm vào màn hình.</p><div class="rc-wrap"><canvas id="cv" style="height:min(45vh,340px)"></canvas><div class="rc-cd" id="cd"></div></div><div class="rc-ctl"><button class="btn sun" id="jp">⬆️ NHẢY</button></div>`);
 const S=cvsSetup(),x=S.x,DX=90;
 const jump=()=>{if(dy===0&&started&&!over){vy=-650;sfx('tick')}};
 keyH=e=>{if(e.code==='Space'||e.key==='ArrowUp'){e.preventDefault();jump()}};addEventListener('keydown',keyH);$('#jp').onclick=jump;S.cv.onpointerdown=jump;
 const ask=()=>{if(qn>=T||lives<=0){over=true;return later(()=>fin(g,lid,score,lives,T),700)}q=qs[qn];q._d=false;$('#qp').innerHTML=qPanel(q,COL);setHud(qn,T,score,lives);const ord=C.shuffle(q.o.map((_,k)=>k));items=ord.map((k,i)=>({x:S.W+60+i*300,k,on:true}))};
 const next=ms=>{q._d=true;qn++;later(ask,ms)};
 let last=performance.now();
 const loop=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;tt+=dt;const v=started&&!over?240:0;road+=v*dt;shake=Math.max(0,shake-dt);
  vy+=1900*dt;dy+=vy*dt;if(dy>0){dy=0;vy=0}
  if(q)items.forEach(it=>{it.x-=v*dt;if(!it.on||q._d)return;if(it.x<DX+40&&it.x+54>DX&&dy>-50){it.on=false;if(it.k===q.a){score+=10;sfx('ok');fx.push({t:1,s:'+10 ⭐',c:'#ffe066'});markOpts(q,it.k);items.forEach(o=>o.on=false);setHud(qn,T,score,lives);next(900)}else{lives--;sfx('crash');shake=.5;fx.push({t:1,s:'Ối! Sai rồi',c:'#ff6b8b'});setHud(qn,T,score,lives);if(lives<=0){markOpts(q,it.k);next(800)}}}
   else if(it.k===q.a&&it.x+54<DX-10){lives--;sfx('bad');fx.push({t:1,s:'Bỏ lỡ đáp án đúng!',c:'#ff6b8b'});markOpts(q,-1);items.forEach(o=>o.on=false);setHud(qn,T,score,lives);next(1100)}});
  fx.forEach(f=>f.t-=dt*.8);fx=fx.filter(f=>f.t>0);
  const W=S.W,H=S.H,GY=H-46;x.save();x.translate(shake?(Math.random()-.5)*10:0,0);
  const sky=x.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#8fd3ff');sky.addColorStop(1,'#e6f7ff');x.fillStyle=sky;x.fillRect(0,0,W,H);
  x.fillStyle='#fff';for(let i=0;i<4;i++){const cx=((i*260-road*.2)%(W+200)+W+200)%(W+200)-100;x.beginPath();x.ellipse(cx,40+i%2*30,50,16,0,0,7);x.fill()}
  x.fillStyle='#a5d66b';x.fillRect(0,GY,W,H-GY);x.fillStyle='#8cc152';for(let i=0;i<W/40+2;i++)x.fillRect(i*40-road%40,GY+14,20,4);x.fillStyle='#6b4f2a';x.fillRect(0,GY,W,4);
  items.forEach(it=>{if(!it.on)return;x.fillStyle=COL[it.k];x.beginPath();x.roundRect(it.x,GY-54,54,54,10);x.fill();x.fillStyle='#0002';x.fillRect(it.x,GY-12,54,12);txt(x,'ABCD'[it.k],it.x+27,GY-29,30)});
  const by=GY+dy,leg=Math.sin(tt*18)*(dy===0&&v?6:0);x.fillStyle=SK.col;x.beginPath();x.roundRect(DX,by-62,46,42,14);x.fill();x.beginPath();x.roundRect(DX+24,by-86,36,30,10);x.fill();x.fillStyle=SK.col;x.globalAlpha=.8;x.beginPath();x.moveTo(DX,by-52);x.lineTo(DX-22,by-44);x.lineTo(DX,by-34);x.fill();
  x.globalAlpha=1;x.fillStyle=SK.col;x.fillRect(DX+8,by-22,9,22+leg);x.fillRect(DX+28,by-22,9,22-leg);x.fillStyle='#fff';x.beginPath();x.arc(DX+48,by-76,6,0,7);x.fill();x.fillStyle='#1d2a4d';x.beginPath();x.arc(DX+50,by-76,3,0,7);x.fill();x.fillRect(DX+44,by-64,14,3);if(SK.hat){x.font='30px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(SK.hat,DX+42,by-100)}
  fx.forEach(f=>{x.globalAlpha=Math.max(0,f.t);txt(x,f.s,W/2,H/2-(1-f.t)*50,28,f.c);x.globalAlpha=1});x.restore();
  raf=requestAnimationFrame(loop)};
 raf=requestAnimationFrame(loop);countdown(()=>{started=true;startMusic('race');ask()})}

/* ================= CÂU CÁ ================= */
function fishing(g,lid){G.cur='calm';startMusic('calm');const qs=bank(lid).map(q=>prep(q,4));const T=Math.min(GQ,qs.length);let qn=0,score=0,lives=LIV,lock=false,q;
 shell(g,lid,hudH(T)+`<p class="gm-tip">Chạm vào con cá mang đáp án đúng để thả cần câu nhé! 🎣</p><div class="sea" id="sea"><div class="boat">🚣</div><i class="line" id="ln"></i><span class="weed" style="left:6%">🌿</span><span class="weed" style="left:44%">🪸</span><span class="weed" style="left:84%">🌿</span><span class="bub" style="left:20%"></span><span class="bub" style="left:62%;animation-delay:-2s"></span></div>`);
 const sea=$('#sea'),FISH=['🐟','🐠','🐡','🐟'];
 const ask=()=>{if(qn>=T||lives<=0)return later(()=>fin(g,lid,score,lives,T),600);q=qs[qn];lock=false;$('#qp').innerHTML=qPanel(q,COL);setHud(qn,T,score,lives);sea.querySelectorAll('.fish').forEach(f=>f.remove());
  q.o.forEach((o,k)=>{const f=document.createElement('button');f.className='fish';const rev=Math.random()<.5;f.style.cssText=`top:${24+k*18}%;--c:${COL[k]};animation-duration:${7+Math.random()*4}s;animation-delay:${-Math.random()*7}s;animation-direction:${rev?'alternate-reverse':'alternate'}`;f.innerHTML=`<span class="fe">${FISH[k]}</span><b>${'ABCD'[k]}</b>`;f.setAttribute('aria-label','Cá '+'ABCD'[k]);f.onclick=()=>hook(f,k);sea.appendChild(f)})};
 const hook=(f,k)=>{if(lock||f.classList.contains('gone'))return;lock=true;const r=f.getBoundingClientRect(),s=sea.getBoundingClientRect();const fx=r.left-s.left+r.width/2,fy=r.top-s.top+r.height/2;f.style.left=(r.left-s.left)+'px';f.style.animation='none';
  const ln=$('#ln');ln.style.transition='none';ln.style.left=fx+'px';ln.style.height='0px';ln.offsetHeight;ln.style.transition='height .35s ease-in';ln.style.height=fy+'px';sfx('whoosh');
  later(()=>{if(k===q.a){sfx('ok');score+=10;setHud(qn,T,score,lives);ln.style.transition='height .6s ease-out';ln.style.height='0px';f.style.transition='transform .6s ease-out';f.style.transform=`translateY(-${fy+40}px) rotate(-20deg)`;markOpts(q,k);qn++;later(ask,1200)}
   else{sfx('bad');lives--;setHud(qn,T,score,lives);f.querySelector('.fe').textContent='🦈';f.classList.add('gone');ln.style.height='0px';if(lives<=0){markOpts(q,k);qn++;later(ask,1200)}else later(()=>{f.style.transition='opacity .5s';f.style.opacity='0';lock=false},500)}},380)};
 ask()}

/* ================= PHI THUYỀN ================= */
function space(g,lid){G.cur='tense';const qs=bank(lid).map(q=>prep(q,4));const T=Math.min(GQ,qs.length);let qn=0,score=0,lives=LIV,q=null,rocks=[],bul=[],boom=[],fx=[],shipX=.5,mv=0,started=false,over=false,cool=0;
 shell(g,lid,hudH(T)+`<p class="gm-tip">Di chuyển phi thuyền rồi bấm 🔥 BẮN vào thiên thạch có đáp án đúng. Bắn nhầm hoặc để lọt đáp án đúng sẽ mất tim!</p><div class="rc-wrap"><canvas id="cv" style="height:min(52vh,430px)"></canvas><div class="rc-cd" id="cd"></div></div><div class="rc-ctl"><button class="btn ghost" id="lf" aria-label="Sang trái">⬅️</button><button class="btn pink" id="fr">🔥 BẮN</button><button class="btn ghost" id="rt" aria-label="Sang phải">➡️</button></div>`);
 const S=cvsSetup(),x=S.x;const stars=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),s:Math.random()*2+.5}));
 const fire=()=>{if(!started||over||cool>0)return;cool=.22;bul.push({x:shipX*S.W,y:S.H-64});sfx('tick')};
 keyH=e=>{if(e.key==='ArrowLeft'){mv=-1;e.preventDefault()}if(e.key==='ArrowRight'){mv=1;e.preventDefault()}if(e.code==='Space'||e.key==='ArrowUp'){e.preventDefault();fire()}};G._ku=e=>{if((e.key==='ArrowLeft'&&mv<0)||(e.key==='ArrowRight'&&mv>0))mv=0};addEventListener('keydown',keyH);addEventListener('keyup',G._ku);
 const hold=(id,d)=>{const b=$(id);b.onpointerdown=e=>{e.preventDefault();mv=d};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>{if(mv===d)mv=0}};hold('#lf',-1);hold('#rt',1);$('#fr').onclick=fire;
 S.cv.onpointerdown=e=>{const r=S.cv.getBoundingClientRect();shipX=Math.max(.05,Math.min(.95,(e.clientX-r.left)/r.width));fire()};
 const ask=()=>{if(qn>=T||lives<=0){over=true;return later(()=>fin(g,lid,score,lives,T),700)}q=qs[qn];q._d=false;$('#qp').innerHTML=qPanel(q,COL);setHud(qn,T,score,lives);const n=q.o.length,lanes=C.shuffle([...Array(n).keys()]);rocks=q.o.map((_,k)=>({k,x:(lanes[k]+.5)/n,y:-40-Math.random()*140,v:34+Math.random()*16,on:true,r:Math.random()*6}))};
 const next=ms=>{q._d=true;qn++;later(ask,ms)};
 const bang=(X,Y,c)=>{for(let i=0;i<16;i++){const a=Math.random()*6.3,s=60+Math.random()*120;boom.push({x:X,y:Y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:1,c})}};
 let last=performance.now();
 const loop=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;const W=S.W,H=S.H;cool-=dt;shipX=Math.max(.05,Math.min(.95,shipX+mv*dt*.8));
  bul.forEach(b=>b.y-=640*dt);bul=bul.filter(b=>b.y>-20);
  if(started&&!over&&q)rocks.forEach(r=>{if(!r.on)return;r.y+=r.v*dt;r.r+=dt;const RX=r.x*W;
   for(const b of bul){if(Math.hypot(b.x-RX,b.y-r.y)<34){b.y=-99;r.on=false;bang(RX,r.y,COL[r.k]);if(q._d)break;if(r.k===q.a){score+=10;sfx('pop');sfx('ok');fx.push({t:1,s:'+10 💥',c:'#ffe066'});markOpts(q,r.k);rocks.forEach(o=>{if(o.on){o.on=false;bang(o.x*W,o.y,'#888')}});setHud(qn,T,score,lives);next(1000)}else{lives--;sfx('crash');fx.push({t:1,s:'Bắn nhầm rồi!',c:'#ff6b8b'});setHud(qn,T,score,lives);if(lives<=0){markOpts(q,r.k);next(800)}}break}}
   if(r.on&&r.y>H-40){r.on=false;if(r.k===q.a&&!q._d){lives--;sfx('bad');fx.push({t:1,s:'Lọt mất đáp án đúng!',c:'#ff6b8b'});markOpts(q,-1);rocks.forEach(o=>o.on=false);setHud(qn,T,score,lives);next(1200)}}});
  boom.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt*1.4});boom=boom.filter(p=>p.t>0);fx.forEach(f=>f.t-=dt*.8);fx=fx.filter(f=>f.t>0);
  const bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#0b1433');bg.addColorStop(1,'#2b1d5e');x.fillStyle=bg;x.fillRect(0,0,W,H);
  x.fillStyle='#fff';stars.forEach(s=>{s.y=(s.y+dt*.02*s.s)%1;x.globalAlpha=.4+s.s/4;x.fillRect(s.x*W,s.y*H,s.s,s.s)});x.globalAlpha=1;
  rocks.forEach(r=>{if(!r.on)return;const RX=r.x*W;x.save();x.translate(RX,r.y);x.rotate(r.r*.6);x.fillStyle='#8a7560';x.beginPath();for(let i=0;i<10;i++){const a=i/10*6.283,rr=30+(i%3)*3;x.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}x.closePath();x.fill();x.fillStyle='#6d5c4b';x.beginPath();x.arc(-10,-8,6,0,7);x.arc(12,10,5,0,7);x.fill();x.restore();x.strokeStyle=COL[r.k];x.lineWidth=4;x.beginPath();x.arc(RX,r.y,36,0,7);x.stroke();txt(x,'ABCD'[r.k],RX,r.y,28)});
  x.fillStyle='#ffe066';bul.forEach(b=>{x.beginPath();x.roundRect(b.x-3,b.y-12,6,18,3);x.fill()});
  boom.forEach(p=>{x.globalAlpha=Math.max(0,p.t);x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,4,0,7);x.fill()});x.globalAlpha=1;
  const SX=shipX*W,SY=H-40;x.fillStyle='#ff9f43';x.beginPath();x.moveTo(SX-10,SY+16);x.lineTo(SX,SY+28+Math.random()*10);x.lineTo(SX+10,SY+16);x.fill();x.fillStyle=skin('ship').col;x.beginPath();x.moveTo(SX,SY-30);x.lineTo(SX+24,SY+18);x.lineTo(SX-24,SY+18);x.closePath();x.fill();x.fillStyle='#3aa0ff';x.beginPath();x.arc(SX,SY-2,8,0,7);x.fill();x.fillStyle='#ff6b8b';x.fillRect(SX-28,SY+6,8,14);x.fillRect(SX+20,SY+6,8,14);
  fx.forEach(f=>{x.globalAlpha=Math.max(0,f.t);txt(x,f.s,W/2,H/2-(1-f.t)*50,28,f.c);x.globalAlpha=1});
  raf=requestAnimationFrame(loop)};
 raf=requestAnimationFrame(loop);countdown(()=>{started=true;startMusic('tense');ask()})}

/* ================= RẮN SĂN MỒI ================= */
function snake(g,lid){G.cur='happy';const qs=bank(lid).map(q=>prep(q,4));const T=Math.min(GQ,qs.length);const CO=14,RO=10;let qn=0,score=0,lives=LIV,q=null,sn,dir,nd,fruits=[],grow=0,acc=0,started=false,over=false,fx=[],flash=0;
 shell(g,lid,hudH(T)+`<p class="gm-tip">Dùng phím mũi tên, vuốt màn hình hoặc nút bấm để rắn ăn quả có đáp án đúng. Ăn nhầm sẽ mất tim!</p><div class="rc-wrap"><canvas id="cv" style="height:auto;aspect-ratio:7/5;max-height:58vh"></canvas><div class="rc-cd" id="cd"></div></div><div class="pad"><button class="btn ghost" data-d="0,-1" aria-label="Lên">⬆️</button><button class="btn ghost" data-d="-1,0" aria-label="Trái">⬅️</button><button class="btn ghost" data-d="1,0" aria-label="Phải">➡️</button><button class="btn ghost" data-d="0,1" aria-label="Xuống">⬇️</button></div>`);
 const S=cvsSetup(),x=S.x;
 const reset=()=>{sn=[{x:4,y:5},{x:3,y:5},{x:2,y:5}];dir={x:1,y:0};nd=dir};reset();
 const turn=(dx,dy)=>{if(dx===-dir.x&&dy===-dir.y)return;nd={x:dx,y:dy}};
 keyH=e=>{const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]}[e.key];if(m){e.preventDefault();turn(...m)}};addEventListener('keydown',keyH);
 C.app.querySelectorAll('.pad [data-d]').forEach(b=>b.onclick=()=>turn(...b.dataset.d.split(',').map(Number)));
 let sx=null,sy=null;S.cv.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});S.cv.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))>20){Math.abs(dx)>Math.abs(dy)?turn(Math.sign(dx),0):turn(0,Math.sign(dy))}sx=null});
 const free=()=>{for(let i=0;i<200;i++){const c={x:Math.random()*CO|0,y:Math.random()*RO|0};const h=sn[0];if(sn.some(s=>s.x===c.x&&s.y===c.y)||fruits.some(f=>f.x===c.x&&f.y===c.y)||Math.abs(c.x-h.x)+Math.abs(c.y-h.y)<4)continue;return c}return{x:0,y:0}};
 const ask=()=>{if(qn>=T||lives<=0){over=true;return later(()=>fin(g,lid,score,lives,T),700)}q=qs[qn];q._d=false;$('#qp').innerHTML=qPanel(q,COL);setHud(qn,T,score,lives);fruits=[];q.o.forEach((_,k)=>fruits.push({...free(),k}))};
 const step=()=>{dir=nd;const h={x:(sn[0].x+dir.x+CO)%CO,y:(sn[0].y+dir.y+RO)%RO};
  if(sn.slice(0,-1).some(s=>s.x===h.x&&s.y===h.y)){lives--;sfx('crash');flash=.5;fx.push({t:1,s:'Ối! Cắn vào đuôi',c:'#ff6b8b'});setHud(qn,T,score,lives);reset();if(lives<=0){over=true;later(()=>fin(g,lid,score,lives,T),700)}return}
  sn.unshift(h);const fi=fruits.findIndex(f=>f.x===h.x&&f.y===h.y);
  if(fi>=0&&q&&!q._d){const f=fruits[fi];if(f.k===q.a){score+=10;grow+=2;sfx('ok');fx.push({t:1,s:'+10 🍎',c:'#ffe066'});markOpts(q,f.k);fruits=[];setHud(qn,T,score,lives);q._d=true;qn++;later(ask,900)}else{lives--;sfx('bad');flash=.4;fruits.splice(fi,1);fx.push({t:1,s:'Sai rồi!',c:'#ff6b8b'});for(let i=0;i<2&&sn.length>3;i++)sn.pop();setHud(qn,T,score,lives);if(lives<=0){markOpts(q,f.k);q._d=true;over=true;later(()=>fin(g,lid,score,lives,T),900)}}}
  if(grow>0)grow--;else sn.pop()};
 let last=performance.now();
 const loop=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;if(started&&!over){acc+=dt;const sp=Math.max(.14,.26-qn*.01);while(acc>sp){acc-=sp;step()}}flash=Math.max(0,flash-dt);fx.forEach(f=>f.t-=dt*.8);fx=fx.filter(f=>f.t>0);
  const W=S.W,H=S.H,c=Math.min(W/CO,H/RO),ox=(W-c*CO)/2,oy=(H-c*RO)/2;x.clearRect(0,0,W,H);
  for(let i=0;i<CO;i++)for(let j=0;j<RO;j++){x.fillStyle=(i+j)%2?'#9be07a':'#aee88f';x.fillRect(ox+i*c,oy+j*c,c+.5,c+.5)}
  if(flash){x.fillStyle=`rgba(255,107,139,${flash})`;x.fillRect(ox,oy,c*CO,c*RO)}
  fruits.forEach(f=>{const X=ox+(f.x+.5)*c,Y=oy+(f.y+.5)*c;x.fillStyle=COL[f.k];x.beginPath();x.arc(X,Y,c*.42,0,7);x.fill();x.fillStyle='#3b7a2a';x.fillRect(X-2,Y-c*.55,4,c*.18);txt(x,'ABCD'[f.k],X,Y+1,Math.max(14,c*.5))});
  sn.forEach((s,i)=>{const K=skin('snake');x.fillStyle=i?(K.rainbow?`hsl(${(i*40+performance.now()/10)%360},85%,60%)`:(i%2?K.col:(K.col2||K.col))):K.head;x.beginPath();x.roundRect(ox+s.x*c+2,oy+s.y*c+2,c-4,c-4,c*.35);x.fill()});
  const h=sn[0],HX=ox+(h.x+.5)*c,HY=oy+(h.y+.5)*c;x.fillStyle='#fff';[[-1,1],[1,1]].forEach(([a])=>{const ex=HX+dir.x*c*.15+(dir.y?a*c*.18:0),ey=HY+dir.y*c*.15+(dir.x?a*c*.18:0);x.beginPath();x.arc(ex,ey,c*.12,0,7);x.fill()});
  fx.forEach(f=>{x.globalAlpha=Math.max(0,f.t);txt(x,f.s,W/2,H/2-(1-f.t)*50,28,f.c);x.globalAlpha=1});
  raf=requestAnimationFrame(loop)};
 raf=requestAnimationFrame(loop);countdown(()=>{started=true;startMusic('happy');ask()})}

/* ================= ĐẬP CHUỘT CHŨI ================= */
function mole(g,lid){G.cur='happy';startMusic('happy');const qs=bank(lid).map(q=>prep(q,4));const T=Math.min(GQ,qs.length);const LIM=14;let qn=0,score=0,lives=LIV,q=null,left=LIM,cyc=[],lock=false;
 shell(g,lid,hudH(T)+`<p class="gm-tip">Đập 🔨 thật nhanh vào chú chuột mang đáp án đúng!</p><div class="tw-time"><i id="tbar"></i></div><div class="mole-field" id="mf">${[...Array(9)].map((_,i)=>`<div class="hole"><button class="mole" data-h="${i}" aria-label="Chuột chũi"><span class="mf">🐹</span><b></b></button></div>`).join('')}</div>`);
 const ms=[...C.app.querySelectorAll('.mole')];
 const down=m=>{m.classList.remove('up','hit','miss');m.dataset.k=''};
 const pop=()=>{if(lock||!q)return;const freeH=ms.filter(m=>!m.classList.contains('up'));if(!freeH.length)return;if(!cyc.length)cyc=C.shuffle(q.o.map((_,k)=>k)).concat([q.a]);const k=cyc.shift();if(ms.some(m=>m.classList.contains('up')&&+m.dataset.k===k))return;const m=freeH[Math.random()*freeH.length|0];m.dataset.k=k;m.querySelector('b').textContent='ABCD'[k];m.style.setProperty('--c',COL[k]);m.querySelector('.mf').textContent='🐹';m.classList.add('up');const tok=Math.random();m.dataset.t=tok;later(()=>{if(m.dataset.t==tok&&!m.classList.contains('hit'))down(m)},1500+Math.random()*500)};
 ms.forEach(m=>m.onclick=()=>{if(lock||!m.classList.contains('up')||m.classList.contains('hit'))return;const k=+m.dataset.k;if(k===q.a){lock=true;m.classList.add('hit');m.querySelector('.mf').textContent='😵';sfx('pop');sfx('ok');const add=10+Math.round(left/2);score+=add;setHud(qn,T,score,lives);markOpts(q,k);later(()=>{ms.forEach(down);qn++;ask()},1000)}else{m.classList.add('hit','miss');m.querySelector('.mf').textContent='😜';sfx('bad');lives--;setHud(qn,T,score,lives);later(()=>down(m),500);if(lives<=0){lock=true;markOpts(q,k);later(()=>{qn++;ask()},1000)}}});
 const ask=()=>{if(qn>=T||lives<=0)return later(()=>fin(g,lid,score,lives,T),500);q=qs[qn];cyc=[];lock=false;left=LIM;$('#qp').innerHTML=qPanel(q,COL);setHud(qn,T,score,lives)};
 every(()=>{if(!q||lock)return;left-=.1;const b=$('#tbar');if(b){b.style.width=Math.max(0,left/LIM*100)+'%';b.classList.toggle('low',left<4)}if(left<=0){lock=true;lives--;sfx('bad');setHud(qn,T,score,lives);markOpts(q,-1);later(()=>{ms.forEach(down);qn++;ask()},1200)}},100);
 every(pop,650);ask()}

/* ================= 1. XẾP HÌNH ================= */
function puzzle(g,lid){G.cur='calm';startMusic('calm');const N=3,img=`slides/${PUZZLE_IMG[lid]}.webp`;const qs=bank(lid);let qi=0,placed=0,score=0,tray=[],sel=null,wrong=0;const order=C.shuffle([...Array(N*N).keys()]);let next=0;
 shell(g,lid,`<div class="pz-wrap"><div><div class="pz-board" id="pb">${[...Array(N*N).keys()].map(k=>`<div class="pz-slot" data-s="${k}"></div>`).join('')}</div><div class="pz-tray" id="pt"><span class="pz-hint">Mảnh ghép em nhận được sẽ hiện ở đây</span></div></div><div class="gm-side"><div class="hud"><span class="chip">🧩 <b id="pp">0</b>/${N*N}</span><span class="chip">⭐ <b id="ps">0</b></span></div><div id="pq"></div></div></div>`);
 const pos=k=>`background-image:url(${img});background-size:${N*100}% ${N*100}%;background-position:${(k%N)/(N-1)*100}% ${(k/N|0)/(N-1)*100}%`;
 const drawTray=()=>{const t=$('#pt');t.innerHTML=tray.length?tray.map(k=>`<button class="pz-piece ${sel===k?'sel':''}" data-k="${k}" style="${pos(k)}" aria-label="Mảnh ghép"></button>`).join(''):'<span class="pz-hint">Trả lời đúng để nhận mảnh ghép nhé!</span>';t.querySelectorAll('.pz-piece').forEach(b=>b.onclick=()=>{sel=+b.dataset.k;sfx('tick');drawTray()})};
 C.app.querySelectorAll('.pz-slot').forEach(s=>s.onclick=()=>{if(sel==null||s.classList.contains('done'))return;const k=+s.dataset.s;if(k===sel){s.classList.add('done');s.style.cssText=pos(k);tray=tray.filter(x=>x!==k);sel=null;placed++;score+=20;sfx('piece');$('#pp').textContent=placed;$('#ps').textContent=score;drawTray();if(placed===N*N)later(()=>endScreen(g,lid,score,'Bức tranh hoàn thành rồi! 🎉',`Em đã ghép đủ ${N*N} mảnh${wrong?`, trả lời sai ${wrong} lần`:''}.`,true),700)}else{s.classList.add('nope');sfx('bad');later(()=>s.classList.remove('nope'),400)}});
 const ask=()=>{if(next>=N*N){$('#pq').innerHTML='<div class="gm-q">Em đã nhận đủ mảnh ghép. Hãy ghép nốt bức tranh nhé! 👉</div>';return}const q=prep(qs[qi++%qs.length],4);
  $('#pq').innerHTML=`<div class="gm-q">${C.esc(q.q)}</div><div class="gm-opts">${q.o.map((o,k)=>`<button class="gm-opt" data-k="${k}" style="--oc:${COL[k]}"><b>${'ABCD'[k]}</b><span>${C.esc(o)}</span></button>`).join('')}</div>`;
  C.app.querySelectorAll('#pq .gm-opt').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;C.app.querySelectorAll('#pq .gm-opt').forEach(x=>x.disabled=true);if(k===q.a){b.classList.add('ok');sfx('ok');score+=10;$('#ps').textContent=score;tray.push(order[next++]);drawTray();later(ask,650)}else{b.classList.add('bad');C.app.querySelector(`#pq .gm-opt[data-k="${q.a}"]`).classList.add('ok');sfx('bad');wrong++;later(ask,1500)}})};
 drawTray();ask()}

/* ================= 2. ĐUA XE ================= */
function race(g,lid){G.cur='race';const qs=bank(lid).map(q=>prep(q,3));const TOTAL=Math.min(GQ,qs.length);
 shell(g,lid,`<div class="hud"><span class="chip">🏁 Câu <b id="rq">1</b>/${TOTAL}</span><span class="chip">⭐ <b id="rs">0</b></span><span class="sp"></span><span class="chip">⬅️ ➡️ hoặc chạm nút để lái</span></div><div class="rc-track"><div class="rc-bar"><i id="me" style="left:0%">🏎️</i><i id="bot" style="left:0%">🤖</i><span>🏁</span></div></div><div id="rqp"></div><div class="rc-wrap"><canvas id="rc"></canvas><div class="rc-cd" id="cd"></div></div><div class="rc-ctl"><button class="btn ghost" id="lf" aria-label="Sang trái">⬅️</button><button class="btn ghost" id="rt" aria-label="Sang phải">➡️</button></div>`);
 const cv=$('#rc'),x=cv.getContext('2d');let W,H;const fit=()=>{const r=cv.getBoundingClientRect();const d=devicePixelRatio||1;W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0)};fit();addEventListener('resize',fit);G._rs=fit;
 let lane=1,carX=.5,qn=0,score=0,speed=2,boost=0,me=0,bot=0,road=0,gates=null,shake=0,started=false,done=false,fx=[];
 const lanesX=k=>(k+.5)/3;
 const showQ=()=>{const q=qs[qn];$('#rqp').innerHTML=qPanel(q,COL);$('#rq').textContent=qn+1;gates={y:-120,q,hit:false}};
 const steer=d=>{lane=Math.max(0,Math.min(2,lane+d));sfx('tick')};
 keyH=e=>{if(e.key==='ArrowLeft'){steer(-1);e.preventDefault()}if(e.key==='ArrowRight'){steer(1);e.preventDefault()}};addEventListener('keydown',keyH);
 $('#lf').onclick=()=>steer(-1);$('#rt').onclick=()=>steer(1);
 let tx=null;cv.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});cv.addEventListener('touchend',e=>{if(tx==null)return;const dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>30)steer(dx>0?1:-1);else{const r=cv.getBoundingClientRect();steer((e.changedTouches[0].clientX-r.left)/r.width<lanesX(lane)?-1:1)}tx=null});
 cv.onclick=e=>{const r=cv.getBoundingClientRect();const p=(e.clientX-r.left)/r.width;lane=p<1/3?0:p<2/3?1:2;sfx('tick')};
 const car=(cx,cy,col,s=1)=>{x.save();x.translate(cx,cy);x.scale(s,s);x.fillStyle='#0003';x.beginPath();x.ellipse(0,30,26,8,0,0,7);x.fill();x.fillStyle=col;x.beginPath();x.roundRect(-20,-34,40,64,12);x.fill();x.fillStyle='#fff9';x.beginPath();x.roundRect(-14,-24,28,16,5);x.fill();x.fillStyle='#1d2a4d';[[-24,-24],[16,-24],[-24,12],[16,12]].forEach(([a,b])=>{x.beginPath();x.roundRect(a,b,8,16,3);x.fill()});x.fillStyle='#ffe066';x.fillRect(-15,-34,8,4);x.fillRect(7,-34,8,4);x.restore()};
 let last=performance.now();
 const loop=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;if(!started||done){draw();raf=requestAnimationFrame(loop);return}
  const sp=speed+(boost>0?2.6:0);boost=Math.max(0,boost-dt);road=(road+sp*60*dt)%80;me+=sp*dt*1.15;bot+=2.75*dt*1.15;
  carX+=(lanesX(lane)-carX)*Math.min(1,dt*10);shake=Math.max(0,shake-dt);
  if(gates){gates.y+=sp*60*dt;const gy=H-90;if(!gates.hit&&gates.y>gy-40){gates.hit=true;const ok=lane===gates.q.a;if(ok){score+=10+(boost>0?5:0);boost=2.2;speed=Math.min(4,speed+.2);sfx('ok');later(()=>sfx('whoosh'),100);fx.push({t:1,txt:'+10 🚀'})}else{speed=Math.max(1.6,speed-.4);shake=.6;sfx('crash');fx.push({t:1,txt:'Ối! Đáp án đúng: '+'ABC'[gates.q.a]})}$('#rs').textContent=score;
    C.app.querySelectorAll('#rqp .gm-opt').forEach((o,k)=>o.classList.add(k===gates.q.a?'ok':(k===lane?'bad':'dim')));
    later(()=>{qn++;if(qn>=TOTAL){done=true;const win=me>=bot;later(()=>endScreen(g,lid,score+(win?50:0),win?'Em về nhất! 🏆':'Robot về trước mất rồi!',win?'Thưởng thêm 50 điểm vì thắng cuộc đua.':'Trả lời đúng nhiều hơn để tăng tốc nhé!',win,win?'race':null),900)}else showQ()},1300)}
   if(gates.y>H+60&&gates.hit)gates=null}
  fx.forEach(f=>f.t-=dt*.8);fx=fx.filter(f=>f.t>0);
  const mx=Math.max(me,bot)+.001,pm=me/mx*88,pb=bot/mx*88;$('#me').style.left=pm+'%';$('#bot').style.left=pb+'%';
  draw();raf=requestAnimationFrame(loop)};
 const draw=()=>{x.clearRect(0,0,W,H);const sx=shake?(Math.random()-.5)*10:0;x.save();x.translate(sx,0);
  x.fillStyle='#5cc96b';x.fillRect(0,0,W,H);for(let i=-1;i<H/40+1;i++){x.fillStyle=i%2?'#52bb60':'#5cc96b';x.fillRect(0,i*40+(road/2%40),W,40)}
  const rl=W*.08,rw=W*.84;x.fillStyle='#4a4f63';x.fillRect(rl,0,rw,H);
  for(let i=-1;i<H/40+1;i++){x.fillStyle=i%2?'#ff4d4d':'#fff';x.fillRect(rl-10,i*40+road%40*2-40,10,40);x.fillRect(rl+rw,i*40+road%40*2-40,10,40)}
  x.fillStyle='#fff';for(let k=1;k<3;k++)for(let y=-80;y<H;y+=80){x.fillRect(rl+rw*k/3-3,y+road,6,40)}
  if(gates){['A','B','C'].forEach((L,k)=>{const gx=rl+rw*k/3+8,gw=rw/3-16;x.fillStyle=gates.hit?(k===gates.q.a?'#2ecf9a':'#ff6b8b88'):COL[k];x.beginPath();x.roundRect(gx,gates.y-24,gw,48,14);x.fill();x.fillStyle='#fff';x.font='800 28px "Baloo 2",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(L,gx+gw/2,gates.y+2)})}
  const bx=rl+rw*.5,by=Math.max(60,Math.min(H-60,H-90-(bot-me)*40));if(by>-40&&by<H+40)car(bx+rw/3*Math.sin(bot*.7),by,'#8a6cff',.85);
  car(rl+rw*carX,H-90,skin('car').col,1);if(boost>0){x.fillStyle='#ffc93c';x.beginPath();x.moveTo(rl+rw*carX-10,H-58);x.lineTo(rl+rw*carX,H-30+Math.random()*14);x.lineTo(rl+rw*carX+10,H-58);x.fill()}
  fx.forEach(f=>{x.globalAlpha=Math.max(0,f.t);x.fillStyle='#fff';x.strokeStyle='#1d2a4d';x.lineWidth=5;x.font='800 26px "Baloo 2",sans-serif';x.textAlign='center';x.strokeText(f.txt,W/2,H/2-(1-f.t)*60);x.fillText(f.txt,W/2,H/2-(1-f.t)*60);x.globalAlpha=1});
  x.restore()};
 raf=requestAnimationFrame(loop);
 let c=3;$('#cd').textContent=c;sfx('go');const cdi=every(()=>{c--;const cd=$('#cd');if(!cd)return clearInterval(cdi);cd.textContent=c>0?c:'XUẤT PHÁT!';if(c<=0){clearInterval(cdi);later(()=>{$('#cd')?.remove();started=true;startMusic('race');showQ()},500)}},500)}

/* ================= 3. BẮN BÓNG BAY ================= */
function balloons(g,lid){G.cur='happy';startMusic('happy');const qs=bank(lid).map(q=>prep(q,4));const TOTAL=Math.min(GQ,qs.length);let qn=0,score=0,lives=LIV,combo=0,lock=false;
 shell(g,lid,`<div class="hud"><span class="chip">🎯 Câu <b id="bq">1</b>/${TOTAL}</span><span class="chip">⭐ <b id="bs">0</b></span><span class="chip" id="bl">${'❤️'.repeat(LIV)}</span><span class="chip" id="bc" hidden></span></div><div id="bqp"></div><div class="bb-sky" id="sky"><div class="bb-cloud" style="top:10%;left:-10%"></div><div class="bb-cloud" style="top:45%;left:40%;animation-delay:-12s"></div></div>`);
 const sky=$('#sky');
 const next=()=>{if(qn>=TOTAL||lives<=0){const good=lives>0;return later(()=>endScreen(g,lid,score,good?'Em là xạ thủ bóng bay! 🎯':'Hết lượt rồi!',`Em bắn trúng ${score/10|0} quả bóng đúng.`,good),500)}
  const q=qs[qn];lock=false;$('#bq').textContent=qn+1;$('#bqp').innerHTML=qPanel(q,COL);sky.querySelectorAll('.bb').forEach(b=>b.remove());
  const slots=C.shuffle([0,1,2,3]);q.o.forEach((o,k)=>{const b=document.createElement('button');b.className='bb';b.style.cssText=`--bc:${COL[k]};left:${8+slots[k]*22}%;animation-duration:${7+Math.random()*2}s;animation-delay:${-Math.random()*1.5}s`;b.innerHTML=`<span>${'ABCD'[k]}</span>`;b.setAttribute('aria-label','Bóng '+'ABCD'[k]);b.onclick=e=>hit(b,k,q,e);b.addEventListener('animationend',()=>{if(!lock){lock=true;miss(q)}});sky.appendChild(b)})};
 const burst=(el,col)=>{const r=el.getBoundingClientRect(),s=sky.getBoundingClientRect();for(let i=0;i<14;i++){const p=document.createElement('i');p.className='bb-p';const a=Math.random()*6.28,d=40+Math.random()*50;p.style.cssText=`left:${r.left-s.left+r.width/2}px;top:${r.top-s.top+r.height/2.5}px;background:${col};--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d}px`;sky.appendChild(p);later(()=>p.remove(),600)}};
 const mark=(q,k)=>C.app.querySelectorAll('#bqp .gm-opt').forEach((o,j)=>o.classList.add(j===q.a?'ok':j===k?'bad':'dim'));
 const hit=(b,k,q)=>{if(lock)return;if(k===q.a){lock=true;combo++;const add=10*(combo>=3?2:1);score+=add;sfx('pop');later(()=>sfx('ok'),80);burst(b,COL[k]);b.classList.add('popped');mark(q,k);$('#bs').textContent=score;const bc=$('#bc');bc.hidden=combo<2;bc.textContent='🔥 Combo x'+combo;sky.querySelectorAll('.bb:not(.popped)').forEach(x=>x.classList.add('fly'));qn++;later(next,1100)}else{sfx('pop');sfx('bad');burst(b,'#999');b.classList.add('popped','wrong');combo=0;$('#bc').hidden=true;lives--;$('#bl').textContent='❤️'.repeat(Math.max(0,lives))+'🤍'.repeat(Math.max(0,LIV-lives));if(lives<=0){lock=true;mark(q,k);qn++;later(next,1200)}}};
 const miss=q=>{sfx('bad');combo=0;lives--;$('#bl').textContent='❤️'.repeat(Math.max(0,lives))+'🤍'.repeat(Math.max(0,LIV-lives));mark(q,-1);qn++;later(next,1500)};
 next()}

/* ================= 4. VÒNG QUAY MAY MẮN ================= */
function wheel(g,lid){G.cur='happy';startMusic('happy');const words=kwPool(lid,3).map(w=>[w[0],'Từ tiếng Anh của: '+w[1]]);
 const SEG=[[100,'#3aa0ff'],[200,'#ff6b8b'],[300,'#2ecf9a'],['x2','#8a6cff'],[400,'#ffb020'],['Mất lượt','#5b6890'],[500,'#ff4d4d'],['Mở 1 chữ','#25b0a8']];
 let wi=0,score=0,lives=5,val=null,spinning=false,ang=0,used=new Set();
 shell(g,lid,`<div class="hud"><span class="chip">🔤 Từ <b id="wn">1</b>/3</span><span class="chip">⭐ <b id="ws">0</b></span><span class="chip" id="wl"></span></div><div class="wh-wrap"><div class="wh-left"><div class="wh-pin"></div><canvas id="wh" width="440" height="440"></canvas><button class="btn sun" id="spin">🎡 QUAY!</button><div class="wh-val" id="wv">Bấm QUAY để bắt đầu</div></div><div class="wh-right"><div class="wh-hint" id="wht"></div><div class="wh-board" id="wb"></div><div class="wh-keys" id="wk"></div><form class="wh-solve" id="wf"><input class="inp" id="wi" placeholder="Đoán cả từ…" autocomplete="off"><button class="btn mint">Đoán</button></form></div></div>`);
 const cv=$('#wh'),x=cv.getContext('2d');const n=SEG.length;
 const drawW=()=>{x.clearRect(0,0,440,440);x.save();x.translate(220,220);x.rotate(ang);SEG.forEach(([v,c],k)=>{x.beginPath();x.moveTo(0,0);x.arc(0,0,206,k*6.2832/n,(k+1)*6.2832/n);x.fillStyle=c;x.fill();x.strokeStyle='#fff';x.lineWidth=4;x.stroke();x.save();x.rotate((k+.5)*6.2832/n);x.fillStyle='#fff';x.font=`800 ${typeof v==='number'?30:20}px "Baloo 2",sans-serif`;x.textAlign='right';x.textBaseline='middle';x.fillText(v,190,0);x.restore()});
  for(let k=0;k<n*2;k++){x.save();x.rotate(k*6.2832/(n*2));x.fillStyle='#ffe066';x.beginPath();x.arc(206,0,6,0,7);x.fill();x.restore()}x.restore();x.beginPath();x.arc(220,220,36,0,7);x.fillStyle='#fff';x.fill();x.lineWidth=6;x.strokeStyle='#ffc93c';x.stroke();x.font='30px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('⭐',220,222)};
 const W=()=>words[wi][0];
 const board=()=>{$('#wb').innerHTML=W().split(' ').map(w=>`<div class="wh-word">${[...w].map(ch=>`<span class="${used.has(ch)?'on':''}">${used.has(ch)?ch:''}</span>`).join('')}</div>`).join('');$('#wht').innerHTML='💡 Gợi ý: '+C.esc(words[wi][1]);$('#wl').textContent='❤️'.repeat(lives)+'🤍'.repeat(5-lives);$('#ws').textContent=score;$('#wn').textContent=wi+1;
  $('#wk').innerHTML=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(ch=>`<button data-c="${ch}" ${used.has(ch)||val==null||spinning?'disabled':''}>${ch}</button>`).join('');C.app.querySelectorAll('#wk button').forEach(b=>b.onclick=()=>guess(b.dataset.c))};
 const solved=()=>[...W().replace(/ /g,'')].every(ch=>used.has(ch));
 const nextWord=bonus=>{score+=bonus;sfx('win');C.confetti();[...W()].forEach(c=>c!==' '&&used.add(c));val=null;board();$('#wv').innerHTML=`🎉 Đúng rồi: <b>${W()}</b> +${bonus}`;later(()=>{wi++;if(wi>=words.length)return endScreen(g,lid,score,'Em là vua từ khoá! 👑',`Em đã giải được cả 3 từ khoá.`,true);used=new Set();board();$('#wv').textContent='Từ mới! Bấm QUAY nhé'},2200)};
 const guess=ch=>{if(val==null||spinning||used.has(ch))return;used.add(ch);const cnt=[...W()].filter(c=>c===ch).length;if(cnt){const add=val*cnt;score+=add;sfx('coin');$('#wv').innerHTML=`Có <b>${cnt}</b> chữ ${ch}! +${add}`}else{lives--;sfx('bad');$('#wv').innerHTML=`Không có chữ ${ch} 😢`}val=null;board();if(lives<=0)return later(()=>endScreen(g,lid,score,'Hết lượt rồi!',`Từ khoá là: ${W()}`,false),900);if(solved())nextWord(200)};
 $('#wf').onsubmit=e=>{e.preventDefault();const v=$('#wi').value.trim().toUpperCase().replace(/\s+/g,' ');if(!v)return;$('#wi').value='';if(v===W()){const left=[...new Set(W().replace(/ /g,''))].filter(c=>!used.has(c)).length;nextWord(300+left*100)}else{lives--;sfx('bad');$('#wv').textContent='Chưa đúng, thử lại nhé!';board();if(lives<=0)later(()=>endScreen(g,lid,score,'Hết lượt rồi!',`Từ khoá là: ${W()}`,false),900)}};
 $('#spin').onclick=()=>{if(spinning)return;if(val!=null){$('#wv').textContent='Hãy chọn một chữ cái trước nhé!';return}spinning=true;board();const start=ang,tot=6.2832*(4+Math.random()*3)+Math.random()*6.2832,T=3200,t0=performance.now();let lastSeg=-1;
  const step=t=>{const p=Math.min(1,(t-t0)/T),e=1-(1-p)**3;ang=start+tot*e;drawW();const seg=Math.floor(((((-Math.PI/2-ang)%6.2832)+6.2832)%6.2832)/(6.2832/n));if(seg!==lastSeg){lastSeg=seg;sfx('tick')}if(p<1){raf=requestAnimationFrame(step);return}spinning=false;const [v]=SEG[seg];
   if(typeof v==='number'){val=v;$('#wv').innerHTML=`Được <b>${v}</b> điểm cho mỗi chữ. Chọn chữ cái nào!`;sfx('coin')}
   else if(v==='x2'){score*=2;score=Math.max(score,100);$('#wv').innerHTML='🎉 <b>Nhân đôi</b> điểm! Quay tiếp nhé';sfx('win')}
   else if(v==='Mất lượt'){lives--;$('#wv').innerHTML='😮 <b>Mất lượt</b>! Mất 1 trái tim';sfx('bad');if(lives<=0){board();return later(()=>endScreen(g,lid,score,'Hết lượt rồi!',`Từ khoá là: ${W()}`,false),900)}}
   else{const hid=[...new Set(W().replace(/ /g,''))].filter(c=>!used.has(c));const c=hid[Math.random()*hid.length|0];used.add(c);$('#wv').innerHTML=`🎁 Mở giúp em chữ <b>${c}</b>`;sfx('piece');board();if(solved())return nextWord(200)}
   board()};raf=requestAnimationFrame(step)};
 drawW();board()}

/* ================= 5. LEO THÁP CHUÔNG VÀNG ================= */
function tower(g,lid){G.cur='tense';startMusic('tense');const qs=bank(lid).map(q=>prep(q,4));const TOTAL=Math.min(GQ,qs.length);if(qs.length<TOTAL+3)qs.push(...bank('all').map(q=>prep(q,4)));let qn=0,score=0,half=true,left=20,tm=null,lock=false,idx=0,buoy=2;
 shell(g,lid,`<div class="tw-wrap"><div class="tw-tower" id="tt">${[...Array(TOTAL)].map((_,k)=>`<div class="tw-step" data-k="${TOTAL-1-k}">${TOTAL-k}</div>`).join('')}<div class="tw-bell" id="tb">🔔</div></div><div class="gm-side"><div class="hud"><span class="chip">🪜 Bậc <b id="tq">1</b>/${TOTAL}</span><span class="chip">⭐ <b id="ts">0</b></span><span class="chip" id="tbu">🛟 x2</span><button class="chip" id="th">🪄 Bỏ 2 đáp án sai</button></div><div class="tw-time"><i id="tbar"></i></div><div id="tqp"></div></div></div>`);
 const climb=()=>{C.app.querySelectorAll('.tw-step').forEach(s=>{const k=+s.dataset.k;s.classList.toggle('done',k<qn);s.classList.toggle('cur',k===qn)})};
 const ask=()=>{if(qn>=TOTAL)return ring();const q=qs[idx++%qs.length];lock=false;left=20;climb();$('#tq').textContent=qn+1;
  $('#tqp').innerHTML=`<div class="gm-q">${C.esc(q.q)}</div><div class="gm-opts">${q.o.map((o,k)=>`<button class="gm-opt" data-k="${k}" style="--oc:${COL[k]}"><b>${'ABCD'[k]}</b><span>${C.esc(o)}</span></button>`).join('')}</div>`;
  C.app.querySelectorAll('#tqp .gm-opt').forEach(b=>b.onclick=()=>pick(+b.dataset.k,q));
  clearInterval(tm);tm=every(()=>{if(lock)return;left-=.1;const bar=$('#tbar');if(bar){bar.style.width=left/20*100+'%';bar.classList.toggle('low',left<6)}if(left<6&&Math.abs(left-Math.round(left))<.05)sfx('tick');if(left<=0){lock=true;out(q,-1,'Hết giờ mất rồi!')}},100);
  $('#th').disabled=!half;$('#th').onclick=()=>{if(!half||lock)return;half=false;$('#th').disabled=true;sfx('piece');C.shuffle([0,1,2,3].filter(k=>k!==q.a&&k<q.o.length)).slice(0,2).forEach(k=>{const b=C.app.querySelector(`#tqp .gm-opt[data-k="${k}"]`);b.disabled=true;b.classList.add('dim')})}};
 const pick=(k,q)=>{if(lock)return;lock=true;const bs=C.app.querySelectorAll('#tqp .gm-opt');bs.forEach(b=>b.disabled=true);if(k===q.a){bs[k].classList.add('ok');score+=10+Math.round(left);$('#ts').textContent=score;sfx('ok');qn++;climb();later(ask,1000)}else out(q,k,'Chưa đúng rồi!')};
 const out=(q,k,msg)=>{const bs=C.app.querySelectorAll('#tqp .gm-opt');bs.forEach((b,j)=>b.classList.add(j===q.a?'ok':j===k?'bad':'dim'));sfx('bad');if(buoy>0){buoy--;$('#tbu').textContent='🛟 x'+buoy;return later(ask,1500)}later(()=>endScreen(g,lid,score,msg+' Em dừng ở bậc '+qn,`Đáp án đúng là ${'ABCD'[q.a]}. Cố gắng leo cao hơn lần sau nhé!`,qn>=TOTAL/2),1600)};
 const ring=()=>{clearInterval(tm);stopMusic();const b=$('#tb');b.classList.add('ring');sfx('bell');C.confetti();later(()=>endScreen(g,lid,score+100,'Em đã rung chuông vàng! 🔔✨',`Leo hết ${TOTAL} bậc, thưởng thêm 100 điểm.`,true,'bell'),2600)};
 ask()}

/* ================= XU, CỬA HÀNG & HUY HIỆU ================= */
const SKINS=[
 {id:'car-red',game:'car',name:'Xe đỏ',col:'#ff4d4d',price:0},{id:'car-blue',game:'car',name:'Xe xanh dương',col:'#3aa0ff',price:20},{id:'car-pink',game:'car',name:'Xe hồng',col:'#ff6bd5',price:30},{id:'car-gold',game:'car',name:'Xe vàng kim',col:'#ffc21a',price:60},
 {id:'dino-green',game:'dino',name:'Khủng long xanh lá',col:'#2ecf9a',price:0},{id:'dino-purple',game:'dino',name:'Khủng long tím',col:'#8a6cff',price:20},{id:'dino-orange',game:'dino',name:'Khủng long cam',col:'#ff9f43',price:30},{id:'dino-crown',game:'dino',name:'Khủng long đội vương miện',col:'#2ecf9a',hat:'👑',price:50},
 {id:'ship-white',game:'ship',name:'Phi thuyền trắng',col:'#e8eefc',price:0},{id:'ship-mint',game:'ship',name:'Phi thuyền bạc hà',col:'#7ff0c8',price:25},{id:'ship-gold',game:'ship',name:'Phi thuyền vàng',col:'#ffd43b',price:60},
 {id:'snake-orange',game:'snake',name:'Rắn cam',col:'#ff9f43',col2:'#ffb020',head:'#ff6b2b',price:0},{id:'snake-blue',game:'snake',name:'Rắn xanh',col:'#3aa0ff',col2:'#6cc0ff',head:'#1f6fd6',price:25},{id:'snake-rainbow',game:'snake',name:'Rắn cầu vồng',rainbow:true,col:'#ff6b8b',head:'#8a6cff',price:50}];
const GAMENAME={car:'🏎️ Đua xe',dino:'🦖 Khủng long',ship:'🚀 Phi thuyền',snake:'🐍 Rắn săn mồi'};
function shop(){const p=C.prog();p.shop=p.shop||{coins:0,earned:0,own:[],eq:{},plays:0,flags:{}};return p}
function skin(game){const p=shop();const id=p.shop.eq[game];return SKINS.find(s=>s.id===id)||SKINS.find(s=>s.game===game&&s.price===0)}
const BADGES=[
 {id:'first',icon:'🎮',name:'Lần đầu chơi',d:'Chơi xong 1 game',ok:s=>s.plays>=1},
 {id:'ten',icon:'🔥',name:'Chăm chỉ',d:'Chơi xong 10 game',ok:s=>s.plays>=10},
 {id:'rich',icon:'🪙',name:'Hũ vàng',d:'Kiếm được 100 xu',ok:s=>s.earned>=100},
 {id:'bell',icon:'🔔',name:'Rung chuông vàng',d:'Leo hết tháp chuông vàng',ok:s=>s.flags.bell},
 {id:'race',icon:'🏆',name:'Tay đua số 1',d:'Thắng Robot trong Đua xe',ok:s=>s.flags.race},
 {id:'memo',icon:'🧠',name:'Trí nhớ siêu đỉnh',d:'Lật hết thẻ trong Lật thẻ trí nhớ',ok:s=>s.flags.memo},
 {id:'art',icon:'🎨',name:'Hoạ sĩ nhí',d:'Hoàn thành tranh tô màu hoặc vẽ tranh',ok:s=>s.flags.art},
 {id:'skin',icon:'👕',name:'Thời trang',d:'Mua 1 trang phục trong cửa hàng',ok:s=>s.own.length>=1},
 {id:'quiz3',icon:'💯',name:'Học giỏi',d:'Đúng 100% trắc nghiệm 3 bài',ok:(s,p)=>Object.values(p.lessons||{}).filter(r=>r.perfect).length>=3},
 {id:'quiz10',icon:'🌟',name:'Siêu sao',d:'Đúng 100% trắc nghiệm 10 bài',ok:(s,p)=>Object.values(p.lessons||{}).filter(r=>r.perfect).length>=10}];
const gotBadges=p=>BADGES.filter(b=>b.ok(p.shop,p)).map(b=>b.id);
// cộng xu sau mỗi game, trả về số xu và huy hiệu mới
function reward(score,flag){const p=shop();const before=gotBadges(p);const coins=Math.max(1,Math.round(score/10));p.shop.coins+=coins;p.shop.earned+=coins;p.shop.plays++;if(flag)p.shop.flags[flag]=true;C.saveProg(p);const nb=BADGES.filter(b=>!before.includes(b.id)&&b.ok(p.shop,p));return{coins,nb,total:p.shop.coins}}
function shopPage(){const p=shop(),s=p.shop,mine=gotBadges(p);
 C.app.innerHTML=`<div class="gm-top"><button class="btn ghost" id="gback">← Game mini</button><span class="sp"></span><span class="chip coin">🪙 <b>${s.coins}</b> xu</span></div>
 <section class="card"><h2 style="margin-top:0">🛍️ Cửa hàng trang phục</h2><p style="color:var(--mute);font-weight:700;margin-top:-6px">Chơi game để kiếm xu 🪙 rồi đổi trang phục cho xe, khủng long, phi thuyền và rắn nhé!</p>
 ${Object.keys(GAMENAME).map(gm=>`<h3 class="topic">${GAMENAME[gm]}</h3><div class="shop-row">${SKINS.filter(k=>k.game===gm).map(k=>{const own=k.price===0||s.own.includes(k.id),eq=skin(gm).id===k.id;return`<button class="sk ${eq?'eq':''}" data-sk="${k.id}"><span class="sw" style="background:${k.rainbow?'linear-gradient(90deg,#ff6b8b,#ffc93c,#2ecf9a,#3aa0ff,#8a6cff)':k.col}">${k.hat||''}</span><b>${k.name}</b><small>${eq?'✅ Đang dùng':own?'Bấm để mặc':'🪙 '+k.price+' xu'}</small></button>`}).join('')}</div>`).join('')}</section>
 <section class="card"><h2 style="margin-top:0">🏅 Bộ sưu tập huy hiệu <small style="font-size:16px;color:var(--mute)">${mine.length}/${BADGES.length}</small></h2><div class="badges">${BADGES.map(b=>`<div class="bd ${mine.includes(b.id)?'on':''}"><span>${mine.includes(b.id)?b.icon:'🔒'}</span><b>${b.name}</b><small>${b.d}</small></div>`).join('')}</div></section>`;
 $('#gback').onclick=()=>C.go('game');
 C.app.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{const k=SKINS.find(x=>x.id===b.dataset.sk);const p=shop();const own=k.price===0||p.shop.own.includes(k.id);
  if(!own){if(p.shop.coins<k.price){sfx('bad');b.querySelector('small').textContent='Chưa đủ xu 😅';return}p.shop.coins-=k.price;p.shop.own.push(k.id);sfx('coin');C.confetti()}else sfx('tick');p.shop.eq[k.game]=k.id;C.saveProg(p);shopPage()})}

/* ================= LẬT THẺ TRÍ NHỚ ================= */
function memory(g,lid){G.cur='calm';startMusic('calm');const pairs=kwPool(lid,6);let open=[],lock=false,found=0,moves=0,score=0,t0=Date.now();
 const cards=C.shuffle(pairs.flatMap((w,i)=>[{i,t:w[0],en:1},{i,t:w[1],en:0}]));
 shell(g,lid,`<div class="hud"><span class="chip">🧠 Cặp <b id="mf">0</b>/${pairs.length}</span><span class="chip">👆 Lượt <b id="mm">0</b></span><span class="chip">⭐ <b id="ms">0</b></span></div><p class="gm-tip">Lật 2 thẻ: tìm từ <b>tiếng Anh</b> và <b>nghĩa tiếng Việt</b> giống nhau nhé!</p><div class="mem" id="mem">${cards.map((c,k)=>`<button class="mc" data-k="${k}" aria-label="Thẻ ${k+1}"><span class="back">❓</span><span class="face ${c.en?'en':''}">${C.esc(c.t)}</span></button>`).join('')}</div>`);
 const els=[...C.app.querySelectorAll('.mc')];
 // cho xem nhanh 2 giây lúc đầu
 els.forEach(e=>e.classList.add('up'));lock=true;later(()=>{els.forEach(e=>e.classList.remove('up'));lock=false},2200);
 els.forEach(e=>e.onclick=()=>{if(lock||e.classList.contains('up'))return;sfx('tick');e.classList.add('up');open.push(e);if(open.length<2)return;moves++;$('#mm').textContent=moves;const [a,b]=open;const A=cards[+a.dataset.k],B=cards[+b.dataset.k];
  if(A.i===B.i){open=[];found++;score+=10;sfx('ok');a.classList.add('got');b.classList.add('got');$('#mf').textContent=found;$('#ms').textContent=score;if(found===pairs.length){const bonus=Math.max(0,30-(moves-pairs.length)*3);later(()=>endScreen(g,lid,score+bonus,'Trí nhớ siêu đỉnh! 🧠✨',`Em lật hết ${pairs.length} cặp sau ${moves} lượt (thưởng ${bonus} điểm).`,true,'memo'),700)}}
  else{lock=true;sfx('bad');later(()=>{a.classList.remove('up');b.classList.remove('up');open=[];lock=false},900)}})}

/* câu hỏi nhỏ dùng chung cho tô màu / vẽ tranh */
function miniQ(box,qs,onRight,onDone){let i=0;const ask=()=>{if(i>=qs.length){box.innerHTML='<div class="gm-q">Em đã trả lời hết câu hỏi! Tô vẽ thoả thích nhé 🎨</div>';return onDone&&onDone()}const q=qs[i];
  box.innerHTML=`<div class="gm-q"><small>Câu ${i+1}/${qs.length}</small><br>${C.esc(q.q)}</div><div class="gm-opts">${q.o.map((o,k)=>`<button class="gm-opt" data-k="${k}" style="--oc:${COL[k]}"><b>${'ABCD'[k]}</b><span>${C.esc(o)}</span></button>`).join('')}</div>`;
  box.querySelectorAll('.gm-opt').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;box.querySelectorAll('.gm-opt').forEach(x=>x.disabled=true);if(k===q.a){b.classList.add('ok');sfx('ok');onRight(i)}else{b.classList.add('bad');box.querySelector(`.gm-opt[data-k="${q.a}"]`).classList.add('ok');sfx('bad')}i++;later(ask,k===q.a?700:1400)})};ask()}
const PAL=['#ff4d4d','#ff9f43','#ffd43b','#2ecf9a','#3aa0ff','#8a6cff','#ff6bd5','#8b5a2b','#ffffff','#1d2a4d','#9be07a','#7fd8ff'];

/* ================= TÔ MÀU ================= */
const PICS=[
 {name:'Góc học tập',svg:`<rect data-r x="0" y="0" width="400" height="220"/><rect data-r x="0" y="220" width="400" height="80"/><circle data-r cx="340" cy="50" r="28"/><rect data-r x="20" y="200" width="360" height="22" rx="6"/><rect data-r x="110" y="60" width="180" height="120" rx="10"/><rect data-r x="122" y="72" width="156" height="96" rx="4"/><rect data-r x="185" y="180" width="30" height="20"/><rect data-r x="120" y="232" width="150" height="30" rx="8"/><ellipse data-r cx="310" cy="248" rx="20" ry="26"/><rect data-r x="40" y="150" width="30" height="50" rx="6"/><circle data-r cx="55" cy="130" r="22"/>`},
 {name:'Chú Robot',svg:`<rect data-r x="0" y="0" width="400" height="300"/><rect data-r x="140" y="40" width="120" height="90" rx="20"/><circle data-r cx="175" cy="85" r="14"/><circle data-r cx="225" cy="85" r="14"/><rect data-r x="180" y="108" width="40" height="10" rx="5"/><rect data-r x="120" y="140" width="160" height="110" rx="18"/><rect data-r x="160" y="165" width="80" height="55" rx="8"/><rect data-r x="80" y="150" width="34" height="80" rx="14"/><rect data-r x="286" y="150" width="34" height="80" rx="14"/><rect data-r x="145" y="252" width="40" height="40" rx="8"/><rect data-r x="215" y="252" width="40" height="40" rx="8"/><circle data-r cx="200" cy="25" r="12"/>`},
 {name:'Tên lửa vũ trụ',svg:`<rect data-r x="0" y="0" width="400" height="300"/><circle data-r cx="70" cy="60" r="30"/><circle data-r cx="330" cy="230" r="40"/><path data-r d="M200 30 C240 70 250 130 245 200 L155 200 C150 130 160 70 200 30Z"/><circle data-r cx="200" cy="110" r="22"/><path data-r d="M155 160 L115 225 L158 205Z"/><path data-r d="M245 160 L285 225 L242 205Z"/><path data-r d="M170 200 L200 270 L230 200Z"/>`}];
function coloring(g,lid){G.cur='calm';startMusic('calm');const pic=PICS[Math.random()*PICS.length|0];const qs=bank(lid).map(q=>prep(q,3)).slice(0,GQ);let unlocked=3,col=PAL[0],right=0,filled=new Set();
 shell(g,lid,`<div class="art-wrap"><div><div class="hud"><span class="chip">🎨 ${pic.name}</span><span class="chip">🖌️ Đã tô <b id="cf">0</b></span><span class="chip">⭐ <b id="cs">0</b></span></div><svg class="cbook" id="cb" viewBox="0 0 400 300">${pic.svg}</svg><div class="pal" id="pal"></div><div class="row"><button class="btn sun" id="cdone">✅ Hoàn thành bức tranh</button></div></div><div class="gm-side"><p class="gm-tip">Trả lời đúng để mở thêm <b>hộp màu mới</b> nhé! Chọn màu rồi chạm vào hình để tô.</p><div id="cq"></div></div></div>`);
 const regs=[...C.app.querySelectorAll('#cb [data-r]')];regs.forEach((r,k)=>{r.setAttribute('fill','#fff');r.setAttribute('stroke','#1d2a4d');r.setAttribute('stroke-width','3');r.onclick=()=>{r.setAttribute('fill',col);sfx('pop');filled.add(k);$('#cf').textContent=filled.size}});
 const pal=()=>{$('#pal').innerHTML=PAL.map((c,k)=>`<button class="pc ${c===col?'sel':''}" data-c="${c}" ${k>=unlocked?'disabled':''} style="background:${k<unlocked?c:'#ddd'}" aria-label="Màu ${k+1}">${k>=unlocked?'🔒':''}</button>`).join('');C.app.querySelectorAll('#pal .pc').forEach(b=>b.onclick=()=>{col=b.dataset.c;sfx('tick');pal()})};pal();
 miniQ($('#cq'),qs,()=>{right++;unlocked=Math.min(PAL.length,unlocked+2);$('#cs').textContent=right*10;pal();C.confetti()},()=>{unlocked=PAL.length;pal()});
 $('#cdone').onclick=()=>{if(filled.size<Math.ceil(regs.length*.6)){$('#cdone').textContent=`Tô thêm vài chỗ nữa nhé (${filled.size}/${regs.length})`;sfx('bad');return}endScreen(g,lid,right*10+30,'Bức tranh đẹp quá! 🎨',`Em trả lời đúng ${right} câu và tô ${filled.size} mảng màu (thưởng 30 điểm).`,true,'art')}}

/* ================= VẼ TRANH ================= */
const DRAW_TOPICS=['Vẽ góc học tập có máy tính, bàn phím và chuột','Vẽ chiếc điện thoại thông minh em mơ ước','Vẽ chú robot đang dùng máy tính','Vẽ lớp học tin học của em','Vẽ trang Web về con vật em yêu thích','Vẽ chiếc máy tính tương lai'];
const STICK=['🖥️','⌨️','🖱️','💻','📱','🖨️','🎧','🤖','⭐','🌈','🦉','🌸'];
function drawing(g,lid){G.cur='calm';startMusic('calm');const qs=bank(lid).map(q=>prep(q,3)).slice(0,GQ);let unlocked=4,stUn=3,col=PAL[9],size=6,mode='pen',stk=null,right=0,strokes=0;
 shell(g,lid,`<div class="art-wrap"><div><div class="gm-q" style="margin-bottom:8px">🖍️ Đề bài: <b>${DRAW_TOPICS[Math.random()*DRAW_TOPICS.length|0]}</b></div><div class="rc-wrap" style="background:#fff"><canvas id="cv" style="height:min(50vh,380px);background:#fff;touch-action:none;border:3px dashed #c9d2ea;border-radius:16px"></canvas></div><div class="pal" id="pal"></div><div class="pal" id="tools"></div><div class="row"><button class="btn ghost" id="dclr">🧽 Xoá hết</button><button class="btn ghost" id="dsave">💾 Lưu tranh</button><button class="btn sun" id="ddone">✅ Hoàn thành</button></div></div><div class="gm-side"><p class="gm-tip">Trả lời đúng để mở thêm <b>màu</b> và <b>hình dán</b> nhé!</p><div id="dq"></div></div></div>`);
 const S=cvsSetup(),x=S.x;x.fillStyle='#fff';x.fillRect(0,0,S.W,S.H);
 const pal=()=>{$('#pal').innerHTML=PAL.map((c,k)=>`<button class="pc ${mode==='pen'&&c===col?'sel':''}" data-c="${c}" ${k>=unlocked?'disabled':''} style="background:${k<unlocked?c:'#ddd'}">${k>=unlocked?'🔒':''}</button>`).join('');
  $('#tools').innerHTML=[3,6,12].map(s=>`<button class="pc tl ${mode==='pen'&&size===s?'sel':''}" data-s="${s}"><i style="width:${s+2}px;height:${s+2}px"></i></button>`).join('')+`<button class="pc tl ${mode==='er'?'sel':''}" data-er>🧽</button>`+STICK.map((s,k)=>`<button class="pc tl ${mode==='st'&&stk===s?'sel':''}" data-st="${s}" ${k>=stUn?'disabled':''}>${k<stUn?s:'🔒'}</button>`).join('');
  C.app.querySelectorAll('#pal [data-c]').forEach(b=>b.onclick=()=>{col=b.dataset.c;mode='pen';sfx('tick');pal()});C.app.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{size=+b.dataset.s;mode='pen';pal()});
  C.app.querySelector('[data-er]').onclick=()=>{mode='er';pal()};C.app.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{stk=b.dataset.st;mode='st';sfx('tick');pal()})};pal();
 let dn=false,lx,ly;const P=e=>{const r=S.cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 S.cv.onpointerdown=e=>{e.preventDefault();const [X,Y]=P(e);if(mode==='st'){x.font='44px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(stk,X,Y);sfx('pop');strokes++;return}dn=true;lx=X;ly=Y;S.cv.setPointerCapture(e.pointerId)};
 S.cv.onpointermove=e=>{if(!dn)return;const [X,Y]=P(e);x.strokeStyle=mode==='er'?'#fff':col;x.lineWidth=mode==='er'?22:size;x.lineCap='round';x.beginPath();x.moveTo(lx,ly);x.lineTo(X,Y);x.stroke();lx=X;ly=Y;strokes++};
 S.cv.onpointerup=S.cv.onpointercancel=()=>dn=false;
 G._rs&&removeEventListener('resize',G._rs);G._rs=null;   // giữ nguyên tranh khi đổi kích thước
 $('#dclr').onclick=()=>{x.fillStyle='#fff';x.fillRect(0,0,S.W,S.H);strokes=0};
 $('#dsave').onclick=()=>{const a=document.createElement('a');a.download='tranh-cua-em.png';a.href=S.cv.toDataURL('image/png');a.click()};
 miniQ($('#dq'),qs,()=>{right++;unlocked=Math.min(PAL.length,unlocked+2);stUn=Math.min(STICK.length,stUn+2);pal();C.confetti()},()=>{unlocked=PAL.length;stUn=STICK.length;pal()});
 $('#ddone').onclick=()=>{if(strokes<40){$('#ddone').textContent='Vẽ thêm chút nữa nhé ✏️';sfx('bad');return}endScreen(g,lid,right*10+30,'Hoạ sĩ nhí tài ba! 🖼️',`Em trả lời đúng ${right} câu và hoàn thành bức tranh (thưởng 30 điểm).`,true,'art')}}

G.shopBtn=()=>{C=C||window.IC3;const p=shop();return`<button class="btn sun" id="gshop">🛍️ Cửa hàng & Huy hiệu · 🪙 ${p.shop.coins} xu</button>`};
})();
