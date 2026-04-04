export interface WeeklySimulationResult {
  monday: string[];
  tuesday: string[];
  wednesday: string[];
  thursday: string[];
  friday: string[];
}

interface SimulationPayload {
  job_role: string;
  company_type: "startup" | "growth" | "corporate" | "";
}

function normalizePayload(input: unknown): SimulationPayload {
  const source = typeof input === "object" && input !== null ? input as Record<string, unknown> : {};

  return {
    job_role: typeof source.job_role === "string" ? source.job_role.trim().toLowerCase() : "",
    company_type:
      source.company_type === "startup" ||
      source.company_type === "growth" ||
      source.company_type === "corporate"
        ? source.company_type
        : "",
  };
}

function isDataRole(role: string): boolean {
  return /\banalyst\b|\bbi\b|\bdata\b|\breporting\b|\boperations\b/.test(role);
}

function isEngineeringRole(role: string): boolean {
  return /\bengineer\b|\bdeveloper\b|\bbackend\b|\bfrontend\b|\bfull stack\b|\bsde\b/.test(role);
}

function isProductRole(role: string): boolean {
  return /\bproduct\b|\bprogram\b|\bproject manager\b|\bpm\b/.test(role);
}

function isSalesRole(role: string): boolean {
  return /\bsales\b|\baccount\b|\brelationship\b|\bbd\b|\bbusiness development\b/.test(role);
}

function genericWeeklyPlan(companyType: SimulationPayload["company_type"]): WeeklySimulationResult {
  if (companyType === "startup") {
    return {
      monday: ["Priorities shift after a quick founder or team sync", "You pick up one core task and one unplanned issue from last week"],
      tuesday: ["Execution-heavy day with fewer formal meetings", "You coordinate directly with whoever is blocked instead of waiting for process"],
      wednesday: ["Midweek review of what is slipping", "Some work gets reshuffled because priorities changed"],
      thursday: ["Follow-ups, fixes, and stakeholder updates happen in parallel", "You usually help outside your exact job description"],
      friday: ["Close open loops, share progress, and clean up loose ends", "There is often spillover work if the week was chaotic"],
    };
  }

  if (companyType === "corporate") {
    return {
      monday: ["Weekly planning, reporting, and manager check-ins take a chunk of the day", "Most tasks are picked from an already defined queue"],
      tuesday: ["Execution continues inside a narrower scope", "Documentation and status updates are expected, not optional"],
      wednesday: ["Cross-team reviews or approval meetings slow the middle of the week", "Work often depends on responses from other teams"],
      thursday: ["You spend time moving items through formal review or compliance steps", "Less urgent work gets pushed if approvals are delayed"],
      friday: ["Reporting, cleanup, and next-week planning become the priority", "The day is usually less about new work and more about closure"],
    };
  }

  return {
    monday: ["You start with planning, dashboards, and a team sync", "The week is usually shaped by both targets and fresh requests"],
    tuesday: ["Core execution work picks up", "You spend part of the day coordinating with adjacent teams"],
    wednesday: ["Midweek is where blockers, reviews, and follow-ups show up", "Some time goes into re-prioritization rather than pure execution"],
    thursday: ["You push deliverables toward completion and answer stakeholder questions", "This is often the busiest mix of meetings and real work"],
    friday: ["You wrap pending items, report progress, and set up next week", "Some leftover tasks still need attention before sign-off"],
  };
}

