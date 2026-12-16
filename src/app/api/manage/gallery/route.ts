import { NextResponse } from "next/server";
import { addGalleryPhoto, deleteGalleryPhoto, GALLERY_TAGS, listGallery, updateGalleryPhoto } from "@/lib/gallery";
import type { GalleryTag } from "@/lib/content";
import { requireStaffApi } from "@/lib/manage-guard";
import { saveManageUpload } from "@/lib/manage-image-upload";

export async function GET() {
  const guard = await requireStaffApi();
  if (guard.error) return guard.error;
  return NextResponse.json({ ok: true, items: await listGallery() });
}

function parseTags(raw: unknown): GalleryTag[] {
  const list = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(",") : [];
  const valid = list.filter((tag): tag is GalleryTag => GALLERY_TAGS.includes(tag as GalleryTag));
  return GALLERY_TAGS.filter((tag) => valid.includes(tag));
}

export async function POST(request: Request) {
  const guard = await requireStaffApi();
  if (guard.error) return guard.error;
  try {
    const form = await request.formData();
    const file = form.get("file");
    const alt = String(form.get("alt") ?? "");
    const description = String(form.get("description") ?? "");
    const tags = parseTags(form.get("tags"));
    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, error: "사진 파일을 선택해 주세요." }, { status: 400 });
    }
    const saved = await saveManageUpload(file);
    if (!saved.ok) return NextResponse.json(saved, { status: 400 });
    const photo = await addGalleryPhoto({ src: saved.src, alt, description, tags });
    return NextResponse.json({ ok: true, photo });
  } catch (error) {
    console.error("[manage/gallery] POST failed", error);
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "갤러리 저장에 실패했습니다." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  const guard = await requireStaffApi();
  if (guard.error) return guard.error;
  let body: { id?: string; alt?: string; description?: string; tags?: string[] };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }
  if (!body.id) return NextResponse.json({ ok: false, error: "사진이 없습니다." }, { status: 400 });
  try {
    const result = await updateGalleryPhoto(body.id, {
      alt: body.alt,
      description: body.description,
      tags: Array.isArray(body.tags) ? parseTags(body.tags) : undefined,
    });
    if (!result.ok) return NextResponse.json(result, { status: 400 });
    const { revalidatePath } = await import("next/cache");
    revalidatePath("/lots", "layout");
    revalidatePath("/gallery");
    return NextResponse.json(result);
  } catch (error) {
    console.error("[manage/gallery] PATCH failed", error);
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "저장에 실패했습니다." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const guard = await requireStaffApi();
  if (guard.error) return guard.error;
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const result = await deleteGalleryPhoto(id);
  if (!result.ok) return NextResponse.json(result, { status: 400 });
  const removed = "homeSlidesRemoved" in result ? result.homeSlidesRemoved : 0;
  return NextResponse.json({
    ...result,
    warning:
      removed > 0
        ? `홈 전경 슬라이드에서도 ${removed}장을 함께 제거했습니다. 공개 홈에 바로 반영됩니다.`
        : undefined,
  });
}
