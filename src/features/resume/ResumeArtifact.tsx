import { ArrowUpRight, Download, FileText } from "lucide-react";
import { Link } from "react-router";
import { PROFILE } from "../../data/profile";

export default function ResumeArtifact() {
  return (
    <div className="pdf-viewer">
      <div className="pdf-viewer__bar">
        <div className="pdf-viewer__meta">
          <FileText size={16} aria-hidden="true" />
          <span>abrham-habtu-resume.pdf · One-page LaTeX resume</span>
        </div>
        <div className="btnrow">
          <a className="btn btn--primary btn--sm" href={PROFILE.resumePdf} download="Abrham-Habtu-Resume.pdf">
            <Download size={14} aria-hidden="true" /> Download PDF
          </a>
          <a className="btn btn--ghost btn--sm" href={PROFILE.resumePdf} target="_blank" rel="noopener noreferrer">
            Open in new tab <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <Link className="btn btn--ghost btn--sm" to="/resume">
            Web version
          </Link>
        </div>
      </div>

      <div className="pdf-viewer__frame">
        <object data={PROFILE.resumePdf} type="application/pdf" className="pdf-viewer__obj" aria-label="Abrham Habtu resume PDF">
          <div className="pdf-viewer__fallback">
            <p>Your browser blocked inline PDF rendering.</p>
            <a className="btn btn--primary" href={PROFILE.resumePdf} download="Abrham-Habtu-Resume.pdf">
              <Download size={15} aria-hidden="true" /> Download Abrham-Habtu-Resume.pdf
            </a>
          </div>
        </object>
      </div>
    </div>
  );
}
