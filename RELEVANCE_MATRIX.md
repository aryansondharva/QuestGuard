# Relevance Matrix for Recruiter-Candidate Matching

## Core Idea

The platform should score candidates on two parallel truths:

1. Resume tells us what the candidate has now.
2. Chat tells us what the candidate wants to become next.

That means matching should not be based only on historical fit. It should combine:

- `Current Fit`: what the candidate can already do
- `Aspirational Fit`: where the candidate wants to go
- `Constraint Fit`: whether the move is realistic now

## Matching Formula

```text
Overall Relevance Score
= (Current Fit x 0.55)
+ (Aspirational Fit x 0.25)
+ (Constraint Fit x 0.20)
- Risk Penalty
```

`Risk Penalty` should be `0 to 10` and applied only for major blockers:

- mandatory skill gap
- seniority mismatch
- unrealistic compensation expectation
- location mismatch
- unclear communication or role confusion

## Recruiter View

Each candidate should be shown with:

- `Overall Relevance Score`
- `Current Fit Score`
- `Aspirational Fit Score`
- `Constraint Fit Score`
- `Top Reasons Matched`
- `Top Gaps / Risks`
- `Recommended Label`

Recommended labels:

- `80-100`: Strong Fit
- `65-79`: Growth Fit
- `50-64`: Stretch Fit
- `<50`: Low Fit

## Relevance Matrix

| Dimension | What It Measures | Candidate Source | Recruiter / Job Source | Weight | Scoring Logic |
|---|---|---|---|---:|---|
| Role Match | How close the candidate's current role and target role are to the job role | Resume + Chat | Job title + role family | 12 | `100` if same role family, `70-85` if adjacent, `40-60` if transferable, `<40` if far |
| Skill Match | Match between candidate skills and required skills | Resume + Projects | Required and preferred job skills | 18 | `matched required skills / total required skills` with bonus for preferred skills |
| Domain Match | BFSI segment relevance such as banking, fintech, lending, insurance, risk, operations | Resume + Projects + Chat | Company type + job description | 10 | High score if past work or projects align with target segment |
| Experience Match | Match between candidate seniority and job seniority | Resume | Min/max experience in JD | 8 | Full score if inside range, partial if near range, low if far above or below |
| Proof of Work | Evidence through projects, achievements, certifications, measurable outcomes | Resume + Projects | Job demands | 7 | High score for quantified impact, relevant projects, certifications |
| Target Role Aspiration | Whether the role matches what the candidate wants next | Chat | Job role | 10 | High score when job aligns with stated aspiration |
| Career Direction | Whether this role is a logical next step from current profile to desired future | Resume + Chat | Job role + team type | 7 | High score when the move is realistic and progressive |
| Motivation Alignment | Why the candidate wants to move: money, culture, location, market leader, learning | Chat | Company profile + job metadata | 5 | High score when the job satisfies stated motivation |
| Company Stage Fit | Preference for startup, Series A growth, well-funded startup, or bank | Chat | Company stage / employer type | 5 | Full score when company stage matches stated preference |
| Location / Work Mode | Location, remote, hybrid, relocation willingness | Resume + Chat | Job location + work mode | 6 | Full score if aligned, partial for nearby or remote-compatible, low if conflicting |
| Compensation Fit | Whether the job fits current salary band and desired increase | Chat | Salary range / compensation band | 6 | High score when offered band meets or exceeds candidate's target move |
| Culture Fit | Structured vs fast-paced, ownership, learning, stability, brand | Chat | Company stage + culture signals in JD | 3 | High score when job environment matches stated preference |
| Availability Fit | Joining timeline, notice period, urgency | Chat | Hiring urgency | 5 | Full score if joinability matches recruiter timeline |

Total = `100`

## Split by Score Bucket

### 1. Current Fit = 55

This is the "can they do the job now?" score.

| Subscore | Weight |
|---|---:|
| Role Match | 12 |
| Skill Match | 18 |
| Domain Match | 10 |
| Experience Match | 8 |
| Proof of Work | 7 |

### 2. Aspirational Fit = 25

This is the "does this job move them toward what they want?" score.

| Subscore | Weight |
|---|---:|
| Target Role Aspiration | 10 |
| Career Direction | 7 |
| Motivation Alignment | 5 |
| Company Stage Fit | 3 |

### 3. Constraint Fit = 20

This is the "can this match work in the real world right now?" score.

| Subscore | Weight |
|---|---:|
| Location / Work Mode | 6 |
| Compensation Fit | 6 |
| Culture Fit | 3 |
| Availability Fit | 5 |

## First Job vs Job Change

The matrix should shift based on whether the candidate is looking for their first job or switching jobs.

