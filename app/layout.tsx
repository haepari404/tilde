import type { Metadata, Viewport } from "next";
import { RecordingOffNotice } from "@/components/RecordingOffNotice";
import { SourceCapture } from "@/components/SourceCapture";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "틸다",
  description: "찜해 둔 상품, 질문 5개로 살지 말지 정해 줘요",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#161114" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="font-sans antialiased">
        <SourceCapture />
        <RecordingOffNotice />
        <main className="mx-auto flex min-h-dvh max-w-[430px] flex-col bg-bg">{children}</main>
      </body>
    </html>
  );
}
