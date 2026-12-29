// Kết quả khi cắm adapter vào J4 (1 = 12V_IN, 2 = GND, 3 = RS485_A, 4 = RS485_B). Tính theo datasheet, chưa đo.
// D4 SMBJ15CA tr. 2: chịu liên tục 15 V, dẫn từ 16,7 V, hai chiều. U7 TPS26600 (SLVSDG2G): tr. 1 chịu ngược 60 V, 150 mΩ; tr. 7 giới hạn 0,95-1,05 A; tr. 21-23 ngắt sau 4 ms, thử lại sau 540 ms.
// D5 SM712 tr. 1: làm việc tới 12 V. U6 SP3485 tr. 2: chịu tối đa ±15 V. U3 AMS1117 tr. 3: cần hơn đầu ra 1,3 V.
export const TVS_CHIU = 15, TVS_DAN = 16.7, RS_CHIU = 12, SUT_DIODE = 0.4;
export const U7_NGAT = 0.95, U7_OM = 0.15, HIEU_SUAT = 0.9;   // hiệu suất U5: đọc đồ thị AP63205 hình 4, làm tròn xuống
// Ampe của từng tải, GIẢ ĐỊNH, chưa đo. Tổng +5V 1,1 A và 2 A theo docs/tien-do/loi-can-sua.md C6b; cách chia trong nhánh 3,3 V là ước lượng.
export const TAI = { duTinh: { kit: 0.6, man: 0.2, cam: 0.2, rs: 0.1 }, nang: { kit: 1.2, man: 0.35, cam: 0.3, rs: 0.15 } };
/** Dòng ở từng chặng. U3, U4 là ổn áp tuyến tính nên dòng vào bằng dòng ra; U5 đổi áp nên phía 12 V ít ampe hơn. */
export function dongChang(tai, v) { const t = TAI[tai], v33 = t.man + t.cam + t.rs, v5 = t.kit + v33; return { ...t, v33, v5, vao: v5 * 5 / (v * HIEU_SUAT) }; }
const KHONG = { J4: 0, VIN: 0, V5: 0, KIT: 0, V33: 0, V28: 0 };

