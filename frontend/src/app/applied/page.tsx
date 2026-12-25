import type { Metadata } from "next";
import AppliedList from "@/components/apply/AppliedList";
import { HomeSidebar } from "@/components/background/Sidebar";

export const metadata: Metadata = { title: "Applied Jobs | WantJob WantYou" };

export default function AppliedPage() {
  return (
    <HomeSidebar>
      <main className="mx-auto w-full max-w-5xl px-4 py-8 md:px-8">
        <AppliedList />
      </main>
    </HomeSidebar>
  );
}