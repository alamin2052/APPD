import { Button } from '@novacart/ui';

export default function HomePage() {
  return (
    <>
      <header className="site-header">
        <div className="container-page site-header__inner">
          <a className="brand" href="/">
            <span className="brand__mark" aria-hidden="true" />
            Novacart
          </a>
          <span className="muted" style={{ marginLeft: 'auto', fontSize: '0.85rem' }}>
            Phase 1 scaffold
          </span>
        </div>
      </header>
      <main id="main" className="container-page" style={{ paddingBlock: 64 }}>
        <div className="stack" style={{ maxWidth: 720 }}>
          <p className="muted" style={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.78rem' }}>
            Bangladesh · BDT · Bangla + English
          </p>
          <h1>Storefront foundation is in place.</h1>
          <p className="muted" style={{ fontSize: '1.1rem' }}>
            The approved Novacart design language is now tokens, self-hosted fonts and a component
            library. The storefront shell, catalog and checkout are the next milestones in the
            workplan.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
            <a href="/dev/ui">
              <Button variant="primary">Open the component gallery</Button>
            </a>
            <a href="/dev/ui">
              <Button variant="ghost">Design tokens</Button>
            </a>
          </div>
          <p className="muted" style={{ fontSize: '0.82rem', marginTop: 24 }}>
            The gallery is a development-only route; it returns 404 in production builds.
          </p>
        </div>
      </main>
      <footer className="site-footer">
        <div className="container-page">
          <p>© 2026 Novacart — seeded brand name, editable in Settings → Branding.</p>
        </div>
      </footer>
    </>
  );
}
