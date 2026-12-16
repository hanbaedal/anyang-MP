export const CMS_SLUGS = [
  { slug: "greeting", label: "인사말", i18n: "nav.greeting" },
  { slug: "features", label: "공원 특징", i18n: "nav.features" },
  { slug: "directions", label: "오시는 길", i18n: "nav.directions" },
  { slug: "burial", label: "매장묘", i18n: "nav.burial" },
  { slug: "lawn", label: "평장묘", i18n: "nav.lawn" },
  { slug: "columbarium", label: "봉안묘", i18n: "nav.columbarium" },
  { slug: "remodeling", label: "리모델링", i18n: "nav.remodel" },
  { slug: "prices", label: "분양가·잔여", i18n: "nav.prices" },
  { slug: "procedure", label: "분양 절차", i18n: "nav.procedure" },
  { slug: "fees", label: "관리비", i18n: "nav.fees" },
  { slug: "services", label: "이용안내", i18n: "nav.services" },
  { slug: "funeral", label: "안치절차", i18n: "nav.funeral" },
] as const;

export type CmsSlug = (typeof CMS_SLUGS)[number]["slug"];

export type CmsItem = {
  id: string;
  title: string;
  text?: string;
  image?: string;
  /** 갤러리 사진 id (공원 특징 등 링크로 연결할 때) */
  galleryId?: string;
  won?: string;
  remaining?: string;
  /** 안치절차 단계 카드 그라데이션 (#rrggbb). 둘 다 있을 때만 적용, 없으면 기본 파스텔. */
  bgFrom?: string;
  bgTo?: string;
  /** CSS linear-gradient 방향 (to right / to bottom / to bottom right / to top right) */
  bgDir?: string;
};

export type CmsLocaleFields = {
  title: string;
  lead: string;
  body: string;
  items: CmsItem[];
};

/** 안치절차 — 매장시/화장시 서류 안내 문구(한국어 CMS). 비어 있으면 i18n 기본값. */
export type FuneralDocsKoField =
  | "burialTitle"
  | "cremationTitle"
  | "hint"
  | "death"
  | "family"
  | "idLine"
  | "idCopyLine"
  | "police"
  | "cremation";

/** 문구(ko) + 박스별 배경색(#rrggbb, 로케일 무관). 비어 있으면 기본 파스텔. */
export type FuneralDocsKo = Partial<Record<FuneralDocsKoField, string>> & {
  burialBgColor?: string;
  cremationBgColor?: string;
};

export type CmsPage = {
  slug: CmsSlug;
  title: string;
  lead: string;
  body: string;
  items: CmsItem[];
  updatedAt: string;
  /** 소메뉴 상단 배너 배경. 미등록 시 공통 기본 이미지. */
  heroImage?: string;
  /** 인사말 본문 좌측 이미지. 미등록 시 공개에서 숨김. */
  bodyImage?: string;
  /** 슬롯 키(page.{slug}.title 등)별 글꼴·크기·색 (한국어 공개용) */
  textStyles?: import("./page-cms-text-style").PageCmsTextStyles;
  /** 안치절차 하단 매장시·화장시 서류 카드 문구 (ko). */
  funeralDocs?: FuneralDocsKo;
  /** 손님용 영어·중국어 본문. 한글은 위 필드. */
  i18n?: Partial<Record<"en" | "zh", CmsLocaleFields>>;
};

export function isCmsSlug(value: string): value is CmsSlug {
  return CMS_SLUGS.some((item) => item.slug === value);
}

/** 제목·설명 항목만 (사진·분양가 없음). */
export const CMS_TEXT_ITEM_SLUGS: CmsSlug[] = [];
/** 항목마다 갤러리 사진만 연결 (새 업로드 없음). 특징·절차·오시는길·관리비·이용안내·안치절차 */
export const CMS_GALLERY_LINK_ITEM_SLUGS: CmsSlug[] = [
  "features",
  "procedure",
  "directions",
  "fees",
  "services",
  "funeral",
];
