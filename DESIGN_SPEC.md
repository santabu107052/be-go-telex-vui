# 🎨 BẢN THIẾT KẾ: BÉ GÕ TELEX VUI (DESIGN SPEC)

> **Đối tượng:** Trẻ em 6 tuổi (Lớp 1) học gõ bàn phím tiếng Việt kiểu Telex  
> **Phong cách:** Warm Playful EdTech — Ấm áp, bo tròn lớn (`rounded-3xl`), thoáng đãng, không gây áp lực (Zero-Stress UI)  
> **Khung hình mục tiêu:** Desktop / Laptop / Tablet ngang (`1280×800` & `1024×768`, tối ưu **1 màn hình không cần cuộn** khi đang gõ)

---

## 1. ĐỊNH HÌNH PHONG CÁCH & BẢNG MÀU (60-30-10 + WCAG 2.1)

### 1.1 Bảng màu 60-30-10 thân thiện với mắt trẻ em

| Vai trò màu | Tên màu sắc | Mã HEX | Tailwind gợi ý | Mục đích sử dụng |
| :--- | :--- | :---: | :--- | :--- |
| **Dominant (60%)** | Warm Cream | `#FFF9F0` | `bg-[#FFF9F0]` | Nền trang chính dịu mắt, chống chói ánh sáng xanh |
| **Secondary (30%)** | Pure Milk White | `#FFFFFF` | `bg-white` | Thẻ bài tập, khung từ mục tiêu (`rounded-3xl`) |
| **Secondary (30%)** | Soft Biscuit Border | `#EFE3D0` | `border-[#EFE3D0]` | Viền mềm 2px cho card, khối bàn phím |
| **Secondary (Text)** | Deep Plum Ink | `#2D2640` | `text-[#2D2640]` | Chữ chính, tiêu đề, ký tự mục tiêu (êm hơn đen gắt) |
| **Secondary (Muted)** | Muted Slate Plum | `#5C5470` | `text-[#5C5470]` | Nhãn ngắn, gợi ý phụ, ký hiệu nhỏ |
| **Accent (10% — CTA)** | Warm Coral | `#C43E1E` | `bg-[#C43E1E]` | Nút CTA chính ("Chơi ngay", "Tiếp tục") |
| **Accent (10% — Đúng)** | Emerald Mint | `#0B7A69` | `bg-[#0B7A69]` | Trạng thái gõ đúng, kết quả chữ Telex |
| **Accent (10% — Nhắc/Sao)** | Honey Gold / Warm Amber | `#F59E0B` / `#92400E` | `bg-[#FEF3C7] text-[#92400E]` | Sao thưởng, viền phím F/J, nhắc nhẹ khi gõ nhầm (tuyệt đối không dùng đỏ gắt) |

### 1.2 Phân màu Bàn phím ảo (Virtual Keyboard Zones)

| Vùng phím | Nền phím | Chữ phím | Viền phím | Đặc điểm thị giác |
| :--- | :---: | :---: | :---: | :--- |
| **Tay Trái** (`Q-T`, `A-G`, `Z-B`) | `#E0F2FE` | `#0C4A6E` | `#BAE6FD` | Xanh da trời pastel dịu, bóng đổ dưới 3D nhẹ `border-b-4` |
| **Tay Phải** (`Y-P`, `H-L`, `N-M`) | `#FCE7F3` | `#701A75` | `#FBCFE8` | Hồng đào pastel dịu, bóng đổ dưới 3D nhẹ `border-b-4` |
| **Phím định vị `F` & `J`** | Theo tay | Theo tay | `#D97706` (`2.5px`) | Có **gờ nổi (tactile bump)** kích thước `16×3px` màu `#D97706` ngay dưới chữ cái |
| **Phím mục tiêu tiếp theo** | `#FDE047` | `#2D2640` | `#CA8A04` | Phát sáng vàng nắng (`ring-4 ring-[#FDE047]/50`) + `animate-pulse` nhẹ |
| **Phím vừa gõ đúng (250ms)** | `#86EFAC` | `#2D2640` | `#16A34A` | Nháy xanh lá tươi + hiệu ứng nhấn xuống (`translate-y-0.5`) |
| **Phím Space (Ngón cái)** | `#FEF3C7` | `#2D2640` | `#FCD34D` | Vàng kem nhẹ, có nhãn icon thanh cách |

### 1.3 Kết quả kiểm định tương phản WCAG 2.1 (`designer_helper.py wcag`)

