export type HouseType = "apartment" | "townhouse";
export type City = "hn" | "hcm";
export type Severity = "none" | "light" | "heavy" | "na";
export type QtyKind = "area" | "wc" | "none";
export type ItemGroup =
  | "structure"
  | "leak"
  | "electric"
  | "water"
  | "finish"
  | "alley"
  | "legal"
  | "cc";

export type ItemId =
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "10"
  | "11"
  | "12"
  | "13"
  | "14"
  | "15"
  | "16"
  | "17"
  | "18"
  | "19"
  | "20"
  | "21"
  | "22"
  | "23"
  | "24"
  | "25"
  | "cc1"
  | "cc2"
  | "cc3"
  | "cc4"
  | "cc5";

export type District = { id: string; label: string };

export const DISTRICTS: Record<City, District[]> = {
  hn: [
    { id: "ba-dinh", label: "Ba Đình" },
    { id: "hoan-kiem", label: "Hoàn Kiếm" },
    { id: "hai-ba-trung", label: "Hai Bà Trưng" },
    { id: "dong-da", label: "Đống Đa" },
    { id: "tay-ho", label: "Tây Hồ" },
    { id: "cau-giay", label: "Cầu Giấy" },
    { id: "thanh-xuan", label: "Thanh Xuân" },
    { id: "hoang-mai", label: "Hoàng Mai" },
    { id: "long-bien", label: "Long Biên" },
    { id: "ha-dong", label: "Hà Đông" },
    { id: "nam-tu-liem", label: "Nam Từ Liêm" },
    { id: "bac-tu-liem", label: "Bắc Từ Liêm" },
    { id: "thanh-tri", label: "Thanh Trì" },
    { id: "gia-lam", label: "Gia Lâm" },
  ],
  hcm: [
    { id: "q1", label: "Quận 1" },
    { id: "q3", label: "Quận 3" },
    { id: "q5", label: "Quận 5" },
    { id: "q7", label: "Quận 7" },
    { id: "q10", label: "Quận 10" },
    { id: "binh-thanh", label: "Bình Thạnh" },
    { id: "phu-nhuan", label: "Phú Nhuận" },
    { id: "tan-binh", label: "Tân Bình" },
    { id: "tan-phu", label: "Tân Phú" },
    { id: "go-vap", label: "Gò Vấp" },
    { id: "binh-tan", label: "Bình Tân" },
    { id: "thu-duc", label: "TP. Thủ Đức" },
    { id: "nha-be", label: "Nhà Bè" },
    { id: "hoc-mon", label: "Hóc Môn" },
  ],
};

export const CITATION = {
  hn: "https://www.xaydunghaiphat.com/bao-gia-sua-chua-nha-tron-goi-bang-gia-cai-tao-nha-moi-nhat-ha-noi-ne4805.html",
  hcm: "https://ngoinhahoanhao.vn/bao-gia-cai-tao-nha-pho-cu-tphcm/",
} as const;

export const SEVERITY_FACTOR: Record<Exclude<Severity, "na">, number> = {
  none: 0,
  light: 0.4,
  heavy: 1,
};

export const WC_M2 = 4;

export type CityRate = { p25: number; p75: number };

export type CatalogItem = {
  id: ItemId;
  group: ItemGroup;
  qty: QtyKind;
  money: boolean;
  hideIfApartment?: boolean;
  apartmentOnly?: boolean;
  rates: Record<City, CityRate>;
};

const hnCrack: CityRate = { p25: 350_000, p75: 450_000 };
const hcmCrack: CityRate = { p25: 280_000, p75: 450_000 };
const hnWcLeak: CityRate = { p25: 450_000, p75: 650_000 };
const hcmWcLeak: CityRate = { p25: 280_000, p75: 450_000 };
const hnWallLeak: CityRate = { p25: 120_000, p75: 180_000 };
const hcmWallLeak: CityRate = { p25: 180_000, p75: 320_000 };
const hnElec: CityRate = { p25: 120_000, p75: 220_000 };
const hcmElec: CityRate = { p25: 160_000, p75: 240_000 };
const hnWater: CityRate = { p25: 80_000, p75: 160_000 };
const hcmWater: CityRate = { p25: 160_000, p75: 240_000 };
const hnPaint: CityRate = { p25: 70_000, p75: 130_000 };
const hcmPaint: CityRate = { p25: 75_000, p75: 115_000 };
const hnCeil: CityRate = { p25: 150_000, p75: 230_000 };
const hcmCeil: CityRate = { p25: 175_000, p75: 230_000 };
const hnTile: CityRate = { p25: 100_000, p75: 180_000 };
const hcmTile: CityRate = { p25: 220_000, p75: 320_000 };
const hnDoor: CityRate = { p25: 80_000, p75: 140_000 };
const hcmDoor: CityRate = { p25: 90_000, p75: 160_000 };
const hnPccc: CityRate = { p25: 40_000, p75: 90_000 };
const hcmPccc: CityRate = { p25: 45_000, p75: 95_000 };
const zero: CityRate = { p25: 0, p75: 0 };

