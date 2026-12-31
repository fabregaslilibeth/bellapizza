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
    // Many towns share a name, so "san miguel bohol" has to work. Names that start with the first word come first.
    const words = term.split(/[\s,]+/).filter(Boolean);
    const rank = (p: Place) => (p.municipality.startsWith(term) ? 0 : p.municipality.startsWith(words[0]) ? 1 : 2);
    return ALL.filter((p) => words.every((w) => `${p.municipality} ${p.province}`.includes(w)))
      .sort((a, b) => rank(a) - rank(b))
      .slice(0, 8);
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
          placeholder="City or town, province"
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
