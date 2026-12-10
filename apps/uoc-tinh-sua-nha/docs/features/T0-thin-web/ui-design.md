<!-- feature-kit -->
# UI design — T0-thin-web

**approved:** delegated — "sau khi tinh hop sau. ban se su dung chung va dieu phoi de hoan thanh app" (2026-12-10)
**Verdict:** READY
**Source:** designed from scratch
**Reference screens:** none (greenfield; no neighbors)
**Prototype:** ui-prototype.html
**Mode:** Direction
**Self-audit:** SHIP — P0 0 · P1 0 · P2 2 · P3 1

## Plan and critique

**S1 Landing.** Job: hiểu trang làm gì trong một hơi thở, rồi bắt đầu checklist — không đăng ký. Primary: *Bắt đầu checklist miễn phí*. Layout: cột giấy hẹp, masthead gazette, headline trái, một CTA mực, không lưới số liệu.

Critique: bỏ hero “3 stat + badge 01–03” (anti-pattern). Bỏ ô email. Preview khoảng tiền chỉ là một dòng in sẵn (ví dụ giả), không dashboard. Subhead giữ đúng requirement, thêm một câu “không báo giá thợ / không thay kiểm định” vì đó là trust, không marketing.

**S2 Checklist.** Job: điền metadata + chọn mức 1–25 (+ CC nếu chung cư) đến completer. Primary: *Xem ước tính* (chặn khi thiếu). Layout: một trang biểu mẫu in, hai khối (căn / hiện trạng), nhóm hạng mục theo taxonomy §8.1, không wizard.

Critique: không tách 2 bước — FTHB đang đứng trước căn, cần thấy hết form. Severity là 3 radio chữ, không pill màu. #24–25 vẫn chọn mức nhưng chú thích “không cộng tiền”. Sticky bar đếm mục thiếu, không progress rainbow. Ảnh 26–28 không hiện.

**S3 Kết quả.** Job: đọc khoảng + cờ đỏ trước đặt cọc; copy link gửi bạn. Primary: khoảng P25–P75. Secondary: *Sao chép liên kết*, *Sửa checklist*. Layout: số lớn kiểu bảng giá in, cờ là khối stamp mực đỏ (chữ + thanh trái), không icon tile.

Critique: không biểu đồ, không breakdown trả phí. Nguồn là URL citation thật-kiểu, không “powered by AI”. Share inline, không modal. Clipboard fail → hiện URL chọn được.

## Flow

```mermaid
flowchart TD
  entry[URL cong khai]
  entry -->|khong query / query hong B-48| S1[S1 Landing]
  entry -->|query hop le B-41| S3[S3 Ket qua]
  S1 -->|CTA B-06| S2[S2 Checklist]
  S2 -->|chua completer B-24| S2
  S2 -->|completer B-25| S3
  S3 -->|sua checklist B-47| S2
  S3 -->|copy link B-40 / fail B-49| S3
```

Entry: `https://…/` (Vite `http://127.0.0.1:5173`). Query `?q=` mã hóa answers khi share. Không menu, không tài khoản.

## S1 Landing — page (B-01, B-06, B-48)

Entry: mở URL không `q` hợp lệ; hoặc URL hỏng (banner lỗi rồi cùng landing).

```text
[bo qua noi dung]  Uoc tinh sua nha                    HN / HCM 2026
================================================================
Biet khoang chi phi sua can dang xem,
truoc dat coc.

Checklist → uoc hang muc Ha Noi va TP.HCM.
Khong bao gia tho. Khong thay kiem dinh.
Khong thu email hay so dien thoai.

[ Bat dau checklist mien phi ]

Vi du in (gia): 72 m2 Cau Giay — uoc 82–156 trieu dong
                 Co do: kiem dinh ket cau neu nut/lun nang.

----------------------------------------------------------------
Tham khao thi truong 2026. Sai so lon. Khong cam ket thi cong.
Khong thu dia chi can, CCCD, anh nha.
```

