import { supabase } from "./supabase";

const CITY_ALIASES: Record<string, string> = {
  "new delhi": "delhi",
  delhi: "delhi",
  "ncr": "delhi",
  bengaluru: "bengaluru",
  bangalore: "bengaluru",
  banglore: "bengaluru",
  mumbai: "mumbai",
  bombay: "mumbai",
  "calcutta": "kolkata",
  kolkata: "kolkata",
  "hyderabad": "hyderabad",
  "gurugram": "gurgaon",
  gurgaon: "gurgaon",
  "noida": "noida",
};

const CATEGORY_SPECIALIZATIONS: Record<string, string[]> = {
  civil: ["Civil Law", "civil", "civil law"],
  family: ["Family Law", "family", "family law"],
  criminal: ["Criminal Law", "criminal", "criminal law"],
  property: ["Property Law", "Real Estate", "property", "property law"],
  corporate: ["Corporate Law", "Business Law", "corporate", "corporate law"],
  labour: ["Labour Law", "Labor Law", "Employment Law", "labour", "labor"],
  consumer: ["Consumer Law", "Consumer Protection", "consumer", "consumer law"],
};

const CATEGORY_SLUGS: Record<string, string[]> = {
  civil: ["civil"],
  family: ["family"],
  criminal: ["criminal"],
  property: ["property"],
  corporate: ["corporate"],
  labour: ["labour"],
  consumer: ["consumer"],
};

const FALLBACK_CITIES: Record<string, string[]> = {
  delhi: ["gurgaon", "noida"],
  bengaluru: ["mysuru"],
  mumbai: ["pune"],
  kolkata: ["howrah"],
  hyderabad: ["secunderabad"],
};

export const normalizeCityName = (city?: string | null) => {
  if (!city) return "";
  const trimmed = city.trim().toLowerCase();
  return CITY_ALIASES[trimmed] || trimmed;
};

const getCityCandidates = (city?: string | null) => {
  if (!city) return [] as string[];
  const raw = city.trim().toLowerCase();
  const normalized = normalizeCityName(raw);
  const candidates = new Set<string>([raw, normalized]);

  Object.entries(CITY_ALIASES).forEach(([alias, canonical]) => {
    if (canonical === normalized) {
      candidates.add(alias);
    }
  });

  return Array.from(candidates).filter(Boolean);
};

export const getFallbackCities = (city?: string | null) => {
  const normalized = normalizeCityName(city);
  return FALLBACK_CITIES[normalized] || [];
};

const normalizeCategoryKey = (category?: string | null) => {
  if (!category) return "";
  const cleaned = category.trim().toLowerCase();
  const domainMap: Record<string, string> = {
    "civil law": "civil",
    "criminal law": "criminal",
    "family law": "family",
    "corporate law": "corporate",
    "property law": "property",
    "labour law": "labour",
    "labor law": "labour",
    "consumer law": "consumer",
  };
  return domainMap[cleaned] || cleaned;
};

const getCategoryFilters = (category?: string | null, strictDomain = false, domainLabel?: string | null) => {
  if (!category || category === "general") return { labels: null, slugs: null };
  const normalized = normalizeCategoryKey(category);
  const labels = strictDomain
    ? CATEGORY_SPECIALIZATIONS[normalizeCategoryKey(domainLabel || category)] || [domainLabel || category]
    : CATEGORY_SPECIALIZATIONS[normalized] || [category];
  const slugs = strictDomain ? null : CATEGORY_SLUGS[normalized] || null;
  return { labels, slugs };
};

export async function getLawyers(category: string | null = null, options?: { strictDomain?: boolean; domainLabel?: string | null }) {
  const { labels, slugs } = getCategoryFilters(category, options?.strictDomain, options?.domainLabel);
  let query = supabase.from("lawyers").select("*");

  if (slugs) {
    const slugResult = await query.overlaps("specialization_slug", slugs);
    if (!slugResult.error) return slugResult.data || [];

    if (!slugResult.error?.message?.toLowerCase().includes("specialization_slug")) {
      console.error("Error fetching lawyers:", slugResult.error);
      return [];
    }
  }

  if (labels) {
    const labelResult = await supabase.from("lawyers").select("*").overlaps("specializations", labels);
    if (labelResult.error) {
      console.error("Error fetching lawyers:", labelResult.error);
      return [];
    }
    return labelResult.data || [];
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching lawyers:", error);
    return [];
  }

  return data || [];
}

