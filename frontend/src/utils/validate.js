// src/utils/validation.js

export const emailRegex =
  /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.(com|net|org|edu|gov|vn|co|info|biz)(\.[a-z]{2})?$/i;

export const phoneRegex = /^0\d{9}$/;

// Hàm validate email
export const validateEmail = (email) => {
  if (!emailRegex.test(email)) {
    return "Email không hợp lệ hoặc không tồn tại miền thực tế";
  }
  return null;
};

// Hàm validate số điện thoại
export const validatePhone = (phone) => {
  if (!phoneRegex.test(phone)) {
    return "Số điện thoại phải có 10 chữ số và bắt đầu bằng 0";
  }
  return null;
};


// Hàm validate mã bưu chính
export const vietnamPostalCodes = [
  "90000", // An Giang :contentReference[oaicite:0]{index=0}  
  "78000", // Bà Rịa – Vũng Tàu :contentReference[oaicite:1]{index=1}  
  "97000", // Bạc Liêu :contentReference[oaicite:2]{index=2}  
  "23000", // Bắc Kạn :contentReference[oaicite:3]{index=3}  
  "26000", // Bắc Giang :contentReference[oaicite:4]{index=4}  
  "16000", // Bắc Ninh :contentReference[oaicite:5]{index=5}  
  "86000", // Bến Tre :contentReference[oaicite:6]{index=6}  
  "55000", // Bình Định :contentReference[oaicite:7]{index=7}  
  "75000", // Bình Dương :contentReference[oaicite:8]{index=8}  
  "67000", // Bình Phước :contentReference[oaicite:9]{index=9}  
  "77000", // Bình Thuận :contentReference[oaicite:10]{index=10}  
  "98000", // Cà Mau :contentReference[oaicite:11]{index=11}  
  "21000", // Cao Bằng :contentReference[oaicite:12]{index=12}  
  "50000", // Đà Nẵng :contentReference[oaicite:13]{index=13}  
  "63000", "64000", // Đắk Lắk (phạm vi) :contentReference[oaicite:14]{index=14}  
  "65000", // Đắk Nông :contentReference[oaicite:15]{index=15}  
  "32000", // Điện Biên :contentReference[oaicite:16]{index=16}  
  "76000", // Đồng Nai :contentReference[oaicite:17]{index=17}  
  "81000", // Đồng Tháp :contentReference[oaicite:18]{index=18}  
  "61000", "62000", // Gia Lai (phạm vi) :contentReference[oaicite:19]{index=19}  
  "20000", // Hà Giang :contentReference[oaicite:20]{index=20}  
  "18000", // Hà Nam :contentReference[oaicite:21]{index=21}  
  "10000", "11000", "12000", "13000", "14000", // Hà Nội (khoảng) :contentReference[oaicite:22]{index=22}  
  "45000", "46000", // Hà Tĩnh (khoảng) :contentReference[oaicite:23]{index=23}  
  "03000", // Hải Dương :contentReference[oaicite:24]{index=24}  
  "04000", "05000", // Hải Phòng (khoảng) :contentReference[oaicite:25]{index=25}  
  "70000", "71000", "72000", "73000", "74000", // TP. HCM (khoảng) :contentReference[oaicite:26]{index=26}  
  "36000", // Hòa Bình :contentReference[oaicite:27]{index=27}  
  "17000", // Hưng Yên :contentReference[oaicite:28]{index=28}  
  "57000", // Khánh Hòa :contentReference[oaicite:29]{index=29}  
  "91000", "92000", // Kiên Giang (khoảng) :contentReference[oaicite:30]{index=30}  
  "60000", // Kon Tum :contentReference[oaicite:31]{index=31}  
  "30000", // Lai Châu :contentReference[oaicite:32]{index=32}  
  "34000", // Sơn La :contentReference[oaicite:33]{index=33}  
  "35000", // Phú Thọ :contentReference[oaicite:34]{index=34}  
  "56000", // Phú Yên :contentReference[oaicite:35]{index=35}  
  "47000", // Quảng Bình :contentReference[oaicite:36]{index=36}  
  "51000", "52000", // Quảng Nam (khoảng) :contentReference[oaicite:37]{index=37}  
  "53000", "54000", // Quảng Ngãi (khoảng) :contentReference[oaicite:38]{index=38}  
  "01000", "02000", // Quảng Ninh (khoảng) :contentReference[oaicite:39]{index=39}  
  "48000", // Quảng Trị :contentReference[oaicite:40]{index=40}  
  "96000", // Sóc Trăng :contentReference[oaicite:41]{index=41}  
  "34000", // Sơn La (lặp) :contentReference[oaicite:42]{index=42}  
  "80000", // Tây Ninh :contentReference[oaicite:43]{index=43}  
  "06000", // Thái Bình :contentReference[oaicite:44]{index=44}  
  "24000", // Thái Nguyên :contentReference[oaicite:45]{index=45}  
  "40000", "42000", // Thanh Hóa (khoảng) :contentReference[oaicite:46]{index=46}  
  "49000", // Thừa Thiên Huế :contentReference[oaicite:47]{index=47}  
  "84000", // Tiền Giang :contentReference[oaicite:48]{index=48}  
  "87000", // Trà Vinh :contentReference[oaicite:49]{index=49}  
  "22000", // Tuyên Quang :contentReference[oaicite:50]{index=50}  
  "85000", // Vĩnh Long :contentReference[oaicite:51]{index=51}  
  "15000", // Vĩnh Phúc :contentReference[oaicite:52]{index=52}  
  "33000", // Yên Bái :contentReference[oaicite:53]{index=53}  
];


export const validatePostalCode = (code) => {
  // kiểm tra dạng số
  if (!/^\d{5}$/.test(code) && !/^\d{6}$/.test(code)) {
    return "Mã bưu chính không hợp lệ";
  }
  if (!vietnamPostalCodes.includes(code)) {
    return "Mã bưu chính không tồn tại ở Việt Nam";
  }
  return null;
};

