import { BETA_THEME_BOOT } from "@/components/BetaTheme";
import "./beta.css";

/** The beta page has its own look (Lexica's own colours and type, dark or light like the app), apart from the Cortex site shell. */
export default function BetaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="beta">
      <script dangerouslySetInnerHTML={{ __html: BETA_THEME_BOOT }} />
      {children}
    </div>
  );
}
