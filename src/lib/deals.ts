// Paul's closed deals. Every fact and every word about a property comes from
// data/closed-deals.json, so adding a closing means adding one entry there.
import data from "../../data/closed-deals.json";
import { getCollection } from "astro:content";

export interface Deal {
  slug: string;
  id: string;
  address: string;
  city: string;
  zip: string;
  closed: string;
  price: number;
  kind: string;
  group: string;
  units: number | null;
  pads: number | null;
  beds: string | null;
  sqft: number | null;
  year: number | null;
  acres: number | null;
  neighborhood: string | null;
  area: string | null;
  side: string;
  with_another_agent: boolean;
  story: string;
  same_property: string[];
}

/** Sales that contracts keep private: no address, price, area or page of their own. */
export interface PrivateDeal {
  kind: string;
  year_closed: number;
  side: string;
  with_another_agent: boolean;
  story: string;
}
export const privateDeals = data.private as PrivateDeal[];

export const deals = (data.deals as Deal[]).slice().sort((a, b) => b.closed.localeCompare(a.closed) || b.price - a.price);
export const dealBySlug = (slug: string) => deals.find((d) => d.slug === slug);

export const GROUPS = [
  { id: "multifamily", name: "Duplexes to apartment buildings", short: "Multifamily" },
  { id: "commercial-land", name: "Commercial, land and other", short: "Commercial and land" },
  { id: "houses", name: "Houses", short: "Houses" },
  { id: "condos-townhomes", name: "Condos and townhomes", short: "Condos and townhomes" },
] as const;

export const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
export const number = (n: number) => n.toLocaleString("en-US");
export const monthYear = (iso: string, month: "long" | "short" = "long") =>
  new Date(`${iso}T00:00:00Z`).toLocaleString("en-US", { month, year: "numeric", timeZone: "UTC" });

/** Whom Paul worked for. Never says who the client was. */
export function sideLine(d: Pick<Deal, "side" | "with_another_agent">): string {
  const who = d.side === "both" ? "I worked with both the buyer and the seller" : `I represented the ${d.side}`;
  return `${who}${d.with_another_agent ? ", together with another agent" : ""}.`;
}
export const sideLabel = (d: Deal) => (d.side === "both" ? "Both sides" : d.side === "seller" ? "Seller" : "Buyer");

/** Price per unit, or per pad, when there is more than one. */
export function perUnit(d: Deal): { value: string; label: string } | null {
  const n = d.units ?? d.pads;
  return n && n > 1 ? { value: money(d.price / n), label: d.pads ? "per pad" : "per unit" } : null;
}

/** Houses and condos are short pages, so only the list carries them into search. */
export const indexed = (d: Deal) => d.group === "multifamily" || d.group === "commercial-land";

/** Area name and a link when that area has a guide. */
export async function areaFor(d: Deal): Promise<{ name: string; href: string } | null> {
  const entry = d.area ? (await getCollection("areas")).find((e) => e.id === d.area) : null;
  return entry ? { name: entry.data.name, href: `/charleston/${entry.id}` } : null;
}
