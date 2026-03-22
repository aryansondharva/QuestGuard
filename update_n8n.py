import json
import os

wf_path = r"c:\Users\ARYAN\OneDrive\Desktop\Tech-Assassin\n8n\workflow.json"
with open(wf_path, "r", encoding='utf-8') as f:
    wf = json.load(f)

# 1. Update Router
for node in wf["nodes"]:
    if node["name"] == "2. Input Validator & Router":
        node["parameters"]["jsCode"] = """// Input Validator & Router
// Determines which agents to activate based on provided signals

const body = $json.body || {};
const signals = [];

if (body.github_username && body.github_username.trim()) signals.push('github');
if (body.resume_text && body.resume_text.trim().length > 50) signals.push('resume');
if (body.certificate_text && body.certificate_text.trim().length > 10) signals.push('certificate');

if (signals.length === 0) {
  throw new Error('No valid signals provided.');
}

return [{
  json: {
    ...body,
    active_signals: signals,
    signal_count: signals.length,
    run_github: signals.includes('github'),
    run_resume: signals.includes('resume'),
    run_certificate: signals.includes('certificate'),
    timestamp: new Date().toISOString()
  }
}];"""

# 2. Add New Nodes
new_nodes = [
    {
      "parameters": {
        "jsCode": "// Certificate Entity Extraction (OCR output parsing)\n// Simulates extracting structured data from an OCR'd certificate\n\nconst text = $('2. Input Validator & Router').item.json.certificate_text || '';\nconst lower = text.toLowerCase();\n\nconst instMatch = text.match(/(?:University|College|Institute|Academy) [a-zA-Z\\s]+/i) || text.match(/[a-zA-Z\\s]+ (?:University|College|Institute|Academy)/i);\nconst institution = instMatch ? instMatch[0].trim() : 'Unknown Institution';\n\nconst isDegree = /bachelor|master|phd|b\\.tech|m\\.tech|b\\.s|m\\.s|degree/i.test(lower);\nconst isCertification = /certificate|certified|completion/i.test(lower);\n\nreturn [{ json: {\n  signal: 'certificate',\n  raw_text: text,\n  extracted_institution: institution,\n  is_degree: isDegree,\n  is_certification: isCertification\n}}];"
      },
      "id": "node-cert-extract",
      "name": "3e. Certificate: OCR Entity Matcher",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [750, 900]
    },
    {
      "parameters": {
        "jsCode": "// Diploma Mill & Fraud Database Matcher\n\nconst d = $json;\nconst lowerInst = d.extracted_institution.toLowerCase();\n\n// 🚨 DIPLOMA MILL BLOCKLIST (Known fake universities)\nconst FRAUD_MILLS = ['rochville','belford','axact','ashwood','almeda','california union','columbiana','must university','nixon','trinity southern'];\n// 🌟 TIER-1 WHITELIST (High trust)\nconst TIER_1 = ['iit','nit','bits','stanford','mit','harvard','oxford','cambridge','ucla','berkeley','cornell','carnegie'];\n\nlet fraudDetected = false;\nlet isTier1 = false;\nlet status = 'Unverified / Neutral';\n\nfor (const mill of FRAUD_MILLS) {\n  if (lowerInst.includes(mill)) {\n    fraudDetected = true;\n    status = '🚨 CRITICAL: Diploma Mill / Fake Institution Detected';\n    break;\n  }\n}\n\nif (!fraudDetected) {\n  for (const t1 of TIER_1) {\n    if (lowerInst.includes(t1)) {\n      isTier1 = true;\n      status = '✅ Verified Tier-1 Global Institution';\n      break;\n    }\n  }\n}\n\nreturn [{ json: {\n  ...d,\n  is_fraud: fraudDetected,\n  is_tier_1: isTier1,\n  verification_status: status\n}}];"
      },
      "id": "node-cert-fraud",
      "name": "4e. Certificate: Diploma Mill Check",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [1050, 900]
    },
    {
      "parameters": {
        "jsCode": "// Certificate Scoring Agent\n\nconst d = $json;\nlet score = 50;\nconst flags = [];\nconst suggestions = [];\n\nif (d.is_fraud) {\n  score = 0; // Instant fail\n  flags.push(`FATAL: ${d.extracted_institution} is flagged in the global Diploma Mill database. Zero Trust Score assigned.`);\n  suggestions.push({ area: 'Integrity', tip: 'Remove fake or purchased degrees from your profile immediately. This severely damages employer trust.', impact: 'high', score_boost: '+0 points' });\n} else if (d.is_tier_1) {\n  score = 100;\n  suggestions.push({ area: 'Institutional Trust', tip: 'Your Tier-1 institution provides a strong trust baseline.', impact: 'low', score_boost: 'Maxed' });\n} else {\n  if (d.is_degree) score = 75;\n  else if (d.is_certification) score = 65;\n  else {\n    score = 40;\n    flags.push('Unrecognized document type. Could not verify as a valid degree or certification.');\n  }\n}\n\nreturn [{ json: {\n  signal: 'certificate',\n  overall_score: score,\n  details: {\n    institution: d.extracted_institution,\n    status: d.verification_status,\n    is_fake: d.is_fraud\n  },\n  flags: flags,\n  suggestions: suggestions\n}}];"
      },
      "id": "node-cert-scorer",
      "name": "5e. Certificate: Score Trust",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [1300, 900]
    }
]

