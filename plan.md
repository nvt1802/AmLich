# KẾ HOẠCH TRIỂN KHAI ỨNG DỤNG ÂM LỊCH VIỆT NAM (REACT NATIVE)

## 1. Tổng quan Dự án
* **Tên dự án:** Lịch Vạn Niên / Âm Lịch Việt Nam
* **Nền tảng:** iOS & Android (Cross-platform)
* **Mục tiêu:** Xây dựng ứng dụng tra cứu lịch Âm - Dương chuẩn múi giờ Việt Nam (UTC+7), hoạt động 100% offline, tốc độ mượt mà, tích hợp nhắc nhở sự kiện theo ngày Âm và tra cứu thông tin phong thủy cơ bản.

---

## 2. Công nghệ Sử dụng (Tech Stack)

| Hạng mục | Công nghệ / Thư viện đề xuất | Lý do lựa chọn |
| :--- | :--- | :--- |
| **Framework** | React Native (Expo SDK mới nhất) | Hỗ trợ OTA updates, build dễ dàng qua EAS, hệ sinh thái thư viện chuẩn hóa. |
| **Routing** | Expo Router (File-based routing) | Quản lý điều hướng (Bottom Tabs, Modals) trực quan, hỗ trợ Deep Linking. |
| **Ngôn ngữ** | TypeScript | Đảm bảo an toàn kiểu dữ liệu cho các thuật toán thiên văn, Can Chi, ngày tháng. |
| **Styling & UI** | NativeWind (Tailwind CSS) + Lucide Icons | Tốc độ code UI nhanh, dễ tùy biến theme (Sáng/Tối/Giao diện Tết). |
| **State & Storage** | Zustand + `react-native-mmkv` | Quản lý state gọn nhẹ; MMKV đọc/ghi dữ liệu local nhanh gấp ~30 lần AsyncStorage. |
| **Thuật toán Lịch** | Thuật toán Hồ Ngọc Đức (UTC+7) | Thuật toán chuẩn xác nhất cho lịch Việt Nam, xử lý đúng điểm Sóc và tháng nhuận. |
| **Thông báo** | `expo-notifications` | Lên lịch nhắc nhở local (không cần server) cho Mùng 1, Rằm, ngày giỗ. |
| **Animation** | `react-native-reanimated` + `gesture-handler` | Xử lý cử chỉ vuốt chuyển ngày/tháng mượt mà ở mức 60fps. |

---

## 3. Cấu trúc Thư mục Dự án (Project Structure)

```text
am-lich-app/
├── assets/                     # Hình ảnh, font chữ (nên dùng font hỗ trợ tiếng Việt đẹp như Be Vietnam Pro)
├── src/
│   ├── app/                    # Expo Router
│   │   ├── (tabs)/             # Điều hướng chính
│   │   │   ├── index.tsx       # Màn hình Lịch Ngày (Tờ lịch block)
│   │   │   ├── month.tsx       # Màn hình Lịch Tháng
│   │   │   ├── converter.tsx   # Màn hình Đổi ngày Âm - Dương
│   │   │   └── more.tsx        # Màn hình Mở rộng (Sự kiện, Văn khấn, Cài đặt)
│   │   ├── day-detail.tsx      # Modal chi tiết ngày (Giờ hoàng đạo, hướng xuất hành...)
│   │   ├── event-form.tsx      # Modal thêm/sửa sự kiện Âm/Dương
│   │   └── _layout.tsx         # Root layout (Providers, Font loading)
│   ├── components/             # UI Components tái sử dụng
│   │   ├── calendar/           # CalendarGrid, DayCell, MonthHeader
│   │   ├── daily/              # DayBlockCard, QuoteCard, CanChiBadge
│   │   └── common/             # Button, ModalWrapper, CustomPicker
│   ├── core/                   # Logic lõi (Pure TypeScript - không phụ thuộc React)
│   │   ├── lunar/              # Thuật toán đổi ngày, tính tháng nhuận, tiết khí
│   │   ├── fengshui/           # Tính Can Chi, Giờ Hoàng Đạo, Ngày Hoàng/Hắc Đạo, Tuổi xung
│   │   └── notifications/      # Logic quy đổi sự kiện Âm sang Dương & schedule thông báo
│   ├── data/                   # Dữ liệu tĩnh (JSON)
│   │   ├── holidays.json       # Danh sách ngày lễ Dương lịch & Âm lịch Việt Nam
│   │   ├── quotes.json         # Ca dao, tục ngữ, danh ngôn theo ngày
│   │   └── prayers.json        # Dữ liệu bài văn khấn cổ truyền
│   ├── hooks/                  # Custom Hooks (useLunarMonth, useEvents, useTheme)
│   ├── store/                  # Zustand stores (useSettingsStore, useEventStore)
│   └── types/                  # Định nghĩa TypeScript Interfaces
├── app.json                    # Cấu hình Expo
└── package.json
```