### A. First Job Matrix

Use when `first_job = true`.

| Dimension | Weight |
|---|---:|
| Skills from resume | 15 |
| Projects relevance | 20 |
| Education / GPA / college signal | 15 |
| Role aspiration from chat | 15 |
| Domain intent toward BFSI | 10 |
| Learning potential / adaptability | 10 |
| Location / work mode | 5 |
| Compensation | 3 |
| Company stage preference | 4 |
| Culture / motivation | 3 |

Total = `100`

Why:

- first-job candidates have less work history
- projects and education matter more
- aspiration matters more because the role is directional

### B. Job Change Matrix

Use when `first_job = false`.

| Dimension | Weight |
|---|---:|
| Current role relevance | 15 |
| Skill match | 18 |
| Domain match | 12 |
| Experience / seniority | 10 |
| Achievements / proof of work | 10 |
| Role aspiration | 10 |
| Motivation for switch | 5 |
| Location / work mode | 5 |
| Compensation fit | 7 |
| Company stage / culture fit | 8 |

Total = `100`

Why:

- switchers are judged more on execution history
- compensation and company-fit matter more
- aspiration still matters, but less than demonstrated evidence

## How Resume and Chat Should Work Together

### Resume Should Supply

- current role
- past experience
- tools and skills
- projects
- certifications
- college
- GPA
- domain exposure
- measurable achievements
- location

### Chat Should Supply

- target role
- target segment within BFSI
- why they want to change jobs
- preferred company type
- preferred location
- work mode preference
- expected salary move
- first job or switch
- willingness to stretch into adjacent roles
- career ambition over next 2-3 years

## BFSI Role Families

The matcher should normalize both candidates and jobs into one of these families:

- `risk_compliance`
- `credit_lending`
- `operations`
- `sales_relationship`
- `finance_analytics`
- `data_ai`
- `product`
- `software_engineering`
- `insurance_ops`
- `treasury_markets`

## Motivation Mapping

The chat layer should convert user intent into structured preference fields.

| User Intent | Structured Field |
|---|---|
| Better monetary advantage | `candidate_preferences.reasons += better_monetary_advantage` |
| Better company culture | `candidate_preferences.reasons += better_company_culture` |
| Better location | `candidate_preferences.reasons += better_location` |
| Better work / market leader | `candidate_preferences.reasons += better_work_market_leader` |
| Startup preference | `candidate_preferences.preferred_company_stage += startups` |
| Series A growth company | `candidate_preferences.preferred_company_stage += series_a` |
| Well-funded startup | `candidate_preferences.preferred_company_stage += well_funded_startups` |
| Bank preference | `candidate_preferences.preferred_company_stage += banks` |
| First job | `candidate_preferences.first_job = true` |
| Role interested in | `candidate_preferences.desired_role = ...` |
| Salary bracket | `candidate_preferences.current_salary_bracket = ...` |
| Expected hike | `candidate_preferences.desired_salary_increase = ...` |

## Suggested Structured Input Contract

```json
{
  "candidate_name": "Aarav Shah",
  "resume_text": "Resume text here",
  "chat_summary": "Candidate wants to move from operations into risk and compliance in a bank.",
  "candidate_profile": {
    "projects": [
      {
        "title": "Loan default risk model",
        "summary": "Built a model to classify loan default risk",
        "skills": ["python", "sql", "risk management"]
      }
    ],
    "college": "Nirma University",
    "gpa": 8.4
  },
  "candidate_preferences": {
    "first_job": false,
    "desired_role": "Risk Analyst",
    "reasons": [
      "better_monetary_advantage",
      "better_work_market_leader"
    ],
    "preferred_company_stage": ["banks", "well_funded_startups"],
    "locations": ["mumbai", "pune"],
    "current_salary_bracket": "6-8 LPA",
    "desired_salary_increase": "21-40%",
    "remote_ok": false
  }
}
```

## Recruiter-Facing Decision Rules

### Interview Immediately

Use when:

- overall score is `>= 80`
- no major risk penalty
- candidate aspiration aligns with the role

### Interview for Adjacent Role

Use when:

- overall score is `65-79`
- aspiration is strong
- current fit is medium but the role transition is logical

### Nurture for Future

Use when:

- aspiration is high
- current fit is low
- candidate needs more projects, domain exposure, or experience

### Reject for This Role

Use when:

- mandatory skill gaps are too large
- motivation and constraints are misaligned
- candidate target direction is very different from the job

## Product Principle

This platform should not answer only:

- `Is this candidate qualified?`

It should answer both:

- `Is this candidate a fit now?`
- `Is this candidate the right next bet?`

That is the differentiator.
