// ======================== STATE ========================
let session = JSON.parse(localStorage.getItem('user_session') || 'null');
let authRole = null, authVerify = null, authOTP = null, otpTimerInterval = null;
let currentPage = 'home';
let specFilter = 'All', starRatingVal = 0;
let lang = localStorage.getItem('language_mode') || 'en';
let theme = localStorage.getItem('theme_mode') || 'light';
let hc = localStorage.getItem('hc_mode') || 'off';

// ======================== MOCK DATA ========================
const DOCTORS = [
  {id:1, name:'Dr. Priya Sharma', spec:'Cardiologist', exp:14, hospital:'Apollo Hospital, Delhi', rating:4.9, reviews:342, status:'online', fee:800, color:'#0a7c7c'},
  {id:2, name:'Dr. Rahul Kumar', spec:'Dermatologist', exp:9, hospital:'Max Healthcare, Mumbai', rating:4.7, reviews:218, status:'online', fee:600, color:'#1558b0'},
  {id:3, name:'Dr. Meera Agarwal', spec:'Pediatrician', exp:12, hospital:'Fortis, Bangalore', rating:4.8, reviews:289, status:'busy', fee:700, color:'#e03535'},
  {id:4, name:'Dr. Suresh Nair', spec:'Neurologist', exp:18, hospital:'AIIMS, New Delhi', rating:4.9, reviews:512, status:'online', fee:1200, color:'#7b1fa2'},
  {id:5, name:'Dr. Anita Singh', spec:'Orthopedic', exp:11, hospital:'Medanta, Gurugram', rating:4.6, reviews:176, status:'busy', fee:900, color:'#f57c00'},
  {id:6, name:'Dr. Vikram Patel', spec:'Psychiatrist', exp:8, hospital:'NIMHANS, Bangalore', rating:4.8, reviews:203, status:'online', fee:1000, color:'#00695c'},
  {id:7, name:'Dr. Kavya Reddy', spec:'Cardiologist', exp:6, hospital:'Yashoda Hospital, Hyderabad', rating:4.5, reviews:134, status:'online', fee:700, color:'#c0392b'},
  {id:8, name:'Dr. Arjun Mehta', spec:'Dermatologist', exp:7, hospital:'Skin Clinic, Pune', rating:4.7, reviews:198, status:'busy', fee:550, color:'#1976d2'},
  {id:9, name:'Dr. Pooja Joshi', spec:'Pediatrician', exp:10, hospital:'Rainbow Hospital, Hyderabad', rating:4.9, reviews:411, status:'online', fee:650, color:'#6a1b9a'},
];

