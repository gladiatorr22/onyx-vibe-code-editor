import { Footer } from "@/modules/home/footer";
import { Header } from "@/modules/home/header";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    template: "Onyx - Editor ",
    default: "Code Editor - Onyx",
  },
};
export default function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="z-10 relative flex-1 flex items-center justify-center">{children}</main>
      <Footer />
    </div>
  );
}
