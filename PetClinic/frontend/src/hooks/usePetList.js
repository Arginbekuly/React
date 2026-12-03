import { useSearchParams } from "react-router-dom";
import { useApi } from "./useApi.js";
import { useDebouncedValue } from "./useDebouncedValue.js";
import { listPath } from "../services/clinic.js";

const filterKeys = ["q", "species", "breed", "gender", "ageMin", "ageMax", "weightMin", "weightMax"];
export const pageSizes = [6, 12, 24, 48];
export const petSorts = {
    "id:asc": "Registration order", "name:asc": "Name A–Z", "name:desc": "Name Z–A",
    "birthDate:desc": "Youngest first", "birthDate:asc": "Oldest first",
    "weightKg:asc": "Lightest first", "weightKg:desc": "Heaviest first"
};

export function usePetList() {
    const [params, setParams] = useSearchParams();
    const filters = Object.fromEntries(filterKeys.map(key => [key, params.get(key) ?? ""]));
    const sortKey = (params.get("sort") ?? "id") + ":" + (params.get("order") ?? "asc");
    const sorting = Object.hasOwn(petSorts, sortKey) ? sortKey : "id:asc";
    const [sort, order] = sorting.split(":");
    const page = Number(params.get("page") ?? "1");
    const limit = Number(params.get("limit"));
    const pageSize = pageSizes.includes(limit) ? limit : 12;
    const path = listPath("/pets", {
        ...filters, q: filters.q.trim(), breed: filters.breed.trim(), sort, order, limit: pageSize,
        page: Number.isInteger(page) && page > 0 && page <= 100000 ? page : 1
    });
    const result = useApi(useDebouncedValue(path));

    function update(values, options) {
        const next = new URLSearchParams(params);
        for (const [key, value] of Object.entries(values)) {
            if (value === "" || value == null) next.delete(key);
            else next.set(key, value);
        }
        if (next.toString() !== params.toString()) setParams(next, options);
    }

    return {
        filters, sorting, pageSize, result,
        setFilter: (key, value, replace) => update({ [key]: value, page: null }, { replace }),
        setSort: value => {
            const [field, direction] = value.split(":");
            update({ sort: field, order: direction, page: null });
        },
        setPageSize: value => update({ limit: value, page: null }),
        setPage: value => update({ page: value === 1 ? null : value }),
        reset: () => { if (params.size) setParams({}); }
    };
}
