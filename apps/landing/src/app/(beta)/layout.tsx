import "./beta.css";

/** The beta page has its own look (dark, Lexica's own colours and type), apart from the Cortex site shell. */
export default function BetaLayout({ children }: { children: React.ReactNode }) {
  return <div className="beta">{children}</div>;
}
