# QuestGuard — n8n Multi-Agent Workflow

## What This Does

n8n orchestrates the "multi-agent" Trust Score pipeline. Instead of calling each analyzer separately, one trigger kicks off parallel analysis agents that merge into a final Trust Score.

## Workflow Architecture

```
[Webhook Trigger]
  → Receives: { github_username?, resume_text?, certificate_image? }
  |
  ├── [GitHub Agent] ──→ POST /api/verify/github ──→ GitHub Score + Suggestions
  |
  ├── [Resume Agent] ──→ POST /api/verify/resume ──→ Resume Score + Suggestions
  |
  ├── [Certificate Agent] ──→ (stretch) ──→ Certificate Score
  |
  └── [Merge Node] ──→ Combines all scores
        |
        └── [Trust Score Calculator] ──→ Weighted aggregation
              |
              ├── Output: Trust Score (0-100) + Tier + Breakdown + Suggestions
              |
              └── [Store in Supabase] ──→ Save analysis result
```

## n8n Nodes Used

| Node | Type | Purpose |
|------|------|---------|
| Webhook | Trigger | Receives analysis request from frontend |
| HTTP Request (GitHub) | Action | Calls POST /api/verify/github |
| HTTP Request (Resume) | Action | Calls POST /api/verify/resume |
| Merge | Flow | Combines outputs from parallel agents |
| Code | Transform | Calculates weighted Trust Score |
| HTTP Request (Supabase) | Action | Stores result in database |
| Respond to Webhook | Output | Returns Trust Score to frontend |

## Setup

1. Import `workflow.json` into your n8n instance
2. Set environment variables:
   - `APP_URL`: Your Next.js app URL (e.g., http://localhost:3000)
   - `SUPABASE_URL`: Supabase project URL
   - `SUPABASE_KEY`: Supabase anon key
3. Activate the workflow
4. The webhook URL becomes your "orchestrator" endpoint

## How to Demo to Mentor

1. Open n8n dashboard — show the visual workflow
2. Point out the parallel "agents" — each analyzes a different signal
3. Show the merge node — "this is where all signals combine"
4. Show the Trust Score calculator — "weighted aggregation, not just average"
5. Trigger it live — paste a GitHub username, watch it flow through each node
6. "Each agent is independent. We can add new ones (LinkedIn, coding challenges) without changing the pipeline."

## Why n8n (for Judges)

- **Visual workflow** — judges can SEE the multi-agent pipeline
- **Real orchestration** — not just sequential API calls, but parallel fan-out
- **Extensible** — add new agent nodes without code changes
- **Production-ready** — n8n is used by companies, not a hackathon toy
