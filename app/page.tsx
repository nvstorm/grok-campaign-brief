import { Desk } from "@/components/Desk";

export default function HomePage() {
  return (
    <>
      <a className="skip" href="#assignment">
        Skip to the assignment
      </a>
      <div className="shell">
        <header className="masthead">
          <a className="brand-link" href="https://nvisionative.com">
            nvisionative
          </a>
          <p className="mast-note">Campaign desk</p>
        </header>
        <main>
          <p className="kicker">Grok, on the desk</p>
          <h1>Briefroom</h1>
          <p className="lede">
            Write the brief, then the lines that have to fit. Grok drafts the argument and the channel
            copy, and every line is counted against the medium it has to run in.
          </p>
          <Desk />
        </main>
        <footer className="site-footer">
          <p>Built by Ansel Brown / nvisionative.</p>
          <p>
            <a href="https://nvisionative.com">nvisionative.com</a>
          </p>
        </footer>
      </div>
    </>
  );
}
