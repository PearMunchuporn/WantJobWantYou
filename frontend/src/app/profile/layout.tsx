import BackgroundProvider from "@/components/background/BackgroundProvider";
import { ProfileSidebar } from "@/components/background/Sidebar";

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return (
    <BackgroundProvider>
      <ProfileSidebar>{children}</ProfileSidebar>
    </BackgroundProvider>
  );
}