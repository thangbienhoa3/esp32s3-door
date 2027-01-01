// Kết quả khi cấp điện vào J4 (1 = 12V_IN, 2 = GND, 3 = RS485_A_IN, 4 = RS485_B_IN). Tính theo datasheet, chưa đo.
// D4 SMBJ15CA tr. 2: chịu liên tục 15 V, dẫn từ 16,7 V, hai chiều. U7 TPS26600 (SLVSDG2G): tr. 1 chịu ngược 60 V, 150 mΩ; tr. 7 MODE hở, CT-07 là mức thiết kế; tr. 21-23 ngắt sau 4 ms, thử lại sau 540 ms.
// U5 LMR33630 chỉnh ra 5,1 V. U8 LM66200 sụt khoảng 0,1 V ở 1,7 A. Kit cần ít nhất 4,5 V (MP1658 tr. 3).
// D5 SM712 tr. 1: làm việc tới 12 V. U6 SP3485 tr. 2: chịu tối đa ±15 V. F1, F2 BSMD1206-020-30V: giữ 0,2 A, ngắt 0,46 A.
export const TVS_CHIU = 15, TVS_DAN = 16.7, RS_CHIU = 12, SUT_DIODE = 0.4, SUT_U8 = 0.1, RA_U5 = 5.1;
export const CT07 = 0.95, U7_OM = 0.15, HIEU_SUAT = 0.9;   // hiệu suất U5 là ước lượng
// Ampe của từng tải, GIẢ ĐỊNH, chưa đo (docs/tien-do/ke-hoach.md MACH-6). Camera lấy điện từ kit nên nằm trong phần của kit.
export const TAI = { duTinh: { kit: 0.8, man: 0.2, rs: 0.1 }, nang: { kit: 1.7, man: 0.2, rs: 0.1 } };
/** Dòng ở từng chặng. U3 là ổn áp tuyến tính nên dòng vào bằng dòng ra; U5 đổi áp nên phía 12 V ít ampe hơn. */
export function stageCurrents(tai, v) { const t = TAI[tai], v33 = t.man + t.rs, v5 = t.kit + v33; return { ...t, v33, v5, vao: v5 * RA_U5 / (v * HIEU_SUAT) }; }
const KHONG = { J4: 0, VIN: 0, V5: 0, KIT: 0, V33: 0 }, f = (x, n) => x.toFixed(n).replace(".", ",");

/** Trả về hong: linh kiện có thể hỏng, tac: linh kiện bảo vệ đang ngắt.
 * cam: đã có điện ở J4; v: số vôn; ac: xoay chiều; a: số ampe của nguồn; day: "dung" | "nguoc" | "nham"; tai: "duTinh" | "nang"; chap: "" | "truoc" | "sau" U7; cauChi, usb: có hay không */
