import Link from "next/link";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { getAgreementData, signAgreement } from "./actions";
import { AddRuleForm } from "@/components/agreement/add-rule-form";
import { AddSectionForm } from "@/components/agreement/add-section-form";
import { DeleteSectionButton } from "@/components/agreement/delete-section-button";
import { DeleteRuleButton } from "@/components/agreement/delete-rule-button";
import { PrintButton } from "@/components/agreement/print-button";

export default async function RoommateAgreementPage({ searchParams }) {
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
    members,
    sections,
    rules,
    signatures,
    sectionDeleteRequests,
    sectionDeleteVotes,
    ruleDeleteRequests,
    ruleDeleteVotes,
  } = result;

  // Build lookup maps for delete requests and votes
  // section delete: sectionId → { request, votes[] }
  const sectionDeleteMap = {};
  for (const req of sectionDeleteRequests) {
    sectionDeleteMap[req.section_id] = {
      request: req,
      votes: sectionDeleteVotes.filter((v) => v.request_id === req.id),
    };
  }

  // rule delete: ruleId → { request, votes[] }
  const ruleDeleteMap = {};
  for (const req of ruleDeleteRequests) {
    ruleDeleteMap[req.rule_id] = {
      request: req,
      votes: ruleDeleteVotes.filter((v) => v.request_id === req.id),
    };
  }

  // Member name lookup
  const memberNameById = Object.fromEntries(
    members.map((m) => [m.id, m.full_name])
  );

  const { section: sectionParam } = await searchParams;

  const activeSection =
    sectionParam === "tenants"
      ? "tenants"
      : sections.find((s) => s.id === sectionParam)
      ? sectionParam
      : "tenants";

  const activeSectionLabel =
    activeSection === "tenants"
      ? "Tenants"
      : sections.find((s) => s.id === activeSection)?.label;

  const sectionRules = rules.filter((r) => r.section === activeSection);

  const signatureMap = Object.fromEntries(
    signatures.map((s) => [s.user_id, s])
  );

  async function handleSign(formData) {
    "use server";
    const legalName = formData.get("legalName");
    await signAgreement(groupId, legalName);
  }

  return (
    <PageWrapper title="Roommate Agreement">
      <div className="space-y-4">

        {/* Top bar */}
        <div className="flex items-center justify-between gap-3">
          <AddSectionForm groupId={groupId} />
          <PrintButton
            groupId={groupId}
            members={members}
            sections={sections}
            rules={rules}
            signatures={signatures}
          />
        </div>

        {/* Tab bar */}
        <div className="flex border-b border-border overflow-x-auto">
          <Link
            href="?section=tenants"
            className={`px-4 py-2.5 text-sm whitespace-nowrap transition-colors border-b-2 -mb-px ${
              activeSection === "tenants"
                ? "border-hive-honey text-hive-honey font-semibold"
                : "border-transparent text-hive-slate hover:text-hive-charcoal"
            }`}
          >
            Tenants
          </Link>

          {sections.map((s) => (
            <Link
              key={s.id}
              href={`?section=${s.id}`}
              className={`px-4 py-2.5 text-sm whitespace-nowrap transition-colors border-b-2 -mb-px ${
                activeSection === s.id
                  ? "border-hive-honey text-hive-honey font-semibold"
                  : "border-transparent text-hive-slate hover:text-hive-charcoal"
              }`}
            >
              {s.label}
              {/* Show a pending-delete indicator on the tab itself */}
              {sectionDeleteMap[s.id] && (
                <span className="ml-1.5 inline-block w-1.5 h-1.5 rounded-full bg-hive-honey align-middle" />
              )}
            </Link>
          ))}
        </div>

        {/* Section content */}
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-hive-navy">{activeSectionLabel}</h3>
            {activeSection !== "tenants" && (
              <DeleteSectionButton
                sectionId={activeSection}
                sectionLabel={activeSectionLabel}
                ruleCount={sectionRules.length}
                members={members}
                currentUserId={currentUserId}
                deleteRequest={sectionDeleteMap[activeSection]?.request ?? null}
                votes={sectionDeleteMap[activeSection]?.votes ?? []}
              />
            )}
          </div>

          {activeSection === "tenants" ? (
            <div className="space-y-3">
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
          ) : (
            <div className="space-y-2">
              {sectionRules.length === 0 ? (
                <p className="text-sm text-hive-slate">No rules added yet.</p>
              ) : (
                sectionRules.map((rule) => {
                  const ruleDelete = ruleDeleteMap[rule.id] ?? null;
                  return (
                    <div
                      key={rule.id}
                      className={`bg-white border rounded-lg px-4 py-3 flex items-start gap-3 ${
                        ruleDelete ? "border-hive-honey/40 bg-hive-wax/20" : "border-border"
                      }`}
                    >
                      <p className="text-sm text-hive-charcoal flex-1">{rule.content}</p>
                      <DeleteRuleButton
                        ruleId={rule.id}
                        ruleContent={rule.content}
                        createdBy={rule.created_by}
                        creatorName={memberNameById[rule.created_by] ?? "a roommate"}
                        currentUserId={currentUserId}
                        deleteRequest={ruleDelete?.request ?? null}
                      />
                    </div>
                  );
                })
              )}
              <div className="pt-2 flex justify-end">
                <AddRuleForm groupId={groupId} section={activeSection} />
              </div>
            </div>
          )}
        </div>

        {/* Digital Signatures */}
        <div className="bg-white rounded-xl border border-border p-5">
          <h3 className="font-semibold text-hive-navy mb-1">Digital Signatures</h3>
          <p className="text-xs text-hive-slate mb-4">
            By signing with your full legal name, you agree to the terms of this
            roommate agreement.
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