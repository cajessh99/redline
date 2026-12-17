import "./globals.css";

export const metadata = {
  title: "Redline",
  description:
    "Check a contract before you sign it. Redline flags each clause that matches one of your red lines and quotes the sentence it came from.",
};

export const viewport = {
  themeColor: "#0b0b0c",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
