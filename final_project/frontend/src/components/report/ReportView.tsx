import { useState } from 'react';
import type { Report } from '../../api/types';
import { exportReportPdf } from '../../api/reports';
import './ReportView.css';

function Footer({ report }: { report: Report }) {
  return (
    <>
      {report.caveats && report.caveats.length > 0 && (
        <ul className="report-caveats">{report.caveats.map((c, i) => <li key={i}>{c}</li>)}</ul>
      )}
      {report.sources && report.sources.length > 0 && (
        <p className="report-sources">
          Source: {report.sources.map((s, i) => (
            <span key={i}>
              {s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.dataset}</a> : s.dataset}
              {s.release_date ? ` (${s.release_date})` : ''}
              {i < report.sources.length - 1 ? '; ' : ''}
            </span>
          ))}
          {report.data_as_of ? ` · data as of ${report.data_as_of}` : ''}
        </p>
      )}
    </>
  );
}

export function ReportView({ report }: { report: Report }) {
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  async function handleExport() {
    setExporting(true);
    setExportError(null);
    try {
      const blob = await exportReportPdf(report);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${report.title || 'hqe-report'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setExportError((e as Error).message);
    } finally {
      setExporting(false);
    }
  }

  // count / aggregate
  if (report.metric) {
    const value = report.metric.count ?? report.metric.value;
    return (
      <div className="report">
        <div className="report-title">{report.title}</div>
        <div className="report-metric">{value ?? '—'}{report.measure?.unit ? ` ${report.measure.unit}` : ''}</div>
        <Footer report={report} />
      </div>
    );
  }
  // inspection history (hospital timeline)
  if (report.inspections) {
    return (
      <div className="report">
        <div className="report-title">{report.hospital?.name ?? report.title}</div>
        {report.inspections.length === 0
          ? <p className="report-empty">No inspections on file.</p>
          : report.inspections.map((ins) => (
              <div key={ins.inspection_id} className="report-inspection">
                <div className="report-inspection-head">{ins.survey_date ?? '—'} · {ins.survey_type ?? ''}</div>
                <ul>{ins.findings.map((f, i) => (
                  <li key={i}>{f.deficiency_tag}: {f.description}</li>
                ))}</ul>
              </div>
            ))}
        <Footer report={report} />
      </div>
    );
  }
  // profile
  if (report.measures) {
    const measures = report.measures;
    const groups = new Map<string, typeof measures>();
    for (const m of measures) {
      const g = groups.get(m.category) ?? [];
      g.push(m); groups.set(m.category, g);
    }
    return (
      <div className="report">
        <div className="report-title">{report.hospital?.name ?? report.title}</div>
        {[...groups.entries()].map(([cat, ms]) => (
          <div key={cat} className="report-group">
            <div className="report-group-head">{cat}</div>
            <table className="report-table"><tbody>
              {ms.map((m) => (
                <tr key={m.measure}>
                  <td>{m.label}</td>
                  <td className="num">{m.summary
                    ? `${m.summary.citation_count ?? '—'} citations`
                    : (m.value ?? '—')}</td>
                </tr>
              ))}
            </tbody></table>
          </div>
        ))}
        <Footer report={report} />
      </div>
    );
  }
  // list / rank / compare / directory
  const hospitals = report.hospitals ?? [];
  const directory = report.measure == null;
  return (
    <div className="report">
      <div className="report-title">{report.title}</div>
      {hospitals.length > 0 && (
        <div className="report-export">
          <button type="button" onClick={handleExport} disabled={exporting}>
            {exporting ? 'Generating PDF…' : 'Export PDF'}
          </button>
          {exportError && <span className="report-export-error">{exportError}</span>}
        </div>
      )}
      {hospitals.length === 0 ? (
        <p className="report-empty">No matching hospitals found.</p>
      ) : (
        <table className="report-table">
          <thead><tr>
            {!directory && <th>#</th>}
            <th>Hospital</th><th>City</th>
            <th className="num">{directory ? 'Rating' : (report.measure?.unit ?? 'Value')}</th>
          </tr></thead>
          <tbody>
            {hospitals.map((h, i) => (
              <tr key={h.facility_id}>
                {!directory && <td>{i + 1}</td>}
                <td>{h.name}</td><td>{h.city ?? ''}</td>
                <td className="num">{directory ? (h.overall_rating ?? '—') : (h.value ?? '—')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {report.summary && (
        <p className="report-summary">
          {report.summary.in_scope != null && `${report.summary.in_scope} in scope`}
          {` · ${report.summary.with_value} with data`}
          {report.summary.avg != null && ` · avg ${report.summary.avg.toFixed(2)}`}
        </p>
      )}
      <Footer report={report} />
    </div>
  );
}
