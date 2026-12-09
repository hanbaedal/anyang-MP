import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  getHomeIntroSlidesSettingsForWrite,
  HOME_INTRO_SLIDES_MAX,
  isPersistableHomeIntroSlideSrc,
  normalizeHomeHeroTextScale,
  normalizeHomeIntroHeroCopy,
  saveHomeIntroSlidesSettings,
  type HomeIntroSlide,
} from "@/lib/home-intro-slides";
import { normalizeHomeHeroTextColor, normalizeHomeHeroTextFont } from "@/lib/home-hero-text-style";
import { normalizeSiteSocialLinks } from "@/lib/site-social";
import { requireStaffApi } from "@/lib/manage-guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET() {
  const guard = await requireStaffApi();
  if (guard.error) return guard.error;
  try {
    const settings = await getHomeIntroSlidesSettingsForWrite();
    return NextResponse.json({ ok: true, settings });
  } catch (error) {
    console.error("[home-slides] get failed", error);
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "설정을 불러오지 못했습니다." },
      { status: 503 },
    );
  }
}

/** 전용 업로드 폐지 — 갤러리에서 고른 뒤 PUT으로 저장 */
export async function POST() {
  const guard = await requireStaffApi();
  if (guard.error) return guard.error;
  return NextResponse.json(
    {
      ok: false,
      error: "메인 이미지는 갤러리에서 고릅니다. 새 사진은 갤러리 관리에서 올려 주세요.",
    },
    { status: 405 },
  );
}

/** JSON: 갤러리에서 고른 슬라이드 목록 저장(클릭 순 = sort) */
export async function PUT(request: Request) {
  const guard = await requireStaffApi();
  if (guard.error) return guard.error;

  let body: {
    slides?: unknown;
    heroCopy?: unknown;
    heroTextScale?: unknown;
    heroTextFont?: unknown;
    heroTextColor?: unknown;
    socialLinks?: unknown;
  };
  try {
    body = (await request.json()) as { slides?: unknown; heroCopy?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: "요청 본문이 올바르지 않습니다." }, { status: 400 });
  }

  if (!Array.isArray(body.slides)) {
    return NextResponse.json({ ok: false, error: "slides 배열이 필요합니다." }, { status: 400 });
  }

  let current;
  try {
    current = await getHomeIntroSlidesSettingsForWrite();
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "설정을 읽지 못했습니다." },
      { status: 503 },
    );
  }

  const nextSlides: HomeIntroSlide[] = [];
  const seenSrc = new Set<string>();
  let droppedByAllowlist = 0;

  for (const raw of body.slides) {
    if (!raw || typeof raw !== "object") continue;
    const row = raw as Record<string, unknown>;
    const src = String(row.src ?? "").trim();
    // AMP-157: normalizeSlide와 동일 allowlist (/uploads|/api/uploads|/images)
    if (!isPersistableHomeIntroSlideSrc(src)) {
      droppedByAllowlist += 1;
      continue;
    }
    if (seenSrc.has(src)) continue;
    if (nextSlides.length >= HOME_INTRO_SLIDES_MAX) break;
    seenSrc.add(src);
    nextSlides.push({
      id: String(row.id || randomUUID()),
      src,
      alt: String(row.alt ?? "").trim().slice(0, 80) || `메인 전경 ${nextSlides.length + 1}`,
      sort: nextSlides.length,
      createdAt: String(row.createdAt ?? new Date().toISOString()),
    });
  }

  try {
    // 갤러리 공유 자산 — 선택 해제 시 파일을 지우지 않음
    const heroCopy =
      body.heroCopy !== undefined ? normalizeHomeIntroHeroCopy(body.heroCopy) : current.heroCopy;
    const heroTextScale =
      body.heroTextScale !== undefined
        ? normalizeHomeHeroTextScale(body.heroTextScale)
        : current.heroTextScale ?? normalizeHomeHeroTextScale(undefined);
    const heroTextFont =
      body.heroTextFont !== undefined
        ? normalizeHomeHeroTextFont(body.heroTextFont)
        : current.heroTextFont ?? normalizeHomeHeroTextFont(undefined);
    const heroTextColor =
      body.heroTextColor !== undefined
        ? normalizeHomeHeroTextColor(body.heroTextColor)
        : current.heroTextColor ?? normalizeHomeHeroTextColor(undefined);
    const socialLinks =
      body.socialLinks !== undefined ? normalizeSiteSocialLinks(body.socialLinks) : current.socialLinks;
    const settings = await saveHomeIntroSlidesSettings({
      slides: nextSlides,
      heroCopy,
      heroTextScale,
      heroTextFont,
      heroTextColor,
      socialLinks,
      updatedAt: new Date().toISOString(),
    });
    // AMP-157: 공개 홈·CMS 미리보기 iframe이 최신 슬라이드를 읽도록
    revalidatePath("/", "layout");
    revalidatePath("/", "page");
    const warning =
      droppedByAllowlist > 0
        ? `허용되지 않은 경로의 슬라이드 ${droppedByAllowlist}장은 저장에서 제외했습니다. (/uploads·/api/uploads·/images만 가능)`
        : undefined;
    return NextResponse.json({
      ok: true,
      settings,
      ...(warning
        ? { warning, droppedCount: droppedByAllowlist }
        : {}),
    });
  } catch (error) {
    console.error("[home-slides] put failed", error);
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "저장에 실패했습니다." },
      { status: 500 },
    );
  }
}