export function calculatePower({ cam, v, ac, a, day, cauChi, usb, chap, tai = "duTinh" }) {
  const dinh = ac ? v * Math.SQRT2 : v, KIT = RA_U5 - SUT_U8, ap = { ...KHONG, KIT: usb ? 5 - SUT_DIODE : 0 }, rutUsb = usb ? " Rút cả cáp USB." : "";
  const ra = (muc, ten, chu, them = {}) => ({ muc, ten, chu, ap, hong: [], tac: [], chay: false, dong: 0, ...them });
  if (!cam) return usb
    ? ra("canh", "Chỉ có điện USB", "Kit có điện, còn màn và RS-485 thì không. Dòng có thể chạy ngược từ kit vào các phần đó. Cấp 12 V trước rồi mới cắm USB.", { ap: { ...ap, V33: null } })
    : ra("tat", "Chưa có điện", "Chọn nguồn và cách đấu dây, rồi bấm Cấp điện.");
  if (chap === "truoc" && day !== "nham") return cauChi
    ? ra("canh", "Chập trước U7, cầu chì ngắt", "U7 không đỡ được chỗ chập này. Cầu chì ở đầu nguồn ngắt nhánh cáp. Ngắt điện, tìm chỗ chập rồi mới cấp lại." + rutUsb)
    : ra("hong", "Chập trước U7, không có cầu chì", "U7 không đỡ được chỗ chập này, nên chỉ còn trông vào mạch tự ngắt của nguồn. Nguồn kém thì dây và phích J4 nóng lên, có thể cháy." + rutUsb, { hong: ["J4"] });
  if (day === "nham") return dinh > RS_CHIU
    ? ra("hong", "D5 có thể hỏng", `Dây dương vào nhầm chân 3 (RS-485). D5 chỉ làm việc tới 12 V nên dẫn mạnh ở ${Math.round(dinh)} V. F1 nóng lên rồi tự ngắt, nhưng D5 có thể đã hỏng.` + rutUsb, { hong: ["D5"], tac: ["F1"] })
    : ra("canh", "Đấu nhầm chân, mạch không chạy", "Dây dương vào chân 3 (RS-485) thay vì chân 1. Mức này còn trong giới hạn của D5 và U6. C24 chặn dòng qua R11 nên R11 không nóng. Ngắt điện rồi đấu lại." + rutUsb);
  if (dinh > TVS_DAN) return ra("hong", ac ? "Sai loại nguồn: xoay chiều" : "Điện áp quá cao",
    `${ac ? `${v} V xoay chiều có đỉnh khoảng ${Math.round(dinh)} V. ` : ""}D4 bắt đầu dẫn từ 16,7 V, nóng lên rồi chập. ${cauChi ? "Cầu chì ngắt mạch, nhưng D4 có thể đã hỏng." : "Không có cầu chì nên dòng cứ chạy tiếp."}` + rutUsb, { hong: ["D4"] });
  if (ac) return ra("canh", "Sai loại nguồn: xoay chiều", "Mạch chỉ dùng điện một chiều. Tìm chữ DC hoặc ký hiệu vạch liền trên vạch đứt ở nhãn nguồn." + rutUsb);
  if (day === "nguoc") return ra("canh", "Ngược cực, mạch không chạy", "U7 chặn lại nên không linh kiện nào hỏng. Ngắt điện rồi đổi hai dây chân 1 và 2." + (usb ? " Rút USB trước, vì mát của máy tính đang nối vào cực dương của nguồn." : ""), { ap: { ...ap, J4: -v }, tac: ["U7"] });
  if (chap === "sau") return ra("canh", "Chập sau U7, U7 tự ngắt", "U7 có thể ngắt nhanh khi chập. Khi quá tải kéo dài, U7 ngắt sau khoảng 4 ms và thử lại sau khoảng 540 ms. Ngắt điện và tìm chỗ chập." + rutUsb, { ap: { ...ap, J4: v }, tac: ["U7"] });
  const dong = stageCurrents(tai, v).vao, VIN = v - dong * U7_OM;
  if (v < 9) return ra("canh", "Điện áp quá thấp", "Không hỏng, nhưng nguồn 5 V bị hụt. Kit cần ít nhất 4,5 V nên có thể tự khởi động lại, màn có thể nháy.", { ap: { J4: v, VIN, V5: null, KIT: null, V33: null }, chay: true, dong: 0 });
  const du = { ap: { J4: v, VIN, V5: RA_U5, KIT, V33: 3.3 }, chay: true, dong };
  if (dong >= CT07) return ra("canh", "Vượt giới hạn thiết kế", `Tải này cần khoảng ${f(dong, 2)} A ở ${v} V, không đạt CT-07 (dưới 0,95 A). U7 có thể ngắt rồi thử lại.`, { ap: { ...ap, J4: v }, tac: ["U7"] });
  if (v >= TVS_CHIU) return ra("canh", "Sát giới hạn, đừng dùng", "Mạch chạy, nhưng 15 V là mức cao nhất D4 chịu lâu dài. Nguồn lệch lên một chút là vượt.", du);
  if (a + 1e-9 < 1.5 * dong) return ra("canh", "Nguồn yếu", `Hộp ngoài cần khoảng ${f(dong, 1)} A. Nguồn này không còn dư, dễ sụt áp làm kit khởi động lại.`, du);
  if (dong > 0.9 * CT07) return ra("canh", "Dòng vào sát giới hạn thiết kế", `Hộp ngoài lấy khoảng ${f(dong, 2)} A, U7 có thể ngắt ngay cả dưới 0,95 A. U5 cũng rất nóng ở mức này. Đo dòng thật trước khi chạy lâu.`, du);
  if (!cauChi) return ra("canh", "Chạy được, nhưng thiếu cầu chì", "U7 chỉ bảo vệ phần sau nó. Gắn cầu chì ở đầu nguồn trước khi cấp điện thật.", du);
  return ra("tot", "Đấu đúng, mạch chạy", `Hộp ngoài lấy khoảng ${f(dong, 1)} A. Nguồn ghi nhiều ampe hơn cũng không sao, mạch chỉ lấy phần nó cần.${usb ? " USB cắm cùng lúc được, vì U8 chặn dòng ngược." : ""}`, du);
}
