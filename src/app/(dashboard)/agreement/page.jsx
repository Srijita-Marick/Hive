import { PageWrapper } from "@/components/layout/page-wrapper";
import { getAgreementData, signAgreement } from "./actions";
import { AddRuleForm } from "@/components/agreement/add-rule-form";
import { AddSectionForm } from "@/components/agreement/add-section-form";
import { DeleteSectionButton } from "@/components/agreement/delete-section-button";
import { DeletionVoteBanner } from "@/components/agreement/deletion-vote-banner";
import { PrintButton } from "@/components/agreement/print-button";
import { RuleCard } from "@/components/agreement/rule-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AgreementAutoRefresh } from "@/components/agreement/agreement-auto-refresh";

export default async function RoommateAgreementPage() {
  const result = await getAgreementData();

  if (result.error) {
    return (
      <PageWrapper title="Roommate Agreement">
        <p className="text-hive-slate">{result.error}</p>
      </PageWrapper>
    );
  }

  const {
    groupId,
    currentUserId,
    memberCount,
    members,
    sections,
    rules,
    deleteRequests,
    signatures,
    needsResign,
  } = result;

  const signatureMap = Object.fromEntries(signatures.map((s) => [s.user_id, s]));

  // Map rule_id → delete request for quick lookup
  const deleteRequestByRuleId = Object.fromEntries(
    deleteRequests.map((r) => [r.rule_id, r])
  );

  async function handleSign(formData) {
    "use server";
    const legalName = formData.get("legalName");
    await signAgreement(groupId, legalName);
  }

  return (
    <PageWrapper title="Roommate Agreement">
      <div className="space-y-4">
        <AgreementAutoRefresh />

        {/* Re-sign banner */}
        {needsResign && (
          <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
            <span className="font-medium">The agreement was updated.</span>
            {" "}All signatures have been cleared — please review the changes and re-sign below.
          </div>
        )}

        {/* Top bar */}
        <div className="flex items-center justify-between gap-3">
          <AddSectionForm groupId={groupId} />
          <PrintButton
            members={members}
            sections={sections}
            rules={rules}
            signatures={signatures}
          />
        </div>

        {/* Tabs — Tenants + dynamic sections */}
        <Tabs defaultValue="tenants">
          <TabsList>
            <TabsTrigger value="tenants">Tenants</TabsTrigger>
            {sections.map((s) => (
              <TabsTrigger key={s.id} value={s.id} className="relative">
                {s.label}
                {s.pending_deletion && (
                  <span className="ml-1.5 h-1.5 w-1.5 rounded-full bg-yellow-500 shrink-0 inline-block" />
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Tenants tab */}
          <TabsContent value="tenants">
            <div className="bg-white rounded-xl border border-border p-5 space-y-1 mt-2">
              {members.length === 0 && (
                <p className="text-sm text-hive-slate">No members yet.</p>
              )}
              {members.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center gap-3 py-2 border-b border-border last:border-0"
                >
                  <div className="w-8 h-8 rounded-full bg-hive-wax flex items-center justify-center text-hive-honey font-bold text-sm shrink-0">
                    {m.full_name?.[0]?.toUpperCase() ?? "?"}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-hive-navy">{m.full_name}</p>
                    <p className="text-xs text-hive-slate">{m.email}</p>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Dynamic section tabs */}
          {sections.map((s) => {
            const sectionRules = rules.filter((r) => r.section === s.id);
            return (
              <TabsContent key={s.id} value={s.id}>
                <div className="bg-white rounded-xl border border-border p-5 space-y-3 mt-2">
                  {/* Pending deletion banner */}
                  {s.pending_deletion && (
                    <DeletionVoteBanner
                      sectionId={s.id}
                      sectionLabel={s.label}
                      votes={s.deletion_votes}
                      memberCount={memberCount}
                      currentUserId={currentUserId}
                      requestedById={s.deletion_requested_by}
                    />
                  )}

                  <div className="space-y-2">
                    {sectionRules.length === 0 ? (
                      <p className="text-sm text-hive-slate">No rules added yet.</p>
                    ) : (
                      sectionRules.map((rule) => (
                        <RuleCard
                          key={rule.id}
                          rule={rule}
                          groupId={groupId}
                          currentUserId={currentUserId}
                          members={members}
                          deleteRequest={deleteRequestByRuleId[rule.id] ?? null}
                        />
                      ))
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <DeleteSectionButton
                      sectionId={s.id}
                      sectionLabel={s.label}
                      ruleCount={sectionRules.length}
                    />
                    <AddRuleForm groupId={groupId} section={s.id} />
                  </div>
                </div>
              </TabsContent>
            );
          })}
        </Tabs>

        {/* Digital Signatures */}
        <div className="bg-white rounded-xl border border-border p-5">
          <h3 className="font-semibold text-hive-navy mb-1">Digital Signatures</h3>
          <p className="text-xs text-hive-slate mb-4">
            By signing with your full legal name, you agree to the terms of this roommate agreement.
          </p>
          <div>
            {members.map((m) => {
              const sig = signatureMap[m.id];
              const isCurrentUser = m.id === currentUserId;

              return (
                <div
                  key={m.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-2 py-3 border-b border-border last:border-0"
                >
                  <span className="font-semibold text-sm text-hive-navy sm:w-44 shrink-0">
                    {m.full_name} Signature:
                  </span>
                  {sig ? (
                    <span className="text-sm text-hive-success font-medium">
                      ✓ {sig.legal_name}
                    </span>
                  ) : isCurrentUser ? (
                    <form action={handleSign} className="flex gap-2 flex-1">
                      <input
                        name="legalName"
                        className="flex-1 border border-border rounded-lg px-3 py-2 text-sm text-hive-navy placeholder:text-hive-slate outline-none focus:border-hive-honey"
                        placeholder="Type full legal name"
                        required
                      />
                      <button
                        type="submit"
                        className="bg-hive-honey text-white text-xs font-semibold px-3 py-2 rounded-lg hover:bg-hive-amber whitespace-nowrap"
                      >
                        Sign
                      </button>
                    </form>
                  ) : (
                    <input
                      className="border border-border rounded-lg px-3 py-2 text-sm text-hive-slate bg-hive-comb cursor-not-allowed flex-1"
                      placeholder="Type full legal name"
                      disabled
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}