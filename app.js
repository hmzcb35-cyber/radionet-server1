// ═══════════════════════════════════════════════════════════════
// RadioNet v3.0  |  Frekans Bazlı P2P + PTT Göstergesi + Harita
// ═══════════════════════════════════════════════════════════════

// ── SINYAL SUNUCUSU ─────────────────────────────────────────
// Sunucu deploy ettikten sonra buraya yazın, örn: 'wss://radionet.up.railway.app'
// Boş bırakırsanız uygulama BroadcastChannel ile (aynı cihaz/sekme) çalışır.
const SIGNAL_SERVER = '';

// ── DİL ─────────────────────────────────────────────────────
const LANG = {
  tr:{ready:'HAZIR · BEKLENİYOR',tx:'▶▶ YAYINDA',rx:'◀◀ ALINAN',scanning:'TARANYOR...',
      locked:'KİLİT AÇIK DEĞİL',ptt:'BASILI TUT · YAYINA GİR',ch:'KANAL',
      relay:'RÖLE',radio:'FM RADYO',walkie:'TELSİZ',wifi:'WİFİ',settings:'AYARLAR',radar:'RADAR',
      tab_w:'📡 TELSİZ',tab_r:'🗼 RÖLE',tab_rd:'📻 RADYO',tab_c:'🔗 WİFİ',tab_s:'⚙️ AYAR',tab_map:'🎯 RADAR',
      connected:'BAĞLANDI',disconnected:'BAĞLANTI KESİLDİ',peers_empty:'Frekans boş — bekle',
      freq_peers:'FREKANSDA:',roger:'ROGER GÖNDERİLDİ',call:'ÇAĞRI TONU',test:'TEST SESİ',
      mic_ok:'✓ MİKROFON OK',mic_fail:'✗ MİKROFON YOK',
      noaa:'NOAA HAVA KANALI',lock_on:'KİLİTLENDİ',lock_off:'KİLİT AÇILDI',
      vox_on:'VOX AKTİF',vox_off:'VOX KAPALI',sos:'🚨 ACİL SOS',
      scan_btn:'📡 TARAMA',mon_btn:'👁️ MONİTÖR',roger_btn:'✅ ROGER',
      dual_btn:'⬡ ÇİFT',rev_btn:'↕️ TERS',call_btn:'🔔 ÇAĞRI',
      lock_btn:'🔒 KİLİT',vox_btn:'🎤 VOX',noaa_btn:'🌩️ NOAA',
      stereo_btn:'📶 STEREO',rscan_btn:'🔍 TARAMA',
      test_btn:'🔊 TEST',mic_btn:'🎤 MİK',play:'ÇALI',stop_btn:'DUR',
      join_freq:'FREKANSA BAĞLAN',leave:'AYRIL',
      you:'SEN',txing:'TX',
      relay_active:'AKTİF',relay_offline:'KAPALI',
      callsign:'ÇAĞRI KODU',
      map_you:'SEN',map_signal:'SİNYAL',map_clear:'TEMİZLE',
      no_location:'KONUM YOK',location_on:'KONUM AKTİF',
  },
  en:{ready:'READY · STANDBY',tx:'▶▶ TRANSMITTING',rx:'◀◀ RECEIVING',scanning:'SCANNING...',
      locked:'KEYBOARD LOCKED',ptt:'HOLD TO TALK',ch:'CHANNEL',
      relay:'REPEATER',radio:'FM RADIO',walkie:'WALKIE-TALKIE',wifi:'WIFI',settings:'SETTINGS',radar:'RADAR',
      tab_w:'📡 WALKIE',tab_r:'🗼 RELAY',tab_rd:'📻 RADIO',tab_c:'🔗 WIFI',tab_s:'⚙️ SET',tab_map:'🎯 RADAR',
      connected:'CONNECTED',disconnected:'DISCONNECTED',peers_empty:'Frequency empty — standby',
      freq_peers:'ON FREQ:',roger:'ROGER SENT',call:'CALL TONE',test:'TEST TONE',
      mic_ok:'✓ MIC OK',mic_fail:'✗ MIC DENIED',
      noaa:'NOAA WEATHER',lock_on:'LOCKED',lock_off:'UNLOCKED',
      vox_on:'VOX ON',vox_off:'VOX OFF',sos:'🚨 SOS EMERGENCY',
      scan_btn:'📡 SCAN',mon_btn:'👁️ MONITOR',roger_btn:'✅ ROGER',
      dual_btn:'⬡ DUAL',rev_btn:'↕️ REV',call_btn:'🔔 CALL',
      lock_btn:'🔒 LOCK',vox_btn:'🎤 VOX',noaa_btn:'🌩️ NOAA',
      stereo_btn:'📶 STEREO',rscan_btn:'🔍 SCAN',
      test_btn:'🔊 TEST',mic_btn:'🎤 MIC',play:'PLAY',stop_btn:'STOP',
      join_freq:'JOIN FREQUENCY',leave:'LEAVE',
      you:'YOU',txing:'TX',
      relay_active:'ACTIVE',relay_offline:'OFFLINE',
      callsign:'CALLSIGN',
      map_you:'YOU',map_signal:'SIGNAL',map_clear:'CLEAR',
      no_location:'NO LOCATION',location_on:'LOCATION ON',
  }
};
let curLang = localStorage.getItem('rn_lang')||'tr';
const t = k => LANG[curLang][k]||k;

// ── KANAL FREKANSLARI ────────────────────────────────────────
const CH_FREQS=[462.5625,462.5875,462.6125,462.6375,462.6625,462.6875,462.7125,
  462.7375,462.7625,462.7875,462.8125,462.8375,462.8625,462.8875,
  467.5625,467.5875,467.6125,467.6375,467.6625,467.6875,467.7125,467.7375];

const CTCSS=['67.0','71.9','74.4','77.0','79.7','82.5','85.4','88.5','91.5','94.8',
  '97.4','100.0','103.5','107.2','110.9','114.8','118.8','123.0','127.3','131.8',
  '136.5','141.3','146.2','151.4','156.7','162.2','167.9','173.8','179.9','186.2',
  '192.8','203.5','KAPALI'];

