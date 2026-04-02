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

firebase.initializeApp(firebaseConfig);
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

  // ใช้ CONSTANTS สำหรับ Role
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
// 🔄 3. ROUTER & REALTIME LOGIC
// ==========================================
function navigate(page) {
  const content = document.getElementById('main-content');
  
  if(page === 'dashboard') {
    content.innerHTML = `<h2>📈 หน้าหลัก (Dashboard)</h2><br><p>ยินดีต้อนรับคุณ ${APP.user.name}</p>`;
  } 
  else if(page === 'tables') {
    content.innerHTML = `
      <h2>🍽️ สั่งอาหาร (โต๊ะ 1)</h2><br>
      <button onclick="createDemoOrder()" style="padding:10px 20px; background:var(--primary); color:white; border:none; border-radius:5px; cursor:pointer; font-weight:bold;">
        🔥 ยิงออเดอร์เข้าครัว (ทดสอบ Realtime)
      </button>
    `;
  }
  else if(page === 'kitchen') {
    content.innerHTML = `<h2>👨‍🍳 Kitchen Display System (Realtime)</h2><br><div id="kitchen-orders">กำลังโหลดออเดอร์...</div>`;
    listenKitchenOrders(); 
  }
}

// ------------------------------------------
// 🌟 ฟังก์ชันจำลองการส่งออเดอร์เข้า Firebase (POS)
function createDemoOrder() {
  // ใช้ Utils ตรวจสอบข้อมูลก่อนส่ง
  const items = [{ name: "ผัดไทยกุ้งสด", qty: 2, price: 80 }];
  if(!Utils.validateOrder(items)) {
    alert("ไม่พบรายการอาหารค่ะ"); return;
  }

  db.collection('orders').add({
    tableNo: "1",
    items: items,
    status: CONSTANTS.ORDER_STATUS.PENDING, // ใช้ Constants แทน String ธรรมดา
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  }).then(() => {
    alert("ส่งออเดอร์เข้าครัวสำเร็จ! ลองเปิดหน้าจอครัวดูสิคะ");
  }).catch(err => alert("Error: " + err.message));
}

// ------------------------------------------
// 🔥 ฟังก์ชันดักจับออเดอร์เรียลไทม์ (KDS)
function listenKitchenOrders() {
  db.collection('orders')
    .where('status', '==', CONSTANTS.ORDER_STATUS.PENDING) // ใช้ Constants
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
        const timeString = Utils.formatTime(data.createdAt); // ใช้ Utils แปลงเวลา
        
        html += `
          <div style="border-left: 4px solid var(--danger); padding: 15px; margin-bottom: 15px; background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 10px;">
              <h3 style="margin: 0; color: var(--primary-dark);">โต๊ะ ${data.tableNo}</h3>
              <span style="font-size: 0.85rem; color: var(--text-light);"><i class="fa fa-clock-o"></i> ${timeString}</span>
            </div>
            <p style="margin-bottom: 10px;"><b>รายการ:</b> ${data.items.map(i => `${i.qty}x ${i.name} (${Utils.formatCurrency(i.price)})`).join(', ')}</p>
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
  // เปลี่ยนสถานะโดยใช้ Constants
  db.collection('orders').doc(orderId).update({ status: CONSTANTS.ORDER_STATUS.READY });
}