export async function getLawyerByIdRemote(id: string) {
  const isUuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/.test(id)
  if (!isUuid) {
    return null
  }
  const { data, error } = await supabase
    .from("lawyers")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Error fetching lawyer by id:", error);
    return null;
  }

  return data;
}

type CityQueryOptions = {
  city: string;
  category?: string | null;
  fallbackCities?: string[];
  sortBy?: "rating" | "experience";
};

type CityQueryResult = {
  data: any[];
  matchedCity: string | null;
  source: "exact" | "fallback" | "none";
};

const sortLawyers = (data: any[], sortBy?: "rating" | "experience") => {
  if (!sortBy) return data;

  return [...data].sort((a, b) => {
    if (sortBy === "experience") {
      return (b.years_experience ?? b.experience ?? 0) - (a.years_experience ?? a.experience ?? 0);
    }
    return (b.avgRating ?? b.rating ?? 0) - (a.avgRating ?? a.rating ?? 0);
  });
};

const buildBaseQuery = (
  category?: string | null,
  useSlug = false,
  options?: { strictDomain?: boolean; domainLabel?: string | null }
) => {
  let query = supabase.from("lawyers").select("*");
  const { labels, slugs } = getCategoryFilters(category, options?.strictDomain, options?.domainLabel);
  if (useSlug && slugs) {
    query = query.overlaps("specialization_slug", slugs);
  } else if (labels) {
    query = query.overlaps("specializations", labels);
  }
  return query;
};

const queryByCity = async (
  city: string,
  category?: string | null,
  options?: { strictDomain?: boolean; domainLabel?: string | null }
) => {
  const cityQuery = buildBaseQuery(category, true, options).ilike("city", `%${city}%`);
  const cityResult = await cityQuery;

  if (!cityResult.error) {
    return cityResult;
  }

  if (cityResult.error?.message?.toLowerCase().includes("specialization_slug")) {
    const fallback = await buildBaseQuery(category, false, options).ilike("city", `%${city}%`);
    if (!fallback.error) return fallback;
  }

  if (cityResult.error?.message?.toLowerCase().includes("column") && cityResult.error?.message?.includes("city")) {
    return buildBaseQuery(category, false, options).ilike("location", `%${city}%`);
  }

  return cityResult;
};

export async function getLawyersByCity({
  city,
  category,
  fallbackCities = [],
  sortBy,
  strictDomain,
  domainLabel,
}: CityQueryOptions & { strictDomain?: boolean; domainLabel?: string | null }): Promise<CityQueryResult> {
  const candidates = getCityCandidates(city);
  const { labels, slugs } = getCategoryFilters(category, strictDomain, domainLabel);

  const rpc = await supabase.rpc("get_lawyers_by_city", {
    p_city: normalizeCityName(city),
    p_city_candidates: candidates,
    p_fallback_cities: fallbackCities,
    p_specializations: labels,
    p_specialization_slugs: slugs,
  });

  if (rpc.data && Array.isArray(rpc.data)) {
    if (rpc.data.length > 0) {
      return { data: sortLawyers(rpc.data, sortBy), matchedCity: normalizeCityName(city), source: "exact" };
    }
    return { data: [], matchedCity: null, source: "none" };
  }

  if (rpc.error && !rpc.error.message?.toLowerCase().includes("function")) {
    console.error("RPC error (get_lawyers_by_city):", rpc.error);
  }

  for (const candidate of candidates) {
    const primary = await queryByCity(candidate, category, { strictDomain, domainLabel });

    if (primary.error) {
      console.error("Error fetching lawyers by city:", primary.error);
      return { data: [], matchedCity: null, source: "none" };
    }

    if (primary.data && primary.data.length > 0) {
      return { data: sortLawyers(primary.data, sortBy), matchedCity: candidate, source: "exact" };
    }
  }

  for (const fallbackCity of fallbackCities) {
    const fallbackCandidates = getCityCandidates(fallbackCity);

    for (const fallbackCandidate of fallbackCandidates) {
      const fallback = await queryByCity(fallbackCandidate, category, { strictDomain, domainLabel });
      if (!fallback.error && fallback.data && fallback.data.length > 0) {
        return { data: sortLawyers(fallback.data, sortBy), matchedCity: fallbackCandidate, source: "fallback" };
      }
    }
  }

  return { data: [], matchedCity: null, source: "none" };
}