---

## 4. Thiết kế Mô hình Dữ liệu (Core Types)

```typescript
// src/types/lunar.ts

export interface LunarDate {
  day: number;          // Ngày âm (1 - 30)
  month: number;        // Tháng âm (1 - 12)
  year: number;         // Năm âm (VD: 2026)
  isLeapMonth: boolean; // Có phải tháng nhuận không
  jd: number;           // Số ngày Julius (Julian Day Number) - dùng để tính Can Chi
}

export interface DayFullInfo {
  solar: {
    day: number;
    month: number;
    year: number;
    dayOfWeek: number;  // 0 (Chủ nhật) -> 6 (Thứ 7)
  };
  lunar: LunarDate;
  canChi: {
    day: string;        // VD: "Giáp Tý"
    month: string;      // VD: "Bính Dần"
    year: string;       // VD: "Bính Ngọ"
  };
  solarTerm: string;    // Tiết khí (VD: "Lập Xuân", "Đông Chí")
  zodiacHours: {
    hourName: string;   // VD: "Tý (23h-1h)"
    isAuspicious: boolean; // true = Giờ Hoàng Đạo, false = Giờ Hắc Đạo
  }[];
  dayQuality: 'HOANG_DAO' | 'HAC_DAO' | 'BINH_THUONG';
  holidays: string[];   // Tên ngày lễ (nếu có)
}

export interface UserEvent {
  id: string;
  title: string;
  note?: string;
  isLunar: boolean;     // true = Sự kiện tính theo lịch Âm (ngày giỗ, cúng rằm)
  day: number;
  month: number;
  year?: number;        // Optional nếu lặp lại hàng năm
  isYearlyRecurring: boolean;
  remindBeforeDays: number; // Nhắc trước bao nhiêu ngày (0 = đúng ngày, 1 = trước 1 ngày)
}
```

---

## 5. Lộ trình Triển khai Chi tiết (5 Tuần)

### Tuần 1: Khởi tạo Dự án & Xây dựng Core Engine (Thuật toán)
* [ ] **Ngày 1-2:** Khởi tạo dự án Expo với TypeScript, cấu hình Expo Router, NativeWind, Zustand và MMKV.
* [ ] **Ngày 3-4:** Triển khai bộ thư viện tính toán trong `src/core/lunar/` dựa trên thuật toán Hồ Ngọc Đức (UTC+7):
  * Hàm `convertSolar2Lunar(dd, mm, yy)`
  * Hàm `convertLunar2Solar(lunarDay, lunarMonth, lunarYear, isLeap)`
  * Hàm tính số ngày Julius (`jdFromDate`).
* [ ] **Ngày 5:** Triển khai `src/core/fengshui/`: Tính Can Chi (Ngày, Tháng, Năm), tính Giờ Hoàng Đạo, tính Tiết Khí.
* [ ] **Ngày 6-7:** Viết Unit Test (sử dụng Jest) kiểm tra chéo kết quả thuật toán với lịch chuẩn Việt Nam (đặc biệt test các năm có tháng nhuận và các ngày giao thừa).

