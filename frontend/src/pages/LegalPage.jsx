export default function LegalPage({ title, content }) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-4">
        <h1 className="font-display font-extrabold text-3xl text-slate-950 dark:text-white">{title}</h1>
        <p className="text-xs text-slate-400">Last updated: {new Date().toLocaleDateString('en-IN')}</p>
        <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {content.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
      </div>
    </div>
  )
}