/** cam: đã cắm 220 V; v: số vôn; ac: xoay chiều; a: số ampe; day: "dung" | "nguoc" | "nham"; tai: "duTinh" | "nang"; chap: "" | "truoc" | "sau" U7; cauChi, usb: có hay không */
export function tinh({ cam, v, ac, a, day, cauChi, usb, chap, tai = "duTinh" }) {
  const dinh = ac ? v * Math.SQRT2 : v, ap = { ...KHONG, KIT: usb ? 5 - SUT_DIODE : 0 }, rutUsb = usb ? " Rút cả cáp USB." : "";
  const ra = (muc, ten, chu, them = {}) => ({ muc, ten, chu, ap, hong: [], chay: false, dong: 0, ...them });
  if (!cam) return usb
    ? ra("canh", "Chỉ có điện USB", "ESP32 có điện, còn màn, camera và RS-485 thì không. Dòng có thể chạy ngược từ ESP32 vào các phần đó. Cắm 12 V trước rồi mới cắm USB.", { ap: { ...ap, V33: null, V28: null } })
    : ra("tat", "Chưa cắm điện", "Chọn adapter và cách đấu dây rồi bấm Cắm điện.");
  if (chap === "truoc" && day !== "nham") return cauChi
    ? ra("canh", "Chập trước U7, cầu chì ngắt", "U7 không đỡ được chỗ chập này. Cầu chì đứt hoặc adapter tự ngắt trước. Rút điện, tìm chỗ chập rồi mới thay cầu chì." + rutUsb)
    : ra("hong", "Chập trước U7, không có cầu chì", "U7 không đỡ được chỗ chập này, nên chỉ còn trông vào mạch tự ngắt của adapter. Adapter kém thì dây và phích J4 nóng lên, có thể cháy." + rutUsb, { hong: ["J4"] });
  if (day === "nham") return dinh > RS_CHIU
    ? ra("hong", "Hỏng phần RS-485", `Dây dương cắm nhầm vào chân 3. D5 chỉ làm việc tới 12 V, điện vào tới ${Math.round(dinh)} V.` + rutUsb, { hong: ["D5", "U6"] })
    : ra("canh", "Cắm nhầm chân, board không chạy", "Dây dương vào chân 3 (RS-485) thay vì chân 1. Mức này còn trong giới hạn của U6, nhưng rút ra ngay." + rutUsb);
  if (dinh > TVS_DAN) return ra("hong", ac ? "Sai loại adapter: xoay chiều" : "Điện áp quá cao",
    `${ac ? `${v} V xoay chiều có đỉnh khoảng ${Math.round(dinh)} V. ` : ""}D4 bắt đầu dẫn từ 16,7 V, nóng lên rồi chập. ${cauChi ? "Cầu chì ngắt mạch, nhưng D4 có thể đã hỏng." : "Không có cầu chì nên dòng cứ chạy tiếp."}` + rutUsb, { hong: ["D4"] });
  if (ac) return ra("canh", "Sai loại adapter: xoay chiều", "Board chỉ dùng điện một chiều. Tìm chữ DC hoặc ký hiệu vạch liền trên vạch đứt ở nhãn adapter." + rutUsb);
  if (day === "nguoc") return ra("canh", "Cắm ngược cực, board không chạy", "U7 chặn lại nên không linh kiện nào hỏng. Rút điện rồi đổi hai dây chân 1 và 2." + (usb ? " Rút USB trước, vì mát của máy tính đang nối vào cực dương của adapter." : ""), { ap: { ...ap, J4: -v } });
  if (chap === "sau") return ra("canh", "Chập sau U7, U7 tự ngắt", "U7 giữ dòng quanh 1 A trong khoảng 4 ms rồi ngắt, 540 ms sau thử lại. Rút điện và tìm chỗ chập." + rutUsb, { ap: { ...ap, J4: v } });
  const dong = dongChang(tai, v).vao, VIN = v - dong * U7_OM;
  if (v < 9) return ra("canh", "Điện áp quá thấp", "Không hỏng, nhưng nguồn 3,3 V bị hụt. Màn có thể nháy, ESP32 tự khởi động lại.", { ap: { J4: v, VIN, V5: null, KIT: null, V33: null, V28: null }, chay: true, dong: 0 });
  const du = { ap: { J4: v, VIN, V5: 5, KIT: 5 - SUT_DIODE, V33: 3.3, V28: 2.8 }, chay: true, dong };
  if (dong > U7_NGAT) return ra("canh", "Quá dòng, U7 ngắt", `Tải này cần khoảng ${dong.toFixed(2).replace(".", ",")} A ở ${v} V, vượt mức 0,95 A của U7. Board tắt rồi tự bật lại liên tục.`, { ap: { ...ap, J4: v } });
  if (v >= TVS_CHIU) return ra("canh", "Sát giới hạn, đừng dùng", "Board chạy, nhưng 15 V là mức cao nhất D4 chịu lâu dài. Adapter lệch lên một chút là vượt.", du);
  if (a + 1e-9 < 1.5 * dong) return ra("canh", "Adapter yếu", `Hộp ngoài cần khoảng ${dong.toFixed(1).replace(".", ",")} A. Adapter này không còn dư, dễ sụt áp làm ESP32 khởi động lại.`, du);
  if (dong > 0.9 * U7_NGAT) return ra("canh", "Chạy được, nhưng sát mức U7 ngắt", `Hộp ngoài lấy khoảng ${dong.toFixed(2).replace(".", ",")} A, U7 ngắt từ 0,95 A. U5 cũng rất nóng ở mức này. Đo dòng thật trước khi chạy lâu.`, du);
  if (!cauChi) return ra("canh", "Chạy được, nhưng thiếu cầu chì", "U7 chỉ bảo vệ phần sau nó. Gắn cầu chì 1 A trên dây dương trước khi cắm thật.", du);
  return ra("tot", "Cắm được", `Hộp ngoài lấy khoảng ${dong.toFixed(1).replace(".", ",")} A. Adapter ghi nhiều ampe hơn cũng không sao, board chỉ lấy phần nó cần.${usb ? " USB cắm cùng lúc được, vì D3 và diode trên kit chặn dòng ngược." : ""}`, du);
}
