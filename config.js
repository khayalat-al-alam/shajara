// إعدادات الموقع
// API_URL: رابط تطبيق Google Apps Script بعد النشر (ينتهي بـ /exec).
// لو سايبه فاضي، الموقع بيشتغل في وضع المعاينة (الرسايل بتتخزن على المتصفح بس).

export const API_URL = "https://script.google.com/macros/s/AKfycbxTIbM7wZ2xix_HzOQFef73h6voW6PAey3mt7nmxevdKagQStcHvc8aPXrIv78HUn7x/exec";

// عدد الرسايل اللي بيظهر على الشجرة قبل ما نضيف الرسايل الحقيقية
export const BASE_COUNT = 50;

export const DEFAULTS = {
  treeName: "شجرة عدي",
  note: "اكتب رسالة من قلبك وعلّقها على الشجرة. تقدر تسيب اسمك، أو تفضل مجهول. رسالتك هتفضل مخفية لحد ما الشجرة تفتح يوم الكريسماس."
};
