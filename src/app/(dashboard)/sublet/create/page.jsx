import { createSublet } from "../actions";
import { PageWrapper } from "@/components/layout/page-wrapper";
import SubletForm from "@/components/sublet/sublet-form";

export default function CreateSubletPage() {
  return (
    <PageWrapper title="Create Sublet">
      <SubletForm createSubletAction={createSublet} />
    </PageWrapper>
  );
}