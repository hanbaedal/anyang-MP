export type Role = "supervisor" | "admin" | "ceo";

export type SessionUser = {
  id: string;
  username: string;
  name: string;
  role: Role;
  phone?: string;
  email?: string;
  title?: string;
};

export function isStaffRole(role: Role | string | undefined | null): role is Role {
  return role === "supervisor" || role === "admin" || role === "ceo";
}

export function isCmsStaff(role: Role | string | undefined | null): role is "supervisor" | "admin" | "ceo" {
  return role === "supervisor" || role === "admin" || role === "ceo";
}

export function isCeo(role: Role | string | undefined | null): role is "ceo" {
  return role === "ceo";
}

export function isStatusStaff(role: Role | string | undefined | null): role is "supervisor" | "ceo" {
  return role === "supervisor" || role === "ceo";
}

/**
 * AMP-147/168 역할 메뉴 매트릭스 (게스트 홈 레이아웃과 무관 — GNB만)
 * - guest: 공개 홈 메뉴만
 * - admin: 공개 + 홈페이지관리(CMS) — DM/업무/경영/슈퍼바이저 없음
 * - ceo: 공개 + CMS + DM + 업무 + 경영관리
 * - supervisor: 위 + 슈퍼바이저
 * 사이트맵 유틸 링크는 헤더 우측 유지
 */

/** 홈페이지 관리 GNB — admin·ceo·supervisor */
export function canAccessHomepageManage(role?: Role | string | null) {
  return isCmsStaff(role);
}

/** DM관리(Solapi MMS) GNB·페이지·API — ceo·supervisor만 (admin 제외) */
export function canAccessDmManage(role?: Role | string | null) {
  return isStatusStaff(role);
}

/**
 * 업무(계약수납·거래처품목·주문재고) GNB.
 * AMP-168: admin 제외 — ceo·supervisor만
 */
export function canAccessWorkProgram(role?: Role | string | null, _username?: string | null) {
  return role === "ceo" || role === "supervisor";
}

/** 경영관리 GNB — ceo·supervisor */
export function canAccessExecOverview(role?: Role | string | null) {
  return isStatusStaff(role);
}

/** 슈퍼바이저 전용 GNB */
export function canAccessSupervisorNav(role?: Role | string | null) {
  return role === "supervisor";
}

export function afterLoginPath(_user?: SessionUser) {
  return "/sitemap";
}
