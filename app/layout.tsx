import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "다시봄",
  description: "살까 말까 고민되는 상품, 질문 3개로 결론 내요",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#AD2758" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="font-sans antialiased">
        <main className="mx-auto flex min-h-dvh max-w-[430px] flex-col">{children}</main>
      </body>
    </html>
  );
}
