"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export default function AssessmentToggle({
  assessmentId,
  achieved,
}: {
  assessmentId: number;
  achieved: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [saving, setSaving] = useState(false);

  async function toggle() {
    setSaving(true);
    await fetch(`/api/assessments/${assessmentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ achieved: !achieved }),
    });
    setSaving(false);
    startTransition(() => router.refresh());
  }

  return (
    <button
      onClick={toggle}
      disabled={saving || pending}
      className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
        achieved
          ? "bg-green-600 text-white hover:bg-green-700"
          : "bg-white border border-slate-300 text-slate-600 hover:bg-slate-100"
      } ${saving || pending ? "opacity-50" : ""}`}
      title="Toggle achievement status (field-officer update)"
    >
      {achieved ? "Achieved ✓" : "Mark Achieved"}
    </button>
  );
}
