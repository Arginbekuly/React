export const button = "inline-flex min-h-10 items-center justify-center rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50";
export const secondary = "inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50";
export const field = "w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-emerald-600 focus:outline-2 focus:outline-emerald-600";
export const panel = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";
export const textLink = "font-semibold text-emerald-800 underline-offset-4 hover:underline";

export function Page({ title, description, action, children }) {
    return (
        <section className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
            <header className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-950 sm:text-4xl">{title}</h1>
                    {description && <p className="mt-2 text-slate-600">{description}</p>}
                </div>
                {action}
            </header>
            {children}
        </section>
    );
}

export function ErrorNotice({ message }) {
    return message ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{message}</p> : null;
}

export function Results({ result, empty, children }) {
    if (result.loading) return <p role="status" className="py-6 text-slate-600">Loading…</p>;
    if (result.error) return (
        <div className="space-y-3">
            <ErrorNotice message={result.error} />
            <button className={secondary} onClick={result.reload}>Try again</button>
        </div>
    );
    if (!result.data || (empty && result.data.items?.length === 0)) {
        return empty ? <p className={panel}>{empty}</p> : null;
    }
    return children(result.data);
}

export function Field({ label, children }) {
    return <label className="block min-w-0 space-y-1 text-sm font-semibold text-slate-700">
        <span className="block">{label}</span>
        {children}
    </label>;
}

export function Pagination({ data, setPage }) {
    if (!data || data.pages === 1 && data.page === 1) return null;
    return (
        <nav aria-label="Pagination" className="flex flex-wrap items-center gap-3">
            <button className={secondary} onClick={() => setPage(data.page - 1)} disabled={data.page <= 1}>Previous</button>
            <span className="text-sm text-slate-700">Page {data.page} of {data.pages} · {data.total} total</span>
            <button className={secondary} onClick={() => setPage(data.page + 1)} disabled={data.page >= data.pages}>Next</button>
        </nav>
    );
}