| id | element | component (path) | props / variant | tokens | behaviour |
|----|---------|------------------|-----------------|--------|-----------|
| UI-01 | skip link | native `<a>` | href=#main | `--color-ink` on `--color-paper` | a11y |
| UI-02 | masthead name | `Masthead` (`src/components/Masthead.tsx`) | compact | `--type-label`, `--color-ink` | — |
| UI-03 | masthead place | same | — | `--color-muted` | — |
| UI-04 | double rule | `Hairline` (`src/components/Hairline.tsx`) | double | `--color-rule` | — |
| UI-05 | h1 headline | native | — | `--type-display`, `--color-ink` | B-01 |
| UI-06 | subhead | native | — | `--type-body`, `--color-ink` | B-01 |
| UI-07 | trust lines | native | — | `--type-body`, `--color-muted` | B-01 D-01 |
| UI-08 | CTA bắt đầu | `InkButton` (`src/components/InkButton.tsx`) | primary | `--color-ink`, `--color-paper` | B-06 |
| UI-09 | sample range | native | decorative example, `aria-hidden` or labeled “ví dụ” | `--type-small` | B-01 preview, not a live estimate |
| UI-10 | footer thin | `PageFooter` (`src/components/PageFooter.tsx`) | short | `--type-small`, `--color-muted` | privacy |
| UI-11 | banner link hỏng | `FlagNotice` (`src/components/FlagNotice.tsx`) | tone=warn | `--color-flag`, `--color-flag-wash` | B-48 |

**States**

| state | what changes | B- id |
|-------|--------------|-------|
| filled | default landing, no banner | B-01 |
| empty | n/a: first paint is filled copy | |
| loading | n/a: static client page, no fetch | B-39 |
| error | UI-11 visible; CTA still works | B-48 |
| no permission | n/a: public page | |
| long text | headline wraps 2–3 lines; CTA stays full width on 375 | |

**Interactions**

| trigger | result | validation / message key |
|---------|--------|--------------------------|
| UI-08 click / Enter | navigate S2; scroll top; focus h1 checklist | — |
| UI-01 | focus `#main` | — |
| broken `?q=` on load | S1 + UI-11; strip bad query from history | `share.linkBroken` |

## S2 Checklist — page (B-07–B-15, B-18–B-21, B-23–B-25, B-27, D-08, D-09, D-15, D-18)

Entry: CTA from S1; or *Sửa checklist* from S3 (fields preserved).

```text
Uoc tinh sua nha                              [Ve trang dau]
================================================================
Checklist can dang xem                    Con 4 muc bat buoc

CAN
Loai nha     ( ) Chung cu  (*) Nha pho / nha cu
Thanh pho    [ Ha Noi v ]     Quan/huyen [ Cau Giay v ]
Dien tich    [ 72 ] m2        So WC [ 2 ]
Nam xay      [ 2012 ] tuy chon
Hem < 3m     [ ] Co
Tang         [ 4 ] so tang nha

HIEN TRANG  — chon khong / nhe / nang
Ket cau
  1 Nut cheo goc cua          ( ) Khong  ( ) Nhe  (*) Nang
  2 Lun/nghieng               ( ) Khong  (*) Nhe  ( ) Nang
  3 San vong                  (*) Khong  ( ) Nhe  ( ) Nang
Tham  4–8 ...  (8 Mai dot hien vi nha pho)
Dien  9–12 ...
Nuoc  13–16 ...
Hoan thien 17–21 ...
Nha pho 22–23 ...
Phap ly — khong cong tien
  24 Coi noi/nang tang        ( ) Khong  (*) Nhe  ( ) Nang
  25 Nghi lo gioi             (*) Khong  ( ) Nhe  ( ) Nang

(CC1–CC5 an vi nha pho)

sticky: Con 4 muc — dien het moi xem uoc tinh
        [ Xem uoc tinh ]  disabled
```

