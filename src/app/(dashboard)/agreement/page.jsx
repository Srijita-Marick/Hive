import Link from "next/link";
import { createSupabaseServer } from "@/lib/supabase/server";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { getAgreementData, signAgreement } from "./actions";
import { AGREEMENT_SECTIONS } from "@/lib/agreement-sections";
import { Download } from "lucide-react";

export default async function RoommateAgreementPage({ searchParams }) {
  const { section = "tenants" } = await searchParams;

  const result = await getAgreementData();

  if (result.error) {
    return (
      <PageWrapper title="Roommate Agreement">
        <p className="text-hive-slate">{result.error}</p>
      </PageWrapper>
    );
  }

  const { groupId, currentUserId, members, rules, signatures } = result;

  const activeSection = AGREEMENT_SECTIONS.find((s) => s.id === section)
    ? section
    : "tenants";

  const activeSectionLabel = AGREEMENT_SECTIONS.find(
    (s) => s.id === activeSection
  )?.label;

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
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">

          {/* Mobile: native select submits GET form to change ?section= */}
          <form method="GET" className="sm:hidden">
            <select
              name="section"
              defaultValue={activeSection}
              onChange="this.form.submit()"
              className="w-full border border-border rounded-lg px-4 py-2.5 bg-white text-sm text-hive-navy font-medium outline-none focus:border-hive-honey"
            >
              {AGREEMENT_SECTIONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </form>

          {/* Download / Print */}
          <div className="sm:ml-auto">
            <a
              href="/roommate-agreement/print"
              target="_blank"
              className="inline-flex items-center gap-2 bg-hive-honey hover:bg-hive-amber text-white font-semibold text-sm px-4 py-2.5 rounded-lg transition-colors"
            >
              <Download size={15} />
              Download / Print PDF
            </a>
          </div>
        </div>

        {/* Desktop tab bar */}
        <div className="hidden sm:flex border-b border-border overflow-x-auto">
          {AGREEMENT_SECTIONS.map((s) => (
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
            </Link>
          ))}
        </div>

        {/* Section content */}
        <div className="bg-white rounded-xl border border-border p-5">
          <h3 className="font-semibold text-hive-navy mb-4">
            {activeSectionLabel}
          </h3>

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
                    <p className="text-sm font-medium text-hive-navy">
                      {m.full_name}
                    </p>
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
                sectionRules.map((rule) => (
                  <div
                    key={rule.id}
                    className="bg-white border border-border rounded-lg px-4 py-3"
                  >
                    <p className="text-sm text-hive-charcoal">{rule.content}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Digital Signatures */}
        <div className="bg-white rounded-xl border border-border p-5">
          <h3 className="font-semibold text-hive-navy mb-1">
            Digital Signatures
          </h3>
          <p className="text-xs text-hive-slate mb-4">
            By signing with your full legal name, you agree to the terms of
            this roommate agreement.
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