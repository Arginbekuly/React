import { useState } from "react";
import { Field, Pagination, Results, field } from "./clinic.jsx";
import { useApi } from "../hooks/useApi.js";
import { useDebouncedValue } from "../hooks/useDebouncedValue.js";
import { listPath } from "../services/clinic.js";

export function ResourcePicker({ title, path, params, request, selected, onChange, getLabel }) {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const q = useDebouncedValue(search);
    const result = useApi(listPath(path, { ...params, q, page, limit: 12 }), request);
    const items = result.data?.items ?? [];
    const options = selected && !items.some(item => item.id === selected.id) ? [selected, ...items] : items;

    return <div className="space-y-2">
        <Field label={"Find " + title.toLowerCase()}>
            <input className={field} type="search" value={search} maxLength={100} onChange={event => {
                setSearch(event.target.value);
                setPage(1);
            }} />
        </Field>
        <Field label={title}>
            <select className={field} required value={selected?.id ?? ""} onChange={event =>
                onChange(options.find(item => item.id === Number(event.target.value)) ?? null)
            }>
                <option value="">Select {title.toLowerCase()}</option>
                {options.map(item => <option key={item.id} value={item.id}>{getLabel(item)}</option>)}
            </select>
        </Field>
        <Results result={result} empty="No matching options.">{() => null}</Results>
        <Pagination data={result.data} setPage={setPage} />
    </div>;
}
