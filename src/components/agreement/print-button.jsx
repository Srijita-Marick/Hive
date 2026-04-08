"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

export function PrintButton({ members, sections, rules, signatures }) {
  const [isGenerating, setIsGenerating] = useState(false);

  async function handleDownload() {
    setIsGenerating(true);

    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "letter" });

    const marginLeft = 60;
    const marginRight = 60;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const contentWidth = pageWidth - marginLeft - marginRight;
    let y = 60;

    function checkPageBreak(needed = 20) {
      if (y + needed > pageHeight - 60) {
        doc.addPage();
        y = 60;
      }
    }

    // ── Title ─────────────────────────────────────────────────────────────────
    doc.setFont("times", "bold");
    doc.setFontSize(24);
    doc.text("Roommate Agreement", pageWidth / 2, y, { align: "center" });
    y += 16;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(
      `Generated ${new Date().toLocaleDateString("en-CA", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })}`,
      pageWidth / 2,
      y,
      { align: "center" }
    );
    doc.setTextColor(0);
    y += 32;

    // ── Divider ───────────────────────────────────────────────────────────────
    doc.setDrawColor(245, 158, 11);
    doc.setLineWidth(1.5);
    doc.line(marginLeft, y, pageWidth - marginRight, y);
    y += 24;

    // ── Tenants ───────────────────────────────────────────────────────────────
    doc.setFont("times", "bold");
    doc.setFontSize(14);
    doc.setTextColor(30, 41, 59);
    doc.text("Tenants", marginLeft, y);
    y += 6;

    doc.setDrawColor(200);
    doc.setLineWidth(0.5);
    doc.line(marginLeft, y, pageWidth - marginRight, y);
    y += 14;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(51, 65, 85);

    members.forEach((m) => {
      checkPageBreak(18);
      doc.text(`• ${m.full_name || m.email}`, marginLeft + 8, y);
      y += 16;
    });

    y += 16;

    // ── Rule sections ─────────────────────────────────────────────────────────
    sections.forEach((section) => {
      const sectionRules = rules.filter((r) => r.section === section.id);

      checkPageBreak(40);

      doc.setFont("times", "bold");
      doc.setFontSize(14);
      doc.setTextColor(30, 41, 59);
      doc.text(section.label, marginLeft, y);
      y += 6;

      doc.setDrawColor(200);
      doc.setLineWidth(0.5);
      doc.line(marginLeft, y, pageWidth - marginRight, y);
      y += 14;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.setTextColor(51, 65, 85);

      if (sectionRules.length === 0) {
        checkPageBreak(18);
        doc.setTextColor(150);
        doc.text("No rules added yet.", marginLeft + 8, y);
        doc.setTextColor(51, 65, 85);
        y += 16;
      } else {
        sectionRules.forEach((rule) => {
          const lines = doc.splitTextToSize(`• ${rule.content}`, contentWidth - 16);
          checkPageBreak(lines.length * 16 + 4);
          doc.text(lines, marginLeft + 8, y);
          y += lines.length * 16 + 4;
        });
      }

      y += 16;
    });

    // ── Digital Signatures ────────────────────────────────────────────────────
    checkPageBreak(60);

    doc.setFont("times", "bold");
    doc.setFontSize(14);
    doc.setTextColor(30, 41, 59);
    doc.text("Digital Signatures", marginLeft, y);
    y += 6;

    doc.setDrawColor(200);
    doc.setLineWidth(0.5);
    doc.line(marginLeft, y, pageWidth - marginRight, y);
    y += 20;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(
      "By signing below, each tenant agrees to the terms of this roommate agreement.",
      marginLeft,
      y
    );
    y += 24;

    const sigMap = Object.fromEntries(signatures.map((s) => [s.user_id, s]));

    members.forEach((m) => {
      checkPageBreak(48);

      const sig = sigMap[m.id];

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(30, 41, 59);
      doc.text(`${m.full_name || m.email}:`, marginLeft, y);
      y += 14;

      if (sig) {
        doc.setFont("times", "italic");
        doc.setFontSize(13);
        doc.setTextColor(34, 197, 94);
        doc.text(sig.legal_name, marginLeft + 8, y);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(100);
        const signedDate = new Date(sig.signed_at).toLocaleDateString("en-CA", {
          year: "numeric",
          month: "long",
          day: "numeric",
        });
        doc.text(`Signed on ${signedDate}`, marginLeft + 8, y + 12);
        y += 28;
      } else {
        doc.setDrawColor(180);
        doc.setLineWidth(0.5);
        doc.line(marginLeft + 8, y + 4, marginLeft + 200, y + 4);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(150);
        doc.text("Not yet signed", marginLeft + 8, y + 16);
        y += 28;
      }

      y += 8;
    });

    // ── Page numbers ──────────────────────────────────────────────────────────
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(150);
      doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 30, {
        align: "center",
      });
      doc.text("Generated by Hive", marginLeft, pageHeight - 30);
    }

    doc.save("roommate-agreement.pdf");
    setIsGenerating(false);
  }

  return (
    <Button
      onClick={handleDownload}
      disabled={isGenerating}
      className="bg-hive-honey text-white hover:bg-hive-amber"
    >
      <Download className="mr-2 h-4 w-4" />
      {isGenerating ? "Generating..." : "Download / Print PDF"}
    </Button>
  );
}