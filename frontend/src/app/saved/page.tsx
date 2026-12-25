import type { Metadata } from "next";
import { HomeSidebar } from "@/components/background/Sidebar";
import MyJobsProvider from "@/components/jobs/MyJobsProvider";
import SavedList from "@/components/jobs/SavedList";

export const metadata: Metadata = { title: "Saved Jobs | WantJob WantYou" };

export default function SavedPage() {
  return (
    <MyJobsProvider>
      <HomeSidebar>
        <main className="mx-auto w-full max-w-5xl px-4 py-8 md:px-8">
          <SavedList />
        </main>
      </HomeSidebar>
    </MyJobsProvider>
  );
}