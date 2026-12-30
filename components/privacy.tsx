import Link from "next/link";
import { useEffect, useState } from "react";

export default function Privacy() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(!document.cookie.split("; ").includes("privacy_read=true"));
  }, []);

  if (!show) return null;

  return (
    <aside aria-label="Privacy notice" className="home-privacy">
      <p className="home-muted text-sm">
        Your archive stays in your browser. The site uses Google Analytics for
        usage statistics. <Link href="/privacy" className="home-text-link">Privacy details</Link>
      </p>
      <button
        type="button"
        className="home-nav-action shrink-0"
        onClick={() => {
          document.cookie = "privacy_read=true; path=/; SameSite=Lax";
          setShow(false);
        }}
      >
        Dismiss
      </button>
    </aside>
  );
}
