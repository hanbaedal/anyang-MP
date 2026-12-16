import { redirect } from "next/navigation";
import { requireCmsStaff } from "@/lib/auth";
import { canAccessDmManage } from "@/lib/auth-types";
import { PageHero } from "@/components/page-hero";
import { ManageDm } from "@/components/manage-dm";

export const dynamic = "force-dynamic";

export default async function ManageDmPage() {
  const session = await requireCmsStaff();
  if (!canAccessDmManage(session.role)) redirect("/manage");
  return (
    <>
      <PageHero
        kicker="관리"
        title="DM관리"
        lead="솔라피 SMS·LMS·MMS(JPG) 발송. 문의 답변과 별도입니다."
      />
      <ManageDm />
    </>
  );
}
