import { CMS_SLUGS } from "./cms-types";

export const MANAGE_HOME = "/manage";
/** AMP-168: Solapi MMS DM 관리 */
export const DM_HOME = "/manage/dm";

export type ManageNavItem = { href: string; i18n: string };

export function manageCmsHref(slug?: string | null) {
  const s = slug?.trim();
  return s ? `/manage/cms?slug=${encodeURIComponent(s)}` : "/manage/cms";
}

function cmsPage(slug: (typeof CMS_SLUGS)[number]["slug"]): ManageNavItem {
  const item = CMS_SLUGS.find((row) => row.slug === slug)!;
  return { href: manageCmsHref(item.slug), i18n: item.i18n };
}

/**
 * 홈페이지 관리 서브메뉴 (AMP-72).
 * 순서 = 공개 GNB: 메인 전용 → 공원소개 → 분양안내 → 갤러리 → 이용안내 → 공지사항.
 * 숨김: 리모델링 · 분양가·잔여 · 문의.
 */
export function manageNavItems(): ManageNavItem[] {
  return [
    // 메인 전용 (공개 GNB에는 없음)
    { href: "/manage/cms", i18n: "manage.homeCms" },
    { href: "/manage/home-hero", i18n: "manage.homeHero" },
    { href: "/manage/announcements", i18n: "manage.announcements" },
    // 공원소개: 인사말 → 공원 특징 → 오시는 길
    cmsPage("greeting"),
    cmsPage("features"),
    cmsPage("directions"),
    // 분양안내: 평장묘 → 매장묘 → 봉안묘
    cmsPage("lawn"),
    cmsPage("burial"),
    cmsPage("columbarium"),
    // 갤러리
    { href: "/manage/gallery", i18n: "manage.galleryAdmin" },
    // 이용안내: 분양 절차 → 관리비 → 이용안내 → 안치절차
    cmsPage("procedure"),
    cmsPage("fees"),
    { href: "/manage/cms?slug=services", i18n: "manage.servicesPage" },
    cmsPage("funeral"),
    // 공지사항 (최상위)
    { href: "/manage/notices", i18n: "manage.noticesPage" },
  ];
}