### Tuần 2: Xây dựng Giao diện Cốt lõi (MVP UI)
* [ ] **Ngày 1-2:** Chuẩn bị bộ dữ liệu JSON (`holidays.json`, `quotes.json`). Thiết kế hệ thống màu sắc (Đỏ truyền thống, Vàng nhạt giấy dó, Dark mode).
* [ ] **Ngày 3-4:** Phát triển màn hình **Lịch Ngày (`index.tsx`)**:
  * Thiết kế giao diện tờ lịch block truyền thống kết hợp hiện đại.
  * Tích hợp cử chỉ vuốt ngang (Swipe left/right) để chuyển ngày, nút "Hôm nay" để quay về ngày hiện tại.
* [ ] **Ngày 5-7:** Phát triển màn hình **Lịch Tháng (`month.tsx`)**:
  * Tối ưu render lưới 7x6 ô bằng `useMemo`.
  * Hiển thị ngày Dương (lớn), ngày Âm (nhỏ góc dưới), đánh dấu chấm đỏ cho ngày lễ/Rằm/Mùng 1 và dấu chấm xanh cho ngày có sự kiện cá nhân.

### Tuần 3: Tính năng Chuyển đổi & Chi tiết Phong thủy
* [ ] **Ngày 1-3:** Phát triển màn hình **Đổi Ngày (`converter.tsx`)**:
  * Tạo Wheel Picker (cuộn chọn ngày/tháng/năm) đồng bộ 2 chiều giữa Dương lịch và Âm lịch.
  * Xử lý hiển thị tùy chọn "Tháng nhuận" khi người dùng chọn lịch Âm.
* [ ] **Ngày 4-7:** Phát triển màn hình/modal **Chi tiết Ngày (`day-detail.tsx`)**:
  * Hiển thị trực quan danh sách 12 canh giờ (đánh dấu giờ Hoàng Đạo).
  * Hiển thị Hướng xuất hành (Hỷ Thần, Tài Thần), Tuổi xung khắc trong ngày.

### Tuần 4: Quản lý Sự kiện Âm Lịch & Thông báo (Notifications)
* [ ] **Ngày 1-3:** Xây dựng chức năng CRUD Sự kiện cá nhân lưu vào MMKV (`useEventStore`).
  * Hỗ trợ tạo sự kiện lặp lại hàng năm theo Âm lịch (VD: Ngày giỗ) và theo tháng (Mùng 1, Rằm).
* [ ] **Ngày 4-7:** Tích hợp `expo-notifications`:
  * Viết hàm tự động quy đổi các sự kiện Âm lịch sang ngày Dương lịch của 12 tháng tiếp theo.
  * Xử lý logic giới hạn 64 notifications của iOS (chỉ schedule những sự kiện gần nhất và tự động làm mới mỗi khi mở app).

### Tuần 5: Tính năng Mở rộng, Tối ưu & Đóng gói
* [ ] **Ngày 1-2:** Xây dựng màn hình **Mở rộng (`more.tsx`)**: Danh sách bài Văn khấn cổ truyền (tìm kiếm theo từ khóa, tăng giảm cỡ chữ khi đọc).
* [ ] **Ngày 3-4:** Kiểm thử hiệu năng (Performance profiling), kiểm tra lỗi giao diện trên các kích thước màn hình khác nhau (tai thỏ, màn hình nhỏ).
* [ ] **Ngày 5-7:** Cấu hình icon ứng dụng, splash screen. Sử dụng **EAS Build** để xuất bản file `.apk`/`.aab` (Android) và `.ipa` (iOS) để kiểm thử thực tế (TestFlight / Internal Testing).

---

## 6. Checklist Các Rủi ro Kỹ thuật cần Kiểm soát
1. **Lệch múi giờ thiết bị:** Đảm bảo thuật toán luôn cố định tham số múi giờ `timeZone = 7` (UTC+7), tránh việc người dùng ở nước ngoài mở app bị lệch ngày Âm của Việt Nam.
2. **Sự kiện rơi vào tháng nhuận:** Khi tạo sự kiện lặp lại hàng năm theo ngày Âm, mặc định hệ thống chỉ nhắc vào tháng chính (`isLeapMonth = false`), tránh nhắc lặp lại 2 lần trong năm nhuận.
3. **Quyền thông báo:** Cần có màn hình giải thích rõ lý do xin quyền gửi thông báo trước khi gọi prompt hệ thống của iOS/Android để tăng tỷ lệ người dùng đồng ý.