// ── RADYO İSTASYONLARI ───────────────────────────────────────
const RADIO_PRESETS = {
  TR: [
    {name:'KRAL FM',    freq:93.7,  flag:'🇹🇷', genre:'Türk Pop',   url:'https://22503.live.streamtheworld.com/KRALFM_SC'},
    {name:'POWER FM',   freq:95.0,  flag:'🇹🇷', genre:'Pop',        url:'https://listen.powerapp.com.tr/powerfm/mpeg/icecast.audio'},
    {name:'SÜPER FM',   freq:97.5,  flag:'🇹🇷', genre:'Slow Pop',   url:'https://moondigitalmaster.radyotvonline.net/superfm/playlist.m3u8'},
    {name:'TRT FM',     freq:100.5, flag:'🇹🇷', genre:'Sanat',      url:'https://trtradyofm.mediatriple.net/trtfmlive/trtfmlive/playlist.m3u8'},
    {name:'NTV RADYO',  freq:102.8, flag:'🇹🇷', genre:'Haber',      url:'https://ntvradyohd.mediatriple.net/ntvradyolive/ntvradyolive/playlist.m3u8'},
    {name:'METRO FM',   freq:97.0,  flag:'🇹🇷', genre:'Rock',       url:'https://17723.live.streamtheworld.com/METRO_FM_SC'},
    {name:'JOY FM',     freq:99.2,  flag:'🇹🇷', genre:'Pop',        url:'https://17713.live.streamtheworld.com/JOY_FMAAC'},
    {name:'KRAL POP',   freq:92.0,  flag:'🇹🇷', genre:'Türk Pop',   url:'https://22503.live.streamtheworld.com/KRALPOPSC'},
    {name:'POWER TÜRK', freq:96.2,  flag:'🇹🇷', genre:'Pop',        url:'https://listen.powerapp.com.tr/powerturk/mpeg/icecast.audio'},
    {name:'ALEM FM',    freq:91.4,  flag:'🇹🇷', genre:'Halk',       url:'https://turkmedya.radyotvonline.net/alemfmaac'},
    {name:'JOY TÜRK',   freq:103.5, flag:'🇹🇷', genre:'Türkçe Pop', url:'https://17733.live.streamtheworld.com/JOY_TURK_SC'},
    {name:'RADYO D',    freq:88.2,  flag:'🇹🇷', genre:'Pop',        url:'https://radyod.mediatriple.net/radyodlive/radyodlive/playlist.m3u8'},
  ],
  UA: [
    {name:'RADIO ROKS', freq:103.6, flag:'🇺🇦', genre:'Rock',       url:'https://online.radioroks.ua/RadioROKS_HD'},
    {name:'KISS FM UA', freq:100.6, flag:'🇺🇦', genre:'Dance',      url:'https://online.kissfm.ua/KissFM_HD'},
    {name:'HIT FM UA',  freq:102.0, flag:'🇺🇦', genre:'Hits',       url:'https://online.hitfm.ua/HitFM'},
    {name:'LUX FM',     freq:104.7, flag:'🇺🇦', genre:'Pop',        url:'https://online.luxfm.ua/LuxFM'},
    {name:'MELODIA FM', freq:95.2,  flag:'🇺🇦', genre:'Melody',     url:'https://online.melodiafm.ua/MelodiaFM'},
    {name:'DJ FM',      freq:96.8,  flag:'🇺🇦', genre:'Electronic', url:'https://online.djfm.ua/DjFM'},
    {name:'NASHE RADIO',freq:107.9, flag:'🇺🇦', genre:'Ukraince',   url:'https://online.nrj.ua/NRJ'},
    {name:'ROKS UA',    freq:89.1,  flag:'🇺🇦', genre:'Ukraince Rock', url:'https://online.radioroks.ua/RadioROKS_Ukr_HD'},
    {name:'KISS DEEP',  freq:99.5,  flag:'🇺🇦', genre:'Deep House', url:'https://online.kissfm.ua/KissFM_Deep_HD'},
    {name:'HIT BEST',   freq:90.4,  flag:'🇺🇦', genre:'Greatest',   url:'https://online.hitfm.ua/HitFM_Best'},
    {name:'RADIO BAYRAKTAR',freq:107.0,flag:'🇺🇦',genre:'Patriotik',url:'https://online.radioroks.ua/RadioROKS_HD'},
    {name:'RADIO NV',   freq:91.5,  flag:'🇺🇦', genre:'Haber',      url:'https://str.nv.ua/uarv.mp3'},
  ]
};

const RELAYS=[
  {name:'TA3YAB İzmir',rx:145.600,tx:145.000,ctcss:'88.5',online:true},
  {name:'TA1YAG İstanbul',rx:145.788,tx:145.188,ctcss:'103.5',online:true},
  {name:'TA4YNA Ankara',rx:145.688,tx:145.088,ctcss:'100.0',online:true},
  {name:'TA3YEL Bursa',rx:145.625,tx:145.025,ctcss:'91.5',online:false},
  {name:'TA2YIG İstanbul',rx:438.750,tx:431.150,ctcss:'88.5',online:true},
  {name:'TA3YCA Antalya',rx:438.800,tx:431.200,ctcss:'82.5',online:true},
  {name:'TA4YOK Konya',rx:145.713,tx:145.113,ctcss:'71.9',online:true},
  {name:'TA7YAM Trabzon',rx:145.650,tx:145.050,ctcss:'77.0',online:true},
  {name:'TA8YVA Van',rx:145.675,tx:145.075,ctcss:'67.0',online:true},
  {name:'TA6YBK Adana',rx:145.725,tx:145.125,ctcss:'107.2',online:false},
];

// ── STATE ────────────────────────────────────────────────────
const S = {
  ch:7, txFreq:462.5625, rxFreq:467.5625, offset:5.0,
  power:'lo', ctcss:'67.0', squelch:3, volume:0.7, rfGain:0.8,
  isTx:false, scanning:false, scanInterval:null,
  monitor:false, dual:false, reverse:false, vox:false, locked:false,
  rogerOn:true, radioPlaying:false, radioPresetIdx:0,
  radioCountry:'TR',
  myId: Math.random().toString(36).slice(2,8).toUpperCase(),
  myNick: localStorage.getItem('rn_nick')||'TA3ABC',
  myLat:null, myLon:null,
  peers:{},        // id -> {nick, lat, lon, txing, pc, el}
  ws:null,
  radioAudio:null, hls:null,
  actx:null, gainNode:null,
  settings:{nr:true,ec:true,rfx:true,roger:true,vibr:true,sleep:true,
            'relay-ctcss':true,hang:true,courtesy:true,id:false},
  // Radar
  radarPings:[],   // [{lat,lon,nick,id,ts}]
  myMarker:null,
  radarAnim:null,
  locationWatcher:null,
};

