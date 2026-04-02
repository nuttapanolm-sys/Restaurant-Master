// ==========================================
// ⚙️ SHOP CONFIGURATION & THEME
// ==========================================
const SHOP_CONFIG = {
  shopName: "👨🏽‍🍳 ครัวแม่ศรี (Restaurant Master)", // อิงตามรูปที่ 1
  theme: {
    primary:        "#86efac", // Refined Pastel Green (เขียวอ่อนสบายตา)
    primaryLight:   "#dcfce7", // พื้นหลังอ่อนๆ
    primaryDark:    "#16a34a", // เขียวเข้มสำหรับปุ่มและตัวอักษร
    secondary:      "#fef08a", // สีเหลืองอ่อนพาสเทลตัดสลับ
    backgroundUrl:  "https://i.postimg.cc/NfBpgYWN/646290804-26046628381661543-4516490014934707947-n.jpg"
  },
  settings: {
    deliveryMaxRadiusKm: 10, // ระยะทางส่งสูงสุด 10 กม.
    deliveryFeePerKm: 10     // ค่าส่งกิโลเมตรละ 10 บาท
  }
};

function applyShopTheme() {
  const root = document.documentElement;
  root.style.setProperty('--primary', SHOP_CONFIG.theme.primary);
  root.style.setProperty('--primary-light', SHOP_CONFIG.theme.primaryLight);
  root.style.setProperty('--primary-dark', SHOP_CONFIG.theme.primaryDark);
  root.style.setProperty('--secondary', SHOP_CONFIG.theme.secondary);
  
  const loginScreen = document.getElementById('login-screen');
  if(loginScreen) {
    loginScreen.style.backgroundImage = `url('${SHOP_CONFIG.theme.backgroundUrl}')`;
  }
}