// ==========================================
// 🛠️ SYSTEM HEALTH CHECK
// ==========================================
function verifyCommonModules() {
  console.group('🛠️ System Health Check: Common Modules');
  if (typeof SHOP_CONFIG !== 'undefined' && SHOP_CONFIG.shopName) {
    console.log('✅ Config: Loaded successfully ->', SHOP_CONFIG.shopName);
  } else { console.error('❌ Config: Failed to load'); }

  if (typeof CONSTANTS !== 'undefined' && CONSTANTS.ORDER_STATUS.PENDING === 'pending') {
    console.log('✅ Constants: Loaded successfully');
  } else { console.error('❌ Constants: Failed to load'); }

  if (typeof Utils !== 'undefined') {
    console.log('✅ Utils: Format Currency works ->', Utils.formatCurrency(150.5)); 
  } else { console.error('❌ Utils: Failed to load'); }
  console.groupEnd();
}
// รัน Health Check ทันทีที่โหลด
verifyCommonModules();

// ==========================================
// 🔥 1. FIREBASE CONFIGURATION
// ==========================================
// ⚠️ ให้นำข้อมูลจาก Firebase Console มาใส่ตรงนี้นะคะ
const firebaseConfig = {
  apiKey: "AIzaSyYOUR_API_KEY",
  authDomain: "your-app.firebaseapp.com",
  projectId: "your-app",
  storageBucket: "your-app.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456:web:abcdef"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const db = firebase.firestore();

let APP = { user: null };

document.getElementById('shop-title-login').textContent = SHOP_CONFIG.shopName;

// ==========================================
// 🔐 2. AUTHENTICATION (ระบบล็อกอิน)
// ==========================================
async function handleLogin() {
  const user = document.getElementById('login-user').value;
  const pass = document.getElementById('login-pass').value;
  
  if(!user || !pass) { alert("กรุณากรอกข้อมูลให้ครบ!"); return; }

  // จำลองการล็อกอินเป็น Admin
  APP.user = { 
    id: "USR001", 
    name: "เวลอนิก้า (แอดมิน)", 
    role: CONSTANTS.USER_ROLES.ADMIN,
    imageUrl: "https://i.postimg.cc/QMcXXW34/profile.jpg" 
  };

  showApp();
}

function showApp() {
  document.getElementById('login-screen').style.display = 'none';
  document.getElementById('app-shell').style.display = 'block';

  document.getElementById('sb-name').textContent = APP.user.name;
  document.getElementById('sb-role').textContent = APP.user.role === CONSTANTS.USER_ROLES.ADMIN ? "ผู้ดูแลระบบ" : APP.user.role;

  const avatar = document.getElementById('sb-avatar');
  if(APP.user.imageUrl) {
    avatar.innerHTML = `<img src="${APP.user.imageUrl}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`;
    avatar.style.background = 'transparent';
  }

  document.getElementById('header-breadcrumb').textContent = `${SHOP_CONFIG.shopName} · ระบบจัดการร้านอาหาร`;
  navigate('dashboard');
}

function logout() {
  APP.user = null;
  document.getElementById('login-screen').style.display = 'flex';
  document.getElementById('app-shell').style.display = 'none';
}

// ==========================================
// 🔄 3. ROUTER & REALTIME LOGIC (ระบบนำทางหลัก)
// ==========================================
function navigate(page) {
  const content = document.getElementById('main-content');
  const isAdmin = APP.user.role === CONSTANTS.USER_ROLES.ADMIN;
  const isCashier = APP.user.role === CONSTANTS.USER_ROLES.CASHIER || isAdmin;

  if(page === 'dashboard') {
    if(!isAdmin) { content.innerHTML = `<h2 style="color:red;">⛔ เข้าได้เฉพาะ Admin เท่านั้นค่ะ</h2>`; return; }
    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <h2>📈 ภาพรวม (Reports & Analytics)</h2>
        <button style="padding:8px 15px; background:var(--info); color:white; border-radius:5px; border:none; cursor:pointer;">Export CSV</button>
      </div>
      <div style="display:grid; grid-template-columns: 1fr 1fr 1fr; gap:20px; margin-top:20px;">
        <div style="background:white; padding:20px; border-radius:10px; box-shadow:0 2px 10px rgba(0,0,0,0.05);">
          <h4 style="color:var(--text-light);">ยอดขายรวมวันนี้</h4>
          <h1 style="color:var(--primary-dark);">฿15,400</h1>
        </div>
        <div style="background:white; padding:20px; border-radius:10px; box-shadow:0 2px 10px rgba(0,0,0,0.05);">
          <h4 style="color:var(--text-light);">ออเดอร์เดลิเวอรี่</h4>
          <h1 style="color:var(--info);">32 ออเดอร์</h1>
        </div>
        <div style="background:white; padding:20px; border-radius:10px; box-shadow:0 2px 10px rgba(0,0,0,0.05);">
          <h4 style="color:var(--text-light);">ต้นทุนวัตถุดิบที่ใช้ไป</h4>
          <h1 style="color:var(--danger);">฿5,200</h1>
        </div>
      </div>
      <div style="margin-top:20px; background:white; padding:20px; border-radius:10px;">
        <h3>📊 กราฟยอดขายรายชั่วโมง</h3>
        <canvas id="salesChart" style="width:100%; height:300px;"></canvas>
      </div>
    `;
    // เรียกใช้ฟังก์ชันวาดกราฟแบบหน่วงเวลานิดหน่อยเพื่อให้ HTML โหลดเสร็จก่อน
    setTimeout(() => {
        if(typeof Chart !== 'undefined') renderDashboardChart();
    }, 100);
  } 
  else if(page === 'pos') {
    content.innerHTML = `
      <h2>🍽️ สั่งอาหาร (หน้าหลัก)</h2>
      ${isAdmin ? `<button style="margin-bottom:15px; padding:8px 15px; background:var(--primary-dark); color:white; border:none; border-radius:5px; cursor:pointer;">+ เพิ่มเมนูอาหารใหม่ (Admin)</button>` : ''}
      <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap:15px;">
        <div style="background:white; border-radius:10px; overflow:hidden; box-shadow:0 2px 5px rgba(0,0,0,0.1);">
          <img src="https://i.postimg.cc/k47ZzJtF/food1.jpg" style="width:100%; height:150px; object-fit:cover;" alt="ข้าวกะเพราหมูกรอบ" onerror="this.src='https://via.placeholder.com/200x150?text=Food'">
          <div style="padding:15px;">
            <h4 style="margin:0;">ข้าวกะเพราหมูกรอบ</h4>
            <p style="color:var(--primary-dark); font-weight:bold; margin-top:5px;">฿60</p>
            <button onclick="createDemoOrder()" style="width:100%; padding:8px; background:var(--primary); color:white; border:none; border-radius:5px; margin-top:10px; cursor:pointer; font-weight:bold;">🛒 ยิงออเดอร์เข้าครัว</button>
          </div>
        </div>
      </div>
    `;
  }
  else if(page === 'cashier') {
    if(!isCashier) { content.innerHTML = `<h2 style="color:red;">⛔ เฉพาะแคชเชียร์ประจำวันค่ะ</h2>`; return; }
    content.innerHTML = `<h2>💰 ระบบแคชเชียร์ และออกใบเสร็จ (ชำระเงินสด/QR/บัตร)</h2><p style="color:var(--text-light); margin-top:10px;">กำลังพัฒนาระบบคำนวณและพิมพ์...</p>`;
  }
  else if(page === 'inventory') {
    if(!isAdmin) { content.innerHTML = `<h2 style="color:red;">⛔ เข้าได้เฉพาะ Admin เท่านั้นค่ะ</h2>`; return; }
    content.innerHTML = `<h2>📦 ระบบจัดการสต๊อกวัตถุดิบ (BOM)</h2><p style="color:var(--text-light); margin-top:10px;">กำลังโหลดรายการวัตถุดิบ...</p>`;
  }
  else if(page === 'kitchen') {
    content.innerHTML = `<h2>👨‍🍳 Kitchen Display System (Realtime)</h2><br><div id="kitchen-orders">กำลังโหลดออเดอร์...</div>`;
    listenKitchenOrders(); 
  }
}

// 📊 ฟังก์ชันเสริมสำหรับวาดกราฟ (Chart.js)
function renderDashboardChart() {
  const ctx = document.getElementById('salesChart');
  if(!ctx) return;
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00'],
      datasets: [{
        label: 'ยอดขาย (บาท)',
        data: [1200, 2500, 5400, 3200, 1500, 1600],
        backgroundColor: 'rgba(22, 163, 74, 0.5)',
        borderColor: 'rgba(22, 163, 74, 1)',
        borderWidth: 1,
        borderRadius: 5
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });
}

// ------------------------------------------
// 🌟 ฟังก์ชันจำลองการส่งออเดอร์เข้า Firebase (POS)
function createDemoOrder() {
  const items = [{ name: "ข้าวกะเพราหมูกรอบ", qty: 1, price: 60 }];
  if(!Utils.validateOrder(items)) {
    alert("ไม่พบรายการอาหารค่ะ"); return;
  }

  db.collection('orders').add({
    tableNo: "1",
    items: items,
    status: CONSTANTS.ORDER_STATUS.PENDING,
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  }).then(() => {
    alert("ส่งออเดอร์เข้าครัวสำเร็จ! ลองกดไปที่เมนู 'หน้าจอครัว' ดูสิคะ");
  }).catch(err => alert("Error: " + err.message));
}

// ------------------------------------------
// 🔥 ฟังก์ชันดักจับออเดอร์เรียลไทม์ (KDS)
function listenKitchenOrders() {
  db.collection('orders')
    .where('status', '==', CONSTANTS.ORDER_STATUS.PENDING)
    .onSnapshot((snapshot) => {
      const ordersDiv = document.getElementById('kitchen-orders');
      if(!ordersDiv) return;

      if(snapshot.empty) {
        ordersDiv.innerHTML = "<p style='color:var(--text-light);'>✅ ไม่มีออเดอร์ค้างค่ะ</p>";
        return;
      }

      let html = "";
      snapshot.forEach(doc => {
        const data = doc.data();
        const timeString = Utils.formatTime(data.createdAt); 
        
        html += `
          <div style="border-left: 4px solid var(--danger); padding: 15px; margin-bottom: 15px; background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 10px;">
              <h3 style="margin: 0; color: var(--primary-dark);">โต๊ะ ${data.tableNo || 'สั่งกลับบ้าน'}</h3>
              <span style="font-size: 0.85rem; color: var(--text-light);"><i class="fa fa-clock-o"></i> ${timeString}</span>
            </div>
            <p style="margin-bottom: 15px;"><b>รายการ:</b><br> ${data.items.map(i => `- ${i.qty}x ${i.name} (${Utils.formatCurrency(i.price)})`).join('<br>')}</p>
            <button onclick="markAsDone('${doc.id}')" style="padding:8px 15px; background:var(--success); color:white; border:none; border-radius:5px; cursor:pointer; font-weight:bold;">
              <i class="fa fa-check"></i> ทำเสร็จแล้ว
            </button>
          </div>
        `;
      });
      ordersDiv.innerHTML = html;
    });
}

function markAsDone(orderId) {
  db.collection('orders').doc(orderId).update({ status: CONSTANTS.ORDER_STATUS.READY });
}