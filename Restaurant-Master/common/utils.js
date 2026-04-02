// ==========================================
// 🛠️ COMMON UTILITIES
// ==========================================
const Utils = {
  // แปลงตัวเลขเป็นสกุลเงินไทย
  formatCurrency: function(amount) {
    return new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(amount);
  },
  
  // แปลงเวลา Firebase ให้เป็นเวลาที่อ่านง่าย
  formatTime: function(firebaseTimestamp) {
    if (!firebaseTimestamp) return '';
    const date = firebaseTimestamp.toDate();
    return date.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
  },

  // ตรวจสอบข้อมูลออเดอร์เบื้องต้น
  validateOrder: function(items) {
    return items && items.length > 0;
  }
};