| id | element | component (path) | props / variant | tokens | behaviour |
|----|---------|------------------|-----------------|--------|-----------|
| UI-20 | back to landing | native `<a>` | — | `--color-ink` | warn if dirty? keep work in memory; landing does not wipe until reload |
| UI-21 | page title h1 | native | — | `--type-title` | — |
| UI-22 | remaining count | live region | polite | `--type-small` | B-24 |
| UI-23 | loại nhà | `ChoiceRow` (`src/components/ChoiceRow.tsx`) | 2 radios | `--space-3` | B-07 B-10 B-11 D-18 |
| UI-24 | thành phố | native `<select>` | HN / HCM | — | B-07 B-08 B-09 |
| UI-25 | quận/huyện | native `<select>` | options from city | — | B-08 B-09 |
| UI-26 | diện tích | `Field` (`src/components/Field.tsx`) | inputmode decimal, suffix m² | — | B-12 |
| UI-27 | số WC | `Field` | inputmode numeric 1–6 | — | B-13 |
| UI-28 | năm xây | `Field` | optional, 1950–2026 | — | B-14 B-15 |
| UI-29 | hẻm &lt; 3m | native checkbox | hidden if chung cư | — | B-11 B-10 D-18 |
| UI-30 | tầng | `Field` | integer ≥1; label swaps | — | D-15 B-10 B-11 |
| UI-31 | group headings | native h2 | Kết cấu / Thấm / … | `--type-label` | B-18 |
| UI-32 | item row 1–25 | `SeverityRow` (`src/components/SeverityRow.tsx`) | 3 radios | `--space-2` | B-18 |
| UI-33 | item 8 mái dột | `SeverityRow` | hidden+na if chung cư | — | B-21 D-08 |
| UI-34 | items 22–23 | `SeverityRow` | hidden+na if chung cư | — | B-21 D-08 |
| UI-35 | items 24–25 | `SeverityRow` | note “không cộng tiền” | — | B-33 D-06 |
| UI-36 | CC1–CC5 | `SeverityRow` | shown iff chung cư | — | B-19 B-20 |
| UI-37 | photos | — | not rendered | — | B-23 |
| UI-38 | field error | `FieldError` (`src/components/FieldError.tsx`) | — | `--color-flag` | B-27 |
| UI-39 | form error summary | native list in live region | shown on blocked submit | `--color-flag` | B-24 B-27 |
| UI-40 | sticky bar | `CompleterBar` (`src/components/CompleterBar.tsx`) | — | `--color-paper`, `--color-rule` | B-24 |
| UI-41 | CTA xem ước tính | `InkButton` | primary; disabled only while submitting | `--color-ink` | B-25 B-24 |

**States**

| state | what changes | B- id |
|-------|--------------|-------|
| empty | all radios unchecked; selects “Chọn…”; remaining = all required | B-07 B-24 |
| filled | valid metadata + every visible item has mức; CTA enabled | B-25 |
| chung cư | hide UI-29, UI-33, UI-34; show UI-36; tầng label “tầng căn” | B-10 B-19 B-21 |
| nhà phố | show hẻm + 8 + 22–23; hide CC; tầng “số tầng nhà” | B-11 B-20 |
| city change | quận reset to placeholder | B-09 D-18 |
| invalid fields | errors on area/WC/year/floor; focus first error | B-12 B-13 B-14 B-27 |
| incomplete submit | UI-39 + UI-22; stay on S2; scroll to first unanswered | B-24 |
| loading | n/a: no server; CTA may show “Đang tính…” ≥300ms only if compute &gt;150ms | B-39 D-03 |
| error | inline field errors; values kept | B-27 |
| no permission | n/a | |
| many items | 25+5 rows, group headings sticky under masthead 0; no virtualize (under 50) | |
| photos | n/a not in ticket | B-23 |

**Interactions**

| trigger | result | validation / message key |
|---------|--------|--------------------------|
| blur area | if ≤0 or &gt;500, error; clear when valid | `meta.area.invalid` |
| blur WC | not integer 1–6 → error | `meta.wc.invalid` |
| blur year | empty OK; else 1950–2026 | `meta.year.invalid` |
| blur floor | not integer ≥1 → error | `meta.floor.invalid` |
| change loại nhà | reset hẻm, CC, N/A items; keep area/WC/year/visible severities | D-18 |
| change city | reset district | B-09 |
| UI-41 click while incomplete | prevent nav; announce remaining; focus first gap | `checklist.incomplete` |
| UI-41 click completer | disable button, compute, S3 | B-25 |
| Tab | visual order: meta → groups → sticky CTA | — |

District options (fake-complete enough, administrative labels):

- Hà Nội: Ba Đình, Hoàn Kiếm, Hai Bà Trưng, Đống Đa, Tây Hồ, Cầu Giấy, Thanh Xuân, Hoàng Mai, Long Biên, Hà Đông, Nam Từ Liêm, Bắc Từ Liêm, Thanh Trì, Gia Lâm.
- TP.HCM: Quận 1, Quận 3, Quận 5, Quận 7, Quận 10, Bình Thạnh, Phú Nhuận, Tân Bình, Tân Phú, Gò Vấp, Bình Tân, TP. Thủ Đức, Nhà Bè, Hóc Môn.