wf["nodes"].extend(new_nodes)

# 3. Update Aggregator
for node in wf["nodes"]:
    if node["name"] == "9. Trust Score Aggregator (Weighted)":
        node["parameters"]["jsCode"] = """// Trust Score Aggregator\n// Weighted combination of all signal scores\n\nconst items = $input.all();\nlet githubData = null;\nlet resumeData = null;\nlet certData = null;\n\nfor (const item of items) {\n  if (item.json.signal === 'github') githubData = item.json;\n  if (item.json.signal === 'resume') resumeData = item.json;\n  if (item.json.signal === 'certificate') certData = item.json;\n}\n\nconst scores = [];\nif (githubData) scores.push({ signal: 'github', weight: 40, score: githubData.overall_score });\nif (resumeData) scores.push({ signal: 'resume', weight: 40, score: resumeData.overall_score });\nif (certData) scores.push({ signal: 'certificate', weight: 20, score: certData.overall_score });\n\nconst totalWeight = scores.reduce((s, x) => s + x.weight, 0);\nconst weightedAvg = totalWeight > 0 ? scores.reduce((s, x) => s + (x.score * x.weight / totalWeight), 0) : 0;\nconst completenessBonus = scores.length >= 3 ? 10 : (scores.length >= 2 ? 5 : 0);\nlet trustScore = Math.min(Math.round(weightedAvg * 0.9 + completenessBonus), 100);\n\nif (certData && certData.details && certData.details.is_fake) {\n  trustScore = Math.min(trustScore, 10); // Fatal Penalty\n}\n\nlet tier = 'Weak';\nif (trustScore >= 85) tier = 'Exceptional';\nelse if (trustScore >= 70) tier = 'Strong';\nelse if (trustScore >= 50) tier = 'Average';\n\nconst allSuggestions = [\n  ...(githubData?.suggestions || []),\n  ...(resumeData?.suggestions || []),\n  ...(certData?.suggestions || [])\n];\nconst impactOrder = { high: 0, medium: 1, low: 2 };\nallSuggestions.sort((a, b) => (impactOrder[a.impact] || 3) - (impactOrder[b.impact] || 3));\n\nreturn [{ json: {\n  trust_score: trustScore,\n  tier: tier,\n  signals_analyzed: scores.map(s => s.signal),\n  breakdown: {\n    github: githubData ? { score: githubData.overall_score, metrics: githubData.metrics, flags: githubData.flags } : null,\n    resume: resumeData ? { score: resumeData.overall_score, extracted: resumeData.extracted, flags: resumeData.flags } : null,\n    certificate: certData ? { score: certData.overall_score, details: certData.details, flags: certData.flags } : null\n  },\n  top_suggestions: allSuggestions.slice(0, 5),\n  analyzed_at: new Date().toISOString()\n}}];"""

# 4. Update Connections
c = wf["connections"]

# Add cert connection to router
if "2. Input Validator & Router" in c:
    c["2. Input Validator & Router"]["main"][0].append({ "node": "3e. Certificate: OCR Entity Matcher", "type": "main", "index": 0 })
else:
    print("Router not found in connections")

# Add internal cert connections
c["3e. Certificate: OCR Entity Matcher"] = { "main": [[{ "node": "4e. Certificate: Diploma Mill Check", "type": "main", "index": 0 }]] }
c["4e. Certificate: Diploma Mill Check"] = { "main": [[{ "node": "5e. Certificate: Score Trust", "type": "main", "index": 0 }]] }
c["5e. Certificate: Score Trust"] = { "main": [[{ "node": "8. Merge All Agent Results", "type": "main", "index": 0 }]] }

with open(wf_path, "w", encoding='utf-8') as f:
    json.dump(wf, f, indent=2)

print("SUCCESS")
