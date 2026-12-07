# 🎨 BẢN THIẾT KẾ LẠI THẨM MỸ 3D: MARIO TYPING ADVENTURE (`MARIO_ART_REDESIGN.md`)

> **Mục tiêu:** Lột xác hoàn toàn phần đồ họa 3D trong `MarioTypingGame.jsx` từ hình khối `BoxGeometry` / `SphereGeometry` thô cứng sang phong cách **Nintendo Switch / Yoshi's Crafted World / Toy Clay 3D** — mượt mà, tròn trịa, bóng mịn như đồ chơi nhựa vinyl & đất nặn cao cấp, thân thiện và cuốn hút trẻ em 6 tuổi.  
> **Engine mục tiêu:** `three@0.187.0` (đã cài sẵn trong `package.json`, không cần cài thêm thư viện ngoài).

---

## 1. SO SÁNH & CHỐT CÔNG NGHỆ HIỂN THỊ ĐẸP NHẤT

| Tiêu chí | Phương án A: Three.js Stylized Toy-Clay 3D *(ĐỀ XUẤT CHỌN)* | Phương án B: 2.5D Illustrated Canvas / SVG |
| :--- | :--- | :--- |
| **Độ sâu & Cảm giác Nintendo** | Đạt 100% cảm giác *Super Mario 3D World / Yoshi's Crafted World* với ánh sáng vòm (`RoomEnvironment`), bóng đổ mềm (`PCFSoftShadowMap`), vật liệu nhựa vinyl bóng mịn (`clearcoat`) & vải nỉ (`sheen`). | Đẹp kiểu sách tranh 2D, nhưng mất chiều sâu parallax thật khi camera chạy dọc đường đua và khó xoay góc linh hoạt. |
| **Độ mượt chuyển động** | Chạy 60fps trên GPU WebGL; vẫy cờ theo sóng sin, nhân vật nhún nhảy squash-and-stretch, khối `?` lơ lửng xoay nhẹ, pháo hoa 3D có chiều sâu Z. | Phải tự tính toán thứ tự vẽ (painter's algorithm) và biến dạng phối cảnh thủ công. |
| **Tính khả thi tích hợp** | Giữ nguyên kiến trúc `useEffect` + `simRef` hiện có của `MarioTypingGame.jsx`, chỉ nâng cấp hàm dựng mesh, vật liệu, texture và ánh sáng. | Phải viết lại toàn bộ engine render từ đầu. |

**✅ QUYẾT ĐỊNH:** Chọn **Phương án A — Three.js Stylized Toy-Clay 3D** kết hợp:
1. **`RoomEnvironment` + `PMREMGenerator`** (`three/examples/jsm/environments/RoomEnvironment.js`) để tạo ánh sáng môi trường mềm mại, loại bỏ hoàn toàn bóng đen gắt.
2. **`MeshPhysicalMaterial`** (cho đồ chơi nhựa vinyl bóng mịn: ống cống, mũ, giày, khối `?`, súng đồ chơi, nấm, mai rùa) và **`MeshPhysicalMaterial` với `sheen`** (cho lông thú bông mềm: đầu, tai, thân nhân vật).
3. **`RoundedBoxGeometry`**, **`LatheGeometry`**, **`TorusGeometry`**, **`ExtrudeGeometry` (bevel)** thay thế toàn bộ `BoxGeometry` cạnh sắc.
4. **Procedural `CanvasTexture` (256×256 đến 512×512)** có `RepeatWrapping` + `anisotropy = 4` cho thảm cỏ, gạch đất nung, khối `?`, mai rùa lục giác, tường đá lâu đài.
5. **Sky Dome Shader (`ShaderMaterial`)** chuyển sắc bầu trời 3 tầng ấm áp thay cho nền xanh đơn sắc.

---

## 2. ĐỊNH HÌNH PHONG CÁCH & BẢNG MÀU (60-30-10 + PASTEL NINTENDO)

### 2.1 Bảng màu Thế giới 3D (Warm Toyland Palette)

| Vai trò (60-30-10) | Thành phần | Tên màu | Mã HEX | Ghi chú vật liệu |
| :--- | :--- | :--- | :---: | :--- |
| **Dominant (60%)** | Bầu trời đỉnh (Zenith) | Sky Cerulean | `#38BDF8` | Sky Dome trên cao |
| **Dominant (60%)** | Bầu trời chân trời (Horizon) | Soft Cream Sky | `#E0F2FE` | Sky Dome gần đường chân trời, hòa mượt vào Fog `#D8F3FF` |
| **Dominant (60%)** | Thảm cỏ chính | Nintendo Meadow Green | `#34D399` | Phủ texture cỏ chấm sáng `#6EE7B7` & `#10B981` |
| **Secondary (30%)** | Đồi hậu cảnh lớp gần / xa | Mint Hill / Pastel Teal | `#4ADE80` / `#6EE7B7` | Tạo chiều sâu nhiều lớp (parallax) |
| **Secondary (30%)** | Đất gạch dưới đường chạy | Warm Terracotta | `#D97736` | Texture gạch đất nung bo tròn viền `#B45309` |
| **Secondary (30%)** | Tường lâu đài & Mây | Warm Ivory / Milk White | `#FFFBEB` / `#FFFFFF` | Mây `roughness: 0.95`, lâu đài texture đá kem |
| **Accent (10%)** | Khối `?` & Sao thưởng | Sunburst Gold | `#FACC15` | `clearcoat: 0.85`, viền nâu `#92400E` |
| **Accent (10%)** | Ống cống Nintendo | Glossy Emerald | `#16A34A` / `#4ADE80` | `clearcoat: 1.0`, `clearcoatRoughness: 0.1` |
| **Accent (10%)** | Mái lâu đài & Cờ chiến thắng | Toy Coral Red | `#EF4444` | Tươi sáng, đồng bộ với nút CTA `#C43E1E` của UI |

### 2.2 Cài đặt Ánh sáng & Renderer (Bắt buộc để hết "thô")

```js
// 1. Renderer chuẩn màu điện ảnh
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// 2. Environment Map mềm (BÍ QUYẾT TẠO CHẤT NHỰA VINYL / ĐẤT NẶN CAO CẤP)
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.65;

// 3. Ánh sáng 3 điểm (Key + Fill + Rim)
// - HemisphereLight: sky 0xE0F2FE, ground 0x86EFAC, intensity 0.75
// - DirectionalLight (Key Sun): 0xFFF7E6, intensity 1.6, position (7, 13, 9), shadow.mapSize 2048x2048, shadow.bias = -0.0005
// - DirectionalLight (Rim Backlight): 0xBAE6FD, intensity 0.55, position (-6, 5, -8) (tách viền nhân vật khỏi nền)
```

---

## 3. TẠO HÌNH NHÂN VẬT ĐÁNG YÊU (CHIBI TOY PROPORTIONS 1:1.8)

### 3.1 Tỉ lệ vàng Chibi (Sửa triệt để lỗi đầu nhỏ người to hiện tại)
- **Tổng chiều cao nhân vật:** `~1.72` đơn vị (tỉ lệ **Đầu : Thân = 1 : 0.8**, tổng chiều cao bằng **~1.8 lần chiều cao đầu**).
- **Đầu (`head`):** Hình cầu hơi dẹt ngang kiểu bánh bao (`SphereGeometry(0.46, 28, 22)` scale `(1.02, 0.94, 1.08)`), tâm đặt ở `y = 1.22`.
- **Thân (`torso`):** Nhỏ nhắn mũm mĩm (`SphereGeometry(0.32, 24, 18)` scale `(0.95, 1.05, 0.92)`), tâm ở `y = 0.62`.
- **Chi tiết khuôn mặt chung (Tạo thần thái sống động):**
  - **Mắt to long lanh (3 lớp):**
    1. Tròng trắng oval nhẹ (`SphereGeometry(0.085, 14, 12)` scale `(0.55, 1.15, 0.95)`) đặt tại `(0.39, 0.04, ±0.16)`.
    2. Con ngươi đen bóng (`#1E1B4B`, `clearcoat: 1.0`, `roughness: 0.05`) nhô nhẹ phía trước.
    3. **2 đốm sáng trắng (Catchlight):** 1 đốm lớn (`r = 0.024`) góc trên-phải và 1 đốm nhỏ (`r = 0.012`) góc dưới-trái, dùng `MeshBasicMaterial({ color: 0xFFFFFF })` để mắt luôn long lanh mọi góc sáng!
  - **Má hồng phúng phính (Blush):** 2 đĩa tròn dẹt (`SphereGeometry(0.085, 12, 10)` scale `(0.35, 0.75, 1.15)`), màu `#FDA4AF` (`roughness: 0.7`), đặt dưới mắt tại `(0.36, -0.09, ±0.25)`.
  - **Mõm & Mũi:** Mõm kem bo mềm (`scale (0.75, 0.65, 1.15)`), mũi tròn bóng (`#2D2640` hoặc `#FB7185` cho Thỏ Bông) + miệng cười hình chữ `w` nhỏ bằng `TorusGeometry` mảnh.
- **Mũ lưỡi trai Mario ôm sát đầu:**
  - Chỏm mũ: `SphereGeometry(0.475, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.54)` scale khớp đầu `(1.02, 0.94, 1.08)`, nghiêng nhẹ ra sau `rotation.z = 0.14` để lộ phần trán & mắt dễ thương.
  - Viền lưỡi trai cong mềm: Dùng `TorusGeometry(0.36, 0.045, 12, 24, Math.PI * 0.85)` kết hợp mặt lưỡi trai dẹt bo tròn ôm theo góc nghiêng của mũ (không dùng `CylinderGeometry` phẳng thô như cũ).
  - Phù hiệu tròn trắng phía trước mũ + **ngôi sao vàng 5 cánh nổi 3D** (`ExtrudeGeometry` 5-point star, `bevelEnabled: true`) ở giữa.
- **Trang phục & Phụ kiện:**
  - **Áo yếm:** 2 dây yếm (`TorusGeometry` hoặc `TubeGeometry` ôm vai) + 2 nút vàng bóng lớn (`r = 0.06`, `clearcoat: 1.0`) + **khăn quàng cổ nhỏ** (`TorusGeometry(0.28, 0.065, 12, 24)`) màu tương phản ở cổ (`y = 0.86`) giúp nối đầu và thân tự nhiên.
  - **Giày đế tròn:** Bàn chân dùng `CapsuleGeometry(0.12, 0.16)` xoay ngang làm mũi giày tròn + đế giày trắng mỏng ở dưới (`y = 0.03`).
  - **Súng lửa đồ chơi (`fire` mode):** Thay `BoxGeometry` bằng thân súng tròn (`CapsuleGeometry(0.09, 0.24)` màu cam `#F97316`, `clearcoat: 0.9`), tay cầm nghiêng `15°`, vòng nòng súng trắng (`TorusGeometry`) và đầu nòng phát sáng hình bông hoa lửa vàng-cam (`emissive: 0xFACC15`).

### 3.2 Đặc điểm nhận diện riêng 3 nhân vật

| Nhân vật | Bảng màu chuẩn | Tai & Chi tiết đặc trưng |
| :--- | :--- | :--- |
| **🐻 Gấu Mật** | Lông `#D98A4E` (Warm Honey), Mõm/Bụng `#FFF3DC`, Mũ `#EF4444`, Yếm `#2563EB`, Khăn cổ `#0B7A69` | Hai tai tròn **2 lớp**: vành ngoài `#D98A4E` (`r = 0.16`) + lòng tai trong `#FDE68A` (`r = 0.095`) nhô phía trước; đuôi tròn nhỏ phía sau. |
| **🐰 Thỏ Bông** | Lông `#F9A8D4` (Pastel Rose), Mõm/Bụng `#FFF1F2`, Mũ `#0284C7`, Yếm `#7C3AED`, Khăn cổ `#FACC15` | Hai tai dài mềm (`CapsuleGeometry(0.095, 0.36)`) hơi nghiêng ra ngoài & hơi cong nhẹ về sau, có **lòng tai hồng phấn `#F472B6`** ở mặt trước; mũi hồng `#FB7185`; đuôi bông trắng tròn xoe. |
| **🐶 Cún Con** | Lông `#FBBF24` (Golden Pup), Mõm/Bụng `#FEFCE8`, Mũ `#059669`, Yếm `#DC2626`, Khăn cổ `#38BDF8` | Hai tai cụp mềm màu nâu socola `#92400E` gắn khớp xoay (`rotation.x = ±0.4`, `rotation.z = -0.15`) đung đưa theo nhịp chạy; **1 đốm tròn nâu `#B45309` quanh mắt trái** tạo nét tinh nghịch. |

---

## 4. TẠO HÌNH THẾ GIỚI & CHƯỚNG NGẠI VẬT CHUẨN NINTENDO

### 4.1 Mặt đất, Thảm cỏ & Đường chạy (`Ground Track`)
- **Không dùng 2 khối `BoxGeometry` trơn!**
- **Mặt cỏ trên (`y = -0.18`):** `RoundedBoxGeometry(trackLen, 0.38, 6.4, 3, 0.12)` với `CanvasTexture(256×256)` lặp ngang/dọc (`RepeatWrapping`): nền `#22C55E`, các mảng cỏ sáng `#4ADE80` và cỏ đậm `#16A34A` vẽ dạng đốm tròn/lá mềm.
- **Thành đất gạch nung (`y = -1.45`):** `CanvasTexture(256×256)` vẽ **họa tiết gạch đất nung Nintendo** (gạch bo góc `#C2612B`, đường vữa tối `#78350F`, highlight cạnh trên gạch `#E08B55`) để nhìn từ camera ngang thấy rõ từng viên gạch xếp so le cực kỳ sắc nét.
- **Chi tiết trang trí dọc đường (rải ngẫu nhiên ở `z = -1.9` và `z = +1.9` ngoài làn chạy):**
  - Hoa cúc nhỏ 5 cánh trắng nhụy vàng (`r = 0.18`).
  - Nấm nhỏ trang trí & bụi cây tròn 3 khối ghép (`#16A34A` / `#22C55E`).

### 4.2 Khối `?` (Mystery Block)
- **Hình khối:** `RoundedBoxGeometry(1.08, 1.08, 1.08, 5, 0.16)` — bo tròn mọi góc cạnh như viên xúc xắc đồ chơi.
- **Vật liệu:** `MeshPhysicalMaterial({ map: questionTex, roughness: 0.25, metalness: 0.08, clearcoat: 0.85, clearcoatRoughness: 0.15 })`.
- **Texture `512×512` sắc nét:**
  - Nền gradient vàng rực (`#FDE047` → `#F59E0B`), viền khung bo tròn bên trong màu `#B45309`, 4 đinh tán tròn có highlight sáng bóng ở 4 góc.
  - Dấu `?` dùng font `Nunito 900`, kích thước `300px`, **vẽ 2 lớp**: bóng đổ nâu đậm `#78350F` lệch `(10px, 12px)` + chữ trắng `#FFFFFF` sắc nét viền `#92400E` phía trên.
  - Khi đã gõ xong (`used`): chuyển sang màu đồng ấm `#B45309` với dấu `✓` kem `#FEF3C7` nổi rõ.

### 4.3 Ống cống xanh (Nintendo Warp Pipe)
- **Hình khối mượt:**
  - Thân ống: `CylinderGeometry(0.60, 0.60, height - 0.34, 32)`.
  - Miệng ống bo tròn (`LatheGeometry` hoặc ghép `CylinderGeometry(0.74, 0.74, 0.24, 32)` + **2 vòng `TorusGeometry(0.74, 0.08, 16, 32)`** ở mép trên và mép dưới của vành ống) giúp mép ống cong tròn bóng bẩy, bắt sáng dọc theo viền.
  - Lòng ống tối sâu (`#052E16`, `roughness: 1.0`) đặt thụt xuống `0.06` bên trong.
- **Vật liệu:** `MeshPhysicalMaterial({ color: 0x16A34A, roughness: 0.18, metalness: 0.05, clearcoat: 1.0, clearcoatRoughness: 0.08 })` (vành miệng sáng hơn nhẹ `0x22C55E`).

### 4.4 Rùa Koopa dễ thương
- **Mai rùa:** `SphereGeometry(0.54, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.56)` scale `(1.18, 0.92, 0.92)` gắn **CanvasTexture(256×256) họa tiết lục giác** (các ô lục giác xanh `#16A34A` viền trắng kem `#FEF3C7` nổi rõ).
- **Viền bụng mai:** `TorusGeometry(0.55, 0.075, 14, 32)` xoay ngang, scale `(1.16, 0.92, 1)` màu kem `#FEF3C7` ôm khít chân mai rùa.
- **Đầu & Mắt:** Đầu `SphereGeometry(0.26, 20, 16)` màu vàng ấm `#FDE047` + mõm tròn nhô nhẹ + **mắt 3 lớp có tròng trắng + con ngươi + đốm sáng** (to gấp đôi bản cũ) + mào/má hồng nhẹ `#FDA4AF`.
- **Chân & Đuôi:** 2 giày cam bo tròn `#FB923C` + đuôi nhọn nhỏ phía sau.

### 4.5 Lâu đài cổ tích & Cột cờ chiến thắng
- **Cột cờ:** Trụ bạc bóng (`metalness: 0.6, roughness: 0.2`), đỉnh cầu vàng (`#FACC15`, `clearcoat: 1.0`), và **lá cờ vải lượn sóng mềm**:
  - Dùng `PlaneGeometry(1.15, 0.66, 16, 8)` (pivot đặt ở cạnh trái `geometry.translate(0.575, 0, 0)`), trong vòng lặp `animate()` cập nhật `pos.setZ(i, Math.sin(x * 4.5 - time * 6) * 0.08 * (x / 1.15))` + `computeVertexNormals()` để cờ bay phấp phới thật! Trên cờ có texture ngôi sao vàng ở giữa.
- **Lâu đài cổ tích Pastel (Thay hoàn toàn các `BoxGeometry`):**
  - Thân chính: `RoundedBoxGeometry(2.5, 1.9, 2.0, 4, 0.12)` phủ texture đá kem `#FFFBEB` có mạch vữa `#E7E5E4`.
  - **2 Tháp tròn ở 2 góc trước:** `CylinderGeometry(0.48, 0.52, 2.4, 24)` + mái chóp nón bo mềm (`ConeGeometry(0.62, 0.95, 24)`) màu đỏ san hô `#EF4444` có đỉnh cầu vàng nhỏ.
  - **Tháp trung tâm cao:** `CylinderGeometry(0.68, 0.72, 1.2, 24)` đặt trên nóc + mái chóp lớn `#EF4444` + lá cờ nhỏ trên đỉnh.
  - **Cửa vòm cổ tích:** Tạo bằng `ExtrudeGeometry` hình vòm (chữ nhật + nửa hình tròn trên đỉnh), viền đá xám kem `#CBD5E1`, cánh cửa gỗ nâu ấm `#92400E` có 2 tay nắm vàng.

### 4.6 Bầu trời Sky Dome, Mặt Trời, Mây & Đồi hậu cảnh
- **Sky Dome:** `SphereGeometry(85, 32, 20)` với `side: THREE.BackSide` và `ShaderMaterial` nội suy mượt 3 màu theo chiều cao `vWorldPosition.y`:
  - Đỉnh (`y > 22`): `#38BDF8` (Sky Cerulean)
  - Giữa (`y = 6`): `#7DD3FC` (Soft Sky)
  - Chân trời (`y <= 0`): `#FEF3C7` pha `#E0F2FE` (Ánh nắng ấm dịu mắt)
- **Mây phồng mềm:** Ghép 4–5 khối `SphereGeometry` tỉ lệ khác nhau (hơi dẹt đáy `scale.y = 0.78`), vật liệu `MeshPhysicalMaterial({ color: 0xFFFFFF, roughness: 0.9, sheen: 0.5, sheenColor: 0xE0F2FE })`.
- **Đồi xanh 2 lớp:** Lớp trước `#4ADE80` (`z = -6.5`), lớp sau `#86EFAC` (`z = -11`) uốn lượn xen kẽ với cây nấm khổng lồ/cây tròn pastel.

---

## 5. CHECKLIST THẨM ĐỊNH & BÀN GIAO CHO `dsh-dev`

- [ ] Import `RoundedBoxGeometry` và `RoomEnvironment` từ `three/examples/jsm/...` (đã có sẵn trong `three@0.187.0`).
- [ ] Gắn `PMREMGenerator` + `RoomEnvironment` cho `scene.environment` để mọi vật liệu có ánh sáng phản chiếu tự nhiên.
- [ ] Áp dụng `ShaderMaterial` Sky Dome thay cho màu nền phẳng.
- [ ] Thay toàn bộ `BoxGeometry` thô (đất, khối `?`, súng lửa, cờ, lâu đài) bằng `RoundedBoxGeometry`, `ExtrudeGeometry`, `PlaneGeometry` lượn sóng, và `CanvasTexture` 256×256 / 512×512.
- [ ] Áp dụng tỉ lệ Chibi 1:1.8, mắt 3 lớp có catchlight trắng, má hồng, khăn cổ và tai 2 lớp cho cả 3 nhân vật (**Gấu Mật**, **Thỏ Bông**, **Cún Con**).
- [ ] Giữ nguyên toàn bộ logic state (`simRef`, `powerState`, `hearts`, `phase`, `justLaunched`) để không phá vỡ gameplay hiện tại.
