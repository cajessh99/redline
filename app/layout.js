import "./globals.css";

export const metadata = {
  title: "redline",
  description:
    "Check a contract before you sign it. redline flags each clause that matches one of your redlines and quotes the sentence it came from.",
};

export const viewport = {
  themeColor: "#1a1612",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