// ── AUDIO ────────────────────────────────────────────────────
function getCtx(){
  if(!S.actx){S.actx=new(window.AudioContext||window.webkitAudioContext)();S.gainNode=S.actx.createGain();S.gainNode.gain.value=S.volume;S.gainNode.connect(S.actx.destination);}
  if(S.actx.state==='suspended')S.actx.resume();return S.actx;
}
function tone(f,d,v=0.28,tp='sine'){const c=getCtx(),o=c.createOscillator(),g=c.createGain();o.type=tp;o.frequency.value=f;g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(v*S.volume,c.currentTime+0.012);g.gain.linearRampToValueAtTime(0,c.currentTime+d);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+d+0.02);}
function noise(d,v=0.2,bpF=1800,bpQ=0.8){const c=getCtx(),b=c.createBuffer(1,c.sampleRate*d,c.sampleRate),dt=b.getChannelData(0);for(let i=0;i<dt.length;i++)dt[i]=(Math.random()*2-1)*0.8;const s=c.createBufferSource();s.buffer=b;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=bpF;bp.Q.value=bpQ;const g=c.createGain();g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(v*S.volume,c.currentTime+0.01);g.gain.linearRampToValueAtTime(0,c.currentTime+d);s.connect(bp);bp.connect(g);g.connect(c.destination);s.start();s.stop(c.currentTime+d+0.02);}
function pttOn(){tone(1200,0.06,0.4);setTimeout(()=>noise(0.07,0.18,2200,0.6),65);}
function pttOff(){noise(0.1,0.22,1800,0.7);if(S.settings.roger)setTimeout(()=>{tone(900,0.07,0.3);setTimeout(()=>tone(1100,0.07,0.3),80);setTimeout(()=>tone(1350,0.1,0.35),160);},110);}
function chBeep(){tone(700,0.06,0.2);setTimeout(()=>tone(900,0.06,0.2),70);}
function rogBeep(){tone(900,0.07,0.3);setTimeout(()=>tone(1100,0.07,0.3),80);setTimeout(()=>tone(1350,0.1,0.35),160);}
function callTone(){[0,100,200,300].forEach((d,i)=>setTimeout(()=>tone(1800-i*100,0.09,0.3),d));}
function sosTone(){const seq=[80,80,80,240,240,240,80,80,80];let tt=0;seq.forEach((d,i)=>{const l=i>=3&&i<=5;setTimeout(()=>tone(880,l?0.15:0.06,0.5),tt);tt+=d+40;});}

// ── WAVEFORM ──────────────────────────────────────────────────
let wvBars=[],wvTmr=null;
function buildWaveform(){const b=document.getElementById('waveform-bar');b.innerHTML='';wvBars=[];for(let i=0;i<22;i++){const d=document.createElement('div');d.className='wv';b.appendChild(d);wvBars.push(d);}}
function animWave(on){clearInterval(wvTmr);if(on){wvTmr=setInterval(()=>wvBars.forEach(b=>{b.style.height=(Math.random()*24+3)+'px';b.style.opacity=0.3+Math.random()*0.7;}),60);}else wvBars.forEach(b=>{b.style.height='3px';b.style.opacity='0.4';});}
function setSig(n){for(let i=1;i<=5;i++)document.getElementById('sb'+i).classList.toggle('on',i<=n);}

// ── STATUS / TOAST ─────────────────────────────────────────────
let toastTmr;
function toast(m){const el=document.getElementById('toast');el.textContent=m;el.classList.add('show');clearTimeout(toastTmr);toastTmr=setTimeout(()=>el.classList.remove('show'),2600);}
function setStatus(txt,dot=false){document.getElementById('status-text').textContent=txt;document.getElementById('status-dot').classList.toggle('active',dot);}

// ── SCREEN ────────────────────────────────────────────────────
function updateScreen(){
  const ch=S.ch.toString().padStart(2,'0');
  const disp=S.reverse?S.rxFreq:S.txFreq;
  document.getElementById('main-freq').textContent=disp.toFixed(4);
  document.getElementById('sub-freq').textContent=(S.reverse?'↓TX: ':'↑RÖLE: ')+(S.reverse?S.txFreq:S.rxFreq).toFixed(4)+' MHz';
  document.getElementById('screen-badge').textContent='CH-'+ch;
  document.getElementById('ch-num').textContent=ch;
  document.getElementById('tx-freq-display').textContent=S.txFreq.toFixed(4);
  document.getElementById('ctcss-disp').textContent='CTCSS: '+(S.ctcss==='KAPALI'?'OFF':S.ctcss+' Hz');
  const pw={lo:'0.5W',mid:'2.5W',hi:'5W'};
  document.getElementById('power-disp').textContent='⚡ '+pw[S.power];
  document.getElementById('relay-rx').textContent=S.txFreq.toFixed(4);
  document.getElementById('relay-tx').textContent=S.rxFreq.toFixed(4);
  document.getElementById('offset-badge').textContent='OFFSET: '+(S.offset>=0?'+':'')+S.offset.toFixed(3)+' MHz';
}

// ── CHANNEL / FREQ ────────────────────────────────────────────
function changeChannel(dir){
  if(S.locked){toast(t('locked'));return;}if(S.scanning)return;
  S.ch=((S.ch-1+dir+22)%22)+1;S.txFreq=CH_FREQS[S.ch-1];S.rxFreq=parseFloat((S.txFreq+S.offset).toFixed(4));
  updateScreen();chBeep();
  // Re-join at new frequency if connected
  if(S.ws&&S.ws.readyState===1)joinFreq();
}
function stepFreq(d){
  if(S.locked){toast(t('locked'));return;}
  S.txFreq=Math.round((S.txFreq+d)*10000)/10000;
  if(S.txFreq<136)S.txFreq=136;if(S.txFreq>520)S.txFreq=520;
  S.rxFreq=parseFloat((S.txFreq+S.offset).toFixed(4));
  updateScreen();tone(600+S.txFreq*0.2,0.04,0.12);
  if(S.ws&&S.ws.readyState===1)joinFreq();
}
function setPower(pw){S.power=pw;document.querySelectorAll('.power-btn').forEach(b=>{b.classList.remove('active-lo','active-mid','active-hi');if(b.dataset.pw===pw)b.classList.add('active-'+pw);});updateScreen();toast(['DÜŞÜK 0.5W','ORTA 2.5W','YÜKSEK 5W'][{lo:0,mid:1,hi:2}[pw]]);tone(440,0.05,0.15);}
function buildCtcss(){const g=document.getElementById('ctcss-grid');g.innerHTML='';CTCSS.forEach(tn=>{const b=document.createElement('div');b.className='ctcss-btn'+(tn===S.ctcss?' active':'');b.textContent=tn;b.onclick=()=>{S.ctcss=tn;document.querySelectorAll('.ctcss-btn').forEach(x=>x.classList.remove('active'));b.classList.add('active');updateScreen();tone(parseFloat(tn)||200,0.12,0.2);};g.appendChild(b);});}
function setOffset(off){S.offset=off;S.rxFreq=parseFloat((S.txFreq+off).toFixed(4));updateScreen();chBeep();}

