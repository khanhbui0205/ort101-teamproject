import { FormEvent, useState } from "react";

interface SiteFooterProps {
  onNavigate: (path: string) => void;
}

export function SiteFooter({ onNavigate }: SiteFooterProps) {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  function handleNewsletterSubmit(e: FormEvent) {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSubscribed(true);
    setNewsletterEmail("");
  }

  return (
    <footer id="site-footer" className="site-footer">
      <div className="footer-inner">
        <div className="footer-newsletter">
          <h2>Subscribe to our campus digest!</h2>
          <div>
            <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
              <input
                type="email"
                aria-label="Newsletter email address"
                placeholder="Your campus email address"
                value={newsletterEmail}
                onChange={(e) => {
                  setNewsletterEmail(e.target.value);
                  if (newsletterSubscribed) setNewsletterSubscribed(false);
                }}
              />
              <button
                type="submit"
                className="newsletter-submit-btn"
                aria-label="Subscribe to campus digest"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M7 17 17 7M7 7h10v10" />
                </svg>
              </button>
            </form>
            {newsletterSubscribed && (
              <p className="newsletter-note">Subscribed! You will receive weekly campus highlights.</p>
            )}
          </div>
        </div>

        <div className="footer-columns">
          <div className="footer-col">
            <a
              href="/"
              className="brand-mark brand-mark-dark"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("/");
              }}
            >
              <span className="brand-logo-icon" aria-hidden="true">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </span>
              <span>CampusHub</span>
            </a>
            <p style={{ marginTop: "0.75rem" }}>
              Connecting university students and clubs through curated workshops, summits, and live experiences.
            </p>
          </div>

          <div className="footer-col">
            <h3>Navigation</h3>
            <div className="footer-links-grid">
              <a href="/" onClick={(e) => { e.preventDefault(); onNavigate("/"); }}>
                Events
              </a>
              <a href="/create" onClick={(e) => { e.preventDefault(); onNavigate("/create"); }}>
                Create Event
              </a>
              <a href="/tickets" onClick={(e) => { e.preventDefault(); onNavigate("/tickets"); }}>
                My Tickets
              </a>
              <a href="/profile" onClick={(e) => { e.preventDefault(); onNavigate("/profile"); }}>
                Profile
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h3>Contact Us</h3>
            <p>events@campus.edu</p>
            <p>Student Union, Room 204</p>
          </div>

          <div className="footer-col">
            <h3>Campus Community</h3>
            <div className="footer-socials" aria-label="Social links">
              <a href="/" onClick={(e) => { e.preventDefault(); onNavigate("/"); }} className="social-pill" aria-label="Campus Portal">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
              </a>
              <a href="/tickets" onClick={(e) => { e.preventDefault(); onNavigate("/tickets"); }} className="social-pill" aria-label="My Tickets">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="18" height="18" x="3" y="4" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
              </a>
              <a href="/profile" onClick={(e) => { e.preventDefault(); onNavigate("/profile"); }} className="social-pill" aria-label="My Profile">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>Copyright &copy; {new Date().getFullYear()} Campus Event Hub. All Rights Reserved.</span>
          <button
            type="button"
            className="back-to-top-btn"
            aria-label="Back to top"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m18 15-6-6-6 6" />
            </svg>
          </button>
        </div>
      </div>
    </footer>
  );
}

