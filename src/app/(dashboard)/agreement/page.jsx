import { PageWrapper } from "@/components/layout/page-wrapper";
import { CachedPage } from "@/components/providers/cached-page";
import { getAgreementData, signAgreement } from "./actions";
import { AddRuleForm } from "@/components/agreement/add-rule-form";
import { AddSectionForm } from "@/components/agreement/add-section-form";
import { DeleteSectionButton } from "@/components/agreement/delete-section-button";
import { DeletionVoteBanner } from "@/components/agreement/deletion-vote-banner";
import { PrintButton } from "@/components/agreement/print-button";
import { RuleCard } from "@/components/agreement/rule-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AgreementAutoRefresh } from "@/components/agreement/agreement-auto-refresh";
import { Bell } from "lucide-react";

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
  const deleteRequestByRuleId = Object.fromEntries(
    deleteRequests.map((r) => [r.rule_id, r])
  );

  const myPendingApprovals = deleteRequests
    .map((req) => {
      const rule = rules.find((r) => r.id === req.rule_id);
      if (!rule || rule.created_by !== currentUserId) return null;
      const section = sections.find((s) => s.id === rule.section);
      const requester = members.find((m) => m.id === req.requested_by);
      return { req, rule, section, requester };
    })
    .filter(Boolean);

  async function handleSign(formData) {
    "use server";
    const legalName = formData.get("legalName");
    await signAgreement(groupId, legalName);
  }

  return (
    <CachedPage cacheKey="agreement" data={{ sections, rules, signatures, members, deleteRequests }}>
    <PageWrapper title="Roommate Agreement">
      <div className="space-y-4 pb-5">
        <AgreementAutoRefresh />

        {/* Pending rule deletion approval banner */}
        {myPendingApprovals.length > 0 && (
          <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800 space-y-2">
            <div className="flex items-center gap-2 font-medium">
              <Bell className="h-4 w-4 shrink-0" />
              {myPendingApprovals.length === 1
                ? "A roommate wants to delete one of your rules."
                : `${myPendingApprovals.length} roommates want to delete your rules.`}
            </div>
            {myPendingApprovals.map(({ req, rule, section, requester }) => (
              <p key={req.id} className="pl-6 text-yellow-700 leading-snug">
                <span className="font-medium text-yellow-900">
                  {requester?.full_name ?? "A roommate"}
                </span>{" "}
                wants to delete{" "}
                <span className="italic">"{rule.content}"</span>
                {section && (
                  <> in <span className="font-medium">{section.label}</span></>
                )}
                {" "}— tap the clock icon on that rule to approve or reject.
              </p>
            ))}
          </div>
        )}

        {/* Re-sign banner */}
        {needsResign && (
          <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
            <span className="font-medium">The agreement has been updated.</span>
            {" "}All signatures have been cleared. Please review the changes and re-sign below.
          </div>
        )}

        {/* Top bar — stacks on mobile */}
        <div className="flex flex-wrap items-center gap-2">
          <AddSectionForm groupId={groupId} />
          <div className="ml-auto">
            <PrintButton
              members={members}
              sections={sections}
              rules={rules}
              signatures={signatures}
            />
          </div>
        </div>

        {/* Tabs — scrollable on mobile */}
        <Tabs defaultValue="tenants">
          <TabsList className="w-full overflow-x-auto flex-nowrap justify-start h-auto p-1">
            <TabsTrigger value="tenants" className="shrink-0">Tenants</TabsTrigger>
            {sections.map((s) => (
              <TabsTrigger key={s.id} value={s.id} className="shrink-0 relative">
                {s.label}
                {s.pending_deletion && (
                  <span className="ml-1.5 h-1.5 w-1.5 rounded-full bg-yellow-500 shrink-0 inline-block" />
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Tenants tab */}
          <TabsContent value="tenants">
            <div className="bg-white rounded-xl border border-border p-4 space-y-1 mt-2">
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
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-hive-navy truncate">{m.full_name}</p>
                    <p className="text-xs text-hive-slate truncate">{m.email}</p>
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
                <div className="bg-white rounded-xl border border-border p-4 space-y-3 mt-2">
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

                  <div className="flex items-center justify-between gap-2 pt-1">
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
        <div className="bg-white rounded-xl border border-border p-4">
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
                  className="flex flex-col gap-1.5 py-3 border-b border-border last:border-0"
                >
                  <span className="font-semibold text-sm text-hive-navy">
                    {m.full_name} Signature:
                  </span>
                  {sig ? (
                    <span className="text-sm text-hive-success font-medium">
                      ✓ {sig.legal_name}
                    </span>
                  ) : isCurrentUser ? (
                    <form action={handleSign} className="flex gap-2">
                      <input
                        name="legalName"
                        className="flex-1 min-w-0 border border-border rounded-lg px-3 py-2 text-sm text-hive-navy placeholder:text-hive-slate outline-none focus:border-hive-honey"
                        placeholder="Type full legal name"
                        required
                      />
                      <button
                        type="submit"
                        className="bg-hive-honey text-white text-sm px-4 py-2.5 font-semibold rounded-lg hover:bg-hive-amber"
                      >
                        Sign
                      </button>
                    </form>
                  ) : (
                    <input
                      className="w-full border border-border rounded-lg px-3 py-2 text-sm text-hive-slate bg-hive-comb cursor-not-allowed"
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
    </CachedPage>
  );
}