// ==========================================
// ⚙️ SHOP CONFIGURATION (ตั้งค่าร้านค้า)
// ==========================================
const SHOP_CONFIG = {
  shopName: "👨🏽‍🍳 Restaurant Master",
  theme: {
    primary:        "#10b981", 
    primaryLight:   "#d1fae5", 
    primaryDark:    "#059669", 
    secondary:      "#34d399",
    backgroundUrl:  "https://i.postimg.cc/NfBpgYWN/646290804-26046628381661543-4516490014934707947-n.jpg"
  },
  settings: {
    vatEnabled: true,
    vatRate: 7,
    receiptFooter: "ขอบคุณที่ใช้บริการ 🙏"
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