export const ITEMS: CatalogItem[] = [
  { id: "1", group: "structure", qty: "area", money: true, rates: { hn: hnCrack, hcm: hcmCrack } },
  { id: "2", group: "structure", qty: "area", money: true, rates: { hn: hnCrack, hcm: hcmCrack } },
  { id: "3", group: "structure", qty: "area", money: true, rates: { hn: hnCrack, hcm: hcmCrack } },
  { id: "4", group: "leak", qty: "wc", money: true, rates: { hn: hnWcLeak, hcm: hcmWcLeak } },
  { id: "5", group: "leak", qty: "area", money: true, rates: { hn: hnWcLeak, hcm: hcmWcLeak } },
  { id: "6", group: "leak", qty: "area", money: true, rates: { hn: hnWallLeak, hcm: hcmWallLeak } },
  { id: "7", group: "leak", qty: "area", money: true, rates: { hn: hnWallLeak, hcm: hcmWallLeak } },
  { id: "8", group: "leak", qty: "area", money: true, hideIfApartment: true, rates: { hn: hnWcLeak, hcm: hcmWcLeak } },
  { id: "9", group: "electric", qty: "area", money: true, rates: { hn: hnElec, hcm: hcmElec } },
  { id: "10", group: "electric", qty: "area", money: true, rates: { hn: hnElec, hcm: hcmElec } },
  { id: "11", group: "electric", qty: "area", money: true, rates: { hn: hnElec, hcm: hcmElec } },
  { id: "12", group: "electric", qty: "area", money: true, rates: { hn: hnElec, hcm: hcmElec } },
  { id: "13", group: "water", qty: "wc", money: true, rates: { hn: hnWater, hcm: hcmWater } },
  { id: "14", group: "water", qty: "wc", money: true, rates: { hn: hnWater, hcm: hcmWater } },
  { id: "15", group: "water", qty: "wc", money: true, rates: { hn: hnWater, hcm: hcmWater } },
  { id: "16", group: "water", qty: "wc", money: true, rates: { hn: hnWater, hcm: hcmWater } },
  { id: "17", group: "finish", qty: "area", money: true, rates: { hn: hnPaint, hcm: hcmPaint } },
  { id: "18", group: "finish", qty: "area", money: true, rates: { hn: hnCeil, hcm: hcmCeil } },
  { id: "19", group: "finish", qty: "area", money: true, rates: { hn: hnTile, hcm: hcmTile } },
  { id: "20", group: "finish", qty: "area", money: true, rates: { hn: hnDoor, hcm: hcmDoor } },
  { id: "21", group: "finish", qty: "wc", money: true, rates: { hn: hnTile, hcm: hcmTile } },
  { id: "22", group: "alley", qty: "area", money: true, hideIfApartment: true, rates: { hn: hnWallLeak, hcm: hcmWallLeak } },
  { id: "23", group: "alley", qty: "area", money: true, hideIfApartment: true, rates: { hn: hnWallLeak, hcm: hcmWallLeak } },
  { id: "24", group: "legal", qty: "none", money: false, rates: { hn: zero, hcm: zero } },
  { id: "25", group: "legal", qty: "none", money: false, rates: { hn: zero, hcm: zero } },
  { id: "cc1", group: "cc", qty: "area", money: true, apartmentOnly: true, rates: { hn: hnPccc, hcm: hcmPccc } },
  { id: "cc2", group: "cc", qty: "none", money: false, apartmentOnly: true, rates: { hn: zero, hcm: zero } },
  { id: "cc3", group: "cc", qty: "none", money: false, apartmentOnly: true, rates: { hn: zero, hcm: zero } },
  { id: "cc4", group: "cc", qty: "none", money: false, apartmentOnly: true, rates: { hn: zero, hcm: zero } },
  { id: "cc5", group: "cc", qty: "wc", money: true, apartmentOnly: true, rates: { hn: hnWcLeak, hcm: hcmWcLeak } },
];

export const GROUP_ORDER: ItemGroup[] = [
  "structure",
  "leak",
  "electric",
  "water",
  "finish",
  "alley",
  "legal",
  "cc",
];
