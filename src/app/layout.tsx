import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "GramDarpan | Adarsh Gram Gap Analysis Portal",
  description:
    "Identification of infrastructure, amenities and service gaps in SC-majority villages for Adarsh Gram declaration under PM-AJAY.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 p-6 lg:p-8 overflow-x-hidden">{children}</main>
        </div>
      </body>
    </html>
  );
}