// ── PTT ───────────────────────────────────────────────────────
function startTX(e){
  if(e)e.preventDefault();if(S.locked){toast(t('locked'));return;}if(S.isTx)return;
  S.isTx=true;document.getElementById('ptt-btn').classList.add('pressed');
  pttOn();animWave(true);setSig(5);
  setStatus(t('tx')+' — '+S.txFreq.toFixed(4)+' MHz',true);
  document.getElementById('screen-label').textContent='TX ►';
  if(S.settings.vibr&&navigator.vibrate)navigator.vibrate(40);
  // Broadcast PTT state
  wsSend({type:'ptt_start',from:S.myId,nick:S.myNick});
  if(navigator.mediaDevices?.getUserMedia){
    navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})
      .then(stream=>{S.localStream=stream;Object.values(S.peers).forEach(p=>{if(!p.pc)return;stream.getTracks().forEach(track=>{const ex=p.pc.getSenders().find(s=>s.track?.kind===track.kind);if(ex)ex.replaceTrack(track);else p.pc.addTrack(track,stream);});});}).catch(()=>{});
  }
}
function stopTX(){
  if(!S.isTx)return;S.isTx=false;
  document.getElementById('ptt-btn').classList.remove('pressed');
  pttOff();animWave(false);setSig(3);
  setStatus(t('ready'),false);document.getElementById('screen-label').textContent=t('walkie');
  wsSend({type:'ptt_stop',from:S.myId,nick:S.myNick});
  if(S.localStream){S.localStream.getTracks().forEach(tr=>tr.stop());S.localStream=null;}
}

// ── QUICK FUNCTIONS ───────────────────────────────────────────
function toggleScan(){S.scanning=!S.scanning;document.getElementById('qbtn-scan').classList.toggle('on',S.scanning);if(S.scanning){setStatus(t('scanning'),true);S.scanInterval=setInterval(()=>{S.ch=(S.ch%22)+1;S.txFreq=CH_FREQS[S.ch-1];S.rxFreq=parseFloat((S.txFreq+S.offset).toFixed(4));updateScreen();tone(500+S.ch*20,0.03,0.08);},380);}else{clearInterval(S.scanInterval);setStatus(t('ready'));}}
function toggleMonitor(){S.monitor=!S.monitor;document.getElementById('qbtn-mon').classList.toggle('on',S.monitor);if(S.monitor)noise(0.3,0.1,1800,0.5);}
function toggleDual(){S.dual=!S.dual;document.getElementById('qbtn-dual').classList.toggle('on',S.dual);tone(660,0.06,0.2);if(S.dual)setTimeout(()=>tone(880,0.06,0.2),70);}
function toggleReverse(){S.reverse=!S.reverse;document.getElementById('qbtn-rev').classList.toggle('on',S.reverse);updateScreen();tone(800,0.05,0.2);}
function toggleVox(){S.vox=!S.vox;document.getElementById('qbtn-vox').classList.toggle('on',S.vox);toast(S.vox?t('vox_on'):t('vox_off'));if(S.vox)startVOX();}
function toggleLock(){S.locked=!S.locked;document.getElementById('qbtn-lock').classList.toggle('warn-on',S.locked);toast(S.locked?t('lock_on'):t('lock_off'));}
function setNoaa(){S.txFreq=162.400;S.rxFreq=162.400;S.offset=0;updateScreen();chBeep();toast(t('noaa'));}
function playRoger(){rogBeep();toast(t('roger'));}
function sendCall(){callTone();setStatus(t('call'),true);setTimeout(()=>setStatus(t('ready')),2000);}
function sendSOS(){sosTone();setStatus(t('sos'),true);animWave(true);toast('SOS 156.800 MHz');setTimeout(()=>{animWave(false);setStatus(t('ready'));},3000);}
function setVol(v){S.volume=v/100;document.getElementById('vol-val').textContent=v;if(S.gainNode)S.gainNode.gain.value=S.volume;}
function setSq(v){S.squelch=parseInt(v);document.getElementById('sq-val').textContent=v;}
function setRf(v){S.rfGain=v/100;document.getElementById('rf-val').textContent=v;}
let voxHold=null;
function startVOX(){if(!S.actx)getCtx();navigator.mediaDevices?.getUserMedia({audio:true}).then(stream=>{const src=S.actx.createMediaStreamSource(stream),an=S.actx.createAnalyser();an.fftSize=256;src.connect(an);const d=new Uint8Array(an.frequencyBinCount);function chk(){if(!S.vox)return;an.getByteFrequencyData(d);const avg=d.reduce((a,b)=>a+b,0)/d.length;if(avg>28&&!S.isTx)startTX(null);if(avg<14&&S.isTx){clearTimeout(voxHold);voxHold=setTimeout(stopTX,800);}requestAnimationFrame(chk);}chk();});}