| Cặp màu (Chữ trên Nền) | Tỷ lệ tương phản | Chuẩn AA (≥4.5:1) | Chuẩn AAA (≥7.0:1) | Ứng dụng |
| :--- | :---: | :---: | :---: | :--- |
| `#2D2640` trên `#FFF9F0` | **13.71 : 1** | PASS | PASS | Chữ chính trên nền kem ấm |
| `#2D2640` trên `#FFFFFF` | **14.36 : 1** | PASS | PASS | Chữ mục tiêu trên card trắng |
| `#5C5470` trên `#FFF9F0` | **6.78 : 1** | PASS | — | Nhãn phụ trên nền kem |
| `#5C5470` trên `#FFFFFF` | **7.10 : 1** | PASS | PASS | Nhãn phụ trên card trắng |
| `#FFFFFF` trên `#C43E1E` | **5.18 : 1** | PASS | — | Chữ trắng trên nút CTA Cam san hô |
| `#C43E1E` trên `#FFF9F0` | **4.95 : 1** | PASS | — | Chữ nhấn Cam san hô trên nền kem |
| `#FFFFFF` trên `#0B7A69` | **5.25 : 1** | PASS | — | Chữ trắng trên badge Xanh ngọc |
| `#0B7A69` trên `#FFFFFF` | **5.25 : 1** | PASS | — | Chữ kết quả Telex trên card trắng |
| `#92400E` trên `#FEF3C7` | **6.37 : 1** | PASS | — | Thông báo nhắc nhẹ & số sao thưởng |
| `#2D2640` trên `#FDE047` | **10.89 : 1** | PASS | PASS | Phím mục tiêu phát sáng vàng |
| `#2D2640` trên `#86EFAC` | **10.22 : 1** | PASS | PASS | Phím vừa gõ đúng xanh lá |
| `#0C4A6E` trên `#E0F2FE` | **8.24 : 1** | PASS | PASS | Phím vùng Tay Trái |
| `#701A75` trên `#FCE7F3` | **8.53 : 1** | PASS | PASS | Phím vùng Tay Phải |
| `#2D2640` trên `#FEF3C7` | **12.89 : 1** | PASS | PASS | Phím Space |

---

## 2. TYPOGRAPHY (GOOGLE FONTS TIẾNG VIỆT)

- **Import Google Fonts (hỗ trợ đầy đủ dấu tiếng Việt):**
  ```html
  <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@700;800;900&family=Quicksand:wght@600;700&display=swap" rel="stylesheet">
  ```
- **Quy tắc hiển thị cho bé 6 tuổi:** Không dùng câu hướng dẫn dài dòng (tối đa 3–5 từ ngắn gọn kết hợp icon/emoji rõ nghĩa).

| Thành phần | Font Family | Weight | Cỡ chữ | Line-height |
| :--- | :--- | :---: | :---: | :---: |
| **Từ / Chữ cái mục tiêu** | `Nunito` | `900` | `56px – 72px` (`text-6xl` / `text-7xl`) | `1.1` |
| **Tiêu đề ứng dụng / Màn chơi** | `Nunito` | `800` | `24px – 28px` (`text-2xl`) | `1.25` |
| **Ký tự trên Bàn phím ảo** | `Nunito` | `800` | `20px – 22px` (`text-xl`) | `1.0` |
| **Bước bấm phím & Công thức Telex** | `Nunito` | `800` | `18px – 20px` (`text-lg`) | `1.2` |
| **Nhãn nút bấm, Cấp độ, Gợi ý ngắn** | `Quicksand` | `700` | `15px – 16px` (`text-base`) | `1.4` |

---

## 3. MASCOT SVG "GẤU MẬT" (4 TRẠNG THÁI CẢM XÚC)

- **Thông số vector:** `viewBox="0 0 160 160"`, kích thước hiển thị `112×112px` (desktop) / `88×88px` (compact).
- **Bảng màu Mascot:** Lông nâu mật ong `#D98A4E`, tai trong & mõm kem `#FFF3DC`, mũi & mắt `#2D2640`, má hồng `#FDA4AF`, khăn cổ xanh ngọc `#0B7A69`, vương miện vàng `#F59E0B`.