const CHAT_RESPONSES = {
  'fever': {reply:'🌡️ <strong>Fever & Headache</strong><br>Common causes include viral/bacterial infections, flu, or dengue.<br><br><strong>Immediate steps:</strong><br>• Take paracetamol (500mg for adults) every 6 hours<br>• Stay well hydrated (8-10 glasses/day)<br>• Rest and avoid strenuous activity<br>• Apply a cold, damp cloth on forehead<br><br>⚠️ <em>Seek immediate care if temperature exceeds 103°F (39.4°C) or lasts >3 days.</em>', care:'Fever & Headache'},
  'chest': {reply:'❤️ <strong>Chest Pain — IMPORTANT</strong><br><br>⚠️ Chest pain can indicate serious conditions. Please assess:<br><br>• <strong>Call 108 immediately</strong> if: severe crushing pain, pain spreading to arm/jaw, sweating + nausea<br>• If mild: may be acid reflux, muscle strain, or anxiety<br><br><strong>Do NOT ignore chest pain. Consult a cardiologist immediately.</strong>', care:'Chest Pain'},
  'stomach': {reply:'🤢 <strong>Stomach Ache</strong><br><br><strong>Common causes:</strong> Indigestion, gastritis, IBS, food poisoning<br><br><strong>Home remedies:</strong><br>• Sip warm ginger or chamomile tea<br>• Try ORS/electrolyte drinks if diarrhea<br>• Avoid spicy/fatty foods<br>• Take antacids for acidity<br>• Rest on your back with knees elevated<br><br>⚠️ <em>See a doctor if pain is severe, persistent (>48h), or accompanied by fever.</em>', care:'Stomach Ache'},
  'cough': {reply:'🤧 <strong>Cough & Cold</strong><br><br><strong>Likely cause:</strong> Viral upper respiratory infection<br><br><strong>Relief measures:</strong><br>• Steam inhalation twice daily<br>• Honey + lemon + ginger tea<br>• Saline nasal drops<br>• Stay hydrated<br>• Antihistamines for runny nose<br>• Cough lozenges for throat<br><br>⚠️ <em>Consult a doctor if symptoms last >7 days, or you develop difficulty breathing.</em>', care:'Cough & Cold'},
  'back': {reply:'🦴 <strong>Back Pain</strong><br><br><strong>Common causes:</strong> Muscle strain, poor posture, herniated disc<br><br><strong>Relief steps:</strong><br>• Apply ice (24h) then heat<br>• Take ibuprofen/naproxen for inflammation<br>• Gentle stretching exercises<br>• Avoid prolonged sitting<br>• Sleep on a firm mattress<br><br>⚠️ <em>Seek urgent care if back pain radiates down the leg (sciatica) or is paired with weakness/numbness.</em>', care:'Back Pain'},
  'skin': {reply:'🩹 <strong>Skin Rash</strong><br><br><strong>Possible causes:</strong> Allergic reaction, eczema, contact dermatitis, fungal infection<br><br><strong>First steps:</strong><br>• Avoid scratching the rash<br>• Apply calamine lotion or hydrocortisone cream<br>• Take antihistamine (cetirizine) if itchy<br>• Avoid hot showers<br>• Identify and avoid the trigger<br><br>⚠️ <em>Consult a dermatologist if rash spreads rapidly, blisters, or is accompanied by fever.</em>', care:'Skin Rash'},
  'default': {reply:'🩺 <strong>Health Query</strong><br><br>I\'m here to help! Please describe your symptoms in more detail so I can provide relevant guidance.<br><br>You can also:<br>• Use the quick symptom buttons below<br>• Browse our doctor directory for specialist consultation<br>• Call emergency services (108) for urgent situations<br><br><em>Remember: This bot provides general guidance only. Always consult a qualified doctor for medical advice.</em>', care:'General'}
};

// ======================== INIT ========================
function init() {
  applyTheme(theme);
  applyHighContrast(hc);
  renderDoctors();
  initChat();
  loadRecords();
  restoreSession();
  updateNotifBadge();
  initDragDrop();
}

// ======================== NAV ========================
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const el = document.getElementById('page-'+id);
  if(el) el.classList.add('active');
  currentPage = id;
  document.querySelectorAll('.nav-link').forEach(l => {
    l.classList.toggle('active', l.getAttribute('data-page') === id);
  });
  window.scrollTo({top:0,behavior:'smooth'});
  closeMobileMenu();
  // Guard private pages
  if((id === 'patient-dash' || id === 'doctor-dash') && !session) {
    showToast('Please login to access the dashboard','warn');
    openAuth();
    showPage('home');
    return;
  }
  if(id === 'patient-dash') loadPatientDash();
  if(id === 'doctor-dash') loadDoctorDash();
}

function toggleMobileMenu() {
  document.getElementById('mobileMenu').classList.toggle('open');
}
function closeMobileMenu() {
  document.getElementById('mobileMenu').classList.remove('open');
}

// ======================== THEME ========================
function toggleTheme() {
  theme = theme === 'light' ? 'dark' : 'light';
  applyTheme(theme);
  localStorage.setItem('theme_mode', theme);
  showToast(theme === 'dark' ? '🌙 Dark mode activated' : '☀️ Light mode activated');
}
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  const btn = document.getElementById('themeBtn');
  if(btn) btn.innerHTML = `<i class="fas fa-${t==='dark'?'sun':'moon'}"></i>`;
}
function toggleHighContrast() {
  hc = hc === 'off' ? 'on' : 'off';
  applyHighContrast(hc);
  localStorage.setItem('hc_mode', hc);
  showToast(hc === 'on' ? '🔆 High contrast on' : '🔅 High contrast off');
}
function applyHighContrast(v) { document.documentElement.setAttribute('data-hc', v); }