// ── RADIO ─────────────────────────────────────────────────────
let radioScanTmr=null;
function buildRadioUI(){
  const tabs=document.getElementById('radio-country-tabs');
  tabs.innerHTML='';
  ['TR','UA'].forEach(c=>{
    const b=document.createElement('div');
    b.className='radio-ctab'+(c===S.radioCountry?' active':'');
    b.textContent=c==='TR'?'🇹🇷 TÜRKÇE':'🇺🇦 UKRAINE';
    b.onclick=()=>{S.radioCountry=c;buildRadioPresets();document.querySelectorAll('.radio-ctab').forEach(x=>x.classList.toggle('active',x.textContent.includes(c)));tone(700,0.05,0.15);};
    tabs.appendChild(b);
  });
  buildRadioPresets();
}
function buildRadioPresets(){
  const g=document.getElementById('radio-presets-grid');g.innerHTML='';
  RADIO_PRESETS[S.radioCountry].forEach((p,i)=>{
    const b=document.createElement('div');b.className='rpreset'+(i===S.radioPresetIdx&&S.radioCountry===S.activeCountry?' active':'');
    b.innerHTML=`<div class="rpreset-name">${p.flag} ${p.name}</div><div class="rpreset-freq">${p.freq.toFixed(1)} — ${p.genre}</div>`;
    b.onclick=()=>{S.radioPresetIdx=i;S.activeCountry=S.radioCountry;document.querySelectorAll('.rpreset').forEach((x,j)=>x.classList.toggle('active',j===i));document.getElementById('radio-freq-disp').textContent=p.freq.toFixed(1);document.getElementById('radio-rds').textContent='● '+p.name+' — '+p.genre;chBeep();if(S.radioPlaying){stopRadio();setTimeout(()=>startRadio(p),300);}};
    g.appendChild(b);
  });
}
function radioStep(d){
  const el=document.getElementById('radio-freq-disp');let f=parseFloat(el.textContent)||93.7;
  f=Math.round((f+d)*10)/10;if(f<87.5)f=108;if(f>108)f=87.5;
  el.textContent=f.toFixed(1);document.getElementById('radio-rds').textContent='— MANUAL —';
  document.querySelectorAll('.rpreset').forEach(b=>b.classList.remove('active'));
  tone(300+f*3,0.04,0.1);
}
function startRadio(preset){
  const p=preset||RADIO_PRESETS[S.activeCountry||S.radioCountry][S.radioPresetIdx];
  if(!p)return;
  document.getElementById('radio-loading').textContent='⟳ BAĞLANIYOR...';
  noise(0.25,0.2,2000,0.6);
  const audio=new Audio();audio.crossOrigin='anonymous';
  audio.volume=parseFloat(document.getElementById('radio-vol').value)/100;
  const tryLoad=url=>{
    if(url.includes('.m3u8')&&!audio.canPlayType('application/vnd.apple.mpegurl')){
      const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/hls.js@latest/dist/hls.min.js';
      sc.onload=()=>{if(window.Hls&&Hls.isSupported()){const h=new Hls({enableWorker:false});h.loadSource(url);h.attachMedia(audio);h.on(Hls.Events.MANIFEST_PARSED,()=>audio.play().catch(()=>{}));S.hls=h;}};
      document.head.appendChild(sc);
    }else{audio.src=url;audio.load();}
  };
  audio.oncanplay=()=>{audio.play().then(()=>{animWave(true);document.getElementById('radio-loading').textContent='';setStatus('♫ '+p.name,true);}).catch(()=>{document.getElementById('radio-loading').textContent='OYNATMAK İÇİN EKRANA DOKUN';});};
  audio.onerror=()=>{document.getElementById('radio-loading').textContent='⚠ BAĞLANTI HATASI';setTimeout(()=>{if(S.radioPlaying)startRadio(p);},6000);};
  tryLoad(p.url);S.radioAudio=audio;
}
function stopRadio(){if(S.hls){S.hls.destroy();S.hls=null;}if(S.radioAudio){S.radioAudio.pause();S.radioAudio.src='';S.radioAudio=null;}animWave(false);document.getElementById('radio-loading').textContent='';}
function toggleRadio(){
  S.radioPlaying=!S.radioPlaying;
  document.getElementById('radio-play-icon').textContent=S.radioPlaying?'⏹':'▶';
  document.getElementById('radio-play-text').textContent=S.radioPlaying?t('stop_btn'):t('play');
  document.getElementById('radio-play-btn').classList.toggle('playing',S.radioPlaying);
  if(S.radioPlaying){S.activeCountry=S.radioCountry;startRadio();}
  else{stopRadio();setStatus(t('ready'));}
}
function setRadioVol(v){document.getElementById('radio-vol-val').textContent=v;if(S.radioAudio)S.radioAudio.volume=v/100;}
function toggleRScan(){if(radioScanTmr){clearInterval(radioScanTmr);radioScanTmr=null;document.getElementById('qbtn-rscan').classList.remove('on');}else{document.getElementById('qbtn-rscan').classList.add('on');radioScanTmr=setInterval(()=>radioStep(0.1),500);}}

// ── RELAY LIST ────────────────────────────────────────────────
function buildRelays(){
  const l=document.getElementById('relay-list');l.innerHTML='';
  RELAYS.forEach(r=>{const el=document.createElement('div');el.className='relay-item';
    el.innerHTML=`<div class="relay-info"><div class="relay-name">${r.name}</div><div class="relay-detail">RX:${r.rx.toFixed(3)} TX:${r.tx.toFixed(3)} CTCSS:${r.ctcss}</div></div><div class="relay-status ${r.online?'online':'offline'}">${r.online?t('relay_active'):t('relay_offline')}</div>`;
    el.onclick=()=>{document.querySelectorAll('.relay-item').forEach(x=>x.classList.remove('selected'));el.classList.add('selected');S.txFreq=r.rx;S.rxFreq=r.tx;S.offset=parseFloat((r.tx-r.rx).toFixed(4));S.ctcss=r.ctcss;document.querySelectorAll('.ctcss-btn').forEach(b=>b.classList.toggle('active',b.textContent===r.ctcss));updateScreen();chBeep();toast(r.name);if(S.ws&&S.ws.readyState===1)joinFreq();switchTab('walkie');};
    l.appendChild(el);
  });
}

// ── WEBSOCKET + WEBRTC (FREKANS BAZLI) ─────────────────────────
const ICE=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}];

let wsRetryDelay = 5000;
let wsRetryTimer = null;
let wsEverConnected = false;

function wsConnect(){
  // BroadcastChannel her zaman aktif (aynı cihaz/sekme iletişimi)
  try {
    if(S.bc) S.bc.close();
    S.bc = new BroadcastChannel('radionet_' + S.txFreq.toFixed(4));
    S.bc.onmessage = e => handleWS({...e.data, _bc:true});
  } catch(e) {}

  // WebSocket sunucusu tanımlı değilse bağlanma
  if (!SIGNAL_SERVER) {
    setWsDot('local');
    setStatus('YEREL MOD — Aynı cihazda çalışıyor', false);
    return;
  }

  // Önceki bağlantıyı temizle
  if (S.ws && S.ws.readyState < 2) { try { S.ws.close(); } catch(e){} }

  try {
    S.ws = new WebSocket(SIGNAL_SERVER);

    S.ws.onopen = () => {
      wsRetryDelay = 5000;
      wsEverConnected = true;
      setWsDot('online');
      joinFreq();
      toast('🌐 SUNUCU BAĞLANDI');
    };

    S.ws.onclose = (ev) => {
      setWsDot('offline');
      S.ws = null;
      // Sadece daha önce bağlandıysak "kesildi" mesajı göster
      if (wsEverConnected) toast('📡 SUNUCU YENİDEN BAĞLANIYOR...');
      // Exponential backoff: 5s → 10s → 20s → max 60s
      clearTimeout(wsRetryTimer);
      wsRetryTimer = setTimeout(() => {
        wsRetryDelay = Math.min(wsRetryDelay * 2, 60000);
        wsConnect();
      }, wsRetryDelay);
    };

    S.ws.onerror = () => { /* sessiz — onclose zaten tetiklenecek */ };

    S.ws.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      handleWS(m);
    };

  } catch(e) {
    setWsDot('offline');
    clearTimeout(wsRetryTimer);
    wsRetryTimer = setTimeout(wsConnect, wsRetryDelay);
  }
}

