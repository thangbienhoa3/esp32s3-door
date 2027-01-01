// Chú thích khi rê chuột lên dây. Khoá là userData.day của lưới, hoặc userData.phan của cả bó. Mỗi dòng: [tên, từ, đến, để làm gì].
import { NET_MEANINGS } from "./labels.js";

const BO = "bo Relay-6CH", PCB = "PCB chuyển đổi", NGOAI = "cáp HỘP NGOÀI";
const WIRES = {
  // ---- Trên tường ----
  "day.adapter": ["Dây adapter", "Adapter 12 V ở ổ điện", "Đầu vào của bộ lưu điện", "Cấp 12 V một chiều, vừa nuôi hệ thống vừa sạc pin."],
  "day.nguon": ["Cáp nguồn vào hộp trong nhà", "Đầu ra của bộ lưu điện", "Cáp NGUỒN ở cạnh dưới hộp trong nhà", "Ba lõi: 12 V, GND và dây báo mất điện. Nuôi cả hai hộp và khoá."],
  "day.khoa": ["Cáp khoá", "Cáp KHOÁ ở cạnh dưới hộp trong nhà", "Khoá điện trên cánh cửa", "Chỉ có 12 V khi relay CH1 đóng. Chừa đoạn chùng ở bản lề."],
  "day.lan": ["Dây mạng", "Cổng RJ45 của W5500 trong hộp", "Máy tính xem nhật ký", "Gửi nhật ký ra vào."],
  "day.cambien": ["Cáp cảm biến cửa", "Đầu JST CỬA trong hộp trong nhà", "Công tắc từ trên khuôn cửa", "Cho bo biết cửa đang mở hay đóng."],
  "day.tuong": ["Cáp bốn lõi xuyên tường", "Phích J4 của hộp ngoài", "Cầu chì 1 A, cút GND và cọc A+, B− trong nhà", "Cấp 12 V ra hộp ngoài và truyền RS-485."],
  // ---- Hộp trong: 12 V ----
  "trong.day.nguon": ["Cáp NGUỒN", "Bộ lưu điện 12 V", "Cầu chì 3 A, cút GND và mạch báo mất điện", "Đường điện vào của cả hộp."],
  "trong.day.nguon/12v": ["12 V vào", "Lõi 12 V của cáp NGUỒN", "Cầu chì 3 A, đầu dưới", "Mọi dòng 12 V đều qua cầu chì này trước."],
  "trong.day.nguon/gnd": ["GND vào", "Lõi GND của cáp NGUỒN", "Cút GND, lỗ 2", "Đường về chung của nguồn."],
  "trong.day.12v": ["Dây 12 V của bo", "Cầu chì 3 A và hai cút nối", `Cọc nguồn của ${BO}`, "Nuôi bo."],
  "trong.day.12v/chi": ["12 V sau cầu chì", "Cầu chì 3 A, đầu trên", "Cút +12 V, lỗ 1", "Đưa 12 V vào cút để chia ba nhánh."],
  "trong.day.12v/bo": ["12 V cho bo", "Cút +12 V, lỗ 3", `Cọc + (DC 7~36V) của ${BO}`, "Nuôi bo. Bo tự hạ xuống 5 V và 3,3 V."],
  "trong.day.12v/gnd": ["GND của bo", `Cọc − (DC 7~36V) của ${BO}`, "Cút GND, lỗ 1", "Đường điện về của bo."],
  "trong.day.relay-tai": ["Dây 12 V qua relay", "Cút +12 V", "Cáp KHOÁ, qua relay CH1", "Relay đóng thì khoá có điện."],
  "trong.day.relay-tai/com": ["12 V tới relay", "Cút +12 V, lỗ 2", "Cọc COM của relay CH1", "Luôn có 12 V, chờ relay đóng."],
  "trong.day.relay-tai/no": ["12 V ra khoá", "Cọc NO của relay CH1", "Lõi 12 V của cáp KHOÁ", "Chỉ có điện khi relay đóng, mặc định 3 giây. Lúc đó chốt thụt vào."],
  "trong.day.khoa": ["Cáp KHOÁ", "Relay CH1 và cút GND", "Khoá điện trên cánh cửa", "Cấp 12 V để mở chốt."],
  "trong.day.khoa/gnd": ["GND của khoá", "Lõi GND của cáp KHOÁ", "Cút GND, lỗ 3", "Đường điện về của khoá."],
  "trong.day.ngoai": ["Cáp HỘP NGOÀI", "Cầu chì 1 A, cút GND, cọc A+ và B−", "Phích J4 của hộp ngoài, xuyên qua tường", "Bốn lõi: 12 V, GND và đôi RS-485."],
  "trong.day.ngoai/chi": ["12 V tới cầu chì 1 A", "Cút +12 V, lỗ 4", "Cầu chì 1 A, đầu trên", "Chập ở hộp ngoài thì chỉ nhánh này ngắt."],
  "trong.day.ngoai/12v": ["12 V ra hộp ngoài", "Cầu chì 1 A, đầu dưới", `Lõi cam của ${NGOAI}, tới J4 chân 1`, "Nuôi hộp ngoài."],
  "trong.day.ngoai/gnd": ["GND ra hộp ngoài", "Cút GND, lỗ 5", `Lõi trắng cam của ${NGOAI}, tới J4 chân 2`, "Đường điện về của hộp ngoài."],
  // ---- Hộp trong: tín hiệu ----
  "trong.day.rs485": ["Đôi dây RS-485", `Cọc A+, B− của ${BO}`, `${NGOAI[0].toUpperCase() + NGOAI.slice(1)}, tới J4 chân 3, 4`, "Hai hộp nói chuyện với nhau."],
  "trong.day.rs485/a": ["RS-485 dây A", `Cọc A+ của ${BO}`, `Lõi xanh dương của ${NGOAI}, tới J4 chân 3`, "Cùng dây B truyền dữ liệu hai chiều giữa hai hộp."],
  "trong.day.rs485/b": ["RS-485 dây B", `Cọc B− của ${BO}`, `Lõi trắng xanh dương của ${NGOAI}, tới J4 chân 4`, "Cùng dây A truyền dữ liệu hai chiều giữa hai hộp."],
  "trong.day.bao": ["Cáp báo mất điện", "Hai trở chia áp", `Đầu JST ĐIỆN trên ${PCB}`, "Cho bo biết điện lưới còn hay mất."],
  "trong.day.bao/12v": ["Dây báo mất điện, 12 V", "Lõi báo mất điện của cáp NGUỒN, lấy trước bộ lưu điện", "Hai trở chia áp trong ống co nhiệt", "Mất điện lưới thì dây này mất 12 V."],
  "trong.day.bao/tro": ["Hai trở chia áp", "Dây báo mất điện 12 V", "Cáp về đầu JST ĐIỆN", "33 kΩ và 10 kΩ, hạ 12 V còn 2,8 V cho vừa chân chip."],
  "trong.day.bao/tin": ["Tín hiệu báo mất điện", "Điểm giữa hai trở chia áp", `Đầu JST ĐIỆN trên ${PCB}, tới GPIO9`, "Khoảng 2,8 V khi còn điện lưới, 0 V khi mất."],
  "trong.day.bao/gnd": ["GND của mạch báo mất điện", "Trở 10 kΩ", `Đầu JST ĐIỆN trên ${PCB}, GND`, "Chân mát của cầu chia áp."],
  "trong.day.cua": ["Cáp CỬA", `Đầu JST CỬA trên ${PCB}`, "Cảm biến cửa, ra ở cạnh trên hộp", "Cho bo biết cửa đang mở hay đóng."],
  "trong.day.cua/tin": ["Tín hiệu cảm biến cửa", `Đầu JST CỬA trên ${PCB}, từ GPIO8`, "Một đầu công tắc từ trên khuôn cửa", "Chip kéo lên 3,3 V. Công tắc từ đóng thì xuống 0 V."],
  "trong.day.cua/gnd": ["GND của cảm biến cửa", `Đầu JST CỬA trên ${PCB}, GND`, "Đầu còn lại của công tắc từ", "Mát của cảm biến."],
  "trong.day.nut": ["Cáp nút", `Đầu JST NÚT trên ${PCB}`, "Hai chân công tắc của nút", "Đọc lúc nhấn nút xác nhận."],
  "trong.day.nut/tin": ["Tín hiệu nút", `Đầu JST NÚT trên ${PCB}, từ GPIO16`, "Một chân công tắc của nút", "Báo cho bo biết nút được nhấn."],
  "trong.day.nut/gnd": ["GND của nút", `Đầu JST NÚT trên ${PCB}, GND`, "Chân công tắc còn lại của nút", "Mát của nút."],
  "trong.day.den": ["Cáp đèn của nút", `Đầu JST ĐÈN trên ${PCB}`, "Hai chân đèn của nút", "Bật đèn báo trạng thái."],
  "trong.day.den/tin": ["Dây dương của đèn", `Đầu JST ĐÈN trên ${PCB}, từ GPIO7`, "Chân + của đèn trong nút, qua trở 220 Ω", "Bo bật, tắt, nháy đèn báo."],
  "trong.day.den/tro": ["Trở 220 Ω của đèn", "Dây từ GPIO7", "Chân + của đèn trong nút", "Hạn dòng cho đèn, nằm trong ống co nhiệt."],
  "trong.day.den/gnd": ["Dây âm của đèn", `Đầu JST ĐÈN trên ${PCB}, GND`, "Chân − của đèn trong nút", "Mát của đèn."],
  "trong.day.mang": ["Đường đồng tới W5500", `Hàng chân của ${BO}`, "Module mạng W5500", "Nằm trên PCB chuyển đổi, không phải dây rời."],
  "trong.day.gio": ["Đường đồng tới đồng hồ", `Hàng chân của ${BO}`, "Đồng hồ DS3231", "Nằm trên PCB chuyển đổi, không phải dây rời."],
  "trong.day.lan": ["Dây mạng", "Cổng RJ45 của W5500", "Máy tính xem nhật ký", "Gửi nhật ký ra vào."],
  // ---- Hộp ngoài ----
  "ngoai.day/vo": ["Cáp bốn lõi từ trong nhà", "Cầu chì 1 A, cút GND và cọc A+, B− trong nhà", "Phích J4 trên mạch in", "Mang 12 V và RS-485. Siết vào cột để kéo cáp không tuột phích."],
  "ngoai.day/1": ["Lõi cam, 12 V", "Cầu chì 1 A trong nhà", "J4 chân 1 trên mạch in", "Nguồn nuôi cả hộp ngoài."],
  "ngoai.day/2": ["Lõi trắng cam, GND", "Cút GND trong nhà", "J4 chân 2 trên mạch in", "Đường điện về."],
  "ngoai.day/3": ["Lõi xanh dương, RS-485 A", `Cọc A+ của ${BO} trong nhà`, "J4 chân 3 trên mạch in", "Cùng dây B truyền dữ liệu hai chiều giữa hai hộp."],
  "ngoai.day/4": ["Lõi trắng xanh dương, RS-485 B", `Cọc B− của ${BO} trong nhà`, "J4 chân 4 trên mạch in", "Cùng dây A truyền dữ liệu hai chiều giữa hai hộp."],
  "ngoai.tamper/J6-1": ["GND của công tắc sau", "J6 chân 1 trên mạch in", "Công tắc áp vào tường", "Mát của công tắc."],
  "ngoai.tamper/J6-2": ["Tín hiệu công tắc sau", "J6 chân 2 trên mạch in", "Công tắc áp vào tường", "Hộp bị gỡ khỏi tường thì công tắc nhả, kit đọc được ở GPIO20 qua R12."],
  "ngoai.tamper/J7-1": ["GND của công tắc trước", "J7 chân 1 trên mạch in", "Công tắc áp vào nắp", "Mát của công tắc."],
  "ngoai.tamper/J7-2": ["Tín hiệu công tắc trước", "J7 chân 2 trên mạch in", "Công tắc áp vào nắp", "Nắp bị mở thì công tắc nhả, kit đọc được ở GPIO20 qua R13."],
  "ngoai.cam/cap": ["Cáp dẹt camera, 15 sợi", "Bo camera OV5647", "Cổng CSI của kit", "Đưa hình từ camera vào kit, không đi qua mạch in."],
};
for (const [gpio, phan, chan, chu] of [[10, "mang", "CS của W5500", "Chọn module mạng."], [11, "mang", "MOSI của W5500", "Dữ liệu từ bo sang module mạng."], [12, "mang", "SCK của W5500", "Xung nhịp SPI."], [13, "mang", "MISO của W5500", "Dữ liệu từ module mạng về bo."], [14, "mang", "INT của W5500", "Module mạng báo có việc."], [15, "mang", "RST của W5500", "Khởi động lại module mạng."],
  [4, "gio", "SDA của DS3231", "Dữ liệu I2C."], [5, "gio", "SCL của DS3231", "Xung nhịp I2C."], [8, "cua", "Đầu JST CỬA", "Đọc cảm biến cửa."], [7, "den", "Đầu JST ĐÈN", "Bật đèn trong nút."], [16, "nut", "Đầu JST NÚT", "Đọc nút nhấn."], [9, "bao", "Đầu JST ĐIỆN", "Đọc mạch báo mất điện."]])
  WIRES[`trong.day.${phan}/dong-${gpio}`] = [`Đường đồng GPIO${gpio}`, `GPIO${gpio} của ${BO}`, /^Đầu/.test(chan) ? chan : `Chân ${chan}`, chu + " Nằm trên PCB chuyển đổi."];

/** Chú thích của một dây, hoặc null. Cáp dẹt là một dải liền nên đọc số sợi từ u (0 đến 1 theo bề rộng) rồi tra netlist D. */
export function wireNote(D, khoa, u = 0) {
  const dau = khoa?.match(/^ngoai\.cap\/(J\d+)$/)?.[1]; if (!dau) return WIRES[khoa] ?? null;
  const man = dau === "J3", n = man ? 14 : 26, i = Math.min(n - 1, Math.max(0, Math.floor(u * n))), so = man ? n - i : i + 1;   // J10, J12: chân 1 bên trái; J3: chân 1 bên phải
  const net = D.lk[dau].chan[so], cong = { J10: "P1", J12: "P2" }[dau], kit = D.kit[net];
  return [`Sợi ${so}/${n}: ${net ? net.replace(/_R$/, "") : "để trống"}`, `${dau} chân ${so} trên mạch in`, man ? `Màn hình, chân ${so}` : `${cong} chân ${so} của kit${kit ? ` (${kit.ten})` : ""}`, net ? (NET_MEANINGS[net] ?? net) + "." : "Mạch không dùng sợi này."];
}
