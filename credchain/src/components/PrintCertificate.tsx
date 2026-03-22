'use client';

import { type TrustScoreResponse } from '@/lib/api';

interface PrintCertificateProps {
  data: TrustScoreResponse;
  analysisId: string;
  attestationUid?: string | null;
}

export default function PrintCertificate({ data, analysisId, attestationUid }: PrintCertificateProps) {
  const issueDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  const tierColor =
    data.tier === 'Exceptional' ? '#4338ca' :
    data.tier === 'Strong'      ? '#059669' :
    data.tier === 'Average'     ? '#d97706' : '#6b7280';

  const tierEmoji =
    data.tier === 'Exceptional' ? '🏆' :
    data.tier === 'Strong'      ? '💪' :
    data.tier === 'Average'     ? '📈' : '🔧';

  const personaLabel =
    data.persona_type === 'student'  ? 'Student' :
    data.persona_type === 'industry' ? 'Industry Professional' :
    data.persona_type === 'mentor'   ? 'Mentor / Educator' : 'General';

  const signals = [
    data.breakdown.github      ? { label: 'GitHub Profile',   score: data.breakdown.github.score,      color: '#1f2937' } : null,
    data.breakdown.resume      ? { label: 'Resume / Profile', score: data.breakdown.resume.score,      color: '#2563eb' } : null,
    data.breakdown.wallet      ? { label: 'Web3 Wallet',      score: data.breakdown.wallet.score,      color: '#7c3aed' } : null,
    data.breakdown.certificate ? { label: 'Certificates',     score: data.breakdown.certificate.score, color: '#9333ea' } : null,
  ].filter(Boolean) as { label: string; score: number; color: string }[];

  return (
    /*
     * This div is HIDDEN on screen (display:none).
     * The @media print CSS in page.tsx sets it to visible and hides everything else.
     * The inner content uses only inline styles so print engines honour them exactly.
     */
    <div className="print-only" style={{ display: 'none' }}>
      {/*
       * A4 portrait: 794 × 1123 px @96 dpi.
       * Everything is absolutely / relatively positioned inside one fixed box
       * so browsers scale it to exactly 1 page.
       */}
      <div style={{
        width: '794px',
        height: '1123px',
        margin: '0 auto',
        background: '#ffffff',
        position: 'relative',
        fontFamily: "'Georgia', 'Times New Roman', serif",
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}>

        {/* ── Outer decorative border ── */}
        <div style={{
          position: 'absolute', inset: '16px',
          border: '3px solid #4338ca',
          borderRadius: '4px',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', inset: '22px',
          border: '1px solid #a5b4fc',
          borderRadius: '2px',
          pointerEvents: 'none',
        }} />

        {/* ── Corner ornaments ── */}
        {[['16px','16px'],['16px','auto'],['auto','16px'],['auto','auto']].map(([t, b], i) => (
          <div key={i} style={{
            position: 'absolute',
            top: t === 'auto' ? 'auto' : t,
            bottom: b === 'auto' ? 'auto' : b,
            left: i % 2 === 0 ? '16px' : 'auto',
            right: i % 2 !== 0 ? '16px' : 'auto',
            width: '32px', height: '32px',
            background: '#4338ca',
            clipPath: i === 0 ? 'polygon(0 0,100% 0,0 100%)' :
                      i === 1 ? 'polygon(100% 0,100% 100%,0 100%)' :
                      i === 2 ? 'polygon(0 0,100% 0,0 100%)' :
                                'polygon(100% 0,100% 100%,0 100%)',
            opacity: 0.8,
          }} />
        ))}

        {/* ── Content wrapper (inside border) ── */}
        <div style={{
          position: 'absolute', inset: '36px',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center',
        }}>

          {/* ── Header: Logo + org name ── */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
            <div style={{
              width: '42px', height: '42px', borderRadius: '10px',
              background: 'linear-gradient(135deg,#4338ca,#6366f1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '20px', flexShrink: 0,
            }}>
              🛡️
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#1e1b4b', fontFamily: "'Helvetica Neue',sans-serif", letterSpacing: '-0.5px', lineHeight: 1 }}>
                QuestGuard
              </div>
              <div style={{ fontSize: '9px', color: '#6b7280', letterSpacing: '0.14em', textTransform: 'uppercase', fontFamily: 'sans-serif', marginTop: '2px' }}>
                Web3 Identity Verification Platform
              </div>
            </div>
          </div>

          {/* sub-rule */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px', width: '100%' }}>
            <div style={{ flex: 1, height: '1px', background: 'linear-gradient(to right, transparent, #a5b4fc)' }} />
            <div style={{ fontSize: '9px', color: '#a5b4fc', letterSpacing: '0.18em', textTransform: 'uppercase', fontFamily: 'sans-serif' }}>
              Certificate of Trust
            </div>
            <div style={{ flex: 1, height: '1px', background: 'linear-gradient(to left, transparent, #a5b4fc)' }} />
          </div>

          {/* ── "This certifies that" ── */}
          <div style={{ fontSize: '12px', color: '#6b7280', fontStyle: 'italic', marginBottom: '8px', fontFamily: 'serif' }}>
            This is to certify that the following credential was issued by the QuestGuard AI Verification Engine
          </div>

          {/* ── BIG Score Seal ── */}
          <div style={{
            width: '150px', height: '150px', borderRadius: '50%',
            border: `6px solid ${tierColor}`,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            margin: '12px 0',
            background: `radial-gradient(circle, ${tierColor}12 0%, white 70%)`,
            boxShadow: `0 0 0 3px white, 0 0 0 4px ${tierColor}40`,
          }}>
            <div style={{ fontSize: '13px', marginBottom: '2px' }}>{tierEmoji}</div>
            <div style={{ fontSize: '52px', fontWeight: 900, color: tierColor, lineHeight: 1, fontFamily: 'sans-serif' }}>
              {data.trust_score}
            </div>
            <div style={{ fontSize: '11px', color: '#9ca3af', fontFamily: 'sans-serif', marginTop: '1px' }}>out of 100</div>
          </div>

          {/* ── Tier badge ── */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: tierColor, color: 'white',
            borderRadius: '99px', padding: '5px 20px',
            fontSize: '13px', fontWeight: 700,
            fontFamily: 'sans-serif', letterSpacing: '0.05em',
            marginBottom: '16px',
          }}>
            {tierEmoji} {data.tier} Trust Tier
          </div>

          {/* ── Divider ── */}
          <div style={{ width: '60%', height: '1px', background: '#e5e7eb', marginBottom: '16px' }} />

          {/* ── Signal breakdown — compact horizontal row ── */}
          {signals.length > 0 && (
            <div style={{ width: '100%', marginBottom: '16px' }}>
              <div style={{
                fontSize: '9px', color: '#9ca3af', textTransform: 'uppercase',
                letterSpacing: '0.12em', textAlign: 'center', marginBottom: '10px',
                fontFamily: 'sans-serif',
              }}>
                Signal Breakdown
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                {signals.map(({ label, score, color }) => (
                  <div key={label} style={{
                    flex: 1, maxWidth: '160px',
                    background: '#f9fafb', border: '1px solid #e5e7eb',
                    borderRadius: '10px', padding: '10px 10px 8px',
                    textAlign: 'center',
                  }}>
                    <div style={{ fontSize: '22px', fontWeight: 800, color, fontFamily: 'sans-serif', lineHeight: 1 }}>{score}</div>
                    <div style={{ fontSize: '8px', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'sans-serif', marginTop: '3px' }}>{label}</div>
                    {/* mini bar */}
                    <div style={{ height: '4px', background: '#e5e7eb', borderRadius: '99px', marginTop: '6px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${score}%`, background: color, borderRadius: '99px' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Divider ── */}
          <div style={{ width: '60%', height: '1px', background: '#e5e7eb', marginBottom: '14px' }} />

          {/* ── Meta info grid ── */}
          <div style={{ display: 'flex', gap: '0', width: '80%', borderRadius: '10px', border: '1px solid #e5e7eb', overflow: 'hidden', marginBottom: '16px' }}>
            {[
              { label: 'Issued On',      value: issueDate },
              { label: 'Persona',        value: personaLabel },
              { label: 'Credential ID',  value: analysisId?.substring(0, 12) + '...' },
            ].map((item, i) => (
              <div key={item.label} style={{
                flex: 1, padding: '10px 12px', textAlign: 'center',
                borderRight: i < 2 ? '1px solid #e5e7eb' : 'none',
                background: i % 2 === 0 ? '#f9fafb' : '#ffffff',
              }}>
                <div style={{ fontSize: '8px', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'sans-serif', marginBottom: '3px' }}>{item.label}</div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#1f2937', fontFamily: 'sans-serif' }}>{item.value}</div>
              </div>
            ))}
          </div>

          {/* ── On-chain attestation ── */}
          {attestationUid && (
            <div style={{
              background: '#ecfdf5', border: '1px solid #6ee7b7',
              borderRadius: '8px', padding: '8px 16px',
              fontSize: '9px', color: '#065f46',
              fontFamily: 'sans-serif', textAlign: 'center',
              marginBottom: '12px', width: '80%',
              wordBreak: 'break-all',
            }}>
              ⛓️ On-Chain Attestation (Ethereum Sepolia EAS) · UID: {attestationUid}
            </div>
          )}

          {/* ── Signature line ── */}
          <div style={{ display: 'flex', justifyContent: 'space-around', width: '80%', marginBottom: '14px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontFamily: 'cursive, Georgia, serif', color: '#4338ca', marginBottom: '2px', borderBottom: '1px solid #c7d2fe', paddingBottom: '4px' }}>
                QuestGuard AI
              </div>
              <div style={{ fontSize: '9px', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'sans-serif' }}>
                Verification Authority
              </div>
            </div>
            <div style={{ width: '1px', background: '#e5e7eb' }} />
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontFamily: 'cursive, Georgia, serif', color: '#4338ca', marginBottom: '2px', borderBottom: '1px solid #c7d2fe', paddingBottom: '4px' }}>
                {issueDate}
              </div>
              <div style={{ fontSize: '9px', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'sans-serif' }}>
                Date of Issue
              </div>
            </div>
          </div>

          {/* ── Footer disclaimer ── */}
          <div style={{
            fontSize: '8px', color: '#d1d5db', textAlign: 'center', lineHeight: 1.5,
            fontFamily: 'sans-serif', maxWidth: '90%',
          }}>
            This certificate was generated by the QuestGuard AI-powered trust verification system. It reflects real-time GitHub activity, professional profile signals, and on-chain wallet data at time of issuance.
            It is not an academic or professional qualification. · © {new Date().getFullYear()} QuestGuard · questguard.io
          </div>

        </div>{/* end content wrapper */}
      </div>{/* end A4 page */}
    </div>
  );
}
