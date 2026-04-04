import { NextResponse } from "next/server";

interface RawJobRecord {
  url?: string;
  title?: string;
  page_title?: string;
  label?: string;
  domain?: string;
  exa_snippet?: string;
  raw_markdown?: string;
  scraped_at?: string;
}

function inferRole(job: RawJobRecord): string {
  const title = (job.title || job.page_title || "").trim();
  if (title) return title.replace(/\s*\|\s*Position Closed$/i, "").trim();
  return "Unknown role";
}

function inferCompany(job: RawJobRecord): string {
  const snippet = job.exa_snippet || "";
  const title = job.title || "";
  const firstLine = snippet.split("\n").map((line) => line.trim()).find(Boolean);

  if (firstLine && firstLine.length < 80 && firstLine.toLowerCase() !== title.toLowerCase()) {
    return firstLine;
  }

  const pageTitle = job.page_title || "";
  const companyFromPage = pageTitle.split("|")[0]?.trim();
  if (companyFromPage && !/software engineer|analyst|manager|intern/i.test(companyFromPage)) {
    return companyFromPage;
  }

  const roleTitle = inferRole(job);
  const match = roleTitle.match(/\bat\s+(.+)$/i);
  if (match?.[1]) return match[1].trim();

  return job.domain || "Unknown company";
}

function trimText(value: string, max: number): string {
  const text = value.replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(Math.max(Number(searchParams.get("limit") || "12"), 1), 30);
    const query = searchParams.get("q")?.trim().toLowerCase() || "";

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ error: "Supabase is not configured on the server." }, { status: 500 });
    }

    const restUrl = new URL(`${supabaseUrl}/rest/v1/raw_jobs`);
    restUrl.searchParams.set("select", "url,title,page_title,label,domain,exa_snippet,raw_markdown,scraped_at");
    restUrl.searchParams.set("order", "scraped_at.desc");
    restUrl.searchParams.set("limit", String(limit * 3));

    const response = await fetch(restUrl.toString(), {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const details = await response.text();
      return NextResponse.json({ error: `Failed to fetch live jobs: ${details}` }, { status: 500 });
    }

    const rows = (await response.json()) as RawJobRecord[];
    const normalized = rows
      .map((job, index) => {
        const role = inferRole(job);
        const company = inferCompany(job);
        const description = trimText(job.raw_markdown || job.exa_snippet || "", 1600);
        const summary = trimText(job.exa_snippet || job.raw_markdown || "", 220);

        return {
          id: job.url || `${company}-${role}-${index}`,
          role,
          company,
          source: job.domain || job.label || "supabase",
          summary,
          company_description: description || summary,
          url: job.url || "",
          scraped_at: job.scraped_at || null,
        };
      })
      .filter((job) => job.role && job.company_description);

    const filtered = query
      ? normalized.filter((job) =>
          [job.role, job.company, job.summary, job.company_description, job.source]
            .join(" ")
            .toLowerCase()
            .includes(query)
        )
      : normalized;

    return NextResponse.json({
      jobs: filtered.slice(0, limit),
      total: filtered.length,
    });
  } catch (error) {
    console.error("Live jobs fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch live jobs." }, { status: 500 });
  }
}