function setWsDot(state) {
  const colors = { online:'var(--g)', offline:'#444', local:'var(--am)' };
  const dot1 = document.getElementById('ws-dot');
  const dot2 = document.getElementById('ws-dot2');
  if(dot1) dot1.style.background = colors[state] || '#444';
  if(dot2) dot2.style.background = colors[state] || '#444';
  const statusMap = { online:'WS BAĞLANDI', offline:'WS KESİK', local:'YEREL MOD (BC)' };
  const el = document.getElementById('webrtc-status');
  if(el) el.textContent = statusMap[state] || '';
}

function joinFreq(){
  // BroadcastChannel'ı yeni frekansa güncelle
  try {
    if(S.bc) S.bc.close();
    S.bc = new BroadcastChannel('radionet_' + S.txFreq.toFixed(4));
    S.bc.onmessage = e => handleWS({...e.data, _bc:true});
  } catch(e) {}

  const msg={type:'join',id:S.myId,nick:S.myNick,freq:S.txFreq.toFixed(4),lat:S.myLat,lon:S.myLon};
  wsSend(msg);
  bcSend(msg);

  // Eski peer bağlantılarını kapat
  Object.values(S.peers).forEach(p=>{if(p.pc)p.pc.close();});
  S.peers={};updatePeerList();

  // Radar frekans göstergesini güncelle
  const rf = document.getElementById('radar-freq');
  if(rf) rf.textContent = S.txFreq.toFixed(4);
}

function wsSend(obj){if(S.ws&&S.ws.readyState===1)S.ws.send(JSON.stringify(obj));}
function bcSend(obj){try{S.bc&&S.bc.postMessage(obj);}catch(e){}}

async function handleWS(m){
  if(m.from===S.myId)return;
  if(m.type==='joined'){setStatus('FREKANS: '+S.txFreq.toFixed(4)+' MHz',true);}
  else if(m.type==='peers'){for(const p of m.peers){await addPeer(p);await createOffer(p.id);}}
  else if(m.type==='peer_join'){await addPeer(m.peer);await createOffer(m.peer.id);}
  else if(m.type==='peer_leave'){removePeer(m.id);}
  else if(m.type==='offer'){await handleOffer(m);}
  else if(m.type==='answer'){const p=S.peers[m.from];if(p?.pc)await p.pc.setRemoteDescription(new RTCSessionDescription(m.sdp));}
  else if(m.type==='ice'){const p=S.peers[m.from];if(p?.pc&&m.candidate)await p.pc.addIceCandidate(new RTCIceCandidate(m.candidate));}
  else if(m.type==='ptt_start'){const p=S.peers[m.from];if(p){p.txing=true;updatePeerList();noise(0.06,0.15,2000,0.6);setStatus('◀◀ '+m.nick+' — TX',true);animWave(true);}}
  else if(m.type==='ptt_stop'){const p=S.peers[m.from];if(p){p.txing=false;updatePeerList();noise(0.05,0.1,1800);setTimeout(()=>{if(!S.isTx){animWave(false);setStatus(t('ready'));}},500);}}
  else if(m.type==='location'){const p=S.peers[m.from];if(p){p.lat=m.lat;p.lon=m.lon;radarAddPing(m.lat,m.lon,m.nick,m.from);}}
}

async function addPeer(info){
  if(S.peers[info.id])return;
  S.peers[info.id]={nick:info.nick,lat:info.lat,lon:info.lon,txing:false,pc:null};
  updatePeerList();
  if(info.lat&&info.lon)radarAddPing(info.lat,info.lon,info.nick,info.id);
}
function removePeer(id){if(S.peers[id]){if(S.peers[id].pc)S.peers[id].pc.close();delete S.peers[id];updatePeerList();}}

async function createOffer(peerId){
  const pc=new RTCPeerConnection({iceServers:ICE});
  if(!S.peers[peerId])return;S.peers[peerId].pc=pc;
  pc.onicecandidate=e=>{if(e.candidate){const msg={type:'ice',candidate:e.candidate,from:S.myId,to:peerId};wsSend(msg);bcSend(msg);}};
  pc.ontrack=e=>playRemote(e.streams[0],peerId);
  if(S.localStream)S.localStream.getTracks().forEach(t=>pc.addTrack(t,S.localStream));
  const offer=await pc.createOffer({offerToReceiveAudio:true});await pc.setLocalDescription(offer);
  const msg={type:'offer',sdp:offer,from:S.myId,to:peerId};wsSend(msg);bcSend(msg);
}
async function handleOffer(m){
  if(!S.peers[m.from])S.peers[m.from]={nick:m.from,lat:null,lon:null,txing:false,pc:null};
  const pc=new RTCPeerConnection({iceServers:ICE});S.peers[m.from].pc=pc;
  pc.onicecandidate=e=>{if(e.candidate){const msg={type:'ice',candidate:e.candidate,from:S.myId,to:m.from};wsSend(msg);bcSend(msg);}};
  pc.ontrack=e=>playRemote(e.streams[0],m.from);
  await pc.setRemoteDescription(new RTCSessionDescription(m.sdp));
  const ans=await pc.createAnswer();await pc.setLocalDescription(ans);
  const msg={type:'answer',sdp:ans,from:S.myId,to:m.from};wsSend(msg);bcSend(msg);
  updatePeerList();
}
function playRemote(stream,peerId){
  const audio=new Audio();audio.srcObject=stream;audio.volume=S.volume;audio.play().catch(()=>{});
}

function updatePeerList(){
  const el=document.getElementById('peers-list');el.innerHTML='';
  // Self
  const self=document.createElement('div');self.className='peer-item';
  self.innerHTML=`<div class="peer-dot me ${S.isTx?'txing':''}"></div><div class="peer-name">${S.myNick}</div><div class="peer-badge">${S.isTx?'TX':'YOU'}</div>`;
  el.appendChild(self);
  // Others
  let count=1;
  Object.entries(S.peers).forEach(([id,p])=>{
    const div=document.createElement('div');div.className='peer-item';
    div.innerHTML=`<div class="peer-dot other ${p.txing?'txing':''}"></div><div class="peer-name">${p.nick}</div><div class="peer-badge ${p.txing?'tx-badge':''}">${p.txing?'TX ▶':''}</div>`;
    el.appendChild(div);count++;
  });
  document.getElementById('freq-peer-count').textContent=t('freq_peers')+' '+count;
}

