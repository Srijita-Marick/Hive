import { createSublet } from "../actions";
import { PageWrapper } from "@/components/layout/page-wrapper";
import SubletCreateForm from "@/components/sublet/sublet-create-form";

export default function CreateSubletPage() {
  return (
    <PageWrapper title="Create Sublet">
      <SubletCreateForm createSubletAction={createSublet} />
    </PageWrapper>
  );
}