| Trạng thái (`mood`) | Mô tả hình khối SVG | Chuyển động (CSS Animation) | Khi nào kích hoạt |
| :--- | :--- | :--- | :--- |
| **`idle`** (Vui vẻ) | Hai mắt tròn đen có đốm sáng trắng `r="2.5"`, miệng cười chữ `w`, hai tay đặt gọn trước yếm | Thở nhún nhẹ `translateY(0 -> -4px)` chu kỳ `2.4s`, chớp mắt mỗi `4s` | Đang chờ bé gõ |
| **`happy`** (Gõ đúng) | Hai mắt híp hình vòng cung `^ ^`, má ửng hồng đậm `#FB7185`, hai tay giơ cao chữ V + 2 trái tim `#F43F5E` bay lên phía trên | Nhảy bật vui vẻ (`translateY(-10px) scale(1.05)`) trong `450ms` + tim bay mờ dần | Gõ đúng phím / đúng từ |
| **`encourage`** (Khích lệ) | Đầu nghiêng nhẹ `-8deg`, mắt tròn hiền dịu (tuyệt đối không nhăn mày/buồn bã), tay phải giơ lên vẫy + bong bóng nhỏ `"Thử lại nhé!"` | Nghiêng đầu & vẫy tay nhịp `0.6s` êm ái | Bé bấm nhầm phím |
| **`celebrate`** (Qua màn) | Đội vương miện vàng `#F59E0B` đính 3 hạt san hô `#C43E1E`, mắt híp rạng rỡ, miệng cười mở rộng + 3 ngôi sao vàng xoay quanh đầu | Nhảy lặp nhẹ + sao lấp lánh `spin-slow` | Hoàn thành bài / Qua cấp |

---

## 4. VISUAL TELEX GUIDE (THẺ CÔNG THỨC & THANH TỪNG BƯỚC)

### 4.1 Thẻ Công thức Telex trực quan (Drawer mở nhanh hoặc bảng bên phải)
- **7 Chữ có mũ/móc:** Hiển thị dạng pill 3 khối (`bg-white border-2 border-[#EFE3D0] rounded-2xl px-3 py-2`):
  - `a + a = â` | `a + w = ă` | `d + d = đ` | `e + e = ê` | `o + o = ô` | `o + w = ơ` | `u + w = ư`
  - Phím gõ dùng chip pastel `#FFF9F0` viền `#EFE3D0`, chữ kết quả tô đậm `#0B7A69` cỡ `22px`.
