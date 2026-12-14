"use client";

import React, { useState, useEffect, useCallback } from "react";
import { fetchWithAuth } from "../lib/api";

// ─── Types ──────────────────────────────────────────────────────────────────

interface SSOProvider {
  id: string;
  name: string;
  protocol: "SAML2" | "OIDC" | "OAUTH2" | "LDAP";
  status: "ACTIVE" | "INACTIVE" | "TESTING" | "FAILED";
  discovery_url?: string;
  sso_url?: string;
  entity_id?: string;
  ldap_server?: string;
  is_default: boolean;
  allow_jit_provisioning: boolean;
  enforce_mfa: boolean;
  session_max_age_hours: number;
  attribute_mapping: Record<string, string>;
  created_at: string;
  updated_at: string;
}

interface WebhookSubscription {
  id: string;
  erp_system: string;
  name: string;
  description?: string;
  event_types: string[];
  is_active: boolean;
  auto_trigger_broadcast: boolean;
  auto_create_notice: boolean;
  webhook_url: string;
  created_at: string;
}

interface WebhookLog {
  id: string;
  subscription_id: string;
  event_type: string;
  status: string;
  actions_triggered: string[];
  processing_notes?: string;
  received_at: string;
  processed_at?: string;
  retry_count: number;
}

interface EnterpriseHealth {
  tenant_id: string;
  sso_providers: number;
  active_sso_providers: number;
  webhook_subscriptions: number;
  active_webhook_subscriptions: number;
  total_webhooks_received: number;
  webhooks_processed_24h: number;
  webhooks_failed_24h: number;
  api_requests_24h: number;
  api_throttle_rate_24h: number;
  integration_health_score: number;
}

interface SSOTestResult {
  provider_id: string;
  protocol: string;
  success: boolean;
  latency_ms: number;
  endpoint_reachable: boolean;
  certificate_valid?: boolean;
  claims_received?: Record<string, string>;
  error?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const PROTOCOL_ICONS: Record<string, string> = {
  SAML2: "🔐",
  OIDC: "🔑",
  OAUTH2: "🗝️",
  LDAP: "📂",
};

const PROTOCOL_COLORS: Record<string, string> = {
  SAML2: "#a78bfa",
  OIDC: "#34d399",
  OAUTH2: "#60a5fa",
  LDAP: "#fbbf24",
};

const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  ACTIVE: { bg: "#ecfdf5", text: "#047857", dot: "#10b981" },
  INACTIVE: { bg: "#f1f5f9", text: "#64748b", dot: "#94a3b8" },
  TESTING: { bg: "#fffbeb", text: "#b45309", dot: "#f59e0b" },
  FAILED: { bg: "#fef2f2", text: "#b91c1c", dot: "#ef4444" },
};

const ERP_ICONS: Record<string, string> = {
  SAP: "🏢",
  ORACLE: "🗄️",
  BANNER: "🎓",
  PEOPLESOFT: "👥",
  CUSTOM_SIS: "⚙️",
  SALESFORCE: "☁️",
};

const EVENT_LABELS: Record<string, string> = {
  STUDENT_ENROLLMENT: "Student Enrollment",
  STUDENT_DROPOUT: "Student Dropout",
  COURSE_REGISTRATION: "Course Registration",
  EXAM_RESULT: "Exam Result",
  FEE_PAYMENT: "Fee Payment",
  FACULTY_UPDATE: "Faculty Update",
  TIMETABLE_CHANGE: "Timetable Change",
  CUSTOM: "Custom Event",
};

