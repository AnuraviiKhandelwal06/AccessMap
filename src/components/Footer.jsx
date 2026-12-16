export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          <span className="font-semibold text-slate-800">AccessMap</span>
          {' — '}
          Making Every Street Accessible
        </p>
        <p>Crowdsourced urban accessibility mapping · Demo build</p>
      </div>
    </footer>
  )
}
