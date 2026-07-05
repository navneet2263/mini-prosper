"use client";

import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { WellInputForm } from "@/components/forms/WellInputForm";

export default function WellConfigPage() {
  return (
    <div>
      <PageHeader
        tag="STAGE 01 · SURFACE"
        title="Well Configuration"
        description="Enter general well data and fluid PVT properties. These values feed directly into the IPR and VLP calculation modules on the following pages."
      />
      <WellInputForm />
      <div className="flex justify-end mt-6">
        <Link
          href="/ipr"
          className="inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium bg-[var(--wsn-oil)] text-[#1a1206] hover:opacity-90 transition-opacity"
        >
          Continue to Reservoir Inflow (IPR)
          <span aria-hidden>→</span>
        </Link>
      </div>
    </div>
  );
}