## S3 Kết quả — page (B-28–B-33, B-35, B-39, B-40, B-41, B-47, B-49, D-16, D-17)

Entry: completer submit; or valid share URL (B-41).

```text
Uoc tinh sua nha                    [Sua checklist]
================================================================
Uoc tinh thi truong / chao thau web 2026

82 – 156 trieu dong

Chung cu 72 m2, Cau Giay, Ha Noi · 2 WC · 2012
Nguon: https://example.invalid/bao-gia-cai-tao-hn-2026

[!] BAT BUOC KIEM DINH KET CAU
    #1 nut cheo nang, #3 (neu co). Khong bia so gia co.

[!] BAT DINH CAO
    Ty le khoang truoc kep > 2,5. So tren da kep. Nen kiem dinh.

[!] PHAP LY — KHONG CONG TIEN
    #24 coi noi nhe. Tu kiem ho so; khong phai bao gia.

[ Sao chep lien ket de gui ban ]

(neu clipboard fail)
Lien ket (chon va sao chep tay):
https://127.0.0.1:5173/?q=abc...

----------------------------------------------------------------
Day la uoc bang bang don gia da trich dan, khong phai bao gia
tho, khong thay kiem dinh ket cau hay tu van phap ly. Sai so
lon. Khong cam ket thi cong. Khong dung AI luc tinh.
```

| id | element | component (path) | props / variant | tokens | behaviour |
|----|---------|------------------|-----------------|--------|-----------|
| UI-50 | back/sửa | `InkButton` | ghost | `--color-ink` | B-47 |
| UI-51 | estimate label | native | — | `--type-label` | B-28 |
| UI-52 | range figure | `EstimateRange` (`src/components/EstimateRange.tsx`) | tabular nums | `--type-display`, `--font-num` | B-29 B-30 |
| UI-53 | meta summary | native | — | `--type-small`, `--color-muted` | — |
| UI-54 | nguồn URL | `SourceCite` (`src/components/SourceCite.tsx`) | `<a rel=noopener>` | `--color-ink` | B-28 |
| UI-55 | structural flag | `FlagNotice` | tone=flag, always with heading text | `--color-flag` | B-32 |
| UI-56 | uncertainty flag | `FlagNotice` | tone=flag | — | B-31 D-16 |
| UI-57 | legal flag + CTA copy | `FlagNotice` | tone=flag; body = copy on-page, no partner link | — | B-33 D-17 |
| UI-58 | copy link | `InkButton` | secondary | — | B-40 |
| UI-59 | copied live | `aria-live` polite | — | — | B-40 |
| UI-60 | manual URL | `<input readonly>` | shown on clipboard fail | `--color-rule` | B-49 |
| UI-61 | disclaimer | `PageFooter` | full | `--type-small` | B-35 B-39 |
| UI-62 | legal money | — | never show đồng for #24–25 | — | D-06 |

**States**

| state | what changes | B- id |
|-------|--------------|-------|
| filled | range + meta + nguồn; flags only if rules fire | B-28 |
| empty | n/a: cannot reach without completer (blocked on S2) | D-09 |
| loading | n/a unless compute &gt;150ms; then skeleton matching range block ≥300ms | |
| error | n/a engine always returns a range for completer | |
| no permission | n/a | |
| flags none | hide UI-55/56/57 | |
| flags all | all three notices stacked, text+rule not color alone | B-31 B-32 B-33 |
| share ok | UI-59 “Đã sao chép liên kết.” | B-40 |
| share fail | UI-60 visible, select URL | B-49 |
| restore | valid q → this filled state | B-41 |
| long numbers | tabular, may wrap “triệu đồng” under range on 320 | |

**Interactions**

| trigger | result | validation / message key |
|---------|--------|--------------------------|
| UI-50 | S2 with same answers; recompute on next completer | — |
| UI-58 | `navigator.clipboard.writeText` share URL (answers only) | `share.copied` |
| clipboard throw | show UI-60, focus + select | `share.copyFail` |
| UI-54 | open citation in new tab | — |
| Esc | none (no overlay) | — |