// ── KONUM ─────────────────────────────────────────────────────
function startLocation(){
  if(!navigator.geolocation){toast(t('no_location'));return;}
  S.locationWatcher=navigator.geolocation.watchPosition(pos=>{
    S.myLat=pos.coords.latitude;S.myLon=pos.coords.longitude;
    wsSend({type:'location',from:S.myId,nick:S.myNick,lat:S.myLat,lon:S.myLon});
    bcSend({type:'location',from:S.myId,nick:S.myNick,lat:S.myLat,lon:S.myLon});
    radarSetSelf(S.myLat,S.myLon);
    document.getElementById('radar-status').textContent='GPS: '+S.myLat.toFixed(4)+'° '+S.myLon.toFixed(4)+'°';
    document.getElementById('radar-loc-btn').classList.add('on');
  },{enableHighAccuracy:true,maximumAge:10000,timeout:15000});
}
function stopLocation(){if(S.locationWatcher!=null)navigator.geolocation.clearWatch(S.locationWatcher);S.locationWatcher=null;S.myLat=null;S.myLon=null;document.getElementById('radar-loc-btn').classList.remove('on');document.getElementById('radar-status').textContent=t('no_location');}
function toggleLocation(){if(S.locationWatcher!=null)stopLocation();else startLocation();}

// ── ASKERİ RADAR ──────────────────────────────────────────────
let radarCtx=null,radarAngle=0,radarPings=[],radarSelfLat=null,radarSelfLon=null;
const RADAR_RANGE=500000; // 500km

function initRadar(){
  const canvas=document.getElementById('radar-canvas');
  radarCtx=canvas.getContext('2d');
  const size=Math.min(canvas.offsetWidth,320);
  canvas.width=size;canvas.height=size;
  drawRadar();
}

function radarSetSelf(lat,lon){radarSelfLat=lat;radarSelfLon=lon;}

function radarAddPing(lat,lon,nick,id){
  radarPings=radarPings.filter(p=>p.id!==id);
  radarPings.push({lat,lon,nick,id,ts:Date.now()});
}

function radarClear(){radarPings=[];toast(t('map_clear'));}

function latLonToXY(lat,lon,cx,cy,r){
  if(!radarSelfLat){
    // Varsayılan merkez: Türkiye
    const defLat=39.0,defLon=35.0;
    const dlat=(lat-defLat)*111000;const dlon=(lon-defLon)*111000*Math.cos(defLat*Math.PI/180);
    const dist=Math.sqrt(dlat*dlat+dlon*dlon);
    const bearing=Math.atan2(dlon,dlat);
    const scale=r/RADAR_RANGE;
    return{x:cx+Math.sin(bearing)*dist*scale,y:cy-Math.cos(bearing)*dist*scale,dist};
  }
  const dlat=(lat-radarSelfLat)*111000;
  const dlon=(lon-radarSelfLon)*111000*Math.cos(radarSelfLat*Math.PI/180);
  const dist=Math.sqrt(dlat*dlat+dlon*dlon);
  const bearing=Math.atan2(dlon,dlat);
  const scale=r/RADAR_RANGE;
  return{x:cx+Math.sin(bearing)*dist*scale,y:cy-Math.cos(bearing)*dist*scale,dist};
}

function drawRadar(){
  const canvas=document.getElementById('radar-canvas');
  if(!canvas||!radarCtx)return;
  const w=canvas.width,h=canvas.height;
  const cx=w/2,cy=h/2,r=Math.min(w,h)/2-16;

  const ctx=radarCtx;
  ctx.clearRect(0,0,w,h);

  // BG
  ctx.fillStyle='#030f03';ctx.fillRect(0,0,w,h);

  // Grid circles
  for(let i=1;i<=4;i++){
    ctx.beginPath();ctx.arc(cx,cy,r*i/4,0,Math.PI*2);
    ctx.strokeStyle=`rgba(0,255,65,${0.08+i*0.04})`;ctx.lineWidth=1;ctx.stroke();
  }
  // Cross hairs
  ctx.strokeStyle='rgba(0,255,65,0.12)';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(cx,cy-r);ctx.lineTo(cx,cy+r);ctx.stroke();
  ctx.beginPath();ctx.moveTo(cx-r,cy);ctx.lineTo(cx+r,cy);ctx.stroke();
  // Diagonal
  ctx.beginPath();ctx.moveTo(cx-r*.707,cy-r*.707);ctx.lineTo(cx+r*.707,cy+r*.707);ctx.stroke();
  ctx.beginPath();ctx.moveTo(cx+r*.707,cy-r*.707);ctx.lineTo(cx-r*.707,cy+r*.707);ctx.stroke();

  // Outer ring
  ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);
  ctx.strokeStyle='rgba(0,255,65,0.35)';ctx.lineWidth=2;ctx.stroke();

  // Range labels
  ctx.fillStyle='rgba(0,200,40,0.5)';ctx.font=`${Math.max(8,r/18)}px Courier New`;ctx.textAlign='center';
  ['125k','250k','375k','500k'].forEach((lbl,i)=>ctx.fillText(lbl,cx+(r*(i+1)/4)+18,cy-4));

  // Compass
  ctx.fillStyle='rgba(0,255,65,0.6)';ctx.font=`bold ${Math.max(9,r/14)}px Courier New`;ctx.textAlign='center';
  ctx.fillText('N',cx,cy-r+14);ctx.fillText('S',cx,cy+r-4);ctx.fillText('E',cx+r-4,cy+4);ctx.fillText('W',cx-r+4,cy+4);

  // Sweep beam
  const grad=ctx.createConicalGradient?null:null;
  ctx.save();ctx.translate(cx,cy);ctx.rotate(radarAngle);
  const sweep=ctx.createLinearGradient(0,-r,0,0);
  sweep.addColorStop(0,'rgba(0,255,65,0)');
  sweep.addColorStop(0.7,'rgba(0,255,65,0.06)');
  sweep.addColorStop(1,'rgba(0,255,65,0.25)');
  ctx.beginPath();ctx.moveTo(0,0);
  ctx.arc(0,0,r,-0.6,0);ctx.closePath();
  ctx.fillStyle=sweep;ctx.fill();
  // Sweep line
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-r);
  ctx.strokeStyle='rgba(0,255,65,0.9)';ctx.lineWidth=1.5;ctx.stroke();
  ctx.restore();

  // Ping trails (fade)
  radarPings.forEach(ping=>{
    const age=Date.now()-ping.ts;
    if(age>30000){return;}
    const fade=Math.max(0,1-age/30000);
    const pos=latLonToXY(ping.lat,ping.lon,cx,cy,r);
    if(pos.dist>RADAR_RANGE*1.05)return;
    // Blink
    const blink=Math.sin(Date.now()/300)>0;
    // Dot
    ctx.beginPath();ctx.arc(pos.x,pos.y,5,0,Math.PI*2);
    ctx.fillStyle=`rgba(255,170,0,${fade*(blink?1:0.5)})`;ctx.fill();
    ctx.beginPath();ctx.arc(pos.x,pos.y,10,0,Math.PI*2);
    ctx.strokeStyle=`rgba(255,170,0,${fade*0.4})`;ctx.lineWidth=1;ctx.stroke();
    // Label
    ctx.fillStyle=`rgba(255,200,50,${fade*0.95})`;
    ctx.font=`bold ${Math.max(8,r/20)}px Courier New`;ctx.textAlign='center';
    ctx.fillText(ping.nick,pos.x,pos.y-12);
    // Range ring pulse
    const pAge2=(Date.now()-ping.ts)%2000/2000;
    ctx.beginPath();ctx.arc(pos.x,pos.y,pAge2*30,0,Math.PI*2);
    ctx.strokeStyle=`rgba(255,170,0,${(1-pAge2)*0.4*fade})`;ctx.lineWidth=1;ctx.stroke();
  });

  // Self position
  if(radarSelfLat){
    ctx.beginPath();ctx.arc(cx,cy,7,0,Math.PI*2);
    ctx.fillStyle='rgba(0,255,65,0.9)';ctx.fill();
    ctx.beginPath();ctx.arc(cx,cy,14,0,Math.PI*2);
    ctx.strokeStyle='rgba(0,255,65,0.4)';ctx.lineWidth=1.5;ctx.stroke();
    ctx.fillStyle='rgba(0,255,65,0.95)';ctx.font=`bold ${Math.max(8,r/20)}px Courier New`;ctx.textAlign='center';
    ctx.fillText(S.myNick,cx,cy-18);
  }else{
    // Center crosshair if no GPS
    ctx.beginPath();ctx.arc(cx,cy,5,0,Math.PI*2);
    ctx.fillStyle='rgba(0,255,65,0.5)';ctx.fill();
  }

  // Scanline effect
  for(let y=0;y<h;y+=3){ctx.fillStyle='rgba(0,0,0,0.06)';ctx.fillRect(0,y,w,1);}

  radarAngle+=0.025;
  requestAnimationFrame(drawRadar);
}

