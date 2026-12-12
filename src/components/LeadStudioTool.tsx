import ReportPromo from '@/components/ReportPromo';
import { Download, Monitor, Mail, Inbox, Shield, CheckCircle } from 'lucide-react';

export default function LeadStudioTool() {
  return (
    <div className="ea-tool-page">
      <header className="ea-tool-header">
        <h1>Lead Studio Lite</h1>
        <p className="ea-tool-subtitle">Your own outbound desk, on your computer</p>
      </header>

      <section className="ea-tool-intro">
        <p>
          Lead Studio Lite is a free Windows app that runs the whole outbound loop — sourcing, enrichment, sequencing, sending and answering — on data you own. Start from 25.2M contacts, verify every address, send multi-step sequences from as many mailboxes as you own, and read every reply in one unified inbox.
        </p>
        <p className="ea-tool-notice">
          <strong>No account, no subscription, no cloud</strong> — your list never leaves your computer.
        </p>
      </section>

      <section className="ea-tool-features">
        <h2>What it does</h2>
        <div className="ea-features-grid">
          <div className="ea-feature-card">
            <Monitor className="ea-feature-icon" />
            <h3>25.2M contacts to start from</h3>
            <p>Import from the public Hugging Face dataset or bring your own CSV, Excel, Parquet, or DuckDB files.</p>
          </div>
          <div className="ea-feature-card">
            <Mail className="ea-feature-icon" />
            <h3>Multi-mailbox sequences</h3>
            <p>Build unlimited step sequences and send from as many mailboxes as you own with daily caps.</p>
          </div>
          <div className="ea-feature-card">
            <Inbox className="ea-feature-icon" />
            <h3>Unified inbox</h3>
            <p>Replies and bounces from all mailboxes collected in one place. Sequences stop automatically on reply.</p>
          </div>
          <div className="ea-feature-card">
            <Shield className="ea-feature-icon" />
            <h3>Email verification</h3>
            <p>Syntax, typo domains, disposable providers, role addresses, MX records, and optional SMTP probes.</p>
          </div>
        </div>
      </section>

      <section className="ea-tool-download">
        <h2>Download</h2>
        <ReportPromo spec={{kind:'tool',id:'tool-lead-studio'}} highlight="Track replies across your mailboxes." title="Lead Studio Lite" finding="Which prospects still need a reply?" download="Download the desktop tool for free." detail="Find the contact, send the campaign and track replies in one place." />
        <div className="ea-download-options">
          <div className="ea-download-option ea-download-primary">
            <div className="ea-download-header">
              <Download className="ea-download-icon" />
              <h3>Python Source (Recommended)</h3>
            </div>
            <p className="ea-download-desc">
              Free, open-source Python code. Requires Python 3.9+ (free from python.org).
            </p>
            <div className="ea-download-badges">
              <span className="ea-badge ea-badge-success">Free</span>
              <span className="ea-badge ea-badge-info">Open Source</span>
            </div>
            <a
              href="https://github.com/JurajBrando/lead-studio-lite/archive/refs/heads/main.zip"
              className="ea-primary ea-download-btn"
              target="_blank"
              rel="noopener noreferrer"
            >
              Download ZIP
            </a>
            <a
              href="https://github.com/JurajBrando/lead-studio-lite"
              className="ea-secondary"
              target="_blank"
              rel="noopener noreferrer"
            >
              View on GitHub
            </a>
          </div>

          <div className="ea-download-option ea-download-secondary">
            <div className="ea-download-header">
              <Monitor className="ea-download-icon" />
              <h3>Standalone .exe (Advanced)</h3>
            </div>
            <p className="ea-download-desc">
              Pre-built Windows executable. May show SmartScreen warning — click "More info → Run anyway".
            </p>
            <div className="ea-download-badges">
              <span className="ea-badge ea-badge-warning">Unsigned</span>
              <span className="ea-badge ea-badge-info">No Python needed</span>
            </div>
            <a
              href="https://github.com/JurajBrando/lead-studio-lite/releases"
              className="ea-secondary ea-download-btn"
              target="_blank"
              rel="noopener noreferrer"
            >
              Get from GitHub Releases
            </a>
          </div>
        </div>

        <div className="ea-python-notice">
          <h3>Python Installation</h3>
          <p>
            If you choose the Python source, you need Python 3.9 or newer installed on your computer.
          </p>
          <a
            href="https://www.python.org/downloads/"
            className="ea-primary"
            target="_blank"
            rel="noopener noreferrer"
          >
            Download Python (Free)
          </a>
        </div>
      </section>

      <section className="ea-tool-install">
        <h2>Quick Start (Python Source)</h2>
        <ol className="ea-install-steps">
          <li>
            <CheckCircle className="ea-step-icon" />
            <div>
              <strong>Download the ZIP</strong>
              <p>Extract it to a folder on your computer.</p>
            </div>
          </li>
          <li>
            <CheckCircle className="ea-step-icon" />
            <div>
              <strong>Install Python</strong>
              <p>Download from python.org if you don't have it. Make sure to check "Add Python to PATH" during installation.</p>
            </div>
          </li>
          <li>
            <CheckCircle className="ea-step-icon" />
            <div>
              <strong>Run the app</strong>
              <p>Double-click <code>START_LEAD_STUDIO.bat</code> or run <code>python leadstudio.py</code> in the folder.</p>
            </div>
          </li>
          <li>
            <CheckCircle className="ea-step-icon" />
            <div>
              <strong>Connect a mailbox</strong>
              <p>Add your email credentials (use an app password, not your account password).</p>
            </div>
          </li>
        </ol>
      </section>

      <section className="ea-tool-footer">
        <p className="ea-tool-license">
          MIT License · Distributed by Efficient Ads · Original code by JurajBrando
        </p>
        <a
          href="https://github.com/JurajBrando/lead-studio-lite/blob/main/README.md"
          className="ea-link"
          target="_blank"
          rel="noopener noreferrer"
        >
          Full Documentation
        </a>
      </section>
    </div>
  );
}
