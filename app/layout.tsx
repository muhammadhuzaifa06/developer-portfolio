import "./style.css";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/latin-400.css";
export const metadata = {
  title: "Muhammad Huzaifa — Developer Portfolio",
  description:
    "Computer science student in Bengaluru exploring offline-first systems, AI and machine learning. Try a local booking experiment from LOCALIS.",
  icons: { icon: "/mark.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