## Copy

Keys for `src/copy/vi.ts`. Locale: vi only.

| key | vi | where |
|-----|----|-------|
| skip | Bỏ qua nội dung | S1 UI-01 |
| brand | Ước tính sửa nhà | masthead |
| brand.place | Hà Nội / TP.HCM · 2026 | masthead |
| landing.headline | Biết khoảng chi phí sửa căn đang xem, trước đặt cọc. | S1 |
| landing.subhead | Checklist → ước hạng mục Hà Nội và TP.HCM. | S1 |
| landing.trust | Không báo giá thợ. Không thay kiểm định. Không thu email hay số điện thoại. | S1 |
| landing.cta | Bắt đầu checklist miễn phí | S1 |
| landing.sample | Ví dụ (số giả): 72 m² Cầu Giấy — ước 82–156 triệu đồng. Cờ đỏ nếu nứt/lún nặng. | S1 |
| landing.footer | Tham khảo thị trường 2026. Sai số lớn. Không cam kết thi công. Không thu địa chỉ căn, CCCD, ảnh nhà. | S1 |
| share.linkBroken | Không mở được liên kết chia sẻ. Bắt đầu checklist mới, hoặc nhờ người gửi link lại. | S1 |
| checklist.title | Checklist căn đang xem | S2 |
| checklist.back | Về trang đầu | S2 |
| checklist.remaining | Còn {n} mục bắt buộc | S2 |
| checklist.remainingZero | Đã đủ mục — có thể xem ước tính | S2 |
| meta.section | Căn | S2 |
| meta.houseType | Loại nhà | S2 |
| meta.houseType.apartment | Chung cư | S2 |
| meta.houseType.townhouse | Nhà phố / nhà cũ | S2 |
| meta.city | Thành phố | S2 |
| meta.city.hn | Hà Nội | S2 |
| meta.city.hcm | TP.HCM | S2 |
| meta.district | Quận / huyện | S2 |
| meta.district.placeholder | Chọn quận / huyện | S2 |
| meta.area | Diện tích sàn | S2 |
| meta.area.suffix | m² | S2 |
| meta.wc | Số WC | S2 |
| meta.year | Năm xây (ước) | S2 |
| meta.year.optional | tùy chọn | S2 |
| meta.alley | Hẻm hẹp hơn 3 m | S2 |
| meta.alley.yes | Có | S2 |
| meta.floor.apartment | Tầng căn (không thang máy thì ghi tầng căn) | S2 |
| meta.floor.townhouse | Số tầng nhà | S2 |
| meta.area.invalid | Nhập diện tích lớn hơn 0 và không quá 500 m². | S2 |
| meta.wc.invalid | Số WC từ 1 đến 6. | S2 |
| meta.year.invalid | Để trống, hoặc nhập năm từ 1950 đến 2026. | S2 |
| meta.floor.invalid | Nhập số nguyên từ 1 trở lên. | S2 |
| meta.required | Chọn {field}. | S2 |
| items.section | Hiện trạng | S2 |
| items.hint | Chọn không / nhẹ / nặng cho từng mục. | S2 |
| group.structure | Kết cấu | S2 |
| group.leak | Thấm | S2 |
| group.electric | Điện | S2 |
| group.water | Nước | S2 |
| group.finish | Hoàn thiện | S2 |
| group.alley | Nhà phố | S2 |
| group.legal | Pháp lý — không cộng tiền | S2 |
| group.cc | Chung cư | S2 |
| item.1 | Nứt chéo góc cửa | S2 |
| item.2 | Lún / nghiêng | S2 |
| item.3 | Sàn võng | S2 |
| item.4 | Thấm WC xuống dưới | S2 |
| item.5 | Thấm ban công / sân thượng | S2 |
| item.6 | Trần loang | S2 |
| item.7 | Chân tường ẩm | S2 |
| item.8 | Mái dột | S2 |
| item.9 | Tủ / aptomat cũ | S2 |
| item.10 | Dây nổi | S2 |
| item.11 | Aptomat nhảy tải | S2 |
| item.12 | Hơn 15 năm chưa đi lại dây | S2 |
| item.13 | Áp nước yếu | S2 |
| item.14 | Thoát chậm | S2 |
| item.15 | Ống rò | S2 |
| item.16 | Bình nóng lạnh cũ | S2 |
| item.17 | Sơn bong | S2 |
| item.18 | Trần ố / võng | S2 |
| item.19 | Gạch bong | S2 |
| item.20 | Cửa mối / mọt | S2 |
| item.21 | WC hỏng | S2 |
| item.22 | Ngập hẻm | S2 |
| item.23 | Nền thấp hơn hẻm | S2 |
| item.24 | Cơi nới / nâng tầng | S2 |
| item.25 | Nghi lộ giới | S2 |
| item.cc1 | PCCC trong căn | S2 |
| item.cc2 | Thang máy / hành lang | S2 |
| item.cc3 | Phí quản lý | S2 |
| item.cc4 | Quỹ bảo trì 2% | S2 |
| item.cc5 | Thấm WC / ban công | S2 |
| severity.none | Không | S2 |
| severity.light | Nhẹ | S2 |
| severity.heavy | Nặng | S2 |
| legal.note | Mục này không ra tiền; chỉ để nhắc kiểm hồ sơ. | S2 |
| checklist.incomplete | Còn {n} mục chưa chọn. Điền hết mới xem ước tính. | S2 |
| checklist.cta | Xem ước tính | S2 |
| checklist.ctaBlocked | Điền hết mới xem ước tính | S2 |
| result.label | Ước tính thị trường / chào thầu web 2026 | S3 B-28 |
| result.unit | triệu đồng | S3 |
| result.edit | Sửa checklist | S3 |
| result.source | Nguồn | S3 |
| flag.structure.title | Bắt buộc kiểm định kết cấu | S3 |
| flag.structure.body | Có hạng mục kết cấu mức nặng (#1–#3). Khoảng trên không gồm số gia cố bịa. Thuê kiểm định trước đặt cọc. | S3 |
| flag.uncertain.title | Bất định cao | S3 |
| flag.uncertain.body | Tỉ lệ khoảng trước khi kẹp lớn hơn 2,5. Số đang hiện đã kẹp. Nên kiểm định thay vì tin khoảng hẹp. | S3 |
| flag.legal.title | Kiểm tra pháp lý — không cộng tiền | S3 |
| flag.legal.body | Có cơi nới/nâng tầng hoặc nghi lộ giới. Tự kiểm hồ sơ (sổ, hiện trạng, lộ giới). Trang này không bán dịch vụ pháp lý. | S3 |
| share.copy | Sao chép liên kết để gửi bạn | S3 |
| share.copied | Đã sao chép liên kết. Không chứa tên, SĐT, địa chỉ căn. | S3 |
| share.copyFail | Không sao chép được. Chọn liên kết dưới và sao chép tay. | S3 |
| share.urlLabel | Liên kết | S3 |
| result.disclaimer | Đây là ước bằng bảng đơn giá đã trích dẫn, không phải báo giá thợ, không thay kiểm định kết cấu hay tư vấn pháp lý. Sai số lớn. Không cam kết thi công. Không dùng AI lúc tính. | S3 B-35 B-39 |
| city.placeholder | Chọn thành phố | S2 |

## Direction

Greenfield. Tokens to land in `apps/uoc-tinh-sua-nha/src/styles/tokens.css` (file not in repo yet). Named by role.

**Ground.** FTHB cầm điện thoại trước căn HN/HCM, cần khoảng tiền + cờ đỏ đáng tin. Trang như tờ kiểm kê in, không như SaaS.

**Palette (contrast vs `--color-paper`)**

| token | value | role | pair |
|-------|-------|------|------|
| `--color-paper` | `#F3F1EB` | page bg, rag paper (cool, not cream-terracotta) | — |
| `--color-surface` | `#FFFdf8` | form fields | ink 12:1+ |
| `--color-ink` | `#1C1914` | text, primary fill | paper ≥12:1 |
| `--color-muted` | `#5C574C` | secondary text | paper ≥7:1 |
| `--color-rule` | `#C9C2B4` | hairlines, input border | UI 3:1 vs paper |
| `--color-flag` | `#8A1F16` | red flags and field errors only | paper ≥7:1; never as sole meaning |
| `--color-flag-wash` | `#F4E6E2` | flag background | ink text on wash ≥10:1 |
| `--color-focus` | `#1C1914` | 3px focus ring offset paper | — |

No second accent. No success green. Links = ink + underline.

**Type.** System only (no webfont). Display/titles: `Palatino, "Palatino Linotype", "Iowan Old Style", Georgia, serif`. Body/UI: `ui-sans-serif, system-ui, "Segoe UI", sans-serif`. Numerals: `ui-monospace, "Cascadia Code", "Source Code Pro", monospace` with `font-variant-numeric: tabular-nums`.

Scale (1.25): `--type-small` 14/20, `--type-body` 16/26, `--type-title` 22/28 (serif 600), `--type-display` 32/38 (serif 600) — 28/34 on 375. Max 3 sizes per section.

**Spacing / radius / shadow.** `--space-1` 4px … `--space-8` 32px, `--space-10` 40px, `--space-12` 48px. `--radius-s` 2px (fields), `--radius-m` 4px (buttons). **No drop shadow.** Paper = flat ink.

**Layout.** One column, `--measure` 40rem (640px content), page max `--page-max` 45rem (720px), side `--space-6`. Axis: left. Breakpoints product: 375 / 768; 1280 still centered 720.

**Memorable.** Double hairline masthead like a small gazette + flag blocks with a 4px left ink-red rule. Everything else quiet.

**Motion tokens**

| token | value |
|-------|-------|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` |
| `--duration-press` | 120ms |
| `--duration-ui` | 180ms |
| `--duration-layout` | 280ms |

Press: `transform: scale(0.97)` on `:active`. Flag enter: opacity only. `prefers-reduced-motion`: opacity 120ms, no scale.

**Cut pass.** Removed step numbers 01–03, icon tiles, third “info” blue, card shadows, pill severity.

## New components

App-local (no design system). Live under `apps/uoc-tinh-sua-nha/src/components/`.

| name | why | where |
|------|-----|-------|
| `Masthead` | gazette header; no DS | every page |
| `Hairline` | double/single print rule | S1–S3 |
| `InkButton` | filled/ghost/secondary ink; not generic SaaS primary | CTAs |
| `Field` + `FieldError` | label-above print fields | S2 |
| `ChoiceRow` | two-option radios for loại nhà | S2 |
| `SeverityRow` | one item × không/nhẹ/nặng; legal note slot | S2 |
| `CompleterBar` | remaining count + CTA | S2 |
| `EstimateRange` | P25–P75 + unit, tabular | S3 |
| `SourceCite` | “Nguồn” + URL | S3 |
| `FlagNotice` | stamp-like red flag (text + left rule) | S1 error, S3 flags |
| `PageFooter` | disclaimer | S1 short, S3 full |
| `PageFrame` | skip link, 720 measure, paper bg | shell |

## Accessibility

- One `h1` per screen; skip link; `main` landmark.
- Every input has `<label for>`; radios named per item (`severity-1`…).
- Focus-visible 3px ink ring; sticky bar does not cover focused row (scroll-margin `--space-12`).
- Remaining count and share/copy and errors in `aria-live="polite"`.
- Flags: heading text + body, not colour alone; error colour paired with text.
- Hit targets ≥44px on touch for radios, CTA, selects.
- Inputs 16px to avoid iOS zoom.
- Share URL is answers only; fake data in prototype.
- `prefers-reduced-motion` respected.

## Gaps

none — behaviours placed; house-type layout and one-page checklist locked in Plan.

## Self-audit notes

| P | where | finding | fixed / accepted why |
|---|-------|---------|----------------------|
| P0 | S2 radios | 44px targets | fixed in prototype |
| P0 | flags | colour-only | fixed: title + left rule |
| P1 | S1 error | B-48 missing | added UI-11 |
| P1 | S3 clipboard | B-49 missing | added UI-60 |
| P1 | tokens | hex in product later | Direction names tokens; prototype CSS vars comment source |
| P2 | S2 | long form fatigue | accepted: one page is the job; groups + remaining count |
| P2 | S3 | two actions (edit + copy) | copy secondary, range is primary |
| P3 | S3 | range may wrap on 320 | accepted wrap unit under number |

## Feedback log

- 2026-12-10 — user delegated complete-the-app; direction: calm, print-like, paper/ink, one flag accent, vi, mobile-first ~720px. Header set `approved: delegated`.
