import { mkdir, writeFile, unlink } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { NextResponse } from "next/server";
import { requireStaffApi } from "@/lib/manage-guard";
import { canAccessDmManage } from "@/lib/auth-types";
import { sendStaffDm, verifySolapiConnection } from "@/lib/solapi";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_IMAGE_BYTES = 200 * 1024;

function parseRecipients(raw: string) {
  return raw
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function GET() {
  const auth = await requireStaffApi();
  if (auth.error) return auth.error;
  if (!canAccessDmManage(auth.session.role)) {
    return NextResponse.json({ ok: false, error: "권한이 없습니다." }, { status: 403 });
  }
  const solapi = await verifySolapiConnection();
  return NextResponse.json({ ok: true, solapi });
}

export async function POST(req: Request) {
  const auth = await requireStaffApi();
  if (auth.error) return auth.error;
  if (!canAccessDmManage(auth.session.role)) {
    return NextResponse.json({ ok: false, error: "권한이 없습니다." }, { status: 403 });
  }

  const form = await req.formData();
  const toRaw = String(form.get("to") ?? "");
  const text = String(form.get("text") ?? "");
  const subject = String(form.get("subject") ?? "");
  const recipients = parseRecipients(toRaw);
  if (!recipients.length) {
    return NextResponse.json({ ok: false, error: "수신번호를 입력해 주세요." }, { status: 400 });
  }
  if (!text.trim()) {
    return NextResponse.json({ ok: false, error: "본문을 입력해 주세요." }, { status: 400 });
  }

  const file = form.get("image");
  let imagePath: string | undefined;
  try {
    if (file && typeof file === "object" && "arrayBuffer" in file && Number((file as File).size) > 0) {
      const blob = file as File;
      if (!/jpe?g$/i.test(blob.name) && blob.type !== "image/jpeg") {
        return NextResponse.json({ ok: false, error: "MMS 이미지는 JPG만 가능합니다." }, { status: 400 });
      }
      if (blob.size > MAX_IMAGE_BYTES) {
        return NextResponse.json({ ok: false, error: "MMS 이미지는 200KB 이하여야 합니다." }, { status: 400 });
      }
      const dir = path.join(os.tmpdir(), "anyang-dm");
      await mkdir(dir, { recursive: true });
      imagePath = path.join(dir, `mms-${Date.now()}.jpg`);
      await writeFile(imagePath, Buffer.from(await blob.arrayBuffer()));
    }

    const result = await sendStaffDm({
      to: recipients,
      text,
      subject: subject || undefined,
      imagePath,
    });
    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error, skipped: result.skipped }, { status: 400 });
    }
    return NextResponse.json({
      ok: true,
      to: result.to,
      type: result.type,
      count: result.count,
      groupId: result.groupId,
    });
  } finally {
    if (imagePath) {
      await unlink(imagePath).catch(() => undefined);
    }
  }
}
