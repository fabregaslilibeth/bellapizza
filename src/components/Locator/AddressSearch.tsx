import { useMemo, useState } from "react";
import { FiSearch } from "react-icons/fi";
import { useOrderPreference } from "@/context/OrderPreferenceContext";
import places from "@/data/places.json";
import { titleCase } from "@/lib/format";
import type { Place, Places } from "@/types";
import s from "@/components/shell/shell.module.css";

const ALL: Place[] = Object.values(places as Places).flatMap((region) =>
  Object.entries(region.province_list).flatMap(([province, { municipality_list }]) =>
    Object.keys(municipality_list).map((municipality) => ({ province, municipality })),
  ),
);

export default function AddressSearch() {
  const [search, setSearch] = useState("");
  const { setAddress } = useOrderPreference();
  const term = search.trim().toUpperCase();

  const found = useMemo(() => {
    if (!term) return [];
    // Names that start with what was typed come first.
    const starts = ALL.filter((p) => p.municipality.startsWith(term));
    const contains = ALL.filter((p) => p.municipality.includes(term) && !p.municipality.startsWith(term));
    return [...starts, ...contains].slice(0, 6);
  }, [term]);

  return (
    <div>
      <label htmlFor="address-input" className={s.label}>
        Where are you?
      </label>
      <div className={s.search}>
        <FiSearch aria-hidden />
        <input
          id="address-input"
          type="text"
          autoComplete="off"
          placeholder="City or municipality"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div aria-live="polite">
        {found.length > 0 ? (
          <ul className={s.results}>
            {found.map((p) => (
              <li key={`${p.province}-${p.municipality}`}>
                <button type="button" onClick={() => setAddress(p)}>
                  <strong>{titleCase(p.municipality)}</strong>
                  <span>{titleCase(p.province)}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className={s.note}>
            {term ? "No match. Check the spelling, or try the next town over." : "Type a few letters, then pick your town."}
          </p>
        )}
      </div>
    </div>
  );
}
