// ---------------- LOGIN ----------------
function login() {
  const u = document.getElementById('username').value;
  const p = document.getElementById('password').value;
  if(u === 'admin' && p === '1234') {
    document.getElementById('loginPage').style.display='none';
    document.getElementById('step1').style.display='block';
  } else {
    document.getElementById('loginError').innerText = 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง';
  }
}

// ---------------- NEXT/BACK STEP ----------------
let currentStep = 0;
let totalPrice = 0;
function nextStep(step) {
  if(step === 2 && !validateStep1()) return;
  document.querySelectorAll('#app > div').forEach(div => div.style.display='none');
  const stepId = (step === 'contactForm') ? 'contactForm' : 'step' + step;
  document.getElementById(stepId).style.display='block';
  currentStep = step;
}
function backStep(step) {
  document.querySelectorAll('#app > div').forEach(div => div.style.display='none');
  document.getElementById('step'+step).style.display='block';
  currentStep = step;
}

// ---------------- VALIDATION STEP 1 ----------------
function validateStep1() {
  const id = document.getElementById('idcard').value.trim();
  const fname = document.getElementById('fname').value.trim();
  const lname = document.getElementById('lname').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const err = document.getElementById('errorStep1');
  if(!/^[0-9]{13}$/.test(id)) return err.innerText='กรุณากรอกรหัสบัตรประชาชนให้ครบ 13 หลัก', false;
  if(fname===''||lname==='') return err.innerText='กรุณากรอกชื่อและนามสกุล', false;
  if(!/^0[0-9]{9}$/.test(phone)) return err.innerText='เบอร์โทรต้องมี 10 หลักและขึ้นต้นด้วย 0', false;
  err.innerText='';
  return true;
}

// ---------------- RATE DATA ----------------
const rates = {
  "ยะลา": {
    "เมืองยะลา": {hour:30, day:90, month:1300},
    "บันนังสตา": {hour:15, day:60, month:700},
    "รามัน": {hour:15, day:60, month:700},
    "ยะหา": {hour:15, day:60, month:700}
  },
  "นราธิวาส": {
    "เมืองนราธิวาส": {hour:35, day:110, month:1500},
    "สุไหงโกลก": {hour:35, day:110, month:1600},
    "บาเจาะ": {hour:15, day:75, month:900},
    "ตากใบ": {hour:15, day:75, month:900}
  },
  "ปัตตานี": {
    "เมืองปัตตานี": {hour:30, day:90, month:1300},
    "ยะรัง": {hour:15, day:60, month:850},
    "โคกโพธิ์": {hour:15, day:60, month:850},
    "หนองจิก": {hour:15, day:60, month:850}
  }
};

// ---------------- STEP 2 ----------------
function updateDistricts() {
  const p = document.getElementById('province').value;
  const d = document.getElementById('district');
  d.innerHTML = '';
  if(!p) return;
  Object.keys(rates[p]).forEach(dist=>{
    const opt = document.createElement('option');
    opt.value = dist; opt.text = dist;
    d.add(opt);
  });
  document.getElementById('rateInfo').innerHTML='';
}

function showRates() {
  const p = document.getElementById('province').value;
  const d = document.getElementById('district').value;
  if(p && d) {
    const r = rates[p][d];
    document.getElementById('rateInfo').innerHTML = `
      💰 <b>เรทราคาแนะนำ (${d}, ${p})</b><br>
      รายชั่วโมง: ${r.hour} บาท<br>
      รายวัน: ${r.day} บาท<br>
      รายเดือน: ${r.month} บาท
    `;
  }
}

// ---------------- STEP 3 ----------------
function calcPrice() {
  const start = new Date(document.getElementById('startDate').value);
  const end = new Date(document.getElementById('endDate').value);
  const p = document.getElementById('province').value;
  const d = document.getElementById('district').value;
  if(!start || !end || end <= start) return;
  const diffHrs = (end - start) / (1000 * 60 * 60);
  const r = rates[p][d];
  let type, price;
  if(diffHrs < 24) {
    type = 'รายชั่วโมง';
    price = r.hour * Math.ceil(diffHrs);
  } else if(diffHrs < 24*7) {
    type = 'รายวัน';
    price = r.day * Math.ceil(diffHrs/24);
  } else {
    type = 'รายเดือน';
    price = r.month * Math.ceil(diffHrs/(24*30));
  }
  totalPrice = price;
  document.getElementById('priceInfo').innerHTML = `
    💰 <b>ประเภทการคิดราคา:</b> ${type}<br>
    ⏰ ระยะเวลา: ${diffHrs.toFixed(1)} ชม.<br>
    💵 <b>รวมทั้งสิ้น:</b> ${price.toLocaleString()} บาท
  `;
}

// ---------------- STEP 4 ----------------
function confirmBooking() {
  document.getElementById('qrcode').innerHTML = '';
  new QRCode(document.getElementById('qrcode'), {
    text: `easypark://pay?amount=${totalPrice}`,
    width: 180,
    height: 180
  });
  alert('✅ สร้าง QR สำหรับชำระเงินแล้ว');
}

// ---------------- CONTACT FORM ----------------
function sanitizeInput(str) {
  return str.replace(/[&<>"'\/]/g, s => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
    '/': '&#x2F;'
  }[s]));
}

function submitContact() {
  let name = sanitizeInput(document.getElementById("contactName").value.trim());
  let email = sanitizeInput(document.getElementById("contactEmail").value.trim());
  let msg = sanitizeInput(document.getElementById("contactMsg").value.trim());
  
  if (name === "" || email === "" || msg === "") {
    document.getElementById("contactResult").innerHTML = "<span class='error'>กรุณากรอกข้อมูลให้ครบทุกช่อง</span>";
    return;
  }

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    document.getElementById("contactResult").innerHTML = "<span class='error'>กรุณากรอกอีเมลให้ถูกต้อง</span>";
    return;
  }

  document.getElementById("contactResult").innerHTML = "✅ ขอบคุณ " + name + "! ระบบได้รับข้อความของคุณแล้ว";
}

// ---------------- CAROUSEL ----------------
const images = [
  "https://picsum.photos/id/1018/700/300",
  "https://picsum.photos/id/1020/700/300",
  "https://picsum.photos/id/1039/700/300"
];
let currentImg = 0;
setInterval(() => {
  currentImg = (currentImg + 1) % images.length;
  document.getElementById("slideImg").src = images[currentImg];
}, 3000);

// ---------------- VISITOR COUNTER ----------------
function updateVisitorCount() {
  let count = localStorage.getItem("visitorCount");
  if (!count) count = 0;
  count++;
  localStorage.setItem("visitorCount", count);
  document.getElementById("visitorCount").innerText = count;
}
updateVisitorCount();