// ======================== LANGUAGE ========================
function toggleLang() {
  lang = lang === 'en' ? 'hi' : 'en';
  localStorage.setItem('language_mode', lang);
  document.getElementById('langBtn').textContent = lang === 'en' ? 'हि' : 'En';
  showToast(lang === 'hi' ? '🇮🇳 हिंदी में बदला गया' : '🇬🇧 Switched to English');
}

// ======================== TOAST ========================
function showToast(msg, type='info') {
  const wrap = document.getElementById('toastWrap');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  const icons = {info:'<i class="fas fa-info-circle" style="color:var(--teal)"></i>', success:'<i class="fas fa-check-circle" style="color:var(--success)"></i>', error:'<i class="fas fa-times-circle" style="color:var(--danger)"></i>', warn:'<i class="fas fa-exclamation-triangle" style="color:var(--warning)"></i>'};
  t.innerHTML = `${icons[type]||icons.info} <span>${msg}</span>`;
  wrap.appendChild(t);
  setTimeout(() => t.remove(), 3200);
}

function updateNotifBadge() {
  const notifs = JSON.parse(localStorage.getItem('notifications') || '[]');
  const badge = document.getElementById('notifBadge');
  badge.textContent = notifs.length + 3;
}

// ======================== DOCTORS ========================
function renderDoctors(filter='All', onlineOnly=false, search='') {
  const grid = document.getElementById('doctorsGrid');
  if(!grid) return;
  let docs = DOCTORS.filter(d => {
    if(onlineOnly && d.status !== 'online') return false;
    if(filter !== 'All' && !d.spec.includes(filter)) return false;
    if(search && !d.name.toLowerCase().includes(search.toLowerCase()) && !d.spec.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });
  grid.innerHTML = docs.length ? docs.map(d => doctorCard(d)).join('') : `<div style="grid-column:1/-1;text-align:center;padding:48px;color:var(--text-3)"><i class="fas fa-search" style="font-size:2rem;margin-bottom:12px;display:block"></i>No doctors found matching your criteria.</div>`;
}
function doctorCard(d) {
  const initials = d.name.replace('Dr. ','').split(' ').map(n=>n[0]).join('').slice(0,2);
  const stars = '★'.repeat(Math.floor(d.rating)) + (d.rating % 1 >= 0.5 ? '½' : '') + '☆'.repeat(5 - Math.ceil(d.rating));
  return `<div class="doctor-card">
    <div class="doctor-card-top">
      <div class="doctor-avatar" style="background:${d.color}">${initials}</div>
      <div class="doctor-status-badge"><span class="badge badge-${d.status==='online'?'online':'busy'}"><span class="dot dot-${d.status}"></span> ${d.status==='online'?'Online':'Busy'}</span></div>
    </div>
    <div class="doctor-card-body">
      <div class="doctor-name">${d.name}</div>
      <div class="doctor-spec">${d.spec}</div>
      <div class="doctor-info">
        <span><i class="fas fa-hospital"></i>${d.hospital}</span>
        <span><i class="fas fa-clock"></i>${d.exp} years experience</span>
        <span><i class="fas fa-star" style="color:var(--warning)"></i>${d.rating} (${d.reviews} reviews)</span>
        <span><i class="fas fa-rupee-sign"></i>₹${d.fee} consultation</span>
      </div>
    </div>
    <div class="doctor-footer">
      <button class="btn btn-primary btn-sm" onclick="bookDoctor(${d.id},'${d.name}')"><i class="fas fa-calendar-plus"></i> Book</button>
      <button class="btn btn-ghost btn-sm" onclick="saveDoctor(${d.id},'${d.name}')"><i class="fas fa-heart"></i></button>
      <button class="btn btn-ghost btn-sm" onclick="showToast('Chat with ${d.name} coming soon')"><i class="fas fa-comment"></i></button>
    </div>
  </div>`;
}
function setSpecFilter(val, el) {
  specFilter = val;
  document.querySelectorAll('#specFilters .filter-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  filterDoctors();
}
function filterDoctors() {
  const search = document.getElementById('docSearch')?.value || '';
  const online = document.getElementById('onlineToggle')?.checked || false;
  renderDoctors(specFilter, online, search);
}
function bookDoctor(id, name) {
  if(!session) { showToast('Please login to book an appointment','warn'); openAuth(); return; }
  const appts = JSON.parse(localStorage.getItem('appointments') || '[]');
  appts.push({id:Date.now(), doctor:name, date:'Feb 22, 2026', time:'11:00 AM', status:'Pending'});
  localStorage.setItem('appointments', JSON.stringify(appts));
  showToast(`✅ Appointment booked with ${name}!`,'success');
}
function saveDoctor(id, name) {
  if(!session) { showToast('Please login to save doctors','warn'); return; }
  showToast(`❤️ ${name} saved to your list!`,'success');
}

// ======================== CHATBOT ========================
function initChat() {
  const msgs = document.getElementById('chatMessages');
  if(!msgs) return;
  const history = JSON.parse(localStorage.getItem('chat_history') || '[]');
  if(!history.length) {
    addBotMsg('👋 <strong>Hello! I\'m the Swasthya Health Bot.</strong><br>I can help you understand symptoms and suggest home care. What\'s troubling you today?<br><br><em>⚠️ I\'m not a replacement for a real doctor. For emergencies, call 108.</em>');
  } else {
    history.slice(-6).forEach(m => m.role === 'bot' ? addBotMsg(m.text, false) : addUserMsg(m.text, false));
  }
}
function addBotMsg(html, save=true) {
  const msgs = document.getElementById('chatMessages');
  if(!msgs) return;
  const d = document.createElement('div');
  d.className = 'msg msg-bot';
  d.innerHTML = `${html}<div class="msg-time">${new Date().toLocaleTimeString('en-IN', {hour:'2-digit',minute:'2-digit'})}</div>`;
  msgs.appendChild(d);
  msgs.scrollTop = msgs.scrollHeight;
  if(save) saveChat('bot', html);
}
function addUserMsg(text, save=true) {
  const msgs = document.getElementById('chatMessages');
  if(!msgs) return;
  const d = document.createElement('div');
  d.className = 'msg msg-user';
  d.innerHTML = `${text}<div class="msg-time">${new Date().toLocaleTimeString('en-IN', {hour:'2-digit',minute:'2-digit'})}</div>`;
  msgs.appendChild(d);
  msgs.scrollTop = msgs.scrollHeight;
  if(save) saveChat('user', text);
}
function saveChat(role, text) {
  const h = JSON.parse(localStorage.getItem('chat_history') || '[]');
  h.push({role, text, time: Date.now()});
  if(h.length > 40) h.splice(0, h.length - 40);
  localStorage.setItem('chat_history', JSON.stringify(h));
}
function sendChat() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if(!text) return;
  addUserMsg(text);
  input.value = '';
  const key = Object.keys(CHAT_RESPONSES).find(k => text.toLowerCase().includes(k)) || 'default';
  setTimeout(() => addBotMsg(CHAT_RESPONSES[key].reply), 800);
}
function sendPreset(sym) {
  document.getElementById('chatInput').value = sym;
  sendChat();
}

// ======================== AUTH ========================
function openAuth() { document.getElementById('authModal').classList.add('open'); resetAuth(); }
function closeAuth() { document.getElementById('authModal').classList.remove('open'); clearInterval(otpTimerInterval); }
function handleAvatarClick() { if(session) showPage(session.role+'-dash'); else openAuth(); }
function resetAuth() {
  authRole = null; authVerify = null; authOTP = null;
  document.querySelectorAll('.auth-step').forEach(s => s.classList.remove('active'));
  document.getElementById('auth-step-1').classList.add('active');
  document.querySelectorAll('.role-card, .verify-btn').forEach(c => c.classList.remove('selected'));
  updateProgressDots(1);
}
function updateProgressDots(step) {
  for(let i=1; i<=5; i++) {
    const dot = document.getElementById('sdot-'+i);
    if(!dot) continue;
    dot.classList.toggle('active', i === step);
    dot.classList.toggle('done', i < step);
  }
}
function selectRole(role) {
  authRole = role;
  document.querySelectorAll('.role-card').forEach(c => c.classList.remove('selected'));
  document.getElementById('role-'+role).classList.add('selected');
}
function selectVerify(v) {
  authVerify = v;
  document.querySelectorAll('.verify-btn').forEach(c => c.classList.remove('selected'));
  document.getElementById('vm-'+v).classList.add('selected');
}
function authNext(from) {
  if(from === 1) {
    if(!authRole) { showToast('Please select a role first','warn'); return; }
    goToStep(2);
  } else if(from === 2) {
    if(!authVerify) { showToast('Please select a verification method','warn'); return; }
    const label = document.getElementById('identLabel');
    label.textContent = authVerify === 'mobile' ? 'Mobile Number' : 'Email Address';
    document.getElementById('identInput').type = authVerify === 'email' ? 'email' : 'tel';
    document.getElementById('identInput').placeholder = authVerify === 'email' ? 'you@email.com' : '+91 98765 43210';
    goToStep(3);
  }
}
function authBack(from) { goToStep(from - 1); }
function goToStep(n) {
  document.querySelectorAll('.auth-step').forEach(s => s.classList.remove('active'));
  document.getElementById('auth-step-'+n).classList.add('active');
  updateProgressDots(n);
}
function sendOTP() {
  const val = document.getElementById('identInput').value.trim();
  if(!val) { showToast('Please enter your '+(authVerify==='email'?'email':'mobile number'),'warn'); return; }
  authOTP = Math.floor(100000 + Math.random() * 900000).toString();
  console.log('Demo OTP:', authOTP); // For demo
  document.getElementById('otpSentMsg').textContent = `OTP sent to ${val.replace(/./g, (c,i) => i < 4 || i > val.length-4 ? c : '*')}`;
  goToStep(4);
  startOTPTimer();
  showToast('OTP sent! (Check console for demo OTP)','success');
}
function startOTPTimer() {
  clearInterval(otpTimerInterval);
  let sec = 30;
  document.getElementById('timerCount').textContent = sec;
  otpTimerInterval = setInterval(() => {
    sec--;
    document.getElementById('timerCount').textContent = sec;
    if(sec <= 0) { clearInterval(otpTimerInterval); document.getElementById('otpTimer').innerHTML = '<span style="color:var(--teal);cursor:pointer;font-weight:600" onclick="sendOTP()">Resend OTP</span>'; }
  }, 1000);
}
function demoFillOTP() {
  if(!authOTP) { showToast('Please send OTP first','warn'); return; }
  authOTP.split('').forEach((d,i) => { const el = document.getElementById('otp'+i); if(el) el.value = d; });
}
function otpMove(idx) {
  const el = document.getElementById('otp'+idx);
  if(el.value && idx < 5) document.getElementById('otp'+(idx+1))?.focus();
}
function verifyOTP() {
  const entered = Array.from({length:6}, (_,i) => document.getElementById('otp'+i)?.value || '').join('');
  if(entered.length < 6) { showToast('Please enter all 6 OTP digits','warn'); return; }
  if(!authOTP || entered !== authOTP) { showToast('Invalid OTP. Try again.','error'); return; }
  clearInterval(otpTimerInterval);
  // Build profile completion fields
  const pf = document.getElementById('profileFields');
  if(authRole === 'patient') {
    pf.innerHTML = `<div class="form-group"><label class="form-label">Full Name *</label><input class="form-input" type="text" id="reg-name" placeholder="Your full name" required></div><div class="form-group"><label class="form-label">Age</label><input class="form-input" type="number" id="reg-age" placeholder="25"></div><div class="form-group"><label class="form-label">City</label><input class="form-input" type="text" id="reg-city" placeholder="Your city"></div>`;
  } else {
    pf.innerHTML = `<div class="form-group"><label class="form-label">Full Name *</label><input class="form-input" type="text" id="reg-name" placeholder="Dr. Your Name" required></div><div class="form-group"><label class="form-label">Specialty</label><select class="form-select" id="reg-spec"><option>Cardiologist</option><option>Dermatologist</option><option>Pediatrician</option><option>Neurologist</option><option>General Physician</option></select></div><div class="form-group"><label class="form-label">Medical Registration No.</label><input class="form-input" type="text" id="reg-regno" placeholder="MCI-XXXXX"></div>`;
  }
  goToStep(5);
}
function completeProfile() {
  const name = document.getElementById('reg-name')?.value?.trim();
  if(!name) { showToast('Please enter your name','warn'); return; }
  const s = {id: Date.now(), role: authRole, name, loginTime: Date.now(), lastActivity: Date.now()};
  session = s;
  localStorage.setItem('user_session', JSON.stringify(s));
  if(authRole === 'patient') localStorage.setItem('patient_profile', JSON.stringify({name, ...s}));
  else localStorage.setItem('doctor_profile', JSON.stringify({name, ...s}));
  closeAuth();
  updateNavForSession();
  showToast(`✅ Welcome, ${name}! Account created successfully.`, 'success');
  setTimeout(() => showPage(authRole+'-dash'), 400);
}
function restoreSession() {
  const s = JSON.parse(localStorage.getItem('user_session') || 'null');
  if(s) {
    // Auto-logout after 30 min inactivity
    const inactive = Date.now() - (s.lastActivity || 0);
    if(inactive > 30 * 60 * 1000) { localStorage.removeItem('user_session'); return; }
    session = s;
    updateNavForSession();
  }
}
function updateNavForSession() {
  const av = document.getElementById('navAvatar');
  if(session) {
    const initials = session.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase();
    av.textContent = initials;
    av.title = session.name;
    document.getElementById('mobileLogoutBtn').style.display = 'inline-flex';
  } else {
    av.textContent = '?'; av.title = 'Login';
    document.getElementById('mobileLogoutBtn').style.display = 'none';
  }
}
function logout() {
  session = null;
  localStorage.removeItem('user_session');
  updateNavForSession();
  showToast('Logged out successfully');
  showPage('home');
}
// Update last activity
document.addEventListener('click', () => {
  if(session) { session.lastActivity = Date.now(); localStorage.setItem('user_session', JSON.stringify(session)); }
});

// ======================== RECORDS ========================
function loadRecords() {
  const records = JSON.parse(localStorage.getItem('health_records') || '[]');
  renderRecords(records);
  const stat = document.getElementById('recordCountStat');
  if(stat) stat.textContent = records.length;
}
function renderRecords(records) {
  const grid = document.getElementById('recordsGrid');
  const dgrid = document.getElementById('dashRecordsGrid');
  const html = records.length
    ? records.map((r,i) => `<div class="record-item"><button class="record-del" onclick="deleteRecord(${i})" aria-label="Delete ${r.name}"><i class="fas fa-times"></i></button><div class="record-icon">${r.type?.includes('pdf') ? '📄' : '🖼️'}</div><div class="record-name">${r.name}</div><div style="font-size:.68rem;color:var(--text-3);margin-top:4px">${r.size}</div></div>`).join('')
    : '<div style="grid-column:1/-1;text-align:center;padding:32px;color:var(--text-3)"><i class="fas fa-folder-open" style="font-size:2rem;margin-bottom:8px;display:block"></i>No records uploaded yet.</div>';
  if(grid) grid.innerHTML = html;
  if(dgrid) dgrid.innerHTML = html;
  const stat = document.getElementById('recordCountStat');
  if(stat) stat.textContent = records.length;
}
function handleFileUpload(e) {
  const files = Array.from(e.target.files);
  const records = JSON.parse(localStorage.getItem('health_records') || '[]');
  files.forEach(f => {
    records.push({name: f.name, type: f.type, size: formatBytes(f.size), date: new Date().toLocaleDateString()});
  });
  localStorage.setItem('health_records', JSON.stringify(records));
  renderRecords(records);
  showToast(`✅ ${files.length} file(s) uploaded successfully!`, 'success');
}
function deleteRecord(idx) {
  const records = JSON.parse(localStorage.getItem('health_records') || '[]');
  const name = records[idx]?.name;
  records.splice(idx, 1);
  localStorage.setItem('health_records', JSON.stringify(records));
  renderRecords(records);
  showToast(`🗑️ "${name}" deleted`, 'warn');
}
function formatBytes(b) { if(b < 1024) return b+'B'; if(b < 1024*1024) return (b/1024).toFixed(1)+'KB'; return (b/1024/1024).toFixed(1)+'MB'; }
function initDragDrop() {
  const zone = document.getElementById('uploadZone');
  if(!zone) return;
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('dragover'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
  zone.addEventListener('drop', e => { e.preventDefault(); zone.classList.remove('dragover'); const files = e.dataTransfer.files; if(files.length) { document.getElementById('fileInput').files = files; handleFileUpload({target:{files}}); } });
}

// ======================== EMERGENCY ========================
function detectLocation() {
  if(!navigator.geolocation) { showToast('Geolocation not supported','error'); return; }
  showToast('Detecting your location...','info');
  navigator.geolocation.getCurrentPosition(pos => {
    document.getElementById('emergAddr').value = `Lat: ${pos.coords.latitude.toFixed(4)}, Lng: ${pos.coords.longitude.toFixed(4)} (Location detected)`;
    showToast('📍 Location detected!','success');
  }, () => {
    document.getElementById('emergAddr').value = 'Location access denied. Please enter manually.';
    showToast('Could not detect location. Please enter manually.','warn');
  });
}
function bookAmbulance() {
  const name = document.getElementById('emergName').value.trim();
  const phone = document.getElementById('emergPhone').value.trim();
  if(!name || !phone) { showToast('Please fill in all required fields','error'); return; }
  showToast('🚑 Ambulance booked! ETA: 8 minutes. Driver calling shortly.','success');
  setTimeout(() => showToast('📞 Driver Ramu Singh is calling you: +91 98765-XXXXX'), 2500);
}

// ======================== FACILITIES ========================
function rateStar(val) {
  starRatingVal = val;
  document.querySelectorAll('.star').forEach((s,i) => s.classList.toggle('active', i < val));
}
function submitFeedback() {
  const msg = document.getElementById('fbMsg').value.trim();
  if(!starRatingVal) { showToast('Please select a rating first','warn'); return; }
  const fbs = JSON.parse(localStorage.getItem('feedbacks') || '[]');
  fbs.push({rating: starRatingVal, name: document.getElementById('fbName').value, msg, date: new Date().toLocaleDateString()});
  localStorage.setItem('feedbacks', JSON.stringify(fbs));
  document.getElementById('fbMsg').value = '';
  document.getElementById('fbName').value = '';
  starRatingVal = 0;
  document.querySelectorAll('.star').forEach(s => s.classList.remove('active'));
  showToast('✅ Thank you for your feedback!','success');
}

// ======================== CONTACT ========================
function submitContact() {
  const name = document.getElementById('ctName').value.trim();
  const email = document.getElementById('ctEmail').value.trim();
  const msg = document.getElementById('ctMsg').value.trim();
  if(!name || !email || !msg) { showToast('Please fill all required fields','warn'); return; }
  showToast('✅ Message sent! We\'ll respond within 24 hours.','success');
  document.getElementById('ctName').value = '';
  document.getElementById('ctEmail').value = '';
  document.getElementById('ctMsg').value = '';
}

// ======================== DASHBOARDS ========================
function loadPatientDash() {
  const profile = JSON.parse(localStorage.getItem('patient_profile') || session || '{}');
  const name = (session?.name || profile?.name || 'Patient');
  const initials = name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase();
  document.getElementById('patientAvatar').textContent = initials;
  document.getElementById('patientName').textContent = name;
  document.getElementById('wb-patient-name').textContent = name.split(' ')[0];
  document.getElementById('profileAvatar').textContent = initials;
  document.getElementById('profileNameDisplay').textContent = name;
  // Load saved profile into form
  const p = JSON.parse(localStorage.getItem('patient_profile') || '{}');
  if(p.name) document.getElementById('pf-name').value = p.name;
  if(p.age) document.getElementById('pf-age').value = p.age;
  if(p.city) document.getElementById('pf-city').value = p.city;
  loadRecords();
}
function loadDoctorDash() {
  const p = JSON.parse(localStorage.getItem('doctor_profile') || '{}');
  const name = session?.name || p?.name || 'Doctor';
  const initials = name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase();
  document.getElementById('doctorAvatar').textContent = initials;
  document.getElementById('doctorName').textContent = name;
  document.getElementById('wb-doctor-name').textContent = name.split(' ').filter(w=>w!=='Dr.')[0] || name.split(' ')[0];
  const status = localStorage.getItem('doctor_status') || 'online';
  document.getElementById('doctorStatusSelect').value = status;
  updateDoctorStatus(false);
  if(p.name) document.getElementById('df-name').value = p.name;
  if(p.spec) document.getElementById('df-spec').value = p.spec;
}
function switchDashPanel(role, panel) {
  const prefix = role === 'patient' ? 'pp' : 'dp';
  document.querySelectorAll(`[id^="${prefix}-"]`).forEach(p => p.classList.remove('active'));
  const el = document.getElementById(`${prefix}-${panel}`);
  if(el) el.classList.add('active', 'dash-panel');
  // update sidebar
  document.querySelectorAll(`[id^="${role==='patient'?'pnav':'dnav'}-"]`).forEach(n => n.classList.remove('active'));
  const nav = document.getElementById(`${role==='patient'?'pnav':'dnav'}-${panel}`);
  if(nav) nav.classList.add('active');
}
function savePatientProfile() {
  const p = {
    name: document.getElementById('pf-name').value,
    age: document.getElementById('pf-age').value,
    blood: document.getElementById('pf-blood').value,
    gender: document.getElementById('pf-gender').value,
    city: document.getElementById('pf-city').value,
    emergency: document.getElementById('pf-emergency').value,
    conditions: document.getElementById('pf-conditions').value,
  };
  localStorage.setItem('patient_profile', JSON.stringify(p));
  showToast('✅ Profile saved successfully!','success');
}
function saveDoctorProfile() {
  const p = {
    name: document.getElementById('df-name').value,
    spec: document.getElementById('df-spec').value,
    exp: document.getElementById('df-exp').value,
    hospital: document.getElementById('df-hospital').value,
    qual: document.getElementById('df-qual').value,
    fee: document.getElementById('df-fee').value,
    city: document.getElementById('df-city').value,
    lang: document.getElementById('df-lang').value,
    bio: document.getElementById('df-bio').value,
  };
  localStorage.setItem('doctor_profile', JSON.stringify(p));
  showToast('✅ Profile updated!','success');
}
function updateDoctorStatus(toast=true) {
  const val = document.getElementById('doctorStatusSelect').value;
  localStorage.setItem('doctor_status', val);
  const circle = document.getElementById('statusCircle');
  circle.style.background = val === 'online' ? 'var(--success)' : val === 'busy' ? 'var(--danger)' : 'var(--text-3)';
  if(toast) showToast(`Status updated to: ${val}`);
}
function openBookAppt() {
  showToast('Opening appointment booking...','info');
  setTimeout(() => showPage('doctors'), 500);
}

// ======================== BOOT ========================
init();