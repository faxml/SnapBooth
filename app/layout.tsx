import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SnapBooth – Modern Photobooth Experience",
  description:
    "Ambil foto seru dengan photobooth online! Pilih frame, filter, dan download hasil foto strip kamu langsung dari browser.",
  keywords: ["photobooth", "foto strip", "kamera online", "selfie", "snapbooth"],
  openGraph: {
    title: "SnapBooth – Modern Photobooth Experience",
    description: "Ambil foto seru dengan photobooth online!",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,700;1,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