function HealthRing({ score }: { score: number }) {
  const r = 40;
  const circ = 2 * Math.PI * r;
  const filled = (score / 100) * circ;
  const color = score >= 70 ? "#34d399" : score >= 40 ? "#fbbf24" : "#ef4444";
  return (
    <div style={{ position: "relative", width: 100, height: 100 }}>
      <svg width={100} height={100} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={50} cy={50} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={10} />
        <circle
          cx={50} cy={50} r={r}
          fill="none"
          stroke={color}
          strokeWidth={10}
          strokeDasharray={`${filled} ${circ - filled}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 1s ease" }}
        />
      </svg>
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center"
      }}>
        <span style={{ fontSize: 22, fontWeight: 700, color }}>{score}</span>
        <span style={{ fontSize: 9, color: "#6b7280" }}>/ 100</span>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function EnterpriseHub() {
  const [activeTab, setActiveTab] = useState<"overview" | "sso" | "webhooks" | "logs">("overview");
  const [health, setHealth] = useState<EnterpriseHealth | null>(null);
  const [ssoProviders, setSSOProviders] = useState<SSOProvider[]>([]);
  const [webhookSubs, setWebhookSubs] = useState<WebhookSubscription[]>([]);
  const [webhookLogs, setWebhookLogs] = useState<WebhookLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  // SSO Modal
  const [showSSOModal, setShowSSOModal] = useState(false);
  const [ssoForm, setSSOForm] = useState({
    name: "", protocol: "OIDC",
    discovery_url: "", client_id: "", client_secret: "",
    entity_id: "", sso_url: "", idp_certificate: "",
    ldap_server: "", ldap_base_dn: "",
    is_default: false, allow_jit_provisioning: true,
    enforce_mfa: false, session_max_age_hours: 8,
  });

  // Webhook Modal
  const [showWHModal, setShowWHModal] = useState(false);
  const [whForm, setWHForm] = useState({
    name: "", erp_system: "CUSTOM_SIS", description: "",
    event_types: [] as string[],
    auto_trigger_broadcast: false, auto_create_notice: false,
    secret_token: "",
  });

  // Test result overlay
  const [testResult, setTestResult] = useState<SSOTestResult | null>(null);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  // ── Fetch ──

  const loadHealth = useCallback(async () => {
    try {
      const data = await fetchWithAuth("/enterprise/health");
      setHealth(data);
    } catch {}
  }, []);

  const loadSSO = useCallback(async () => {
    try {
      const data = await fetchWithAuth("/enterprise/sso/providers");
      setSSOProviders(Array.isArray(data) ? data : []);
    } catch {}
  }, []);

  const loadWebhooks = useCallback(async () => {
    try {
      const data = await fetchWithAuth("/enterprise/webhooks/subscriptions");
      setWebhookSubs(Array.isArray(data) ? data : []);
    } catch {}
  }, []);

  const loadLogs = useCallback(async () => {
    try {
      const data = await fetchWithAuth("/enterprise/webhooks/logs?limit=50");
      setWebhookLogs(Array.isArray(data) ? data : []);
    } catch {}
  }, []);

  useEffect(() => {
    loadHealth();
    loadSSO();
    loadWebhooks();
    loadLogs();
  }, []);

  // ── SSO CRUD ──

  const createSSO = async () => {
    setLoading(true);
    try {
      await fetchWithAuth("/enterprise/sso/providers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ssoForm),
      });
      showToast("SSO provider configured successfully!");
      setShowSSOModal(false);
      setSSOForm({
        name: "", protocol: "OIDC", discovery_url: "", client_id: "", client_secret: "",
        entity_id: "", sso_url: "", idp_certificate: "",
        ldap_server: "", ldap_base_dn: "",
        is_default: false, allow_jit_provisioning: true,
        enforce_mfa: false, session_max_age_hours: 8,
      });
      loadSSO();
      loadHealth();
    } catch (e: any) {
      showToast(e.message || "Failed to create SSO provider", "error");
    } finally {
      setLoading(false);
    }
  };

  const testSSO = async (provider_id: string) => {
    try {
      const result = await fetchWithAuth(`/enterprise/sso/providers/${provider_id}/test`, { method: "POST" });
      setTestResult(result);
      loadSSO();
    } catch (e: any) {
      showToast(e.message || "Test failed", "error");
    }
  };

  const deleteSSO = async (provider_id: string) => {
    if (!confirm("Remove this SSO provider?")) return;
    try {
      await fetchWithAuth(`/enterprise/sso/providers/${provider_id}`, { method: "DELETE" });
      showToast("SSO provider removed");
      loadSSO();
      loadHealth();
    } catch (e: any) {
      showToast(e.message || "Delete failed", "error");
    }
  };

  // ── Webhook CRUD ──

  const createWebhook = async () => {
    if (!whForm.name || whForm.event_types.length === 0) {
      showToast("Name and at least one event type required", "error");
      return;
    }
    setLoading(true);
    try {
      await fetchWithAuth("/enterprise/webhooks/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(whForm),
      });
      showToast("Webhook subscription created!");
      setShowWHModal(false);
      setWHForm({
        name: "", erp_system: "CUSTOM_SIS", description: "",
        event_types: [], auto_trigger_broadcast: false, auto_create_notice: false,
        secret_token: "",
      });
      loadWebhooks();
      loadHealth();
    } catch (e: any) {
      showToast(e.message || "Failed to create webhook", "error");
    } finally {
      setLoading(false);
    }
  };

  const toggleWebhook = async (sub: WebhookSubscription) => {
    try {
      await fetchWithAuth(`/enterprise/webhooks/subscriptions/${sub.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !sub.is_active }),
      });
      showToast(`Webhook ${sub.is_active ? "paused" : "activated"}`);
      loadWebhooks();
    } catch {}
  };

  const deleteWebhook = async (sub_id: string) => {
    if (!confirm("Delete this webhook subscription?")) return;
    try {
      await fetchWithAuth(`/enterprise/webhooks/subscriptions/${sub_id}`, { method: "DELETE" });
      showToast("Subscription deleted");
      loadWebhooks();
    } catch {}
  };

  const simulateWebhook = async (sub: WebhookSubscription) => {
    const evType = sub.event_types[0] || "CUSTOM";
    const payload = {
      event_type: evType,
      source_system: sub.erp_system,
      data: {
        student_id: "STU_DEMO_001",
        department: "Computer Science",
        description: "Simulated event from ASTRA Enterprise Hub"
      }
    };
    try {
      const urlParts = sub.webhook_url.split("/");
      const tenantId = urlParts[urlParts.length - 2];
      const subId = urlParts[urlParts.length - 1];
      const res = await fetch(`http://localhost:8000/api/v1/enterprise/webhooks/inbound/${tenantId}/${subId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        showToast("Webhook event simulated successfully!");
        loadLogs();
      }
    } catch {
      showToast("Simulation failed", "error");
    }
  };

  // ── Styles ──

  const cardStyle: React.CSSProperties = {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: 16,
    padding: "24px",
    boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.05)",
  };

  const inputStyle: React.CSSProperties = {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    color: "#0f172a",
    padding: "10px 14px",
    fontSize: 14,
    fontFamily: "var(--font-sans), 'Inter', sans-serif",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  };

  const btnPrimary: React.CSSProperties = {
    background: "#0284c7",
    border: "none",
    borderRadius: 10,
    color: "#fff",
    padding: "10px 18px",
    fontSize: 14,
    fontWeight: 600,
    fontFamily: "var(--font-sans), 'Inter', sans-serif",
    cursor: "pointer",
    transition: "background 0.15s ease",
  };

  const btnSecondary: React.CSSProperties = {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    color: "#475569",
    padding: "10px 18px",
    fontSize: 14,
    fontWeight: 500,
    fontFamily: "var(--font-sans), 'Inter', sans-serif",
    cursor: "pointer",
  };

  // ────────────────────────────────────────────────────────────────────────────

  return (
    <div style={{ minHeight: "100vh", background: "transparent", color: "#0f172a", fontFamily: "var(--font-sans), 'Inter', sans-serif", padding: "8px 0 32px 0" }}>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: 24, right: 24, zIndex: 9999,
          background: toast.type === "success" ? "#ecfdf5" : "#fef2f2",
          border: `1px solid ${toast.type === "success" ? "#a7f3d0" : "#fecaca"}`,
          borderRadius: 10, padding: "12px 18px",
          color: toast.type === "success" ? "#047857" : "#b91c1c",
          fontSize: 13, fontWeight: 600,
          boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
        }}>
          {toast.type === "success" ? "✓" : "✗"} {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 6 }}>
          <div style={{
            width: 42, height: 42, borderRadius: 12,
            background: "#f0f9ff",
            border: "1px solid #bae6fd",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 20
          }}>🏛️</div>
          <div>
            <h1 className="font-didot" style={{ margin: 0, fontSize: 28, fontWeight: 700, fontFamily: "var(--font-serif), 'Bodoni Moda', 'Didot', serif", color: "#0f172a", letterSpacing: "-0.015em" }}>
              Enterprise Integration Hub
            </h1>
            <p style={{ margin: 0, color: "#64748b", fontSize: 13 }}>SSO Identity Providers · ERP/SIS Webhooks · API Gateway Telemetry</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 12, padding: 4, marginBottom: 28, width: "fit-content" }}>
        {[
          { key: "overview", label: "Overview", icon: "📊" },
          { key: "sso", label: "SSO Providers", icon: "🔐" },
          { key: "webhooks", label: "ERP Webhooks", icon: "🔗" },
          { key: "logs", label: "Delivery Logs", icon: "📋" },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key as any)}
            style={{
              background: activeTab === t.key ? "#0284c7" : "transparent",
              border: "none", borderRadius: 8,
              color: activeTab === t.key ? "#fff" : "#64748b",
              padding: "8px 16px", fontSize: 13, fontWeight: activeTab === t.key ? 600 : 500,
              fontFamily: "var(--font-sans), 'Inter', sans-serif",
              cursor: "pointer", transition: "all 0.15s ease",
              display: "flex", alignItems: "center", gap: 6,
            }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW TAB ── */}
      {activeTab === "overview" && (
        <div>
          {/* Health Score Banner */}
          {health && (
            <div style={{
              ...cardStyle,
              background: "linear-gradient(135deg, rgba(2,132,199,0.06), rgba(99,102,241,0.04))",
              border: "1px solid #e2e8f0",
              display: "flex", alignItems: "center", gap: 32, marginBottom: 24,
            }}>
              <HealthRing score={health.integration_health_score} />
              <div style={{ flex: 1 }}>
                <h2 className="font-didot" style={{ margin: "0 0 4px", fontSize: 20, fontWeight: 700, fontFamily: "var(--font-serif), 'Bodoni Moda', 'Didot', serif", color: "#0f172a" }}>
                  Integration Health Score
                </h2>
                <p style={{ margin: "0 0 16px", color: "#64748b", fontSize: 13 }}>
                  Composite score across SSO readiness, webhook reliability, and API gateway performance
                </p>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  {[
                    { label: "SSO Active", val: `${health.active_sso_providers}/${health.sso_providers}`, icon: "🔐" },
                    { label: "Webhooks Active", val: `${health.active_webhook_subscriptions}/${health.webhook_subscriptions}`, icon: "🔗" },
                    { label: "Events (24h)", val: health.webhooks_processed_24h, icon: "📥" },
                    { label: "Failed (24h)", val: health.webhooks_failed_24h, icon: "⚠️" },
                    { label: "API Calls (24h)", val: health.api_requests_24h, icon: "📡" },
                    { label: "Throttle Rate", val: `${health.api_throttle_rate_24h}%`, icon: "🚦" },
                  ].map(stat => (
                    <div key={stat.label} style={{
                      background: "#ffffff", border: "1px solid #e2e8f0",
                      borderRadius: 12, padding: "12px 18px", minWidth: 110, textAlign: "center",
                      boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)"
                    }}>
                      <div style={{ fontSize: 18, marginBottom: 4 }}>{stat.icon}</div>
                      <div className="font-didot" style={{ fontSize: 20, fontWeight: 700, fontFamily: "var(--font-serif), 'Bodoni Moda', 'Didot', serif", color: "#0284c7" }}>{stat.val}</div>
                      <div style={{ fontSize: 11, color: "#64748b", fontWeight: 500 }}>{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div
              onClick={() => { setActiveTab("sso"); setShowSSOModal(true); }}
              style={{
                ...cardStyle, cursor: "pointer",
                background: "linear-gradient(135deg, rgba(99,102,241,0.06), rgba(139,92,246,0.03))",
                border: "1px solid #e2e8f0",
                transition: "transform 0.2s",
              }}
              onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-2px)")}
              onMouseLeave={e => (e.currentTarget.style.transform = "translateY(0)")}
            >
              <div style={{ fontSize: 32, marginBottom: 12 }}>🔐</div>
              <h3 className="font-didot" style={{ margin: "0 0 8px", color: "#4338ca", fontWeight: 700, fontFamily: "var(--font-serif), 'Bodoni Moda', 'Didot', serif" }}>Configure SSO</h3>
              <p style={{ margin: 0, color: "#64748b", fontSize: 13 }}>
                Add SAML2, OIDC, OAuth2, or LDAP identity providers for seamless single sign-on
              </p>
            </div>
            <div
              onClick={() => { setActiveTab("webhooks"); setShowWHModal(true); }}
              style={{
                ...cardStyle, cursor: "pointer",
                background: "linear-gradient(135deg, rgba(16,185,129,0.06), rgba(5,150,105,0.03))",
                border: "1px solid #e2e8f0",
                transition: "transform 0.2s",
              }}
              onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-2px)")}
              onMouseLeave={e => (e.currentTarget.style.transform = "translateY(0)")}
            >
              <div style={{ fontSize: 32, marginBottom: 12 }}>🔗</div>
              <h3 className="font-didot" style={{ margin: "0 0 8px", color: "#047857", fontWeight: 700, fontFamily: "var(--font-serif), 'Bodoni Moda', 'Didot', serif" }}>Connect ERP/SIS</h3>
              <p style={{ margin: 0, color: "#64748b", fontSize: 13 }}>
                Subscribe to SAP, Oracle, Banner, or custom SIS webhook events for real-time data sync
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── SSO TAB ── */}
      {activeTab === "sso" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <h2 className="font-didot" style={{ margin: 0, fontSize: 20, color: "#0f172a", fontFamily: "var(--font-serif), 'Bodoni Moda', 'Didot', serif", fontWeight: 700 }}>SSO Identity Providers</h2>
            <button style={btnPrimary} onClick={() => setShowSSOModal(true)}>+ Add Provider</button>
          </div>

          {ssoProviders.length === 0 ? (
            <div style={{ ...cardStyle, textAlign: "center", padding: 48 }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔐</div>
              <h3 className="font-didot" style={{ color: "#0f172a", marginBottom: 8, fontFamily: "var(--font-serif), 'Bodoni Moda', 'Didot', serif" }}>No SSO Providers Configured</h3>
              <p style={{ color: "#64748b", marginBottom: 20 }}>Add your first identity provider to enable Single Sign-On</p>
              <button style={btnPrimary} onClick={() => setShowSSOModal(true)}>Configure SSO Provider</button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {ssoProviders.map(p => {
                const st = STATUS_STYLES[p.status] || STATUS_STYLES.INACTIVE;
                return (
                  <div key={p.id} style={{ ...cardStyle, display: "flex", alignItems: "center", gap: 20 }}>
                    {/* Protocol Badge */}
                    <div style={{
                      width: 56, height: 56, borderRadius: 14,
                      background: `${PROTOCOL_COLORS[p.protocol]}15`,
                      border: `1px solid ${PROTOCOL_COLORS[p.protocol]}30`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 26, flexShrink: 0
                    }}>
                      {PROTOCOL_ICONS[p.protocol]}
                    </div>
                    {/* Info */}
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                        <span style={{ fontSize: 16, fontWeight: 600, color: "#0f172a" }}>{p.name}</span>
                        <span style={{
                          background: st.bg, color: st.text,
                          borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 600
                        }}>
                          <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: st.dot, marginRight: 5 }} />
                          {p.status}
                        </span>
                        {p.is_default && (
                          <span style={{ background: "#e0e7ff", color: "#4338ca", borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 600 }}>
                            ★ Default
                          </span>
                        )}
                      </div>
                      <div style={{ display: "flex", gap: 16, fontSize: 12, color: "#64748b", flexWrap: "wrap" }}>
                        <span style={{ color: PROTOCOL_COLORS[p.protocol], fontWeight: 600 }}>{p.protocol}</span>
                        {p.discovery_url && <span>🌐 {p.discovery_url.replace("https://", "").substring(0, 40)}…</span>}
                        {p.sso_url && <span>🔗 {p.sso_url.replace("https://", "").substring(0, 40)}…</span>}
                        <span>{p.allow_jit_provisioning ? "✓ JIT Provisioning" : "✗ JIT Off"}</span>
                        <span>{p.enforce_mfa ? "🛡️ MFA Required" : "MFA Optional"}</span>
                        <span>⏱ {p.session_max_age_hours}h session</span>
                      </div>
                    </div>
                    {/* Actions */}
                    <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                      <button
                        onClick={() => testSSO(p.id)}
                        style={{
                          background: "#fef3c7", border: "1px solid #fde68a",
                          borderRadius: 8, color: "#b45309", padding: "8px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer"
                        }}
                      >🧪 Test</button>
                      <button
                        onClick={() => deleteSSO(p.id)}
                        style={{
                          background: "#fef2f2", border: "1px solid #fecaca",
                          borderRadius: 8, color: "#b91c1c", padding: "8px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer"
                        }}
                      >🗑 Remove</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── WEBHOOKS TAB ── */}
      {activeTab === "webhooks" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <h2 className="font-didot" style={{ margin: 0, fontSize: 20, color: "#0f172a", fontFamily: "var(--font-serif), 'Bodoni Moda', 'Didot', serif", fontWeight: 700 }}>ERP / SIS Webhook Subscriptions</h2>
            <button style={btnPrimary} onClick={() => setShowWHModal(true)}>+ Add Subscription</button>
          </div>

          {webhookSubs.length === 0 ? (
            <div style={{ ...cardStyle, textAlign: "center", padding: 48 }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔗</div>
              <h3 className="font-didot" style={{ color: "#0f172a", marginBottom: 8, fontFamily: "var(--font-serif), 'Bodoni Moda', 'Didot', serif" }}>No ERP Webhooks Configured</h3>
              <p style={{ color: "#64748b", marginBottom: 20 }}>Connect your ERP or SIS system to receive real-time events</p>
              <button style={btnPrimary} onClick={() => setShowWHModal(true)}>Create Webhook Subscription</button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {webhookSubs.map(sub => (
                <div key={sub.id} style={cardStyle}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
                    <div style={{
                      width: 48, height: 48, borderRadius: 12,
                      background: "#ecfdf5", border: "1px solid #a7f3d0",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 22, flexShrink: 0
                    }}>
                      {ERP_ICONS[sub.erp_system] || "⚙️"}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                        <span style={{ fontSize: 16, fontWeight: 600, color: "#0f172a" }}>{sub.name}</span>
                        <span style={{
                          background: sub.is_active ? "#ecfdf5" : "#f1f5f9",
                          color: sub.is_active ? "#059669" : "#64748b",
                          border: `1px solid ${sub.is_active ? "#a7f3d0" : "#e2e8f0"}`,
                          borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 600
                        }}>
                          {sub.is_active ? "● ACTIVE" : "○ PAUSED"}
                        </span>
                        <span style={{ background: "#eff6ff", color: "#2563eb", border: "1px solid #bfdbfe", borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 500 }}>
                          {sub.erp_system}
                        </span>
                      </div>
                      {sub.description && (
                        <p style={{ margin: "0 0 10px", color: "#64748b", fontSize: 13 }}>{sub.description}</p>
                      )}
                      {/* Event type badges */}
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
                        {sub.event_types.map(et => (
                          <span key={et} style={{
                            background: "#f5f3ff", color: "#6d28d9", border: "1px solid #ddd6fe",
                            borderRadius: 6, padding: "3px 10px", fontSize: 11, fontWeight: 500
                          }}>
                            {EVENT_LABELS[et] || et}
                          </span>
                        ))}
                      </div>
                      {/* Webhook URL */}
                      <div style={{
                        background: "#f8fafc", border: "1px solid #e2e8f0",
                        borderRadius: 8, padding: "8px 12px",
                        fontFamily: "monospace", fontSize: 11, color: "#334155",
                        display: "flex", alignItems: "center", gap: 8
                      }}>
                        <span style={{ color: "#059669", fontWeight: 700 }}>POST</span>
                        <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {sub.webhook_url}
                        </span>
                        <button
                          onClick={() => { navigator.clipboard.writeText(sub.webhook_url); showToast("URL copied!"); }}
                          style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: 12 }}
                          title="Copy Webhook URL"
                        >📋</button>
                      </div>
                      {/* Automations */}
                      {(sub.auto_trigger_broadcast || sub.auto_create_notice) && (
                        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                          {sub.auto_trigger_broadcast && (
                            <span style={{ background: "#fef3c7", color: "#b45309", border: "1px solid #fde68a", borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 500 }}>
                              ⚡ Auto Broadcast
                            </span>
                          )}
                          {sub.auto_create_notice && (
                            <span style={{ background: "#ecfdf5", color: "#059669", border: "1px solid #a7f3d0", borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 500 }}>
                              📢 Auto Notice
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    {/* Actions */}
                    <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                      <button
                        onClick={() => simulateWebhook(sub)}
                        style={{
                          background: "#eff6ff", border: "1px solid #bfdbfe",
                          borderRadius: 8, color: "#2563eb", padding: "8px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer"
                        }}
                      >▶ Simulate</button>
                      <button
                        onClick={() => toggleWebhook(sub)}
                        style={{
                          background: sub.is_active ? "#fef3c7" : "#ecfdf5",
                          border: `1px solid ${sub.is_active ? "#fde68a" : "#a7f3d0"}`,
                          borderRadius: 8, color: sub.is_active ? "#b45309" : "#059669",
                          padding: "8px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer"
                        }}
                      >{sub.is_active ? "⏸ Pause" : "▶ Resume"}</button>
                      <button
                        onClick={() => deleteWebhook(sub.id)}
                        style={{
                          background: "#fef2f2", border: "1px solid #fecaca",
                          borderRadius: 8, color: "#b91c1c", padding: "8px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer"
                        }}
                        title="Delete webhook"
                      >🗑</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── LOGS TAB ── */}
      {activeTab === "logs" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <h2 className="font-didot" style={{ margin: 0, fontSize: 20, color: "#0f172a", fontFamily: "var(--font-serif), 'Bodoni Moda', 'Didot', serif", fontWeight: 700 }}>Webhook Delivery Logs</h2>
            <button style={btnSecondary} onClick={loadLogs}>↻ Refresh</button>
          </div>

          {webhookLogs.length === 0 ? (
            <div style={{ ...cardStyle, textAlign: "center", padding: 48 }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>📋</div>
              <p style={{ color: "#64748b" }}>No webhook deliveries recorded yet. Use the Simulate button on any subscription to fire a test event.</p>
            </div>
          ) : (
            <div style={{ ...cardStyle, padding: 0, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    {["Time", "Event Type", "Status", "Actions Triggered", "Notes"].map(h => (
                      <th key={h} style={{ padding: "14px 18px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {webhookLogs.map((log, i) => {
                    const statusColor = log.status === "DELIVERED" ? "#059669" : log.status === "FAILED" ? "#dc2626" : "#d97706";
                    return (
                      <tr
                        key={log.id}
                        style={{
                          borderBottom: "1px solid #f1f5f9",
                          background: i % 2 === 0 ? "#ffffff" : "#f8fafc",
                        }}
                      >
                        <td style={{ padding: "14px 18px", fontSize: 12, color: "#64748b", whiteSpace: "nowrap" }}>
                          {new Date(log.received_at).toLocaleString()}
                        </td>
                        <td style={{ padding: "14px 18px" }}>
                          <span style={{ background: "#f5f3ff", color: "#6d28d9", border: "1px solid #ddd6fe", borderRadius: 6, padding: "3px 10px", fontSize: 11, fontWeight: 500 }}>
                            {EVENT_LABELS[log.event_type] || log.event_type}
                          </span>
                        </td>
                        <td style={{ padding: "14px 18px" }}>
                          <span style={{ color: statusColor, fontSize: 12, fontWeight: 600 }}>
                            ● {log.status}
                          </span>
                        </td>
                        <td style={{ padding: "14px 18px" }}>
                          <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                            {log.actions_triggered.length === 0
                              ? <span style={{ color: "#94a3b8", fontSize: 11 }}>—</span>
                              : log.actions_triggered.map(a => (
                                <span key={a} style={{ background: "#ecfdf5", color: "#059669", border: "1px solid #a7f3d0", borderRadius: 5, padding: "2px 8px", fontSize: 10, fontWeight: 500 }}>{a}</span>
                              ))}
                          </div>
                        </td>
                        <td style={{ padding: "14px 18px", fontSize: 12, color: "#64748b", maxWidth: 240 }}>
                          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "block" }}>
                            {log.processing_notes || "—"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ════════════════════════════ SSO MODAL ════════════════════════════ */}
      {showSSOModal && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.4)", backdropFilter: "blur(6px)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 24
        }}>
          <div style={{
            background: "#ffffff", border: "1px solid #e2e8f0", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)",
            borderRadius: 20, width: "100%", maxWidth: 600, maxHeight: "90vh", overflow: "auto", padding: 32
          }}>
            <h3 className="font-didot" style={{ margin: "0 0 24px", color: "#0f172a", fontSize: 20, fontFamily: "var(--font-serif), 'Bodoni Moda', 'Didot', serif", fontWeight: 700 }}>Add SSO Identity Provider</h3>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ fontSize: 12, color: "#475569", fontWeight: 500, display: "block", marginBottom: 6 }}>Provider Name *</label>
                <input style={inputStyle} placeholder="e.g., Integral University Azure AD"
                  value={ssoForm.name} onChange={e => setSSOForm(f => ({ ...f, name: e.target.value }))} />
              </div>

              <div>
                <label style={{ fontSize: 12, color: "#475569", fontWeight: 500, display: "block", marginBottom: 6 }}>Protocol *</label>
                <select style={inputStyle} value={ssoForm.protocol}
                  onChange={e => setSSOForm(f => ({ ...f, protocol: e.target.value }))}>
                  <option value="OIDC">OIDC (OpenID Connect)</option>
                  <option value="OAUTH2">OAuth 2.0</option>
                  <option value="SAML2">SAML 2.0</option>
                  <option value="LDAP">LDAP / Active Directory</option>
                </select>
              </div>

              {["OIDC", "OAUTH2"].includes(ssoForm.protocol) && (
                <>
                  <div>
                    <label style={{ fontSize: 12, color: "#475569", fontWeight: 500, display: "block", marginBottom: 6 }}>Discovery URL (OIDC Well-known)</label>
                    <input style={inputStyle} placeholder="https://login.microsoftonline.com/{tenant}/.well-known/openid-configuration"
                      value={ssoForm.discovery_url} onChange={e => setSSOForm(f => ({ ...f, discovery_url: e.target.value }))} />
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div>
                      <label style={{ fontSize: 12, color: "#475569", fontWeight: 500, display: "block", marginBottom: 6 }}>Client ID</label>
                      <input style={inputStyle} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                        value={ssoForm.client_id} onChange={e => setSSOForm(f => ({ ...f, client_id: e.target.value }))} />
                    </div>
                    <div>
                      <label style={{ fontSize: 12, color: "#475569", fontWeight: 500, display: "block", marginBottom: 6 }}>Client Secret</label>
                      <input style={inputStyle} type="password" placeholder="••••••••"
                        value={ssoForm.client_secret} onChange={e => setSSOForm(f => ({ ...f, client_secret: e.target.value }))} />
                    </div>
                  </div>
                </>
              )}

              {ssoForm.protocol === "SAML2" && (
                <>
                  <div>
                    <label style={{ fontSize: 12, color: "#475569", fontWeight: 500, display: "block", marginBottom: 6 }}>Entity ID</label>
                    <input style={inputStyle} placeholder="https://idp.youruniversity.edu/saml2/idp"
                      value={ssoForm.entity_id} onChange={e => setSSOForm(f => ({ ...f, entity_id: e.target.value }))} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, color: "#475569", fontWeight: 500, display: "block", marginBottom: 6 }}>SSO URL</label>
                    <input style={inputStyle} placeholder="https://idp.youruniversity.edu/saml2/sso"
                      value={ssoForm.sso_url} onChange={e => setSSOForm(f => ({ ...f, sso_url: e.target.value }))} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, color: "#475569", fontWeight: 500, display: "block", marginBottom: 6 }}>IdP Certificate (PEM)</label>
                    <textarea style={{ ...inputStyle, minHeight: 100, resize: "vertical" }}
                      placeholder="-----BEGIN CERTIFICATE-----&#10;...&#10;-----END CERTIFICATE-----"
                      value={ssoForm.idp_certificate} onChange={e => setSSOForm(f => ({ ...f, idp_certificate: e.target.value }))} />
                  </div>
                </>
              )}

              {ssoForm.protocol === "LDAP" && (
                <>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div>
                      <label style={{ fontSize: 12, color: "#475569", fontWeight: 500, display: "block", marginBottom: 6 }}>LDAP Server</label>
                      <input style={inputStyle} placeholder="ldaps://ldap.youruniversity.edu"
                        value={ssoForm.ldap_server} onChange={e => setSSOForm(f => ({ ...f, ldap_server: e.target.value }))} />
                    </div>
                    <div>
                      <label style={{ fontSize: 12, color: "#475569", fontWeight: 500, display: "block", marginBottom: 6 }}>Base DN</label>
                      <input style={inputStyle} placeholder="dc=youruniversity,dc=edu"
                        value={ssoForm.ldap_base_dn} onChange={e => setSSOForm(f => ({ ...f, ldap_base_dn: e.target.value }))} />
                    </div>
                  </div>
                </>
              )}

              {/* Toggles */}
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                {[
                  { key: "is_default", label: "Set as Default" },
                  { key: "allow_jit_provisioning", label: "JIT Provisioning" },
                  { key: "enforce_mfa", label: "Enforce MFA" },
                ].map(({ key, label }) => (
                  <label key={key} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", color: "#334155", fontSize: 13, fontWeight: 500 }}>
                    <input type="checkbox"
                      checked={ssoForm[key as keyof typeof ssoForm] as boolean}
                      onChange={e => setSSOForm(f => ({ ...f, [key]: e.target.checked }))}
                      style={{ accentColor: "#6366f1", width: 16, height: 16 }}
                    />
                    {label}
                  </label>
                ))}
              </div>

              <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 8 }}>
                <button style={btnSecondary} onClick={() => setShowSSOModal(false)}>Cancel</button>
                <button style={{ ...btnPrimary, opacity: loading ? 0.6 : 1 }} onClick={createSSO} disabled={loading}>
                  {loading ? "Saving…" : "Add SSO Provider"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════ WEBHOOK MODAL ════════════════════════════ */}
      {showWHModal && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.4)", backdropFilter: "blur(6px)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 24
        }}>
          <div style={{
            background: "#ffffff", border: "1px solid #e2e8f0", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)",
            borderRadius: 20, width: "100%", maxWidth: 560, maxHeight: "90vh", overflow: "auto", padding: 32
          }}>
            <h3 className="font-didot" style={{ margin: "0 0 24px", color: "#0f172a", fontSize: 20, fontFamily: "var(--font-serif), 'Bodoni Moda', 'Didot', serif", fontWeight: 700 }}>New ERP Webhook Subscription</h3>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ fontSize: 12, color: "#475569", fontWeight: 500, display: "block", marginBottom: 6 }}>Subscription Name *</label>
                <input style={inputStyle} placeholder="e.g., Banner Student Enrollment Feed"
                  value={whForm.name} onChange={e => setWHForm(f => ({ ...f, name: e.target.value }))} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "#475569", fontWeight: 500, display: "block", marginBottom: 6 }}>ERP / SIS System *</label>
                  <select style={inputStyle} value={whForm.erp_system}
                    onChange={e => setWHForm(f => ({ ...f, erp_system: e.target.value }))}>
                    <option value="CUSTOM_SIS">Custom SIS</option>
                    <option value="SAP">SAP</option>
                    <option value="ORACLE">Oracle</option>
                    <option value="BANNER">Banner</option>
                    <option value="PEOPLESOFT">PeopleSoft</option>
                    <option value="SALESFORCE">Salesforce</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "#475569", fontWeight: 500, display: "block", marginBottom: 6 }}>Webhook Secret Token</label>
                  <input style={inputStyle} placeholder="HMAC secret (optional)"
                    value={whForm.secret_token} onChange={e => setWHForm(f => ({ ...f, secret_token: e.target.value }))} />
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, color: "#475569", fontWeight: 500, display: "block", marginBottom: 6 }}>Description</label>
                <textarea style={{ ...inputStyle, minHeight: 70, resize: "vertical" }}
                  placeholder="Describe what this subscription handles…"
                  value={whForm.description} onChange={e => setWHForm(f => ({ ...f, description: e.target.value }))} />
              </div>

              <div>
                <label style={{ fontSize: 12, color: "#475569", fontWeight: 500, display: "block", marginBottom: 8 }}>Event Types * (select all that apply)</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {Object.entries(EVENT_LABELS).map(([key, label]) => {
                    const selected = whForm.event_types.includes(key);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setWHForm(f => ({
                          ...f,
                          event_types: selected
                            ? f.event_types.filter(e => e !== key)
                            : [...f.event_types, key]
                        }))}
                        style={{
                          background: selected ? "#e0e7ff" : "#f8fafc",
                          border: `1px solid ${selected ? "#6366f1" : "#e2e8f0"}`,
                          borderRadius: 8, color: selected ? "#4338ca" : "#64748b",
                          fontWeight: selected ? 600 : 500,
                          padding: "6px 12px", fontSize: 12, cursor: "pointer", transition: "all 0.15s"
                        }}
                      >{label}</button>
                    );
                  })}
                </div>
              </div>

              {/* Automations */}
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 12, padding: "16px" }}>
                <p style={{ margin: "0 0 12px", fontSize: 12, color: "#64748b", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Automation Triggers</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[
                    { key: "auto_trigger_broadcast", label: "Auto-trigger Smart Broadcast on enrollment events", icon: "📢" },
                    { key: "auto_create_notice", label: "Auto-create Notice on timetable change events", icon: "📋" },
                  ].map(({ key, label, icon }) => (
                    <label key={key} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", color: "#334155", fontSize: 13 }}>
                      <input type="checkbox"
                        checked={whForm[key as keyof typeof whForm] as boolean}
                        onChange={e => setWHForm(f => ({ ...f, [key]: e.target.checked }))}
                        style={{ accentColor: "#6366f1", width: 16, height: 16 }}
                      />
                      {icon} {label}
                    </label>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 8 }}>
                <button style={btnSecondary} onClick={() => setShowWHModal(false)}>Cancel</button>
                <button style={{ ...btnPrimary, opacity: loading ? 0.6 : 1 }} onClick={createWebhook} disabled={loading}>
                  {loading ? "Saving…" : "Create Subscription"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════ SSO TEST RESULT OVERLAY ════════════════════ */}
      {testResult && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.4)", backdropFilter: "blur(6px)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 24
        }}>
          <div style={{
            background: "#ffffff", border: `1px solid ${testResult.success ? "#a7f3d0" : "#fecaca"}`,
            boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)",
            borderRadius: 20, width: "100%", maxWidth: 480, padding: 32
          }}>
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div style={{ fontSize: 56, marginBottom: 12 }}>{testResult.success ? "✅" : "❌"}</div>
              <h3 style={{ margin: "0 0 4px", color: testResult.success ? "#059669" : "#dc2626", fontSize: 20 }}>
                SSO {testResult.success ? "Connected" : "Failed"}
              </h3>
              <p style={{ margin: 0, color: "#64748b", fontSize: 13 }}>{testResult.protocol} Provider Test</p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { label: "Endpoint Reachable", val: testResult.endpoint_reachable ? "✓ Yes" : "✗ No", ok: testResult.endpoint_reachable },
                { label: "Certificate Valid", val: testResult.certificate_valid == null ? "N/A" : testResult.certificate_valid ? "✓ Yes" : "✗ No", ok: testResult.certificate_valid ?? true },
                { label: "Latency", val: `${testResult.latency_ms} ms`, ok: testResult.latency_ms < 500 },
              ].map(row => (
                <div key={row.label} style={{
                  display: "flex", justifyContent: "space-between",
                  background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: "12px 16px"
                }}>
                  <span style={{ color: "#64748b", fontSize: 13 }}>{row.label}</span>
                  <span style={{ color: row.ok ? "#059669" : "#dc2626", fontWeight: 600, fontSize: 13 }}>{row.val}</span>
                </div>
              ))}
              {testResult.claims_received && (
                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: "12px 16px" }}>
                  <p style={{ margin: "0 0 8px", color: "#64748b", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>Sample Claims</p>
                  {Object.entries(testResult.claims_received).map(([k, v]) => (
                    <div key={k} style={{ display: "flex", gap: 8, fontSize: 12 }}>
                      <span style={{ color: "#4f46e5", fontFamily: "monospace", fontWeight: 600 }}>{k}:</span>
                      <span style={{ color: "#334155" }}>{v}</span>
                    </div>
                  ))}
                </div>
              )}
              {testResult.error && (
                <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "12px 16px" }}>
                  <p style={{ margin: 0, color: "#dc2626", fontSize: 13 }}>{testResult.error}</p>
                </div>
              )}
            </div>

            <button style={{ ...btnPrimary, width: "100%", marginTop: 20, textAlign: "center" }} onClick={() => setTestResult(null)}>
              Close
            </button>
          </div>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 3px; }
        select option { background: #ffffff; color: #0f172a; }
      `}</style>
    </div>
  );
}