- **5 Dấu thanh:** Mỗi thẻ có ký hiệu phím + dấu thanh phóng to + từ mẫu 1 âm tiết:
  - `s` ➔ **Sắc (`´`)** — *cá*
  - `f` ➔ **Huyền (`` ` ``)** — *bà*
  - `r` ➔ **Hỏi (`̉`)** — *hổ*
  - `x` ➔ **Ngã (`~`)** — *ngã*
  - `j` ➔ **Nặng (`.`)** — *mẹ*

### 4.2 Thanh Từng Bước Bấm Phím (Step-by-Step Keystroke Bar)
Đặt ngay dưới Từ mục tiêu để bé lớp 1 nhìn là biết bấm phím nào tiếp theo mà không cần đọc hướng dẫn:
- Ví dụ từ **`bà`**:
  `[ B ]` ➔ `[ A ]` ➔ `[ F (dấu huyền \) ]`
- Ví dụ từ **`gấu`**:
  `[ G ]` ➔ `[ A ]` ➔ `[ A (thành â) ]` ➔ `[ U ]` ➔ `[ S (dấu sắc /) ]`
- **3 trạng thái của từng chip bước:**
  1. **Đã gõ xong:** `bg-[#86EFAC] text-[#2D2640] border-[#16A34A]` + icon tick nhỏ.
  2. **Bước hiện tại (Active):** `bg-[#FDE047] text-[#2D2640] border-2 border-[#CA8A04] scale-110 shadow-md` + nhãn dấu phụ rõ ràng phía dưới.
  3. **Bước kế tiếp:** `bg-white text-[#5C5470] border-2 border-[#EFE3D0]`.

---

## 5. SƠ ĐỒ BỐ CỤC KHÔNG GIAN & 4 CẤP ĐỘ + MINI-GAME CẤP 4

### 5.1 Wireframe Tổng thể (1 màn hình gọn sạch, không cuộn)

```text
+-----------------------------------------------------------------------+
| TOP BAR (h-16): [Logo Gấu Mật] [Cấp 1][Cấp 2][Cấp 3][Cấp 4 🚀] [⭐ 12] [📖 Telex] [🔊] |
+-----------------------------------------------------------------------+
| PLAY STAGE (Card trắng rounded-3xl, max-w-4xl, padding thoáng):       |
|   +------------+   +-----------------------------------------------+  |
|   |  MASCOT    |   |  [Hình minh họa / Emoji lớn]   b à  (72px)    |  |
|   |  Gấu Mật   |   |  Ô gõ hiện tại:  [ b a _ ]                    |  |
|   |  (SVG 4    |   |  Bước bấm: [B ✓] ➔ [A ✓] ➔ [F (dấu huyền \)]  |  |
|   |   moods)   |   +-----------------------------------------------+  |
|   +------------+   Thanh tiến độ: ● ● ● ○ ○ (3/5 từ)                  |
+-----------------------------------------------------------------------+
| VIRTUAL KEYBOARD (max-w-4xl, rounded-3xl bg-[#FFFDF9] p-4):           |
|   [ Hàng phím Q-P (Trái: Xanh | Phải: Hồng) ]                         |
|   [ Hàng phím A-L (F và J viền vàng + gờ nổi) ]                       |
|   [ Hàng phím Z-M ]   +   [ SPACE vàng kem ]                          |
|   Chú thích chân phím: 🟦 Tay trái   🟧 F/J đặt ngón trỏ   🩷 Tay phải |
+-----------------------------------------------------------------------+
```

### 5.2 Thiết kế 4 Cấp độ Học Tập

| Cấp độ | Tên hiển thị | Trọng tâm luyện tập | Điểm nhấn thị giác |
| :---: | :--- | :--- | :--- |
| **Cấp 1** | **Làm quen phím** | Phím định vị `F`, `J` và từng chữ cái đơn | Phóng đại 1 chữ cái lớn (`80px`) + bàn phím highlight rực rỡ phím cần bấm |
| **Cấp 2** | **Chữ có mũ & móc** | 7 tổ hợp `aa=â, aw=ă, dd=đ, ee=ê, oo=ô, ow=ơ, uw=ư` | Hiện badge công thức ngay trên đầu từ mục tiêu (VD: `a + a = â`) |
| **Cấp 3** | **Ghép dấu & Từ vui** | 5 dấu thanh `s, f, r, x, j` + từ lớp 1 (`bà, cá, mẹ, gấu, hoa, nhà`) | Hiện emoji/minh họa từ + Thanh từng bước bấm phím đầy đủ |
| **Cấp 4** | **🚀 Tên Lửa Lên Trăng** | Mini-game tổng hợp gõ từ ngắn có dấu tiếng Việt | Xem chi tiết mục 5.3 bên dưới |

### 5.3 Mini-Game Cấp 4: "Tên Lửa Lên Trăng" (Không áp lực thời gian)
- **Nguyên tắc Zero-Stress:** **Không đồng hồ đếm ngược, không trừ điểm, không Game Over.** Bé gõ chậm hay sai đều được Gấu Mật khích lệ nhẹ nhàng.
- **Bối cảnh thị giác:** Khung sân khấu chuyển sang bầu trời vũ trụ pastel êm dịu (`bg-gradient-to-b from-[#1E1B4B] to-[#312E81]`, chữ trắng `#FFFFFF` đạt độ tương phản >12:1 AAA), có các ngôi sao lấp lánh nhẹ và Mặt Trăng vàng tròn ở đỉnh trên.
- **Cơ chế trực quan:**
  - Bên trái sân khấu là **Thước độ cao 8 nấc** với **Tên lửa SVG có Gấu Mật ngồi trong khoang kính**.
  - Ở giữa là **Bong bóng chữ mục tiêu** trôi bồng bềnh nhẹ (`animate-bounce` biên độ nhỏ), kèm **Thanh từng bước bấm phím** ngay bên dưới.
  - Mỗi từ gõ đúng: bong bóng vỡ thành pháo hoa sao vàng, Tên lửa phụt lửa cam `#F59E0B` bay lên 1 nấc. Đủ 8 nấc ➔ Tên lửa đáp lên Mặt Trăng, Gấu Mật chuyển sang trạng thái `celebrate` (đội vương miện) + thưởng Cúp Sao!
  - Nửa dưới vẫn giữ nguyên **Bàn phím ảo 2 màu** có phát sáng phím tiếp theo để bé luôn tự tin.

---

## 6. GỢI Ý MỞ RỘNG & TÀI NGUYÊN (RESOURCES)
- **Icons:** Dùng `lucide-react` (nét tròn `strokeWidth={2.5}` đồng bộ với font `Nunito`: `Volume2`, `VolumeX`, `BookOpen`, `Star`, `Rocket`, `Sparkles`, `RotateCcw`).
- **Âm thanh thân thiện:** Web Audio API sinh tiếng *pop* mềm khi gõ đúng, tiếng *boing* trầm nhẹ (không rè/chói) khi gõ nhầm, và hợp âm chuông vui khi qua màn (có nút bật/tắt loa ngay Top Bar).
- **Tailwind Tokens khuyến nghị:** Khai báo `fontFamily: { display: ['Nunito', 'sans-serif'], body: ['Quicksand', 'sans-serif'] }` trong CSS/Tailwind config.
