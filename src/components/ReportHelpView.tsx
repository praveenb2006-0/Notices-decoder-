import { useState } from 'react';
import { ExternalLink, FileText } from 'lucide-react';
import { PROJECT_METADATA, REPORT_PDF_PATH } from '../utils/sampleData';

type ReportTab = 'overview' | 'requirements' | 'schema' | 'tests' | 'pdf';

export function ReportHelpView() {
  const [tab, setTab] = useState<ReportTab>('overview');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Project Report & Guide
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {PROJECT_METADATA.author} ({PROJECT_METADATA.usn}) · {PROJECT_METADATA.university}, Kalaburagi · {PROJECT_METADATA.academicYear}
          </p>
        </div>

        <a
          href={REPORT_PDF_PATH}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <ExternalLink className="w-4 h-4" />
          Open report PDF
        </a>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
        {(
          [
            ['overview', 'Overview & Credits'],
            ['requirements', 'Requirements (FR1–12)'],
            ['schema', 'Database Schema'],
            ['tests', 'Test Cases (1–11)'],
            ['pdf', 'Original PDF'],
          ] as Array<[ReportTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              tab === id
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Abstract
            </h2>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
              {PROJECT_METADATA.abstract}
            </p>
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Author</div>
                <div className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {PROJECT_METADATA.author}
                </div>
                <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  {PROJECT_METADATA.usn}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Project Guide</div>
                <div className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {PROJECT_METADATA.guide}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {PROJECT_METADATA.faculty}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Chairperson</div>
                <div className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {PROJECT_METADATA.chairperson}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {PROJECT_METADATA.degree}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Institution</div>
                <div className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {PROJECT_METADATA.university}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {PROJECT_METADATA.location}
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Report Architecture vs. This Web Application
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-6 py-3 font-medium">Layer</th>
                    <th className="px-6 py-3 font-medium">Report (XAMPP Stack)</th>
                    <th className="px-6 py-3 font-medium">This Live Web App</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {PROJECT_METADATA.stackComparison.map((row) => (
                    <tr key={row.layer}>
                      <td className="px-6 py-3.5 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {row.layer}
                      </td>
                      <td className="px-6 py-3.5 text-slate-600 dark:text-slate-400">
                        {row.report}
                      </td>
                      <td className="px-6 py-3.5 text-slate-800 dark:text-slate-200">
                        {row.live}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-2">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Key Fix Applied from Section 7.4 (Date Handling)
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
              In the original report code, extracted dates were converted with{' '}
              <code className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                d.toISOString().slice(0, 10)
              </code>
              , which converted local midnight to UTC and displayed dates such as{' '}
              <span className="font-medium">10 December 2026</span> one day early as{' '}
              <span className="font-medium">9 December 2026</span> in IST. This application formats dates directly from local year, month, and day values so every extracted date matches the original notice.
            </p>
          </section>
        </div>
      )}

      {tab === 'requirements' && (
        <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Functional Requirements (Chapter 2.2)
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3 font-medium w-24">ID</th>
                  <th className="px-6 py-3 font-medium">Requirement</th>
                  <th className="px-6 py-3 font-medium w-32 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {PROJECT_METADATA.functionalRequirements.map((fr) => (
                  <tr key={fr.id}>
                    <td className="px-6 py-3 font-mono text-xs font-semibold text-indigo-800 dark:text-indigo-400">
                      {fr.id}
                    </td>
                    <td className="px-6 py-3 text-slate-800 dark:text-slate-200">{fr.desc}</td>
                    <td className="px-6 py-3 text-right text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      Implemented
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'schema' && (
        <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
          {PROJECT_METADATA.databaseTables.map((tbl) => (
            <div key={tbl.name} className="p-5 sm:p-6 space-y-2">
              <h3 className="font-mono text-sm font-semibold text-indigo-800 dark:text-indigo-400">
                Table: {tbl.name}
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300">{tbl.note}</p>
              <p className="font-mono text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2.5 leading-relaxed break-words">
                {tbl.columns}
              </p>
            </div>
          ))}
        </section>
      )}

      {tab === 'tests' && (
        <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              System Test Cases (Chapter 8.5)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Report snapshot: 11 total · 6 Passed · 1 Failed (date shift) · 4 Pending. All 11 pass or are fixed in this web build.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3 font-medium w-14">No.</th>
                  <th className="px-6 py-3 font-medium">Test case</th>
                  <th className="px-6 py-3 font-medium">Expected result</th>
                  <th className="px-6 py-3 font-medium w-28">Report</th>
                  <th className="px-6 py-3 font-medium w-28 text-right">Web app</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {PROJECT_METADATA.testCases.map((tc) => (
                  <tr key={tc.no}>
                    <td className="px-6 py-3 font-mono text-xs text-slate-500 tabular-nums">
                      {tc.no}
                    </td>
                    <td className="px-6 py-3 font-medium text-slate-900 dark:text-slate-100">
                      {tc.test}
                    </td>
                    <td className="px-6 py-3 text-slate-600 dark:text-slate-400">{tc.expected}</td>
                    <td
                      className={`px-6 py-3 text-xs font-medium ${
                        tc.reportStatus === 'Failed'
                          ? 'text-red-700 dark:text-red-400'
                          : tc.reportStatus === 'Pending'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {tc.reportStatus}
                    </td>
                    <td className="px-6 py-3 text-right text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {tc.webStatus}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'pdf' && (
        <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-slate-100">
              <FileText className="w-4 h-4 text-slate-500" />
              Original Project Report (40 pages)
            </div>
            <a
              href={REPORT_PDF_PATH}
              download
              className="text-xs font-medium text-indigo-800 dark:text-indigo-400 hover:underline whitespace-nowrap"
            >
              Download PDF
            </a>
          </div>
          <iframe
            src={REPORT_PDF_PATH}
            title="Smart Notice Decoder Project Report PDF"
            className="w-full h-[720px] bg-slate-100 dark:bg-slate-950"
          />
        </section>
      )}
    </div>
  );
}
