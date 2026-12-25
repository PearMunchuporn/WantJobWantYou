import BackgroundProvider from "@/components/background/BackgroundProvider";
import BackgroundStep from "@/components/background/BackgroundStep";

export default function BackgroundLayout({ children }: { children: React.ReactNode }) {
  return (
    <BackgroundProvider>
      <BackgroundStep>{children}</BackgroundStep>
    </BackgroundProvider>
  );
}