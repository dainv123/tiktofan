<!-- feature-kit -->
# Analysis — T0-thin-web

**Verdict:** READY
**Scope:** FE
**Has UI:** yes
**Designs:** none
**BE source:** none — client-side only (D-03)

## Behavior
### Landing
| id | given | when | then | source |
|----|-------|------|------|--------|
| B-01 | khách vào trang công khai, lần đầu, không có query ước lượng | trang được vẽ | thấy headline: biết khoảng chi phí sửa căn đang xem, trước đặt cọc; subhead: checklist → ước hạng mục HN/HCM; CTA bắt đầu checklist miễn phí; không paywall, không ô email/SĐT | requirement.md § Flow 1; D-01 |
| B-06 | khách trên landing | bấm CTA bắt đầu checklist miễn phí | vào checklist; không thu email | requirement.md § Flow 1; D-01 |

### Checklist — metadata
| id | given | when | then | source |
|----|-------|------|------|--------|
| B-07 | checklist, chưa chọn | nhìn form metadata | bắt buộc: loại nhà, thành phố, quận/huyện, diện tích, số WC, số tầng/tầng căn; tùy chọn năm xây; hẻm < 3m chỉ nhà phố | requirement.md § Metadata |
| B-08 | thành phố HN hoặc HCM | mở quận/huyện | chỉ quận của thành phố đó | requirement.md § Metadata |
| B-09 | đang chọn quận HN | đổi thành phố sang HCM | reset quận | requirement.md |
| B-10 | loại nhà = chung cư | nhìn metadata | không hỏi hẻm; tầng = tầng căn | requirement.md |
| B-11 | loại nhà = nhà phố | nhìn metadata | hỏi hẻm; tầng = số tầng nhà | requirement.md |
| B-12 | diện tích | ≤0 hoặc >500 | invalid | requirement.md |
| B-13 | số WC | ngoài 1–6 | invalid | requirement.md |
| B-14 | năm xây đã điền | ngoài 1950–2026 | invalid | requirement.md |
| B-15 | năm xây trống | — | hợp lệ | requirement.md |

### Checklist — hạng mục
| id | given | when | then | source |
|----|-------|------|------|--------|
| B-18 | checklist | nhìn 1–25 | mức không/nhẹ/nặng theo taxonomy strategy §8.1 | requirement.md |
| B-19 | chung cư | — | hiện CC1–CC5 bắt buộc | requirement.md |
| B-20 | nhà phố | — | không CC | requirement.md |
| B-21 | chung cư | #8 #22 #23 | N/A ẩn, auto `na` | D-08 |
| B-23 | bất kỳ | ảnh 26–28 | không upload | D-02 |
| B-24 | chưa completer | đòi kết quả | chặn; hiện số mục còn thiếu | D-09 |
| B-25 | completer | — | sang kết quả, không gửi server | D-03 |
| B-27 | ô lỗi | submit | lỗi tại trường | requirement.md |

### Kết quả
| id | given | when | then | source |
|----|-------|------|------|--------|
| B-28 | completer | nhìn số | nhãn ước tính thị trường 2026 + Nguồn URL | requirement.md |
| B-29 | engine | — | không=0; nhẹ/nặng × qty × rate | requirement.md |
| B-30 | nhiều hạng | gộp | RMS half-widths + cap 2.5 | D-07 |
| B-31 | RMS ratio > 2.5 trước cap | UI | cờ bất định cao; hiện khoảng đã kẹp | D-16 |
| B-32 | #1–3 nặng | — | cờ đỏ kiểm định kết cấu; không bịa gia cố | D-12 |
| B-33 | #24 hoặc #25 nhẹ/nặng | — | CTA pháp lý, 0 tiền | D-06 |
| B-35 | footer | — | disclaimer | requirement.md |
| B-39 | runtime | — | không LLM | requirement.md |
| B-47 | kết quả | sửa checklist | quay lại form, tính lại khi completer | D-18 |

### Chia sẻ
| id | given | when | then | source |
|----|-------|------|------|--------|
| B-40 | completer | copy link | URL mã hóa answers, không PII | D-05 |
| B-41 | URL hợp lệ | mở | khôi phục + hiện kết quả | D-14 |
| B-48 | URL hỏng | mở | landing + lỗi link | D-14 |
| B-49 | clipboard fail | — | hiện URL để copy tay | D-17 |

## Data
Client-only fields: houseType, city, districtId, areaM2, wcCount, yearBuilt?, alleyUnder3m?, floorCount, severityByItemId, bundled unitRates, q share param.

## Gaps
Closed by D-08–D-18 below.

## Decisions
| id | gap | decision | status | affects |
|----|-----|----------|--------|---------|
| D-01 | — | Không paywall, không email | DELEGATED | Landing |
| D-02 | — | Không ảnh | DELEGATED | Checklist |
| D-03 | — | Client-side | DELEGATED | All |
| D-04 | — | vi-VN | DELEGATED | Copy |
| D-05 | — | Share URL | DELEGATED | Share |
| D-06 | — | 24–25 không tiền | DELEGATED | Engine |
| D-07 | — | RMS + cap 2.5 | DELEGATED | Engine |
| D-08 | G-06 | Ẩn N/A, auto na, không vào tổng | DELEGATED | Checklist |
| D-09 | G-05 | Chặn kết quả đến khi completer | DELEGATED | Flow |
| D-10 | G-01 | Qty: areaM2 hoặc wcCount×4m² theo nhóm; năm/hẻm/tầng chỉ hệ số nhẹ đã ghi giả định | DELEGATED | Engine |
| D-11 | G-02 | Bảng theo thành phố, không theo quận | DELEGATED | Rates |
| D-12 | G-04 | Dùng rate 1–3 nặng nếu có citation; không nhân thêm; cờ kiểm định | DELEGATED | Engine |
| D-13 | G-03 | CC1+CC5 có thể ra tiền; CC2–4 không tiền | DELEGATED | Engine |
| D-14 | G-08 | URL hỏng → landing+lỗi; hợp lệ → kết quả | DELEGATED | Share |
| D-15 | G-07 | Một số nguyên ≥1 (tầng căn / số tầng nhà) | DELEGATED | Metadata |
| D-16 | G-12 | Cờ bất định khi ratio trước cap > 2.5 | DELEGATED | Result |
| D-17 | G-11 + clipboard | CTA pháp lý = copy trên trang, không link đối tác; clipboard fail hiện URL | DELEGATED | Result |
| D-18 | G-09 | Reset field không còn áp dụng khi đổi loại nhà/TP; giữ area/WC/năm/mức còn hiện | DELEGATED | Checklist |

## Already covered by code
- None yet (greenfield).