// ── TABS ──────────────────────────────────────────────────────
function switchTab(id){
  document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t.dataset.tab===id));
  document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active',p.id==='panel-'+id));
  tone(600,0.04,0.12);
  if(id==='radar'&&!radarCtx)setTimeout(initRadar,100);
  const lbl={walkie:t('walkie'),relay:t('relay'),radio:t('radio'),connect:t('wifi'),settings:t('settings'),radar:t('radar')};
  document.getElementById('screen-label').textContent=lbl[id]||t('walkie');
}

// ── SETTINGS ──────────────────────────────────────────────────
function toggleSetting(el,k){el.classList.toggle('on');S.settings[k]=el.classList.contains('on');tone(S.settings[k]?700:500,0.05,0.15);}

// ── LANG ──────────────────────────────────────────────────────
function switchLang(l){curLang=l;localStorage.setItem('rn_lang',l);document.querySelectorAll('[data-lang]').forEach(b=>b.classList.toggle('active-lang',b.dataset.lang===l));renderLang();tone(880,0.08,0.2);}
function renderLang(){
  document.querySelector('[data-tab="walkie"]').textContent=t('tab_w');
  document.querySelector('[data-tab="relay"]').textContent=t('tab_r');
  document.querySelector('[data-tab="radio"]').textContent=t('tab_rd');
  document.querySelector('[data-tab="connect"]').textContent=t('tab_c');
  document.querySelector('[data-tab="settings"]').textContent=t('tab_s');
  document.querySelector('[data-tab="radar"]').textContent=t('tab_map');
  document.querySelector('.ptt-label').textContent=t('ptt');
  document.getElementById('qbtn-scan').textContent=t('scan_btn');
  document.getElementById('qbtn-mon').textContent=t('mon_btn');
  document.getElementById('qbtn-roger').textContent=t('roger_btn');
  document.getElementById('qbtn-dual').textContent=t('dual_btn');
  document.getElementById('qbtn-rev').textContent=t('rev_btn');
  document.getElementById('qbtn-call').textContent=t('call_btn');
  document.getElementById('qbtn-lock').textContent=t('lock_btn');
  document.getElementById('qbtn-vox').textContent=t('vox_btn');
  document.getElementById('qbtn-noaa').textContent=t('noaa_btn');
  document.getElementById('qbtn-stereo').textContent=t('stereo_btn');
  document.getElementById('qbtn-rscan').textContent=t('rscan_btn');
  document.querySelector('.sos-btn').textContent=t('sos');
  document.getElementById('radio-play-text').textContent=S.radioPlaying?t('stop_btn'):t('play');
  buildRelays();updatePeerList();
}

// ── CLOCK & AMBIENT ───────────────────────────────────────────
function updateClock(){const n=new Date();document.getElementById('time-display').textContent=n.getHours().toString().padStart(2,'0')+':'+n.getMinutes().toString().padStart(2,'0');}
function sigFlicker(){if(!S.isTx&&!S.radioPlaying)setSig(Math.random()>0.7?Math.floor(Math.random()*2)+2:3);}
async function checkMic(){try{const s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach(t=>t.stop());toast(t('mic_ok'));tone(880,0.1,0.3);}catch{toast(t('mic_fail'));noise(0.15,0.2);}}
function sendTestBeep(){noise(0.06,0.22,1800);setTimeout(()=>tone(1000,0.14,0.35),65);setTimeout(()=>tone(1200,0.1,0.3),220);setTimeout(()=>noise(0.05,0.15,1800),340);toast(t('test'));}

// ── INIT ──────────────────────────────────────────────────────
function init(){
  buildWaveform();buildCtcss();buildRadioUI();buildRelays();
  updateScreen();updateClock();updatePeerList();
  setInterval(updateClock,15000);setInterval(sigFlicker,4000);
  document.querySelectorAll('.tab').forEach(tb=>tb.addEventListener('click',()=>switchTab(tb.dataset.tab)));
  document.querySelectorAll('[data-lang]').forEach(b=>b.classList.toggle('active-lang',b.dataset.lang===curLang));
  renderLang();
  // Nick from storage
  const ni=document.getElementById('nick-input');if(ni)ni.value=S.myNick;
  document.getElementById('nick-input').addEventListener('input',e=>{S.myNick=e.target.value.toUpperCase();localStorage.setItem('rn_nick',S.myNick);});
  // WS connect (sessiz başlangıç)
  wsConnect();
  setStatus('RADIONET v3.0 — HAZIR', false);
  // Startup sound
  setTimeout(()=>{
    noise(0.08,0.12,2000,0.7);
    setTimeout(()=>{ tone(880,0.08,0.2); setTimeout(()=>tone(1100,0.1,0.25),90); },100);
  },400);
  if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
}
document.addEventListener('DOMContentLoaded',init);
