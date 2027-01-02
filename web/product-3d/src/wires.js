// Chú thích khi rê chuột lên dây. Khoá là userData.day của lưới, hoặc userData.phan của cả bó. Mỗi dòng: [tên, từ, đến, để làm gì].
import { NET_MEANINGS } from "./labels.js";

const BO = "bo relay", HA = "module hạ áp", NGOAI = "cáp HỘP NGOÀI";
const WIRES = {
  // ---- Trên tường ----
  "day.adapter": ["Dây adapter", "Adapter 12 V ở ổ điện", "Jack DC cọc vít, rồi đầu vào của bộ lưu điện", "Cấp 12 V một chiều, vừa nuôi hệ thống vừa sạc pin."],
  "day.nguon": ["Cáp nguồn vào hộp trong nhà", "Đầu ra của bộ lưu điện", "Cáp NGUỒN ở cạnh dưới hộp trong nhà", "Hai lõi: 12 V và GND. Nuôi cả hai hộp và khoá."],
  "day.khoa": ["Cáp khoá", "Cáp KHOÁ ở cạnh dưới hộp trong nhà", "Khoá điện trên cánh cửa", "Chỉ có 12 V khi relay đóng. Chừa đoạn chùng ở bản lề."],
  "day.tuong": ["Cáp bốn lõi xuyên tường", "Phích J4 của hộp ngoài", "Cầu chì 1 A, cút GND và cọc A+, B− của bo relay", "Cấp 12 V ra hộp ngoài và truyền RS-485."],
  // ---- Hộp trong: 12 V ----
  "trong.day.nguon": ["Cáp NGUỒN", "Bộ lưu điện 12 V", "Cầu chì 3 A và cút GND", "Đường điện vào của cả hộp."],
  "trong.day.nguon/12v": ["12 V vào", "Lõi 12 V của cáp NGUỒN", "Cầu chì 3 A, đầu dưới", "Mọi dòng 12 V đều qua cầu chì này trước."],
  "trong.day.nguon/gnd": ["GND vào", "Lõi GND của cáp NGUỒN", "Cút GND, lỗ 2", "Đường về chung của nguồn."],
  "trong.day.12v": ["Dây 12 V vào hạ áp", "Cầu chì 3 A và hai cút nối", `Đầu vào của ${HA}`, "Để đổi thành 5 V."],
  "trong.day.12v/chi": ["12 V sau cầu chì", "Cầu chì 3 A, đầu trên", "Cút +12 V, lỗ 1", "Đưa 12 V vào cút để chia ba nhánh."],
  "trong.day.12v/bo": ["12 V vào hạ áp", "Cút +12 V, lỗ 3", `Dây đỏ của ${HA}`, "Đổi thành 5 V cho bo và relay. Dây có sẵn trên module, cắm thẳng vào cút."],
  "trong.day.12v/gnd": ["GND của hạ áp", `Dây đen phía vào của ${HA}`, "Cút GND, lỗ 1", "Đường điện về của bo và các module."],
  "trong.day.5v": ["Dây 5 V", `Hai dây ra của ${HA}`, `Cọc VCC, GND của ${BO}`, "Nuôi bo và relay."],
  "trong.day.5v/5v": ["5 V", `Dây vàng của ${HA}`, `Cọc VCC của ${BO}`, "Nuôi bo và relay. Đo đúng 5 V trước khi cắm: bo không chịu được 12 V."],
  "trong.day.5v/gnd": ["GND của 5 V", `Dây đen phía ra của ${HA}`, `Cọc GND của ${BO}`, "Đường điện về."],
  "trong.day.relay-tai": ["Dây 12 V qua relay", "Cút +12 V", "Cáp KHOÁ, qua relay", "Relay đóng thì khoá có điện."],
  "trong.day.relay-tai/com": ["12 V tới relay", "Cút +12 V, lỗ 4", `Cọc COM của ${BO}`, "Luôn có 12 V, chờ relay đóng."],
  "trong.day.relay-tai/no": ["12 V ra khoá", `Cọc NO của ${BO}`, "Lõi 12 V của cáp KHOÁ", "Chỉ có điện khi relay đóng, mặc định 3 giây. Lúc đó chốt thụt vào."],
  "trong.day.khoa": ["Cáp KHOÁ", "Relay và cút GND", "Khoá điện trên cánh cửa", "Cấp 12 V để mở chốt."],
  "trong.day.khoa/gnd": ["GND của khoá", "Lõi GND của cáp KHOÁ", "Cút GND, lỗ 3", "Đường điện về của khoá."],
  "trong.day.ngoai": ["Cáp HỘP NGOÀI", "Cầu chì 1 A, cút GND, cọc A+ và B− của bo relay", "Phích J4 của hộp ngoài, xuyên qua tường", "Bốn lõi: 12 V, GND và đôi RS-485."],
  "trong.day.ngoai/chi": ["12 V tới cầu chì 1 A", "Cút +12 V, lỗ 5", "Cầu chì 1 A, đầu trên", "Chập ở hộp ngoài thì chỉ nhánh này ngắt."],
  "trong.day.ngoai/12v": ["12 V ra hộp ngoài", "Cầu chì 1 A, đầu dưới", `Lõi cam của ${NGOAI}, tới J4 chân 1`, "Nuôi hộp ngoài."],
  "trong.day.ngoai/gnd": ["GND ra hộp ngoài", "Cút GND, lỗ 5", `Lõi trắng cam của ${NGOAI}, tới J4 chân 2`, "Đường điện về của hộp ngoài."],
  // ---- Hộp trong: tín hiệu ----
  "trong.day.rs485": ["Đôi dây RS-485", `Cọc A+, B− của ${BO}`, `${NGOAI[0].toUpperCase() + NGOAI.slice(1)}, tới J4 chân 3, 4`, "Hai hộp nói chuyện với nhau."],
  "trong.day.rs485/a": ["RS-485 dây A", `Cọc A+ của ${BO}`, `Lõi xanh dương của ${NGOAI}, tới J4 chân 3`, "Cùng dây B truyền dữ liệu hai chiều giữa hai hộp."],
  "trong.day.rs485/b": ["RS-485 dây B", `Cọc B− của ${BO}`, `Lõi trắng xanh dương của ${NGOAI}, tới J4 chân 4`, "Cùng dây A truyền dữ liệu hai chiều giữa hai hộp."],
  "trong.day.sh1": ["Cáp tín hiệu SH1.0", `Đầu SH1.0 của ${BO}`, "Mối nối, rồi ra nút có đèn", "Lo cả nút lẫn đèn, không phải mở vỏ bo."],
  "trong.day.sh1/gpio1": ["GPIO1, nút", `Đầu SH1.0 của ${BO}, IO1`, "Mối nối, tới nút", "Nhấn nút thì chân này xuống 0 V."],
  "trong.day.sh1/gpio2": ["GPIO2, đèn", `Đầu SH1.0 của ${BO}, IO2`, "Mối nối, tới đèn trong nút", "Bật, tắt, nháy đèn báo."],
  "trong.day.sh1/3v3": ["3,3 V", `Đầu SH1.0 của ${BO}, 3V3`, "Cắt và bọc đầu trong mối nối", "Không dùng."],
  "trong.day.sh1/gnd": ["GND của cáp tín hiệu", `Đầu SH1.0 của ${BO}, GND`, "Mối nối, chung cho nút và đèn", "Dây về chung."],
  "trong.day.sh1/noi": ["Mối nối", "Cáp SH1.0 của bo", "Dây nút và đèn", "Nối sang dây có đầu cos của nút. Bọc ống co nhiệt."],
  "trong.day.nut": ["Cáp nút và đèn", "Mối nối của cáp SH1.0", "Nút 16 mm có đèn", "Đọc nút nhấn và bật đèn báo."],
  "trong.day.nut/nut": ["Tín hiệu nút", "Mối nối, sợi GPIO1", "Một chân công tắc của nút", "Nhấn nút thì GPIO1 xuống 0 V."],
  "trong.day.nut/den": ["Dây dương của đèn", "Mối nối, sợi GPIO2", "Chân + của đèn trong nút, qua trở 220 Ω", "Bo bật, tắt, nháy đèn báo."],
  "trong.day.nut/tro": ["Trở 220 Ω của đèn", "Dây từ GPIO2", "Chân + của đèn trong nút", "Hạn dòng cho đèn, nằm trong ống co nhiệt."],
  "trong.day.nut/gnd": ["GND của nút và đèn", "Mối nối của cáp SH1.0", "Chân − của đèn, nối cầu sang chân còn lại của nút", "Mát dùng chung."],
  // ---- Hộp ngoài ----
  "ngoai.day/vo": ["Cáp bốn lõi từ trong nhà", "Cầu chì 1 A, cút GND và bo relay trong nhà", "Phích J4 trên mạch in", "Mang 12 V và RS-485. Siết vào cột để kéo cáp không tuột phích."],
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

/** Chú thích của một dây, hoặc null. Cáp dẹt là một dải liền nên đọc số sợi từ u (0 đến 1 theo bề rộng) rồi tra netlist D. */
export function wireNote(D, khoa, u = 0) {
  const dau = khoa?.match(/^ngoai\.cap\/(J\d+)$/)?.[1]; if (!dau) return WIRES[khoa] ?? null;
  const man = dau === "J3", n = man ? 14 : 26, i = Math.min(n - 1, Math.max(0, Math.floor(u * n))), so = man ? n - i : i + 1;   // J10, J12: chân 1 bên trái; J3: chân 1 bên phải
  const net = D.lk[dau].chan[so], cong = { J10: "P1", J12: "P2" }[dau], kit = D.kit[net];
  return [`Sợi ${so}/${n}: ${net ? net.replace(/_R$/, "") : "để trống"}`, `${dau} chân ${so} trên mạch in`, man ? `Màn hình, chân ${so}` : `${cong} chân ${so} của kit${kit ? ` (${kit.ten})` : ""}`, net ? (NET_MEANINGS[net] ?? net) + "." : "Mạch không dùng sợi này."];
}
