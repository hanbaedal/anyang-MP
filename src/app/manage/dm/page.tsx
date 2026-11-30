import { PageHero } from "@/components/page-hero";
import { ManageDm } from "@/components/manage-dm";

export default function ManageDmPage() {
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
