import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { canAccessWorkProgram } from "@/lib/auth-types";

export const dynamic = "force-dynamic";

export default async function WorkLayout({ children }: { children: React.ReactNode }) {
  const session = await requireStaff();
  // AMP-168: admin은 업무 GNB·라우트 모두 제외
  if (!canAccessWorkProgram(session.role, session.username)) {
    redirect("/manage");
  }
  return children;
}