export function simulateWeeklySchedule(rawInput: unknown): WeeklySimulationResult {
  const { job_role, company_type } = normalizePayload(rawInput);

  if (isDataRole(job_role)) {
    if (company_type === "startup") {
      return {
        monday: ["Pull messy numbers from different tools and rebuild the week's dashboard", "Clarify with founders what question actually matters because the ask is usually vague"],
        tuesday: ["Dig into funnel or ops issues, then answer follow-up questions in Slack throughout the day", "Patch reporting logic when data definitions change midweek"],
        wednesday: ["Sit in product, growth, or operations reviews and explain what the numbers actually mean", "Turn ad hoc requests into quick slices instead of polished analysis"],
        thursday: ["Work on a deeper analysis, but it usually gets interrupted by urgent reporting asks", "Fix broken sheets, dashboards, or source mismatches before they become bigger problems"],
        friday: ["Send out the weekly summary with caveats, not just nice-looking numbers", "Clean up trackers and note what still needs better instrumentation next week"],
      };
    }

    if (company_type === "corporate") {
      return {
        monday: ["Refresh dashboards, reconcile reports, and review any reporting exceptions from last week", "Join team check-ins to confirm deadlines and dependencies"],
        tuesday: ["Prepare scheduled reports, validate numbers, and respond to stakeholder queries", "A fair amount of time goes into formatting and documentation, not just analysis"],
        wednesday: ["Attend review calls with business or control teams", "Rework parts of the analysis if approvals or definitions change"],
        thursday: ["Handle escalations, reporting fixes, and requests that came through formal channels", "Push pending items through review before end-of-week cutoffs"],
        friday: ["Close the week with summary reporting and status notes", "Set up next week's tracker so Monday is not spent rebuilding context"],
      };
    }

    return {
      monday: ["Review weekly metrics, dashboards, and current business asks", "Align with the team on what needs a quick answer versus deeper analysis"],
      tuesday: ["Run analysis, clean datasets, and answer ad hoc questions from business teams", "Some time goes into fixing reporting logic or ambiguous definitions"],
      wednesday: ["Join stakeholder reviews and defend your numbers with context", "Refine charts or output based on new feedback"],
      thursday: ["Work on a more focused analysis or reporting deck", "Expect interruptions from urgent business asks or missing data issues"],
      friday: ["Share the weekly readout, unresolved questions, and next steps", "Do cleanup work so the same data issues do not repeat next week"],
    };
  }

  if (isEngineeringRole(job_role)) {
    if (company_type === "startup") {
      return {
        monday: ["Start with stand-up, then jump into the highest-priority bug or feature because plans rarely stay fixed", "You may also handle support issues or production cleanups from the weekend"],
        tuesday: ["Write code for the main feature, but context-switch when product or founders need a fast answer", "Testing is practical rather than perfect because speed usually wins"],
        wednesday: ["Review pull requests, fix regressions, and join quick product discussions on what to cut or ship", "Part of the day may disappear into debugging something urgent"],
        thursday: ["Push toward release, patch edge cases, and coordinate directly with whoever is blocked", "Documentation often happens only if it saves future pain"],
        friday: ["Deploy, verify, and mop up leftovers that did not get finished cleanly", "You usually end the week with both progress and a short list of things that still need hardening"],
      };
    }

    if (company_type === "corporate") {
      return {
        monday: ["Sprint or planning meetings set the week's scope", "A chunk of time goes to tickets, estimates, and understanding dependencies"],
        tuesday: ["Core implementation work starts, usually inside a clearly defined ticket", "You also respond to review comments or required documentation tasks"],
        wednesday: ["Pull request reviews, architecture discussions, or dependency blockers slow pure coding time", "Testing and compliance steps matter more than shipping fast"],
        thursday: ["Continue implementation, fix review feedback, and move work through required approval flows", "Cross-team coordination is often needed before anything goes live"],
        friday: ["Wrap up code, update status, and prepare handoff or rollout notes", "If the release window is strict, some work just waits for next week"],
      };
    }

    return {
      monday: ["Plan the week, review tickets, and pick up one major workstream", "There is usually at least one surprise issue from a dependent team or production"],
      tuesday: ["Deep work day for coding, testing, and fixing edge cases", "You still lose some time to syncs and clarifications"],
      wednesday: ["Midweek is heavy on reviews, debugging, and design tradeoff conversations", "This is often when hidden complexity shows up"],
      thursday: ["Push changes toward completion and handle feedback from QA, product, or peers", "A fair bit of work is coordination, not just coding"],
      friday: ["Close tickets, update status, and leave the codebase in a decent state for next week", "Some unfinished work almost always rolls over"],
    };
  }

  if (isProductRole(job_role)) {
    return {
      monday: ["Start with planning, backlog cleanup, and conversations about what slipped last week", "A lot of the day goes into aligning people who are working from different assumptions"],
      tuesday: ["Write specs or tighten requirements, then answer execution questions from engineering or business teams", "Some stakeholder asks turn into urgent reprioritization"],
      wednesday: ["Join review meetings, unblock teams, and negotiate tradeoffs rather than doing uninterrupted deep work", "Midweek is usually meeting-heavy"],
      thursday: ["Track execution, update stakeholders, and clean up requirements that were too vague earlier", "You often spend time translating between teams rather than deciding alone"],
      friday: ["Close loops, summarize progress, and prepare the next set of priorities", "The realistic version of the role includes follow-ups, nudges, and unfinished dependencies"],
    };
  }

  if (isSalesRole(job_role)) {
    return {
      monday: ["Review pipeline, clean up CRM, and figure out which accounts actually need attention this week", "Forecasting and internal updates take more time than people expect"],
      tuesday: ["Prospecting, follow-up calls, and chasing replies fill most of the day", "A good part of the work is persistence, not just polished pitching"],
      wednesday: ["Client calls, internal coordination, and proposal follow-ups overlap", "Some deals stall because another team has not moved fast enough"],
      thursday: ["Push active conversations forward and handle objections or pricing questions", "There is usually admin work sitting behind every client-facing conversation"],
      friday: ["Close reporting, update next steps, and try to rescue deals that are drifting", "The week rarely ends as neatly as the dashboard suggests"],
    };
  }

  return genericWeeklyPlan(company_type);
}
