import type { Metadata, Viewport } from "next";
import { ProductsProvider } from "@/lib/store";
import "./globals.css";

export const metadata: Metadata = {
  title: "다시봄",
  description: "찜 목록 캡처를 올리면 한곳에 모아 비교해드려요",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="font-sans antialiased">
        <ProductsProvider>
          <main className="mx-auto flex min-h-dvh max-w-[430px] flex-col">{children}</main>
        </ProductsProvider>
      </body>
    </html>
  );
}
