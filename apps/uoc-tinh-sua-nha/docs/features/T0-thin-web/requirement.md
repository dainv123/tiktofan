# T0 — Trang ước tính chi phí sửa trước khi mua nhà

**Product:** one trustworthy browser page. Not a Store app. Not ClipBridge.

**Locked founder (2026-12-10, Asia/Saigon):** hộ/cá nhân, làm vui, kênh Group Facebook + bạn bè, kịch bản **O**. Paywall 149k **không** trong ticket này (chỉ khi người lạ hỏi mua). Không ads.

**Job:** FTHB đang xem chung cư thứ cấp hoặc nhà cũ (HN hoặc HCM) biết **khoảng tiền sửa theo căn** + **cờ đỏ** trước đặt cọc. Không báo giá thợ, không thay kiểm định, không tư vấn pháp lý/đầu tư.

## Flow

1. **Landing** — headline: biết khoảng chi phí sửa căn đang xem, trước đặt cọc. Subhead: checklist → ước hạng mục HN/HCM. CTA: bắt đầu checklist miễn phí.
2. **Checklist** — metadata bắt buộc + hạng mục 1–25 mức không/nhẹ/nặng; CC1–CC5 nếu loại nhà = chung cư; #8 mái dột N/A nếu chung cư; #22–23 N/A nếu chung cư. Ảnh 26–28 **không** trong ticket này.
3. **Kết quả** — cờ đỏ + khoảng tổng thô (P25–P75 sau kết hợp, không cộng thẳng hai đầu). #24/#25 có (nhẹ hoặc nặng) → CTA kiểm pháp lý, **không** cộng tiền. Disclaimer footer.
4. **Chia sẻ** — nút copy link (state trên URL, không PII) để gửi bạn/FB.

## Metadata

- Loại nhà: chung cư | nhà phố/nhà cũ
- Thành phố: Hà Nội | TP.HCM
- Quận/huyện: select theo thành phố (danh sách hành chính hiện hành, đủ dùng; không cần địa chỉ số nhà)
- Diện tích sàn m² (số > 0, tối đa 500)
- Số WC (1–6)
- Năm xây ước (1950–2026, tùy chọn)
- Hẻm < 3m? (chỉ nhà phố)
- Tầng cao không thang máy? (chung cư: tầng căn; nhà phố: số tầng nhà)

## Estimate rules (engine)

- Bảng đơn giá có citation URL trong code + UI “Nguồn”. Label mọi số là **ước tính thị trường / chào thầu web 2026**, không “độ chính xác thật”.
- Khối lượng từ metadata × hệ số không=0, nhẹ, nặng.
- Mỗi hạng mục: P25–P75 từ bảng. **Tổng:** không cộng thẳng P25 và P75. Dùng midpoint tổng ± nửa biên độ kết hợp (căn bậc hai tổng phương sai biên, hoặc tương đương documented) rồi **kẹp P75/P25 ≤ 2,5**. Vượt → cờ “bất định cao” + gợi ý kiểm định.
- Kết cấu nặng (1–3 nặng) → cờ đỏ bắt buộc kiểm định kết cấu, khoảng rộng hơn, không bịa số gia cố.
- Không LLM trong runtime. Không paywall. Không thu email/SĐT.

## Completer (analytics later)

Completer = metadata hợp lệ + mọi hạng mục bắt buộc 1–25 (và CC nếu chung cư) đã chọn mức. Không gửi server trong ticket này.

## Out of scope

App thợ, API ngân hàng, PDF concierge, cổng thanh toán, ảnh/EXIF, A/B giá, ads, tài khoản.
