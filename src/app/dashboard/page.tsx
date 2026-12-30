"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PLAN_LIMITS, PAID_PLANS, PlanKey, formatArs } from "@/lib/plans";
import {
  Sparkles,
  Bot,
  Layers,
  BarChart3,
  MessageSquare,
  FlaskConical,
  Calculator,
  Save,
  CheckCircle2,
  XCircle,
  AlertCircle,
  User,
  LogOut,
  LogIn,
  ChevronRight,
  ChevronLeft,
  Calendar,
  Send,
  Phone,
  Video,
  Shield,
  Clock,
  Zap,
  Flame,
  Check,
  Search,
  Plus,
  PlayCircle,
  CheckCheck,
  Link as LinkIcon,
  HelpCircle,
  Settings2,
  Share2,
  TrendingUp,
  Trash2,
  X,
  RefreshCw,
  Eye,
  MessageCircle,
  Image as ImageIcon,
} from "lucide-react";
import InstagramIntegrationBadge from "@/components/InstagramIntegrationBadge";
import PostsAndComments from "@/components/PostsAndComments";

// Iconos personalizados para Meta Instagram y WhatsApp (estilo ZeroChats)
function InstagramIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function WhatsAppIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.23 8.23 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.45 0-2.88-.38-4.13-1.11l-.3-.17-3.12.82.83-3.04-.19-.31a8.21 8.21 0 0 1-1.26-4.43c0-4.54 3.7-8.24 8.24-8.24m4.52 11.66c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.13-1.06-.39-2.02-1.24-.75-.67-1.25-1.49-1.39-1.74-.15-.25-.02-.39.11-.51.11-.11.25-.29.37-.44.13-.14.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.56-1.35-.77-1.85-.2-.49-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.13.17 1.78 2.71 4.3 3.8 2.53 1.09 2.53.73 2.99.69.45-.04 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.06-.12-.22-.19-.47-.32z"/>
    </svg>
  );
}

export default function App() {
  // Navigation
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"wizard" | "campaigns" | "metrics" | "inbox" | "posts" | "sandbox">("wizard");
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Auth state
  const [user, setUser] = useState<{ id: number; email: string; name: string | null; plan?: string; subscriptionStatus?: string } | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // Metrics and CRM data (previously hardcoded)
  const [metrics, setMetrics] = useState({
    conversations: 0,
    messagesProcessed: 0,
    commentsProcessed: 0,
    qualifiedLeads: 0,
    callsScheduled: 0,
    pipeline: 0,
    accountsConnected: 0,
    accountsWithIssues: 0,
  });
  const [dashboardLeads, setDashboardLeads] = useState<Array<{ id: number; status: string; createdAt: string }>>([]);
  const [dashboardConversations, setDashboardConversations] = useState<
    Array<{
      id: number;
      instagramUsername: string;
      instagramUserId: string;
      status: string;
      history: string;
      updatedAt: string;
      lastUserMessageAt?: string | null;
      lastOutboundAt?: string | null;
    }>
  >([]);
  const [crmLeads, setCrmLeads] = useState<Array<Record<string, unknown>>>([]);
  const [campaigns, setCampaigns] = useState({
    activeAccounts: 0,
    commentsToday: 0,
    messagesToday: 0,
    totalComments: 0,
    triggerRate: 0,
    antibanIssues: 0,
  });
  const [campaignReels, setCampaignReels] = useState<
    Array<{ id: string; title: string; views: string; comments: number; keyword: string; status: string }>
  >([]);

  // Inbox state
  const [selectedConversationId, setSelectedConversationId] = useState<number | null>(null);
  const [inboxSearch, setInboxSearch] = useState("");
  const [inboxInput, setInboxInput] = useState("");
  const [inboxSending, setInboxSending] = useState(false);

  // Sandbox state
  const [sandboxReply, setSandboxReply] = useState("");
  const [sandboxLoading, setSandboxLoading] = useState(false);

  // Instagram accounts state (Multi-tenant ZeroChats style)
  const [igAccounts, setIgAccounts] = useState<
    Array<{
      id: number;
      username: string;
      instagramId: string;
      pageId?: string;
      pageName?: string | null;
      profilePictureUrl?: string | null;
      expiresAt?: string;
      revokedAt?: string;
      lastErrorAt?: string;
      lastErrorKind?: string;
    }>
  >([]);
  const [isAccountsModalOpen, setIsAccountsModalOpen] = useState(false);
  const [newIgUsername, setNewIgUsername] = useState("");
  const [newIgId, setNewIgId] = useState("");
  const [newIgToken, setNewIgToken] = useState("");
  const [connectLoading, setConnectLoading] = useState(false);
  const [connectError, setConnectError] = useState<string | null>(null);
  const [showManualConnect, setShowManualConnect] = useState(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "error">("success");

  // Save loading
  const [isSaving, setIsSaving] = useState(false);

  // Plan / Billing (MercadoPago)
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [preferredPlan, setPreferredPlan] = useState<string | null>(null);
  const [billingLoading, setBillingLoading] = useState<string | null>(null);

  // Consumo de IA del mes actual (respuestas, cupo y costo estimado)
  const [aiUsage, setAiUsage] = useState<{
    plan: string;
    planName: string;
    limit: number | null;
    used: number;
    remaining: number | null;
    percent: number;
    allowed: boolean;
    costUsd: number;
    monthStart: string;
    monthEnd: string;
    trialDaysLeft?: number | null;
    trialEndsAt?: string | null;
    trialExpired?: boolean;
  } | null>(null);

  const refreshAiUsage = async () => {
    try {
      const res = await fetch("/api/usage");
      if (res.ok) {
        const data = await res.json();
        if (data?.usage) setAiUsage(data.usage);
      }
    } catch (e) {
      console.error("Error loading AI usage:", e);
    }
  };

  // Setter configuration state (matched to Prisma schema)
  const [config, setConfig] = useState({
    businessName: "Settingfly",
    offerDescription: "Automatización de ventas para Instagram y cualificación con IA para agencias y creadores",
    targetAudience: "Dueños de agencias B2B, formadores y negocios que reciben +20 DMs diarios",
    priceRange: "$500 - $1,500 USD",
    setterName: "Asistente Settingfly",
    tone: "cercano",
    useEmojis: "moderado",
    dialect: "rioplatense",
    bookingType: "calendly",
    bookingUrl: "https://settingfly.com/demo",
    ctaHook: "Sesión de diagnóstico de 15 minutos sin costo",
    keywords: ["INFO", "QUIERO", "PRECIO", "AGENDA"],
    triggerComments: true,
    triggerDms: true,
    triggerStories: false,
    qualificationQ1: "¿Actualmente ya tenés un negocio en marcha o estás por comenzar?",
    qualificationQ2: "¿Qué volumen aproximado de prospectos o consultas recibís por semana?",
    qualificationQ3: "¿Cuentas con presupuesto para invertir en delegar esto si encaja con tu negocio?",
    faqPrice: "Tenemos planes a medida desde $500/mes. En la llamada de 15 min vemos exactamente qué arquitectura te rinde mejor.",
    faqInfo: "Te entiendo perfectamente. Como armamos una solución a medida, en la sesión de 15 min te comparto pantalla y te muestro el embudo funcionando en vivo.",
    faqTime: "¡Totalmente entendible! Justamente implementamos el asistente virtual con IA para liberarte 20h semanales. Si quieres te dejo el link para cuando te liberes.",
    noClosedPrices: true,
    noRefundPromises: true,
    disqualifyPolite: true,
    customRedLines: "Nunca insultar, no hablar de política, ni prometer números de facturación irreales.",
    scheduleMode: "TwentyFourSeven",
    timezone: "America/Argentina/Buenos_Aires",
    delayMin: 15,
    delayMax: 30,
    takeoverOnRequest: true,
    takeoverOnScheduled: true,
    aiEnabled: true,
  });

  // Simulator test message override
  const [simProspectMsg, setSimProspectMsg] = useState("¡Hola! Vi el reel de automatización, ¿me pasan info y precios?");
  const [simSetterOverride, setSimSetterOverride] = useState<string | null>(null);

  const triggerToast = (msg: string, type: "success" | "error" = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage(null);
    }, type === "error" ? 12000 : 3500);
  };

  // Check auth and load config on mount
  useEffect(() => {
    async function loadInitialData() {
      try {
        const authRes = await fetch("/api/auth/me");
          if (authRes.ok) {
          const authData = await authRes.json();
          if (authData.user) {
            setUser(authData.user);
            if (authData.user.igAccounts) {
              setIgAccounts(authData.user.igAccounts);
            }
            if (authData.user.setterConfig) {
              const sc = authData.user.setterConfig;
              setConfig((prev) => ({
                ...prev,
                ...sc,
                keywords: Array.isArray(sc.keywords) ? sc.keywords : prev.keywords,
              }));
            }
          } else {
            router.replace("/login"); // Redirect to login if not authenticated
          }
        } else {
          router.replace("/login"); // Redirect to login if auth check fails
        }
      } catch (e) {
        console.error("Error loading user session:", e);
      }

      // Si volvió del checkout de MercadoPago, sincronizar el estado real de la suscripción
      if (typeof window !== "undefined") {
        const checkoutState = new URLSearchParams(window.location.search).get("checkout");
        if (checkoutState) {
          try {
            const syncRes = await fetch("/api/billing/sync");
            const syncData = syncRes.ok ? await syncRes.json() : null;
            if (syncData?.plan) {
              setUser((prev) =>
                prev
                  ? {
                      ...prev,
                      plan: syncData.plan,
                      subscriptionStatus: syncData.subscriptionStatus,
                    }
                  : prev
              );
              if (syncData.plan !== "free" && syncData.subscriptionStatus === "active") {
                const planName =
                  PLAN_LIMITS[syncData.plan as PlanKey]?.name ?? syncData.plan;
                triggerToast(`¡Pago confirmado! Tu plan ${planName} está activo.`, "success");
              } else if (checkoutState === "success") {
                triggerToast(
                  "Pago recibido. Estamos confirmando tu suscripción con MercadoPago...",
                  "success"
                );
              } else if (checkoutState === "pending") {
                triggerToast("Tu pago quedó pendiente de confirmación.", "success");
              }
            }
            if (checkoutState === "failure") {
              triggerToast("El pago no se completó. Podés intentarlo de nuevo.", "error");
            }
            const url = new URL(window.location.href);
            url.searchParams.delete("checkout");
            window.history.replaceState({}, "", url.pathname + url.search);
            await refreshAiUsage();
          } catch (e) {
            console.error("Error sincronizando pago de MercadoPago:", e);
          }
        }
      }

      // Cargar métricas desde API real
      try {
        const metricsRes = await fetch("/api/metrics");
        if (metricsRes.ok) {
          const metricsData = await metricsRes.json();
          setMetrics(metricsData.metrics);
          setDashboardLeads(metricsData.leads);
        }
      } catch (e) {
        console.error("Error loading metrics:", e);
      }

      // Cargar consumo de IA del mes
      await refreshAiUsage();

      // Si el usuario viene de elegir un plan en /#precios y registrarse:
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const requestedPlan = params.get("plan");
        const onboarding = params.get("onboarding");
        if (requestedPlan && ["starter", "pro", "agencia"].includes(requestedPlan)) {
          setPreferredPlan(requestedPlan);
          setIsPlanModalOpen(true);
          window.history.replaceState({}, "", window.location.pathname);
        } else if (onboarding === "1") {
          triggerToast("¡Cuenta creada! Completá el formulario para configurar tu asistente virtual con IA.", "success");
          window.history.replaceState({}, "", window.location.pathname);
        }
      }

      // Cargar conversaciones desde API real
      try {
        const conversationsRes = await fetch("/api/conversations");
        if (conversationsRes.ok) {
          const conversationsData = await conversationsRes.json();
          const list = Array.isArray(conversationsData.conversations)
            ? conversationsData.conversations
            : [];
          setDashboardConversations(list);
          if (list.length > 0) {
            setSelectedConversationId((prev) => prev ?? list[0].id);
          }
        }
      } catch (e) {
        console.error("Error loading conversations:", e);
      }

      // Cargar estadísticas de campañas / triggers
      try {
        const campaignsRes = await fetch("/api/campaigns");
        if (campaignsRes.ok) {
          const campaignsData = await campaignsRes.json();
          if (campaignsData.campaigns) setCampaigns(campaignsData.campaigns);
          if (Array.isArray(campaignsData.reels)) setCampaignReels(campaignsData.reels);
        }
      } catch (e) {
        console.error("Error loading campaigns:", e);
      }

      // Cargar leads desde API real (para el panel CRM)
      try {
        const crmLeadsRes = await fetch("/api/crm/leads");
        if (crmLeadsRes.ok) {
          const crmLeadsData = await crmLeadsRes.json();
          setCrmLeads(crmLeadsData.leads);
        }
      } catch (e) {
        console.error("Error loading CRM leads:", e);
      }
    }
    loadInitialData();

    // Comprobar parámetros devueltos por el callback de Meta OAuth
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const metaSuccess = urlParams.get("meta_success");
      const metaError = urlParams.get("meta_error");
      const connectedCount = urlParams.get("connected");

      if (metaSuccess) {
        triggerToast(`¡Conexión exitosa con Meta! (${connectedCount || 1} cuenta/s vinculadas)`);
        window.history.replaceState({}, document.title, window.location.pathname);
      } else if (metaError) {
        const decoded = decodeURIComponent(metaError);
        setConnectError(decoded);
        setIsAccountsModalOpen(true);
        triggerToast(`Error al conectar con Meta: ${decoded}`, "error");
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  }, []);

  // Save config to MySQL
  const handleSaveConfig = async () => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/setter/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });

      if (res.ok) {
        triggerToast("¡Configuración sincronizada y guardada en MySQL!");
      } else {
        const data = await res.json();
        if (res.status === 401) {
          setIsAuthModalOpen(true);
          triggerToast("Inicia sesión para guardar tus cambios.", "error");
        } else {
          triggerToast(data.error || "Error al guardar.", "error");
        }
      }
    } catch {
      triggerToast("Error de conexión al servidor.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  // Auth handler
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    try {
      const endpoint = authMode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload = authMode === "login" 
        ? { email: authEmail, password: authPassword }
        : { email: authEmail, password: authPassword, name: authName };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Ocurrió un error.");
        setAuthLoading(false);
        return;
      }

      setUser(data.user);
      setIsAuthModalOpen(false);
      setAuthPassword("");
      triggerToast(authMode === "login" ? "¡Sesión iniciada con éxito!" : "¡Cuenta creada exitosamente!");

      // Refresh config
      const cfgRes = await fetch("/api/setter/config");
      if (cfgRes.ok) {
        const cfgData = await cfgRes.json();
        if (cfgData.config) {
          setConfig((prev) => ({
            ...prev,
            ...cfgData.config,
            keywords: Array.isArray(cfgData.config.keywords) ? cfgData.config.keywords : prev.keywords,
          }));
        }
      }
    } catch {
      setAuthError("Error de comunicación con el servidor.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      setIgAccounts([]);
      triggerToast("Sesión cerrada.");
    } catch {
      triggerToast("Error al cerrar sesión.", "error");
    }
  };

  // Inicia el checkout en MercadoPago para el plan elegido
  const handleUpgrade = async (planKey: string) => {
    if (!user) {
      setIsAuthModalOpen(true);
      triggerToast("Inicia sesión para elegir tu plan.", "error");
      return;
    }
    setBillingLoading(planKey);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planKey }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.url) {
        window.location.href = data.url;
        return;
      }
      triggerToast(data?.error || "No se pudo iniciar el pago.", "error");
    } catch {
      triggerToast("Error de conexión al iniciar el pago.", "error");
    } finally {
      setBillingLoading(null);
    }
  };

  const fetchIgAccounts = async () => {
    try {
      const res = await fetch("/api/instagram/accounts");
      if (res.ok) {
        const data = await res.json();
        setIgAccounts(data.accounts || []);
      }
    } catch (err) {
      console.error("Error fetching IG accounts:", err);
    }
  };

  const handleConnectIgAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setConnectLoading(true);
    setConnectError(null);
    try {
      const res = await fetch("/api/instagram/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: newIgUsername,
          instagramId: newIgId,
          accessToken: newIgToken,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        triggerToast(`¡Cuenta @${newIgUsername.replace(/^@/, "")} vinculada exitosamente!`);
        setNewIgUsername("");
        setNewIgId("");
        setNewIgToken("");
        fetchIgAccounts();
      } else {
        setConnectError(data.error || "Error al conectar la cuenta.");
      }
    } catch {
      setConnectError("Error de comunicación con el servidor.");
    } finally {
      setConnectLoading(false);
    }
  };

  const handleDisconnectIgAccount = async (id: number) => {
    if (!confirm("¿Deseas desconectar esta cuenta de Instagram?")) return;
    try {
      const res = await fetch(`/api/instagram/accounts?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        triggerToast("Cuenta de Instagram desconectada.");
        fetchIgAccounts();
      } else {
        triggerToast("No se pudo desconectar la cuenta.", "error");
      }
    } catch {
      triggerToast("Error de conexión.", "error");
    }
  };

  /* ----------------------------- Inbox real ----------------------------- */

  const parseConversationHistory = (
    raw: unknown
  ): Array<{ role: "user" | "assistant"; content: string; timestamp?: string }> => {
    if (Array.isArray(raw)) return raw;
    if (typeof raw === "string" && raw.trim()) {
      try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  };

  const selectedConversation =
    dashboardConversations.find((conv) => conv.id === selectedConversationId) ??
    dashboardConversations[0] ??
    null;

  const conversationStatusLabel = (status: string) => {
    switch (status) {
      case "ready_for_call":
        return "Cualificado";
      case "booked":
        return "Agendado";
      case "human_takeover":
        return "Control humano";
      case "qualifying":
        return "Cualificando";
      case "new":
        return "Nueva";
      default:
        return status;
    }
  };

  const filteredConversations = dashboardConversations.filter((conv) =>
    conv.instagramUsername.toLowerCase().includes(inboxSearch.trim().toLowerCase())
  );

  const refetchConversations = async () => {
    try {
      const res = await fetch("/api/conversations");
      if (res.ok) {
        const data = await res.json();
        setDashboardConversations(Array.isArray(data.conversations) ? data.conversations : []);
      }
    } catch (err) {
      console.error("Error al refrescar conversaciones:", err);
    }
  };

  const handleToggleHumanTakeover = async () => {
    if (!selectedConversation) return;
    const nextStatus =
      selectedConversation.status === "human_takeover" ? "qualifying" : "human_takeover";
    try {
      const res = await fetch("/api/conversations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selectedConversation.id, status: nextStatus }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        triggerToast(data?.error || "No se pudo actualizar la conversación.", "error");
        return;
      }
      setDashboardConversations((prev) =>
        prev.map((conv) =>
          conv.id === selectedConversation.id ? { ...conv, status: nextStatus } : conv
        )
      );
      triggerToast(
        nextStatus === "human_takeover"
          ? "Control humano activado. La IA queda pausada para esta conversación."
          : "IA reactivada para esta conversación."
      );
    } catch {
      triggerToast("Error de conexión al actualizar la conversación.", "error");
    }
  };

  const handleSendInboxMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConversation || !inboxInput.trim() || inboxSending) return;

    setInboxSending(true);
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selectedConversation.id, message: inboxInput.trim() }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        triggerToast(data?.error || "No se pudo enviar el mensaje.", "error");
        return;
      }
      setInboxInput("");
      triggerToast("Mensaje enviado por Instagram.");
      await refetchConversations();
    } catch {
      triggerToast("Error de conexión al enviar el mensaje.", "error");
    } finally {
      setInboxSending(false);
    }
  };

  /* ---------------------------- Sandbox real ---------------------------- */

  const handleRunSandbox = async () => {
    if (!simProspectMsg.trim() || sandboxLoading) return;
    setSandboxLoading(true);
    setSandboxReply("");
    try {
      const res = await fetch("/api/setter/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          config,
          messages: [{ role: "user", content: simProspectMsg.trim() }],
          userMessage: simProspectMsg.trim(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.reply) {
        setSandboxReply(data.reply);
        refreshAiUsage();
      } else {
        triggerToast(data?.error || "No se pudo generar la respuesta.", "error");
      }
    } catch {
      triggerToast("Error de conexión al simular.", "error");
    } finally {
      setSandboxLoading(false);
    }
  };

  // Get dynamic greeting based on dialect
  const getSimGreeting = () => {
    if (config.dialect === "rioplatense") {
      return `¡Qué hacés crack! Qué bueno que nos escribís. Sí, de una te paso la data completa de ${config.businessName}.`;
    }
    if (config.dialect === "espana") {
      return `¡Muy buenas! Un placer saludarte. Enseguida te paso los detalles completos de ${config.businessName}.`;
    }
    return `¡Hola! Qué gusto saludarte. Con todo gusto te comparto la información de ${config.businessName} enseguida.`;
  };

  // Interactive iPhone Chat Simulator State
  const [simChat, setSimChat] = useState<
    Array<{ id: string; role: "user" | "assistant"; content: string; hasBooking?: boolean }>
  >([
    {
      id: "1",
      role: "user",
      content: "¡Hola! Vi el reel de automatización, ¿me pasan info y precios?",
    },
    {
      id: "2",
      role: "assistant",
      content: "¡Qué hacés crack! Qué bueno que nos escribís. Sí, de una te paso la data completa de Settingfly.",
    },
    {
      id: "3",
      role: "assistant",
      content: "¿Actualmente ya tenés un negocio en marcha o estás por comenzar?",
    },
  ]);
  const [simInput, setSimInput] = useState("");
  const [simIsThinking, setSimIsThinking] = useState(false);
  const simChatEndRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    simChatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [simChat, simIsThinking]);

  const handleResetSimChat = () => {
    setSimChat([
      {
        id: Date.now().toString() + "_1",
        role: "user",
        content: "¡Hola! Vi el reel de automatización, ¿me pasan info y precios?",
      },
      {
        id: Date.now().toString() + "_2",
        role: "assistant",
        content: getSimGreeting(),
      },
      {
        id: Date.now().toString() + "_3",
        role: "assistant",
        content: config.qualificationQ1 || "¿Actualmente ya tenés un negocio en marcha o estás por comenzar?",
      },
    ]);
  };

  const handleSendSimMessage = async (customText?: string) => {
    const textToSend = typeof customText === "string" ? customText : simInput;
    if (!textToSend.trim() || simIsThinking) return;

    const userText = textToSend.trim();
    setSimInput("");

    const newChat = [
      ...simChat,
      { id: Date.now().toString(), role: "user" as const, content: userText },
    ];
    setSimChat(newChat);
    setSimIsThinking(true);

    try {
      const res = await fetch("/api/setter/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          config,
          messages: newChat.map((m) => ({ role: m.role, content: m.content })),
          userMessage: userText,
        }),
      });

      const data = await res.json();
      if (res.ok && data.reply) {
        refreshAiUsage();
        const replyLower = data.reply.toLowerCase();
        const hasBooking =
          (config.bookingUrl && data.reply.includes(config.bookingUrl)) ||
          replyLower.includes("calendly") ||
          replyLower.includes("agend") ||
          replyLower.includes("llamada") ||
          replyLower.includes("sesión");

        setSimChat((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: data.reply,
            hasBooking,
          },
        ]);
      } else {
        if (res.status === 429) {
          triggerToast(data?.error || "Alcanzaste el cupo mensual de respuestas IA.", "error");
          refreshAiUsage();
        }
        setSimChat((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: "¡Totalmente! En una sesión corta de 15 min vemos los detalles específicos. ¿Te paso el enlace?",
            hasBooking: true,
          },
        ]);
      }
    } catch {
      setSimChat((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "¡Genial! Justamente adaptamos la solución a lo que necesitás. ¿Qué día te queda más cómodo para una breve llamada?",
          hasBooking: true,
        },
      ]);
    } finally {
      setSimIsThinking(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#14161b] text-slate-100 font-sans antialiased overflow-hidden select-none">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-5 py-3 rounded-2xl shadow-2xl transition-all border ${
            toastType === "success"
              ? "bg-[#1a1d24] text-[#d4ff00] border-[#d4ff00]/40 shadow-neon-lime"
              : "bg-[#1a1d24] text-rose-400 border-rose-500/40"
          }`}
        >
          {toastType === "success" ? <CheckCircle2 className="size-5" /> : <AlertCircle className="size-5" />}
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Plan / Billing Modal */}
      {isPlanModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-fadeIn">
          <div className="bg-[#1a1d24] border border-white/[0.1] rounded-3xl p-7 w-full max-w-3xl shadow-2xl relative">
            <button
              onClick={() => setIsPlanModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-full hover:bg-white/[0.05]"
            >
              <XCircle className="size-6" />
            </button>

            <h3 className="text-lg font-heading font-bold text-white mb-1">Plan y Facturación</h3>
            <p className="text-xs text-slate-400 mb-6">
              El pago se procesa de forma segura. Tu plan se activa automáticamente al confirmarse el cobro.
            </p>

            {aiUsage && (() => {
              const isUnlimited = aiUsage.limit === null;
              const remaining = aiUsage.remaining ?? 0;
              const remainingPercent = isUnlimited
                ? 100
                : aiUsage.limit
                ? Math.max(0, Math.min(100, Math.round((remaining / aiUsage.limit) * 100)))
                : 0;
              const isTrialExpired = Boolean(aiUsage.trialExpired);
              const isExhausted = isTrialExpired || (!isUnlimited && remaining <= 0);
              const isLow = !isUnlimited && !isExhausted && remainingPercent <= 20;

              return (
                <div
                  className={`mb-6 rounded-2xl border p-5 ${
                    isExhausted
                      ? "border-rose-500/40 bg-rose-500/[0.06]"
                      : isLow
                      ? "border-amber-500/35 bg-amber-500/[0.06]"
                      : "border-[#00f2fe]/25 bg-[#14161b]/70"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                    <div className="flex flex-col">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                        Mensajes disponibles (cuenta regresiva)
                      </span>
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <span
                          className={`text-3xl font-heading font-extrabold tabular-nums ${
                            isExhausted
                              ? "text-rose-400"
                              : isLow
                              ? "text-amber-300"
                              : "text-[#00f2fe]"
                          }`}
                        >
                          {isUnlimited ? "∞" : remaining.toLocaleString("es-AR")}
                        </span>
                        <span className="text-xs text-slate-400">
                          {isUnlimited
                            ? "respuestas ilimitadas"
                            : `de ${aiUsage.limit?.toLocaleString("es-AR")} restantes este mes`}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-block text-[10px] font-mono uppercase px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/[0.1] text-slate-200">
                        Plan {aiUsage.planName}
                      </span>
                      <p className="text-[11px] font-mono text-slate-400 mt-1.5">
                        {aiUsage.used.toLocaleString("es-AR")} consumidas
                      </p>
                    </div>
                  </div>
                  <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isExhausted
                          ? "bg-rose-400"
                          : isLow
                          ? "bg-amber-400"
                          : "bg-gradient-to-r from-[#00f2fe] to-[#d4ff00]"
                      }`}
                      style={{ width: `${remainingPercent}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mt-2.5 text-[11px] text-slate-400">
                    <span>
                      {isTrialExpired
                        ? "Tu prueba gratis de 7 días finalizó. Elegí un plan para seguir respondiendo con IA."
                        : isExhausted
                        ? "Sin mensajes disponibles: la IA está en pausa hasta el próximo mes o hasta mejorar tu plan."
                        : isLow
                        ? "Te quedan pocos mensajes disponibles."
                        : `Queda ${remainingPercent}% de tu cupo.`}
                    </span>
                    <span className="font-mono text-slate-500">
                      {aiUsage.trialDaysLeft !== null && aiUsage.trialDaysLeft !== undefined
                        ? isTrialExpired
                          ? "Prueba vencida"
                          : `Prueba gratis: ${aiUsage.trialDaysLeft} ${aiUsage.trialDaysLeft === 1 ? "día restante" : "días restantes"}`
                        : "Se renueva el 1° de cada mes (UTC)"}
                    </span>
                  </div>
                </div>
              );
            })()}

            <div className="grid md:grid-cols-3 gap-4">
              {PAID_PLANS.map((planKey) => {
                const cfg = PLAN_LIMITS[planKey];
                const extraFeatures: Record<Exclude<PlanKey, "free">, string[]> = {
                  starter: [
                    "1 cuenta de Instagram",
                    "CRM con 200 leads activos",
                    `${(cfg.maxAiRepliesPerMonth ?? 0).toLocaleString("es-AR")} respuestas IA / mes`,
                    "Asistente virtual con IA + simulador",
                  ],
                  pro: [
                    "Hasta 3 cuentas de Instagram",
                    "Leads ilimitados + funnel",
                    `${(cfg.maxAiRepliesPerMonth ?? 0).toLocaleString("es-AR")} respuestas IA / mes`,
                    "Follow-ups + métricas",
                  ],
                  agencia: [
                    "Cuentas ilimitadas",
                    "Perfiles separados por cliente",
                    `${(cfg.maxAiRepliesPerMonth ?? 0).toLocaleString("es-AR")} respuestas IA / mes`,
                    "Branding + onboarding 1:1",
                  ],
                };
                const plan = {
                  key: cfg.key,
                  name: cfg.name,
                  price: cfg.priceArs,
                  current: (user?.plan || "free") === cfg.key,
                  features: extraFeatures[cfg.key as Exclude<PlanKey, "free">],
                };
                return (
                  <div
                    key={plan.key}
                    className={`rounded-2xl p-5 flex flex-col gap-3 border ${
                      plan.current
                        ? "border-[#d4ff00]/40 bg-[#d4ff00]/[0.06]"
                        : preferredPlan === plan.key
                        ? "border-[#00f2fe]/60 bg-[#00f2fe]/[0.08]"
                        : "border-white/[0.08] bg-[#14161b]/60"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-heading font-extrabold text-white">{plan.name}</span>
                      {plan.current ? (
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[#d4ff00]/15 text-[#d4ff00] border border-[#d4ff00]/30">
                          Plan actual
                        </span>
                      ) : preferredPlan === plan.key ? (
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[#00f2fe]/15 text-[#00f2fe] border border-[#00f2fe]/30">
                          Elegido
                        </span>
                      ) : null}
                    </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-heading font-extrabold text-white">{formatArs(plan.price)}</span>
                    <span className="text-xs text-slate-500">ARS/mes</span>
                  </div>
                  <ul className="flex flex-col gap-1.5 text-xs text-slate-400 flex-1">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="size-3.5 mt-0.5 text-[#00f2fe] shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  {plan.current ? (
                    <span className="inline-flex justify-center items-center gap-1.5 px-4 py-2 rounded-full font-bold text-xs text-[#d4ff00] border border-[#d4ff00]/30">
                      <Check className="size-4" />
                      Plan activo
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={billingLoading !== null}
                      onClick={() => handleUpgrade(plan.key)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full font-bold text-sm transition-shadow bg-[#d4ff00] text-[#14161b] hover:shadow-neon-lime disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {billingLoading === plan.key ? "Abriendo pago..." : "Elegir plan"}
                      <ChevronRight className="size-4" />
                    </button>
                  )}
                </div>
                );
              })}
            </div>

            <p className="mt-5 text-[11px] text-slate-500 font-mono text-center">
              Pago seguro con MercadoPago: suscripción mensual automática en pesos (ARS). El plan se activa al confirmarse el pago.
            </p>
          </div>
        </div>
      )}

      {/* Auth Modal */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-fadeIn">
          <div className="bg-[#1a1d24] border border-white/[0.1] rounded-3xl p-7 w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => setIsAuthModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-full hover:bg-white/[0.05]"
            >
              <XCircle className="size-6" />
            </button>

            {/* Logo in Auth Modal */}
            <div className="flex items-center justify-center mb-5">
              <img
                src="/logo-settingfly.png"
                alt="Logotipo de Settingfly"
                className="h-14 w-auto max-w-[200px] object-contain drop-shadow-md"
              />
            </div>

            <h3 className="text-lg font-heading font-bold text-center text-white mb-1">
              Iniciar Sesión
            </h3>
            <p className="text-xs text-slate-400 text-center mb-6">
              Accede para gestionar tu asistente virtual con IA y sincronizar Instagram.
            </p>

            {authError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="size-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="flex flex-col gap-3.5">
              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="admin@settingfly.com"
                  className="w-full bg-[#14161b] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#d4ff00] transition-colors"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">Contraseña</label>
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Ingresa tu contraseña"
                  className="w-full bg-[#14161b] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#d4ff00] transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="mt-2 w-full py-3 rounded-2xl bg-[#d4ff00] hover:bg-[#c6f000] text-[#14161b] font-heading font-extrabold text-xs uppercase tracking-wider shadow-neon-lime transition-all disabled:opacity-50"
              >
                {authLoading ? "Procesando..." : "Ingresar a mi Consola"}
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-white/[0.08] text-center">
              <span className="text-[11px] text-slate-400">
                ¿Aún no tienes cuenta?{" "}
                <a
                  href="/#precios"
                  className="text-[#d4ff00] font-bold hover:underline"
                >
                  Elegí tu plan aquí
                </a>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Gestión de Cuentas (Estilo ZeroChats) */}
      {isAccountsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-md bg-[#171920] border border-white/[0.1] rounded-3xl shadow-2xl p-6 text-white overflow-hidden">
            {/* Botón cerrar */}
            <button
              onClick={() => {
                setIsAccountsModalOpen(false);
                setConnectError(null);
              }}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-full hover:bg-white/[0.05] transition-colors"
            >
              <X className="size-5" />
            </button>

            {/* Cabecera */}
            <h3 className="text-xl font-bold font-heading mb-1 text-slate-100">Tus cuentas</h3>
            <p className="text-xs text-slate-400 mb-6">Conecta o desconecta las cuentas que atiende la IA.</p>

            {/* Cuentas conectadas */}
            <div className="space-y-3 mb-6">
              {igAccounts.length > 0 ? (
                igAccounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="flex flex-col p-3.5 rounded-2xl bg-[#20242e] border border-white/[0.08]"
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-3">
                        {acc.profilePictureUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={acc.profilePictureUrl}
                            alt={`Foto de perfil de @${acc.username}`}
                            className="size-9 rounded-full object-cover border border-white/10"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="size-9 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white shadow-md">
                            <InstagramIcon className="size-4" />
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-semibold text-white flex items-center gap-1.5">
                            <span>@{acc.username}</span>
                            <span className={`size-1.5 rounded-full ${acc.revokedAt || acc.lastErrorKind ? 'bg-rose-500 shadow-[0_0_6px_#f43f5e]' : 'bg-emerald-400 shadow-[0_0_6px_#10b981]'}`} />
                          </div>
                          {acc.pageName && (
                            <div className="text-[11px] text-slate-300">Página de Facebook: {acc.pageName}</div>
                          )}
                          <div className="text-[10px] text-slate-400 font-mono">ID: {acc.instagramId}</div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDisconnectIgAccount(acc.id)}
                        className="size-9 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 flex items-center justify-center transition-colors"
                        title="Desconectar cuenta"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>

                    {/* Alerta de Salud */}
                    {(acc.revokedAt || acc.lastErrorKind) && (
                      <div className="w-full mt-3 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] flex items-center justify-between">
                         <div className="flex items-center gap-1.5">
                            <AlertCircle className="size-3" />
                            <span className="font-semibold">
                              {acc.revokedAt ? "Permisos revocados" : `Error de conexión: ${acc.lastErrorKind}`}
                            </span>
                         </div>
                         <a href="/api/auth/meta/connect" className="font-bold underline hover:text-white">Reconectar</a>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 text-center">
                  <InstagramIcon className="size-6 text-amber-400 mx-auto mb-2 opacity-80" />
                  <p className="text-xs text-amber-300 font-medium">No tienes ninguna cuenta de Instagram conectada.</p>
                  <p className="text-[11px] text-slate-400 mt-1">Conecta tu cuenta para que el asistente virtual con IA comience a responder.</p>
                </div>
              )}
            </div>

            {/* Conexión Automática / Manual */}
            <div className="border-t border-white/[0.08] pt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                <InstagramIcon className="size-3.5 text-pink-400" />
                <span>{igAccounts.length > 0 ? "Vincular otra cuenta" : "Vincular cuenta de Instagram"}</span>
              </h4>

              {connectError && (
                <div className="mb-3 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{connectError}</span>
                </div>
              )}

              {/* BOTÓN OFICIAL DE LOGIN CON FACEBOOK / META */}
              <a
                href="/api/auth/meta/connect"
                className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#1877F2] to-[#0D65D9] hover:from-[#166fe5] hover:to-[#0b58be] text-white font-bold text-xs flex items-center justify-center gap-2.5 transition-all shadow-lg shadow-blue-500/20 active:scale-[0.99] mb-3"
              >
                <svg className="size-4 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                <span>Conectar con Facebook e Instagram (1 Clic)</span>
              </a>
              <p className="text-[11px] text-slate-400 text-center mb-4">
                Detecta tus cuentas profesionales y activa los webhooks automáticamente sin tocar código.
              </p>

              {/* Desplegable para Conexión Manual (Avanzado) */}
              <div className="pt-2 border-t border-white/[0.04]">
                <button
                  type="button"
                  onClick={() => setShowManualConnect(!showManualConnect)}
                  className="w-full py-1.5 text-[11px] text-slate-500 hover:text-slate-300 flex items-center justify-center gap-1 transition-colors"
                >
                  <span>{showManualConnect ? "Ocultar conexión manual" : "¿Prefieres ingresar Token e ID manualmente?"}</span>
                </button>

                {showManualConnect && (
                  <form onSubmit={handleConnectIgAccount} className="space-y-3 mt-3 pt-3 border-t border-white/[0.06] animate-fadeIn">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-300 mb-1">Nombre de usuario (@)</label>
                      <input
                        type="text"
                        placeholder="@minegocio_oficial"
                        value={newIgUsername}
                        onChange={(e) => setNewIgUsername(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#14161b] border border-white/[0.1] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#d4ff00] transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-300 mb-1">Instagram Business Account ID</label>
                      <input
                        type="text"
                        placeholder="Ej: 17841405392817263"
                        value={newIgId}
                        onChange={(e) => setNewIgId(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#14161b] border border-white/[0.1] text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-[#d4ff00] transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-300 mb-1">Page Access Token de Meta</label>
                      <input
                        type="password"
                        placeholder="EAAG..."
                        value={newIgToken}
                        onChange={(e) => setNewIgToken(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#14161b] border border-white/[0.1] text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-[#d4ff00] transition-colors"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={connectLoading}
                      className="w-full py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.12] text-slate-200 font-medium text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                    >
                      {connectLoading ? (
                        <RefreshCw className="size-4 animate-spin" />
                      ) : (
                        <span>Guardar credenciales manuales</span>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Botón WhatsApp (Exacto ZeroChats) */}
            <div className="mt-5 pt-4 border-t border-white/[0.08]">
              <button
                disabled
                className="w-full py-2.5 px-4 rounded-xl bg-blue-600/15 border border-blue-500/25 text-blue-300 text-xs font-semibold flex items-center justify-between cursor-not-allowed opacity-75"
              >
                <div className="flex items-center gap-2">
                  <WhatsAppIcon className="size-4 text-emerald-400" />
                  <span>Conectar WhatsApp</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-mono">Próximamente</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LEFT SIDEBAR - ELECTRIC DARK CRAFT */}
      <aside className="w-64 bg-[#171920]/95 backdrop-blur-2xl border-r border-white/[0.08] z-50 flex flex-col justify-between p-5 shrink-0 shadow-lg">
        <div className="flex flex-col gap-6">
          {/* Logo Settingfly (wordmark) */}
          <div className="flex flex-col items-start gap-2.5 px-1 py-1">
            <img
              src="/logo-settingfly-wordmark.png"
              alt="Settingfly"
              className="w-full max-w-[210px] h-auto object-contain transition-transform hover:scale-105 drop-shadow-md"
            />
            <InstagramIntegrationBadge variant="compact" />
          </div>

          {/* Quick Status Pill (estado real) */}
          <div
            className={`p-3 bg-[#1e222b] rounded-2xl border flex items-center justify-between shadow-sm ${
              igAccounts.length > 0 && config.aiEnabled
                ? "border-[#00f2fe]/30"
                : "border-amber-500/30"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                {igAccounts.length > 0 && config.aiEnabled && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00f2fe] opacity-75"></span>
                )}
                <span
                  className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                    igAccounts.length > 0 && config.aiEnabled ? "bg-[#00f2fe]" : "bg-amber-400"
                  }`}
                ></span>
              </span>
              <span className="text-xs font-semibold text-slate-200">
                {config.setterName} {igAccounts.length === 0 ? "sin vincular" : config.aiEnabled ? "activo" : "pausado"}
              </span>
            </div>
            <span
              className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                igAccounts.length > 0 && config.aiEnabled
                  ? "bg-[#00f2fe]/15 text-[#00f2fe] border-[#00f2fe]/40"
                  : "bg-amber-500/15 text-amber-300 border-amber-500/40"
              }`}
            >
              {igAccounts.length === 0 ? "SIN CUENTA" : config.aiEnabled ? "EN LÍNEA" : "PAUSADO"}
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5">
            <button
              onClick={() => setActiveTab("wizard")}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl transition-all font-medium text-xs text-left ${
                activeTab === "wizard"
                  ? "bg-[#202530] text-white font-semibold border border-[#d4ff00]/40 shadow-[0_0_15px_-3px_rgba(212,255,0,0.15)] ring-1 ring-[#d4ff00]/20"
                  : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
              }`}
            >
              <Bot className={`size-4 ${activeTab === "wizard" ? "text-[#d4ff00]" : "text-slate-400"}`} />
              <span>Asistente virtual (8 Pasos)</span>
            </button>

            <button
              onClick={() => setActiveTab("campaigns")}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl transition-all font-medium text-xs text-left ${
                activeTab === "campaigns"
                  ? "bg-[#202530] text-white font-semibold border border-[#d4ff00]/40 shadow-[0_0_15px_-3px_rgba(212,255,0,0.15)] ring-1 ring-[#d4ff00]/20"
                  : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
              }`}
            >
              <PlayCircle className={`size-4 ${activeTab === "campaigns" ? "text-[#d4ff00]" : "text-slate-400"}`} />
              <span>Campañas Reels & Triggers</span>
            </button>

            <button
              onClick={() => setActiveTab("metrics")}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl transition-all font-medium text-xs text-left ${
                activeTab === "metrics"
                  ? "bg-[#202530] text-white font-semibold border border-[#d4ff00]/40 shadow-[0_0_15px_-3px_rgba(212,255,0,0.15)] ring-1 ring-[#d4ff00]/20"
                  : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
              }`}
            >
              <BarChart3 className={`size-4 ${activeTab === "metrics" ? "text-[#d4ff00]" : "text-slate-400"}`} />
              <span>Panel de Métricas</span>
            </button>

            <button
              onClick={() => setActiveTab("inbox")}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl transition-all font-medium text-xs text-left ${
                activeTab === "inbox"
                  ? "bg-[#202530] text-white font-semibold border border-[#d4ff00]/40 shadow-[0_0_15px_-3px_rgba(212,255,0,0.15)] ring-1 ring-[#d4ff00]/20"
                  : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
              }`}
            >
              <MessageSquare className={`size-4 ${activeTab === "inbox" ? "text-[#d4ff00]" : "text-slate-400"}`} />
              <span>Bandeja CRM (Inbox)</span>
            </button>

            <button
              onClick={() => setActiveTab("posts")}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl transition-all font-medium text-xs text-left ${
                activeTab === "posts"
                  ? "bg-[#202530] text-white font-semibold border border-[#d4ff00]/40 shadow-[0_0_15px_-3px_rgba(212,255,0,0.15)] ring-1 ring-[#d4ff00]/20"
                  : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
              }`}
            >
              <ImageIcon className={`size-4 ${activeTab === "posts" ? "text-[#d4ff00]" : "text-slate-400"}`} />
              <span>Publicaciones y comentarios</span>
            </button>

            <button
              onClick={() => setActiveTab("sandbox")}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl transition-all font-medium text-xs text-left ${
                activeTab === "sandbox"
                  ? "bg-[#202530] text-white font-semibold border border-[#d4ff00]/40 shadow-[0_0_15px_-3px_rgba(212,255,0,0.15)] ring-1 ring-[#d4ff00]/20"
                  : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
              }`}
            >
              <FlaskConical className={`size-4 ${activeTab === "sandbox" ? "text-[#d4ff00]" : "text-slate-400"}`} />
              <span>Simulador Sandbox</span>
            </button>
          </nav>
        </div>

        {/* Instagram Account / Setter Status Card in Sidebar */}
        <div className="p-3.5 bg-[#1a1d26] rounded-2xl border border-white/[0.08] flex flex-col gap-3 shadow-lg">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
            <span className="flex items-center gap-1.5 text-xs">
              <InstagramIcon className="size-3.5 text-pink-400" />
              <span>Cuenta conectada</span>
            </span>
            {igAccounts.length > 0 ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Activo</span>
              </span>
            ) : (
              <span className="text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                Sin vincular
              </span>
            )}
          </div>

          {igAccounts.length > 0 ? (
            <div className="flex flex-col gap-2 pt-1 border-t border-white/[0.06]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 min-w-0">
                  {igAccounts[0].profilePictureUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={igAccounts[0].profilePictureUrl}
                      alt=""
                      className="size-6 rounded-full object-cover shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <span className="min-w-0">
                    <span className="block text-xs font-bold text-white truncate max-w-[110px]">
                      @{igAccounts[0].username}
                    </span>
                    {igAccounts[0].pageName && (
                      <span className="block text-[10px] text-slate-400 truncate max-w-[110px]">
                        {igAccounts[0].pageName}
                      </span>
                    )}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setIsAccountsModalOpen(true)}
                  className="text-[10px] text-slate-400 hover:text-white transition-colors"
                >
                  Gestionar
                </button>
              </div>

              {/* Botón Desconectar Setter */}
              <button
                type="button"
                onClick={() => handleDisconnectIgAccount(igAccounts[0].id)}
                className="w-full mt-1 py-1.5 px-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 hover:border-rose-500/30 text-[11px] font-medium transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
              >
                <Trash2 className="size-3" />
                <span>Desconectar cuenta</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2 pt-1 border-t border-white/[0.06]">
              <p className="text-[11px] text-slate-400 leading-tight">
                Vincula tu Instagram para automatizar respuestas.
              </p>
              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    setIsAuthModalOpen(true);
                    triggerToast("Inicia sesión para conectar tu cuenta de Instagram.", "error");
                    return;
                  }
                  setIsAccountsModalOpen(true);
                }}
                className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white text-[11px] font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
              >
                <InstagramIcon className="size-3" />
                <span>Conectar Cuenta</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-[#171920]/90 backdrop-blur-xl border-b border-white/[0.08] z-40 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4">
            <button
              type="button"
              title="Ver planes y facturación"
              onClick={() => setIsPlanModalOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#20242e] border border-white/[0.08] text-slate-200 hover:border-[#d4ff00]/40 transition-colors"
            >
              <span className="text-xs font-semibold">{config.businessName}</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#d4ff00]/15 text-[#d4ff00] border border-[#d4ff00]/30 font-mono">
                {(user?.plan || "free").toUpperCase()}
              </span>
            </button>
            {user && aiUsage ? (
              <button
                type="button"
                title={
                  aiUsage.limit === null
                    ? "Respuestas IA ilimitadas"
                    : `${aiUsage.remaining ?? 0} mensajes disponibles (${aiUsage.used} usados de ${aiUsage.limit})`
                }
                onClick={() => setIsPlanModalOpen(true)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] font-mono transition-colors ${
                  aiUsage.limit !== null && (aiUsage.remaining ?? 0) <= 0
                    ? "bg-rose-500/10 border-rose-500/40 text-rose-300 hover:border-rose-400"
                    : aiUsage.percent >= 80
                    ? "bg-amber-500/10 border-amber-500/40 text-amber-300 hover:border-amber-400"
                    : "bg-[#20242e] border-white/[0.08] text-[#00f2fe] hover:border-[#00f2fe]/50"
                }`}
              >
                <span
                  className={`size-2 rounded-full ${
                    aiUsage.limit !== null && (aiUsage.remaining ?? 0) <= 0
                      ? "bg-rose-400"
                      : aiUsage.percent >= 80
                      ? "bg-amber-400"
                      : "bg-[#00f2fe]"
                  }`}
                />
                <span className="tabular-nums font-bold">
                  {aiUsage.limit === null
                    ? "∞ disp."
                    : `${(aiUsage.remaining ?? 0).toLocaleString("es-AR")} disp.`}
                </span>
              </button>
            ) : null}
            {/* Botón Gestión de Cuentas (ZeroChats style) */}
            <button
              type="button"
              onClick={() => {
                if (!user) {
                  setIsAuthModalOpen(true);
                  triggerToast("Inicia sesión para gestionar tus cuentas de Instagram.", "error");
                  return;
                }
                setIsAccountsModalOpen(true);
              }}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-medium transition-all ${
                igAccounts.length > 0
                  ? "bg-gradient-to-r from-pink-500/10 to-purple-500/10 border-pink-500/30 text-pink-200 hover:border-pink-500/50 shadow-sm"
                  : "bg-amber-500/10 border-amber-500/30 text-amber-300 hover:border-amber-500/50"
              }`}
            >
              <InstagramIcon className="size-3.5" />
              {igAccounts.length > 0 ? (
                <>
                  <span className="font-semibold">@{igAccounts[0].username}</span>
                  <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
                </>
              ) : (
                <>
                  <span>Conectar cuenta</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono">0</span>
                </>
              )}
            </button>

            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#20242e] border border-white/[0.08]">
                  <div className="size-6 rounded-full bg-gradient-to-tr from-[#d4ff00] to-[#00f2fe] flex items-center justify-center text-[#14161b] text-xs font-bold">
                    {user.name ? user.name[0].toUpperCase() : user.email[0].toUpperCase()}
                  </div>
                  <span className="text-xs font-semibold text-slate-200">{user.name || user.email.split("@")[0]}</span>
                </div>
                <button
                  onClick={handleLogout}
                  title="Cerrar Sesión"
                  className="p-2 rounded-full bg-[#20242e] hover:bg-[#272c38] text-slate-400 hover:text-rose-400 transition-colors border border-white/[0.08]"
                >
                  <LogOut className="size-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-full bg-[#d4ff00] hover:bg-[#c6f000] text-[#14161b] font-heading font-extrabold shadow-neon-lime transition-all text-xs flex items-center gap-1.5 uppercase tracking-wider"
                >
                  <LogIn className="size-3.5" />
                  <span>Iniciar Sesión</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="px-3.5 py-2 rounded-full bg-[#20242e] hover:bg-[#272c38] text-slate-300 hover:text-white transition-all text-xs font-semibold border border-white/[0.08]"
                >
                  Modal
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto px-8 py-6">
          {/* VIEW 1: ASISTENTE SETTER (WIZARD 8 PASOS) */}
          {activeTab === "wizard" && (
            <div className="max-w-[1580px] mx-auto flex flex-col gap-6">
              {/* Header Ribbon - Centrado estilo OpenArg */}
              <div className="bg-[#161922] rounded-3xl p-6 border border-white/[0.08] shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
                <div className="absolute -top-12 -right-12 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>

                {/* Spacer invisible para equilibrar centrado perfecto en desktop */}
                <div className="hidden md:block w-48 shrink-0"></div>

                {/* Bloque Central Centrado */}
                <div className="flex flex-col items-center text-center relative z-10 max-w-xl mx-auto">
                  <div className="size-11 rounded-2xl bg-gradient-to-tr from-emerald-400 to-teal-500 text-slate-950 flex items-center justify-center shadow-lg shadow-emerald-500/20 mb-2.5">
                    <Sparkles className="size-5 text-slate-950" />
                  </div>
                  <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                    Configura tu asistente virtual con IA en 2 clics
                  </h1>
                  <p className="text-xs md:text-sm text-slate-400 mt-1 max-w-md leading-relaxed">
                    Respuestas fluidas, naturales y sin tecnicismos pesados. Listo para captar leads hoy.
                  </p>
                </div>

                {/* Acciones Derecha */}
                <div className="flex items-center justify-center md:justify-end gap-3 relative z-10 w-full md:w-48 shrink-0">
                  <button
                    onClick={() => setCurrentStep(1)}
                    className="px-3.5 py-2 rounded-xl bg-[#20242e] hover:bg-[#272c38] text-slate-300 hover:text-white transition-colors text-xs font-medium border border-white/[0.08]"
                  >
                    <span>Reiniciar</span>
                  </button>
                  <button
                    onClick={handleSaveConfig}
                    disabled={isSaving}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-semibold text-xs tracking-wide transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <Save className="size-3.5" />
                    <span>{isSaving ? "Guardando..." : "Guardar"}</span>
                  </button>
                </div>
              </div>

              {/* Stepper Pills */}
              <div className="w-full bg-[#1a1d24] p-2.5 rounded-3xl border border-white/[0.08] shadow-lg overflow-x-auto">
                <div className="flex items-center min-w-[920px] gap-2">
                  {[
                    { num: 1, label: "Perfil Negocio" },
                    { num: 2, label: "Personalidad" },
                    { num: 3, label: "Oferta & Gancho" },
                    { num: 4, label: "Cualificación" },
                    { num: 5, label: "FAQ & Dudas" },
                    { num: 6, label: "Triggers" },
                    { num: 7, label: "Líneas Rojas" },
                    { num: 8, label: "Horarios" },
                  ].map((step) => (
                    <button
                      key={step.num}
                      type="button"
                      onClick={() => setCurrentStep(step.num)}
                      className={`flex-1 flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-heading font-bold transition-all text-left ${
                        currentStep === step.num
                          ? "bg-[#d4ff00] text-[#14161b] shadow-neon-lime"
                          : "bg-[#20242e] text-slate-400 hover:bg-[#272c38] hover:text-slate-200 border border-white/[0.04]"
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-mono font-bold ${
                          currentStep === step.num ? "bg-[#14161b] text-[#d4ff00]" : "bg-[#14161b] text-slate-400"
                        }`}
                      >
                        {step.num}
                      </span>
                      <span className="truncate">{step.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Split Layout: Form (Left) + iPhone Simulator (Right) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                {/* Form Column */}
                <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-6">
                  {/* STEP 1: Perfil Negocio */}
                  {currentStep === 1 && (
                    <div className="bg-[#1a1d24] p-7 rounded-3xl border border-white/[0.08] flex flex-col gap-6 shadow-xl">
                      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-[#d4ff00]/15 text-[#d4ff00] flex items-center justify-center border border-[#d4ff00]/30 shadow-neon-lime font-bold">
                            1
                          </div>
                          <div>
                            <h2 className="text-[17px] font-heading font-bold text-white tracking-tight">
                              Paso 1: Perfil de tu Negocio
                            </h2>
                            <p className="text-xs text-slate-400">
                              Cuéntale al asistente virtual quién eres para que hable con total naturalidad.
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-mono font-bold px-3 py-1 rounded-full bg-[#d4ff00]/15 text-[#d4ff00] border border-[#d4ff00]/40">
                          PASO INICIAL
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300">Nombre de tu Marca o Negocio</label>
                          <input
                            type="text"
                            value={config.businessName}
                            onChange={(e) => setConfig({ ...config, businessName: e.target.value })}
                            className="w-full bg-[#14161b] text-slate-100 text-sm font-medium px-4 py-2.5 rounded-2xl border border-white/[0.08] focus:border-[#d4ff00] focus:outline-none transition-all"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300">Rango de Precios Oferta Principal</label>
                          <input
                            type="text"
                            value={config.priceRange}
                            onChange={(e) => setConfig({ ...config, priceRange: e.target.value })}
                            className="w-full bg-[#14161b] text-slate-100 text-sm font-medium px-4 py-2.5 rounded-2xl border border-white/[0.08] focus:border-[#00f2fe] focus:outline-none transition-all"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-300">¿A quién va dirigido? (Cliente Ideal)</label>
                        <textarea
                          rows={2}
                          value={config.targetAudience}
                          onChange={(e) => setConfig({ ...config, targetAudience: e.target.value })}
                          className="w-full bg-[#14161b] text-slate-100 text-sm font-medium p-3.5 rounded-2xl border border-white/[0.08] focus:border-[#d4ff00] focus:outline-none transition-all resize-none"
                        />
                      </div>
                    </div>
                  )}

                  {/* STEP 2: Personalidad */}
                  {currentStep === 2 && (
                    <div className="bg-[#1a1d24] p-7 rounded-3xl border border-white/[0.08] flex flex-col gap-6 shadow-xl">
                      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-[#00f2fe]/15 text-[#00f2fe] flex items-center justify-center border border-[#00f2fe]/30 shadow-neon-cyan font-bold">
                            2
                          </div>
                          <div>
                            <h2 className="text-[17px] font-heading font-bold text-white tracking-tight">
                              Paso 2: Personalidad y Dialecto
                            </h2>
                            <p className="text-xs text-slate-400">
                              Define cómo suena tu asistente virtual para que se sienta 100% como un miembro del equipo.
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-mono font-bold px-3 py-1 rounded-full bg-[#00f2fe]/15 text-[#00f2fe] border border-[#00f2fe]/40">
                          TONO & VOZ
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300">Nombre del asistente virtual</label>
                          <input
                            type="text"
                            value={config.setterName}
                            onChange={(e) => setConfig({ ...config, setterName: e.target.value })}
                            className="w-full bg-[#14161b] text-slate-100 text-sm font-medium px-4 py-2.5 rounded-2xl border border-white/[0.08] focus:border-[#d4ff00] focus:outline-none transition-all"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300">Dialecto Regional</label>
                          <div className="grid grid-cols-3 gap-2">
                            {[
                              { id: "rioplatense", label: "Rioplatense (AR/UY)" },
                              { id: "neutro", label: "Neutro Latam" },
                              { id: "espana", label: "España (ES)" },
                            ].map((d) => (
                              <button
                                key={d.id}
                                type="button"
                                onClick={() => setConfig({ ...config, dialect: d.id })}
                                className={`py-2 px-2 rounded-2xl text-[11px] font-bold transition-all truncate ${
                                  config.dialect === d.id
                                    ? "bg-[#d4ff00] text-[#14161b] shadow-neon-lime"
                                    : "bg-[#14161b] text-slate-300 border border-white/[0.08] hover:bg-[#20242e]"
                                }`}
                              >
                                {d.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-semibold text-slate-300">Tono de Voz</label>
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            { id: "cercano", label: "Cercano & Casual" },
                            { id: "profesional", label: "Profesional & Consultivo" },
                            { id: "urgente", label: "Directo & Agresivo" },
                          ].map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setConfig({ ...config, tone: t.id })}
                              className={`py-3 px-3 rounded-2xl text-xs font-bold transition-all border ${
                                config.tone === t.id
                                  ? "bg-[#00f2fe]/15 text-[#00f2fe] border-[#00f2fe] shadow-neon-cyan"
                                  : "bg-[#14161b] text-slate-300 border-white/[0.08] hover:bg-[#20242e]"
                              }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 3: Oferta & Gancho */}
                  {currentStep === 3 && (
                    <div className="bg-[#1a1d24] p-7 rounded-3xl border border-white/[0.08] flex flex-col gap-6 shadow-xl">
                      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-[#ff7a00]/15 text-[#ff7a00] flex items-center justify-center border border-[#ff7a00]/30 shadow-neon-orange font-bold">
                            3
                          </div>
                          <div>
                            <h2 className="text-[17px] font-heading font-bold text-white tracking-tight">
                              Paso 3: Oferta Principal & Gancho
                            </h2>
                            <p className="text-xs text-slate-400">
                              ¿Qué ofreces y cuál es la llamada a la acción para agendar?
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-300">Descripción Simple de tu Solución</label>
                        <textarea
                          rows={2}
                          value={config.offerDescription}
                          onChange={(e) => setConfig({ ...config, offerDescription: e.target.value })}
                          className="w-full bg-[#14161b] text-slate-100 text-sm font-medium p-3.5 rounded-2xl border border-white/[0.08] focus:border-[#d4ff00] focus:outline-none transition-all resize-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300">Gancho / CTA de Cierre</label>
                          <input
                            type="text"
                            value={config.ctaHook}
                            onChange={(e) => setConfig({ ...config, ctaHook: e.target.value })}
                            className="w-full bg-[#14161b] text-slate-100 text-sm font-medium px-4 py-2.5 rounded-2xl border border-white/[0.08] focus:border-[#d4ff00] focus:outline-none transition-all"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300">URL de Calendly o WhatsApp</label>
                          <input
                            type="text"
                            value={config.bookingUrl}
                            onChange={(e) => setConfig({ ...config, bookingUrl: e.target.value })}
                            className="w-full bg-[#14161b] text-slate-100 text-sm font-medium px-4 py-2.5 rounded-2xl border border-white/[0.08] focus:border-[#00f2fe] focus:outline-none transition-all"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 4: Cualificación */}
                  {currentStep === 4 && (
                    <div className="bg-[#1a1d24] p-7 rounded-3xl border border-white/[0.08] flex flex-col gap-6 shadow-xl">
                      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-[#00f2fe]/15 text-[#00f2fe] flex items-center justify-center border border-[#00f2fe]/30 shadow-neon-cyan font-bold">
                            4
                          </div>
                          <div>
                            <h2 className="text-[17px] font-heading font-bold text-white tracking-tight">
                              Paso 4: Cualificación en 3 Preguntas
                            </h2>
                            <p className="text-xs text-slate-400">
                              Filtra prospectos calificados antes de enviar el enlace de tu calendario.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-4">
                        <div className="p-4 bg-[#14161b] rounded-2xl border border-white/[0.08] flex flex-col gap-2">
                          <span className="text-xs font-bold text-[#d4ff00] font-mono">Pregunta 1: Situación Actual</span>
                          <input
                            type="text"
                            value={config.qualificationQ1}
                            onChange={(e) => setConfig({ ...config, qualificationQ1: e.target.value })}
                            className="w-full bg-[#1e222b] px-3.5 py-2.5 rounded-xl border border-white/[0.08] text-slate-100 text-xs font-medium focus:border-[#d4ff00] focus:outline-none transition-all"
                          />
                        </div>

                        <div className="p-4 bg-[#14161b] rounded-2xl border border-white/[0.08] flex flex-col gap-2">
                          <span className="text-xs font-bold text-[#00f2fe] font-mono">Pregunta 2: Volumen de Consultas</span>
                          <input
                            type="text"
                            value={config.qualificationQ2}
                            onChange={(e) => setConfig({ ...config, qualificationQ2: e.target.value })}
                            className="w-full bg-[#1e222b] px-3.5 py-2.5 rounded-xl border border-white/[0.08] text-slate-100 text-xs font-medium focus:border-[#00f2fe] focus:outline-none transition-all"
                          />
                        </div>

                        <div className="p-4 bg-[#14161b] rounded-2xl border border-white/[0.08] flex flex-col gap-2">
                          <span className="text-xs font-bold text-[#ff7a00] font-mono">Pregunta 3: Filtro de Presupuesto</span>
                          <input
                            type="text"
                            value={config.qualificationQ3}
                            onChange={(e) => setConfig({ ...config, qualificationQ3: e.target.value })}
                            className="w-full bg-[#1e222b] px-3.5 py-2.5 rounded-xl border border-white/[0.08] text-slate-100 text-xs font-medium focus:border-[#ff7a00] focus:outline-none transition-all"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 5: FAQ & Objeciones */}
                  {currentStep === 5 && (
                    <div className="bg-[#1a1d24] p-7 rounded-3xl border border-white/[0.08] flex flex-col gap-6 shadow-xl">
                      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-[#ff7a00]/15 text-[#ff7a00] flex items-center justify-center border border-[#ff7a00]/30 shadow-neon-orange font-bold">
                            5
                          </div>
                          <div>
                            <h2 className="text-[17px] font-heading font-bold text-white tracking-tight">
                              Paso 5: Dudas Frecuentes y Objeciones
                            </h2>
                            <p className="text-xs text-slate-400">
                              Respuestas rápidas para no perder ventas ante las preguntas típicas.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-4">
                        <div className="p-4 bg-[#14161b] rounded-2xl border border-white/[0.08] flex flex-col gap-2">
                          <span className="text-xs font-bold text-slate-200">Objeción: "¿Cuánto cuesta?"</span>
                          <textarea
                            rows={2}
                            value={config.faqPrice}
                            onChange={(e) => setConfig({ ...config, faqPrice: e.target.value })}
                            className="w-full bg-[#1e222b] p-3 rounded-xl border border-white/[0.08] text-slate-100 text-xs font-medium focus:border-[#d4ff00] focus:outline-none transition-all resize-none"
                          />
                        </div>

                        <div className="p-4 bg-[#14161b] rounded-2xl border border-white/[0.08] flex flex-col gap-2">
                          <span className="text-xs font-bold text-slate-200">Objeción: "No tengo tiempo ahora"</span>
                          <textarea
                            rows={2}
                            value={config.faqTime}
                            onChange={(e) => setConfig({ ...config, faqTime: e.target.value })}
                            className="w-full bg-[#1e222b] p-3 rounded-xl border border-white/[0.08] text-slate-100 text-xs font-medium focus:border-[#ff7a00] focus:outline-none transition-all resize-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 6: Triggers */}
                  {currentStep === 6 && (
                    <div className="bg-[#1a1d24] p-7 rounded-3xl border border-white/[0.08] flex flex-col gap-6 shadow-xl">
                      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-[#00f2fe]/15 text-[#00f2fe] flex items-center justify-center border border-[#00f2fe]/30 shadow-neon-cyan font-bold">
                            6
                          </div>
                          <div>
                            <h2 className="text-[17px] font-heading font-bold text-white tracking-tight">
                              Paso 6: Activadores y Palabras Clave
                            </h2>
                            <p className="text-xs text-slate-400">
                              Define qué palabras clave e interacciones inician al asistente virtual.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-semibold text-slate-300">Palabras Clave de Activación</label>
                        <div className="flex flex-wrap gap-2 items-center bg-[#14161b] p-3.5 rounded-2xl border border-white/[0.08]">
                          {config.keywords.map((kw, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center gap-1.5 bg-[#202530] text-[#d4ff00] px-3 py-1 rounded-full text-xs font-mono font-bold border border-[#d4ff00]/40"
                            >
                              {kw}
                              <button
                                type="button"
                                onClick={() =>
                                  setConfig({
                                    ...config,
                                    keywords: config.keywords.filter((_, idx) => idx !== i),
                                  })
                                }
                                className="text-slate-400 hover:text-white"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              const newKw = prompt("Ingresa nueva palabra clave (ej. ASESORIA):");
                              if (newKw && newKw.trim()) {
                                setConfig({
                                  ...config,
                                  keywords: [...config.keywords, newKw.trim().toUpperCase()],
                                });
                              }
                            }}
                            className="text-[#00f2fe] text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#00f2fe]/10 border border-[#00f2fe]/30 hover:bg-[#00f2fe]/20"
                          >
                            + Añadir palabra
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between p-3.5 bg-[#14161b] rounded-2xl border border-white/[0.08]">
                          <div>
                            <span className="text-xs font-bold text-slate-200 block">Comentarios en Reels</span>
                            <span className="text-[11px] text-slate-400">Responde en público y envía DM al instante</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={config.triggerComments}
                            onChange={(e) => setConfig({ ...config, triggerComments: e.target.checked })}
                            className="size-4 accent-[#00f2fe] rounded cursor-pointer"
                          />
                        </div>

                        <div className="flex items-center justify-between p-3.5 bg-[#14161b] rounded-2xl border border-white/[0.08]">
                          <div>
                            <span className="text-xs font-bold text-slate-200 block">DMs Nuevos Directos</span>
                            <span className="text-[11px] text-slate-400">Inicia la cualificación cuando te escriben</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={config.triggerDms}
                            onChange={(e) => setConfig({ ...config, triggerDms: e.target.checked })}
                            className="size-4 accent-[#00f2fe] rounded cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 7: Líneas Rojas */}
                  {currentStep === 7 && (
                    <div className="bg-[#1a1d24] p-7 rounded-3xl border border-white/[0.08] flex flex-col gap-6 shadow-xl">
                      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-[#ff7a00]/15 text-[#ff7a00] flex items-center justify-center border border-[#ff7a00]/30 shadow-neon-orange font-bold">
                            7
                          </div>
                          <div>
                            <h2 className="text-[17px] font-heading font-bold text-white tracking-tight">
                              Paso 7: Seguridad y Líneas Rojas
                            </h2>
                            <p className="text-xs text-slate-400">Límites claros para cuidar la reputación de tu marca.</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between p-3.5 bg-[#14161b] rounded-2xl border border-white/[0.08]">
                          <div>
                            <span className="text-xs font-bold text-slate-200 block">No cerrar precio final por DM</span>
                            <span className="text-[11px] text-slate-400">Invita a la sesión de diagnóstico para presupuesto exacto</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={config.noClosedPrices}
                            onChange={(e) => setConfig({ ...config, noClosedPrices: e.target.checked })}
                            className="size-4 accent-[#d4ff00] rounded cursor-pointer"
                          />
                        </div>

                        <div className="flex items-center justify-between p-3.5 bg-[#14161b] rounded-2xl border border-white/[0.08]">
                          <div>
                            <span className="text-xs font-bold text-slate-200 block">Descalificación amable si no hay presupuesto</span>
                            <span className="text-[11px] text-slate-400">Regala un recurso gratuito y cuida el vínculo</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={config.disqualifyPolite}
                            onChange={(e) => setConfig({ ...config, disqualifyPolite: e.target.checked })}
                            className="size-4 accent-[#ff7a00] rounded cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 8: Horarios & Takeover */}
                  {currentStep === 8 && (
                    <div className="bg-[#1a1d24] p-7 rounded-3xl border border-white/[0.08] flex flex-col gap-6 shadow-xl">
                      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-[#d4ff00]/15 text-[#d4ff00] flex items-center justify-center border border-[#d4ff00]/30 shadow-neon-lime font-bold">
                            8
                          </div>
                          <div>
                            <h2 className="text-[17px] font-heading font-bold text-white tracking-tight">
                              Paso 8: Horarios & Pase a Humanos
                            </h2>
                            <p className="text-xs text-slate-400">Tú tienes el control total de cuándo responde el asistente virtual.</p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300">Horario de Actividad</label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setConfig({ ...config, scheduleMode: "TwentyFourSeven" })}
                              className={`py-2.5 rounded-2xl text-xs font-bold transition-all ${
                                config.scheduleMode === "TwentyFourSeven"
                                  ? "bg-[#d4ff00] text-[#14161b] shadow-neon-lime"
                                  : "bg-[#14161b] text-slate-300 border border-white/[0.08]"
                              }`}
                            >
                              24/7 Siempre
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfig({ ...config, scheduleMode: "FueraHorario" })}
                              className={`py-2.5 rounded-2xl text-xs font-bold transition-all ${
                                config.scheduleMode === "FueraHorario"
                                  ? "bg-[#d4ff00] text-[#14161b] shadow-neon-lime"
                                  : "bg-[#14161b] text-slate-300 border border-white/[0.08]"
                              }`}
                            >
                              Fuera de oficina
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300">Cadencia Humana (Anti-Spam)</label>
                          <div className="p-2.5 bg-[#14161b] rounded-2xl border border-white/[0.08] text-xs text-slate-300 font-medium flex items-center gap-2">
                            <Clock className="size-4 text-[#00f2fe]" />
                            <span>Delay aleatorio: 15 a 30 segundos</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3.5 bg-[#14161b] rounded-2xl border border-white/[0.08]">
                        <div>
                          <span className="text-xs font-bold text-slate-200 block">Pase automático si piden una persona</span>
                          <span className="text-[11px] text-slate-400">Apaga la IA en esa conversación y crea alerta inmediata</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={config.takeoverOnRequest}
                          onChange={(e) => setConfig({ ...config, takeoverOnRequest: e.target.checked })}
                          className="size-4 accent-[#00f2fe] rounded cursor-pointer"
                        />
                      </div>
                    </div>
                  )}

                  {/* Wizard Footer Controls */}
                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      disabled={currentStep === 1}
                      onClick={() => setCurrentStep((p) => Math.max(1, p - 1))}
                      className={`px-5 py-2.5 rounded-full bg-[#20242e] text-slate-300 font-semibold text-xs flex items-center gap-1.5 border border-white/[0.08] ${
                        currentStep === 1 ? "opacity-30 cursor-not-allowed" : "hover:bg-[#272c38] hover:text-white"
                      }`}
                    >
                      <ChevronLeft className="size-4" />
                      <span>Anterior</span>
                    </button>

                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-bold text-slate-400">Paso {currentStep} de 8</span>

                      {currentStep < 8 ? (
                        <button
                          type="button"
                          onClick={() => setCurrentStep((p) => Math.min(8, p + 1))}
                          className="px-7 py-3 rounded-full bg-[#d4ff00] hover:bg-[#c6f000] text-[#14161b] font-heading font-extrabold text-xs shadow-neon-lime transition-all flex items-center gap-2 uppercase tracking-wide"
                        >
                          <span>Siguiente Paso</span>
                          <ChevronRight className="size-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleSaveConfig}
                          disabled={isSaving}
                          className="px-7 py-3 rounded-full bg-[#d4ff00] hover:bg-[#c6f000] text-[#14161b] font-heading font-extrabold text-xs shadow-neon-lime transition-all flex items-center gap-2 uppercase tracking-wide"
                        >
                          <span>{isSaving ? "Guardando..." : "Guardar y Activar"}</span>
                          <Check className="size-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* iPhone Simulator Column */}
                <div className="lg:col-span-5 xl:col-span-4 sticky top-6 flex flex-col gap-4 font-sans">
                  <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-semibold tracking-tight text-slate-200">
                        Simulador iPhone en Vivo
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 capitalize">
                      Dialecto: {config.dialect}
                    </span>
                  </div>

                  {/* Realistic Modern iPhone Frame */}
                  <div
                    style={{ fontFamily: "'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}
                    className="relative mx-auto w-full max-w-[340px] bg-[#0c0d12] rounded-[3rem] p-3 shadow-2xl border-4 border-[#222634] ring-1 ring-white/10"
                  >
                    {/* Dynamic Island */}
                    <div className="absolute top-5 left-1/2 -translate-x-1/2 w-24 h-4 bg-black rounded-full z-30 flex items-center justify-center">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#1b1c24] mr-2"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-[#0a0a0f]"></div>
                    </div>

                    {/* Phone Screen */}
                    <div className="bg-[#12141a] rounded-[2.5rem] overflow-hidden pt-6 pb-4 flex flex-col h-[580px] shadow-inner border border-white/[0.05]">
                      {/* IG Chat Header */}
                      <div className="px-4 py-3 border-b border-white/[0.08] flex items-center justify-between bg-[#161820]/95 backdrop-blur-md">
                        <div className="flex items-center gap-2.5">
                          <ChevronLeft className="size-4 text-slate-400" />
                          <div className="relative">
                            <div className="size-8 rounded-full bg-gradient-to-tr from-emerald-400 to-teal-500 flex items-center justify-center text-slate-950 font-bold text-xs shadow-sm">
                              {config.setterName ? config.setterName[0] : "I"}
                            </div>
                            <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#161820]"></span>
                          </div>
                          <div className="flex flex-col">
                            <div className="flex items-center gap-1">
                              <span className="text-xs font-bold text-white truncate max-w-[120px]">
                                {config.setterName} • {config.businessName}
                              </span>
                            </div>
                            <span className="text-[10px] text-emerald-400 font-medium">En línea ahora</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-slate-400">
                          <button
                            type="button"
                            onClick={handleResetSimChat}
                            title="Reiniciar chat de prueba"
                            className="p-1 rounded-full hover:bg-white/10 hover:text-white transition-colors"
                          >
                            <RefreshCw className="size-3.5" />
                          </button>
                          <Phone className="size-3.5 opacity-60" />
                          <Video className="size-3.5 opacity-60" />
                        </div>
                      </div>

                      {/* Chat Messages Feed (Interactivo 100%) */}
                      <div className="flex-1 p-3.5 overflow-y-auto flex flex-col gap-3 bg-[#0f1116]">
                        <div className="text-center my-0.5">
                          <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                            Hoy • Simulación de Lead en Vivo
                          </span>
                        </div>

                        {simChat.map((msg) =>
                          msg.role === "user" ? (
                            <div key={msg.id} className="flex justify-end">
                              <div className="bg-[#242936] text-white px-3.5 py-2.5 rounded-2xl rounded-tr-xs max-w-[85%] text-xs font-normal border border-white/10 shadow-sm leading-relaxed">
                                {msg.content}
                              </div>
                            </div>
                          ) : (
                            <div key={msg.id} className="flex items-start gap-2">
                              <div className="size-5 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center font-bold text-[9px] shrink-0 mt-1 shadow-sm">
                                {config.setterName ? config.setterName[0] : "A"}
                              </div>
                              <div className="flex flex-col gap-2 max-w-[85%]">
                                <div className="bg-[#1e2433] border border-white/10 text-slate-100 px-3.5 py-2.5 rounded-2xl rounded-tl-xs text-xs font-normal shadow-sm leading-relaxed">
                                  {msg.content}
                                </div>
                                {msg.hasBooking && (
                                  <div className="bg-[#181c25] p-3 rounded-2xl border border-emerald-500/30 shadow-lg flex flex-col gap-2 mt-1">
                                    <div className="flex items-center gap-2">
                                      <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40">
                                        <Calendar className="size-4" />
                                      </div>
                                      <div className="flex flex-col min-w-0">
                                        <span className="text-xs font-bold text-white truncate">{config.ctaHook}</span>
                                        <span className="text-[10px] text-emerald-400 font-medium">Espacios disponibles</span>
                                      </div>
                                    </div>
                                    <a
                                      href={config.bookingUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="w-full py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-semibold text-xs tracking-wide text-center transition-all shadow-md"
                                    >
                                      Agendar Cita
                                    </a>
                                  </div>
                                )}
                              </div>
                            </div>
                          )
                        )}

                        {/* Indicador de escribiendo (DeepSeek pensando) */}
                        {simIsThinking && (
                          <div className="flex items-start gap-2 animate-fadeIn">
                            <div className="size-5 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center font-bold text-[9px] shrink-0 mt-1">
                              {config.setterName ? config.setterName[0] : "A"}
                            </div>
                            <div className="bg-[#1e222b] px-3.5 py-2.5 rounded-2xl rounded-tl-xs border border-white/10 flex items-center gap-1.5 shadow-sm">
                              <span className="size-1.5 rounded-full bg-emerald-400 animate-bounce"></span>
                              <span className="size-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.2s]"></span>
                              <span className="size-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.4s]"></span>
                            </div>
                          </div>
                        )}

                        <div ref={simChatEndRef} />
                      </div>

                      {/* Simulator Bottom Input & Quick Test Buttons */}
                      <div className="px-3 pt-2 flex flex-col gap-2">
                        {/* Quick Test Objection Pills */}
                        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar text-[10px]">
                          <button
                            type="button"
                            onClick={() => handleSendSimMessage("¿Cuánto cuesta el servicio?")}
                            disabled={simIsThinking}
                            className="px-2.5 py-1 rounded-full bg-[#1e222b] hover:bg-[#252b38] text-slate-300 hover:text-white border border-white/5 whitespace-nowrap transition-colors"
                          >
                            ¿Cuánto cuesta?
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSendSimMessage("Mandame la info por acá porfa")}
                            disabled={simIsThinking}
                            className="px-2.5 py-1 rounded-full bg-[#1e222b] hover:bg-[#252b38] text-slate-300 hover:text-white border border-white/5 whitespace-nowrap transition-colors"
                          >
                            Mandame info
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSendSimMessage("No tengo tiempo ahora mismo")}
                            disabled={simIsThinking}
                            className="px-2.5 py-1 rounded-full bg-[#1e222b] hover:bg-[#252b38] text-slate-300 hover:text-white border border-white/5 whitespace-nowrap transition-colors"
                          >
                            No tengo tiempo
                          </button>
                        </div>

                        {/* Interactive Input Form */}
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleSendSimMessage();
                          }}
                          className="flex items-center gap-2 bg-[#1b1f2a] px-3 py-2 rounded-full border border-white/[0.08] focus-within:border-[#00f2fe]/60 transition-colors"
                        >
                          <input
                            type="text"
                            placeholder="Escribe un mensaje de prueba..."
                            value={simInput}
                            onChange={(e) => setSimInput(e.target.value)}
                            disabled={simIsThinking}
                            className="bg-transparent text-white text-xs flex-1 outline-none placeholder:text-slate-500 disabled:opacity-50"
                          />
                          <button
                            type="submit"
                            disabled={!simInput.trim() || simIsThinking}
                            className="p-1 rounded-full text-[#00f2fe] hover:bg-[#00f2fe]/10 disabled:opacity-30 transition-colors"
                          >
                            {simIsThinking ? (
                              <RefreshCw className="size-3.5 animate-spin text-[#00f2fe]" />
                            ) : (
                              <Send className="size-3.5" />
                            )}
                          </button>
                        </form>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: CAMPAÑAS REELS & TRIGGERS */}
          {activeTab === "campaigns" && (
            <div className="max-w-[1580px] mx-auto flex flex-col gap-6">
              {/* Campaign Header */}
              <div className="relative overflow-hidden flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 bg-gradient-to-r from-[#1a1d24] via-[#20242e] to-[#1a1d24] p-6 rounded-3xl border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.45)]">
                <div className="flex flex-col relative z-10">
                  <div className="flex items-center gap-2 text-[#00f2fe] text-[11px] font-mono font-bold uppercase tracking-wider">
                    <span className="h-2 w-2 rounded-full bg-[#00f2fe] shadow-[0_0_8px_rgba(0,242,254,0.9)] animate-ping"></span>
                    <span>Motor de Automatización Meta Reels</span>
                  </div>
                  <h1 className="text-2xl font-heading font-extrabold text-white mt-1 tracking-tight">
                    Campañas Reels & Triggers
                  </h1>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Monitorea comentarios con keywords en Instagram, responde en público y envía DM al instante.
                  </p>
                </div>

                <div className="flex items-center gap-3 relative z-10">
                  <button
                    onClick={() => triggerToast("Conecta tu cuenta de Instagram en Ajustes para sincronizar reels.")}
                    className="flex items-center gap-2 bg-[#d4ff00] hover:bg-[#c6f000] text-[#14161b] px-6 py-2.5 rounded-full text-xs font-extrabold tracking-wide uppercase shadow-neon-lime transition-all"
                  >
                    <Plus className="size-4" />
                    <span>Nueva Campaña Reel</span>
                  </button>
                </div>
              </div>

              {/* Stats Grid (datos reales) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-3xl bg-[#20242e] p-5 border border-white/10 flex flex-col justify-between shadow-md">
                  <span className="text-[11px] font-mono font-bold text-slate-400 uppercase">Cuentas Activas</span>
                  <div className="flex items-baseline gap-2 mt-4">
                    <span className="text-3xl font-heading font-extrabold text-white">{campaigns.activeAccounts}</span>
                    <span className="text-[11px] font-mono font-bold text-[#00f2fe] bg-[#00f2fe]/10 px-2 py-0.5 rounded-full border border-[#00f2fe]/30">
                      {igAccounts.length} vinculadas
                    </span>
                  </div>
                </div>

                <div className="rounded-3xl bg-[#20242e] p-5 border border-white/10 flex flex-col justify-between shadow-md">
                  <span className="text-[11px] font-mono font-bold text-slate-400 uppercase">Comentarios Hoy</span>
                  <div className="flex items-baseline gap-2 mt-4">
                    <span className="text-3xl font-heading font-extrabold text-[#d4ff00]">{campaigns.commentsToday.toLocaleString()}</span>
                    <span className="text-[11px] font-mono font-bold text-slate-400">{campaigns.totalComments.toLocaleString()} total</span>
                  </div>
                </div>

                <div className="rounded-3xl bg-[#20242e] p-5 border border-white/10 flex flex-col justify-between shadow-md">
                  <span className="text-[11px] font-mono font-bold text-slate-400 uppercase">Tasa de Disparo</span>
                  <div className="flex items-baseline gap-2 mt-4">
                    <span className="text-3xl font-heading font-extrabold text-[#ff7a00]">{campaigns.triggerRate}%</span>
                    <span className="text-[11px] font-mono text-[#ff7a00] bg-[#ff7a00]/15 px-2 py-0.5 rounded-full">
                      {campaigns.commentsToday === 0 ? "Sin datos" : "Hoy"}
                    </span>
                  </div>
                </div>

                <div className="rounded-3xl bg-[#20242e] p-5 border border-white/10 flex flex-col justify-between shadow-md">
                  <span className="text-[11px] font-mono font-bold text-slate-400 uppercase">Seguridad Antiban</span>
                  <div className="flex items-baseline gap-2 mt-4">
                    <span className="text-3xl font-heading font-extrabold text-[#00f2fe]">{campaigns.antibanIssues}</span>
                    <span className="text-xs text-slate-300">{campaigns.antibanIssues === 0 ? "Sin alertas" : "Cuentas con alertas"}</span>
                  </div>
                </div>
              </div>

              {/* Campañas de Reels (sin datos ficticios) */}
              {campaignReels.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {campaignReels.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-3xl bg-[#20242e] p-5 border border-white/10 hover:border-[#d4ff00]/40 transition-all shadow-md flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#d4ff00]/15 text-[#d4ff00] border border-[#d4ff00]/30">
                            KEYWORD: {r.keyword}
                          </span>
                          <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-400/10 px-2 py-0.5 rounded-full">
                            {r.status}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-white font-heading">{r.title}</h3>
                        <div className="flex items-center gap-4 mt-3 text-xs text-slate-400 font-mono">
                          <span className="inline-flex items-center gap-1.5">
                            <Eye className="size-3.5" /> {r.views} vistas
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MessageCircle className="size-3.5" /> {r.comments} triggers
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-3xl bg-[#1a1d24] p-10 border border-white/[0.08] shadow-md flex flex-col items-center text-center gap-4">
                  <div className="size-12 rounded-2xl bg-[#d4ff00]/10 border border-[#d4ff00]/30 flex items-center justify-center">
                    <PlayCircle className="size-6 text-[#d4ff00]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-heading font-bold text-white">
                      Todavía no hay campañas de Reels registradas
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-md">
                      Cuando conectes tu Instagram, los comentarios con tus palabras clave se van a
                      registrar automáticamente acá. No mostramos métricas inventadas.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!user) {
                        setIsAuthModalOpen(true);
                        return;
                      }
                      setIsAccountsModalOpen(true);
                    }}
                    className="px-5 py-2 rounded-full bg-[#d4ff00] hover:bg-[#c6f000] text-[#14161b] text-xs font-extrabold uppercase tracking-wide transition-all"
                  >
                    Conectar Instagram
                  </button>
                </div>
              )}
            </div>
          )}

          {/* VIEW 3: PANEL DE MÉTRICAS */}
          {activeTab === "metrics" && (
            <div className="max-w-[1580px] mx-auto flex flex-col gap-6">
              <div className="bg-[#1a1d24] rounded-3xl p-6 border border-white/[0.08] shadow-2xl flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-heading font-extrabold text-white tracking-tight">Panel de Métricas & Embudo</h1>
                  <p className="text-xs text-slate-400 mt-0.5">Rendimiento en tiempo real de tu asistente virtual con IA en Instagram.</p>
                </div>
                <div className="flex items-center gap-2 bg-[#20242e] px-4 py-2 rounded-full border border-white/[0.08] text-xs font-mono text-slate-300">
                  <Clock className="size-3.5 text-[#d4ff00]" />
                  <span>Últimos 30 días</span>
                </div>
              </div>

              {/* Main KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-[#20242e] p-5 rounded-3xl border border-white/10 shadow-md">
                  <span className="text-[11px] font-mono text-slate-400 uppercase">DMs Procesados</span>
                  <div className="flex items-baseline gap-2 mt-3">
                    <span className="text-3xl font-heading font-extrabold text-white">{metrics.messagesProcessed.toLocaleString()}</span>
                    <span className="text-xs font-mono text-slate-400">{metrics.conversations} conversaciones</span>
                  </div>
                </div>

                <div className="bg-[#20242e] p-5 rounded-3xl border border-white/10 shadow-md">
                  <span className="text-[11px] font-mono text-slate-400 uppercase">Leads Cualificados (BANT)</span>
                  <div className="flex items-baseline gap-2 mt-3">
                    <span className="text-3xl font-heading font-extrabold text-[#00f2fe]">{metrics.qualifiedLeads.toLocaleString()}</span>
                    <span className="text-xs font-mono text-[#00f2fe] bg-[#00f2fe]/10 px-2 py-0.5 rounded-full">
                      {metrics.messagesProcessed > 0
                        ? Math.round((metrics.qualifiedLeads / metrics.messagesProcessed) * 100)
                        : 0}
                      %
                    </span>
                  </div>
                </div>

                <div className="bg-[#20242e] p-5 rounded-3xl border border-white/10 shadow-md">
                  <span className="text-[11px] font-mono text-slate-400 uppercase">Llamadas Agendadas</span>
                  <div className="flex items-baseline gap-2 mt-3">
                    <span className="text-3xl font-heading font-extrabold text-[#d4ff00]">{metrics.callsScheduled.toLocaleString()}</span>
                    <span className="text-xs font-mono text-[#d4ff00] bg-[#d4ff00]/15 px-2 py-0.5 rounded-full font-bold">
                      {metrics.qualifiedLeads > 0
                        ? Math.round((metrics.callsScheduled / metrics.qualifiedLeads) * 100)
                        : 0}
                      % conv
                    </span>
                  </div>
                </div>

                <div className="bg-[#20242e] p-5 rounded-3xl border border-white/10 shadow-md">
                  <span className="text-[11px] font-mono text-slate-400 uppercase">Pipeline Estimado</span>
                  <div className="flex items-baseline gap-2 mt-3">
                    <span className="text-3xl font-heading font-extrabold text-[#ff7a00]">${metrics.pipeline.toLocaleString()}</span>
                    <span className="text-xs text-slate-400 font-mono">USD</span>
                  </div>
                </div>
              </div>

              {/* Funnel Visual */}
              <div className="bg-[#1a1d24] p-6 rounded-3xl border border-white/[0.08] flex flex-col gap-4">
                <h3 className="text-sm font-heading font-bold text-white">Embudo de Conversión Instagram $\rightarrow$ Calendly</h3>
                <div className="grid grid-cols-4 gap-3">
                  <div className="p-4 bg-[#14161b] rounded-2xl border border-white/[0.05] text-center">
                    <span className="text-[10px] text-slate-400 font-mono uppercase block">1. Comentarios</span>
                    <span className="text-xl font-bold text-white font-heading mt-1 block">{metrics.commentsProcessed.toLocaleString()}</span>
                  </div>
                  <div className="p-4 bg-[#14161b] rounded-2xl border border-white/[0.05] text-center">
                    <span className="text-[10px] text-slate-400 font-mono uppercase block">2. DMs Abiertos</span>
                    <span className="text-xl font-bold text-[#00f2fe] font-heading mt-1 block">{metrics.messagesProcessed.toLocaleString()}</span>
                  </div>
                  <div className="p-4 bg-[#14161b] rounded-2xl border border-white/[0.05] text-center">
                    <span className="text-[10px] text-slate-400 font-mono uppercase block">3. Cualificados</span>
                    <span className="text-xl font-bold text-[#d4ff00] font-heading mt-1 block">{metrics.qualifiedLeads.toLocaleString()}</span>
                  </div>
                  <div className="p-4 bg-[#14161b] rounded-2xl border border-white/[0.05] text-center">
                    <span className="text-[10px] text-slate-400 font-mono uppercase block">4. Agendados</span>
                    <span className="text-xl font-bold text-emerald-400 font-heading mt-1 block">{metrics.callsScheduled.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 4: BANDEJA CRM (INBOX) */}
          {activeTab === "inbox" && (
            <div className="max-w-[1580px] mx-auto h-[calc(100vh-140px)] flex gap-4">
              {/* Conversations List */}
              <div className="w-80 bg-[#1a1d24] rounded-3xl border border-white/[0.08] flex flex-col overflow-hidden shrink-0">
                <div className="p-4 border-b border-white/[0.08]">
                  <div className="flex items-center gap-2 bg-[#14161b] px-3 py-2 rounded-2xl border border-white/[0.05]">
                    <Search className="size-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={inboxSearch}
                      onChange={(e) => setInboxSearch(e.target.value)}
                      placeholder="Buscar por @usuario..."
                      className="bg-transparent text-xs text-white outline-none flex-1 placeholder:text-slate-500"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-1.5">
                  {filteredConversations.length > 0 ? (
                    filteredConversations.map((conv) => {
                      const lastMessage = parseConversationHistory(conv.history).slice(-1)[0];
                      const isSelected = selectedConversation?.id === conv.id;
                      return (
                        <button
                          key={conv.id}
                          type="button"
                          onClick={() => setSelectedConversationId(conv.id)}
                          className={`p-3 rounded-2xl cursor-pointer transition-all border text-left ${
                            isSelected
                              ? "bg-[#202530] border-[#d4ff00]/40 shadow-sm"
                              : "bg-[#14161b]/60 hover:bg-[#14161b] border-white/[0.04]"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-white font-mono">@{conv.instagramUsername}</span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {new Date(conv.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300 truncate mb-2">
                            {lastMessage?.content || "Sin mensajes todavía"}
                          </p>
                          <div className="flex items-center justify-between">
                            <span
                              className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                                conv.status === "ready_for_call"
                                  ? "bg-[#00f2fe]/15 text-[#00f2fe] border-[#00f2fe]/30"
                                  : conv.status === "booked"
                                  ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                                  : conv.status === "human_takeover"
                                  ? "bg-[#ff7a00]/15 text-[#ff7a00] border-[#ff7a00]/30"
                                  : "bg-slate-700/30 text-slate-300 border-slate-600/30"
                              }`}
                            >
                              {conversationStatusLabel(conv.status)}
                            </span>
                            <span
                              className={`text-[10px] font-mono font-bold ${
                                conv.status === "human_takeover" ? "text-[#ff7a00]" : "text-[#d4ff00]"
                              }`}
                            >
                              {conv.status === "human_takeover" ? "IA OFF" : "IA ON"}
                            </span>
                          </div>
                        </button>
                      );
                    })
                  ) : (
                    <div className="p-8 text-center">
                      <p className="text-xs text-slate-500">
                        {dashboardConversations.length === 0
                          ? "No hay conversaciones activas."
                          : "Ninguna conversación coincide con la búsqueda."}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Chat View */}
              <div className="flex-1 bg-[#1a1d24] rounded-3xl border border-white/[0.08] flex flex-col overflow-hidden">
                <div className="p-4 border-b border-white/[0.08] flex items-center justify-between bg-[#171920]">
                  <div className="flex items-center gap-3">
                    <div className="size-9 rounded-2xl bg-[#20242e] border border-white/10 flex items-center justify-center font-bold text-xs text-[#00f2fe] font-mono">
                      {selectedConversation
                        ? selectedConversation.instagramUsername.slice(0, 2).toUpperCase()
                        : "--"}
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-white font-mono">
                        {selectedConversation ? `@${selectedConversation.instagramUsername}` : "Sin conversación"}
                      </h3>
                      <span
                        className={`text-[10px] font-mono ${
                          selectedConversation?.status === "human_takeover"
                            ? "text-[#ff7a00]"
                            : "text-emerald-400"
                        }`}
                      >
                        {selectedConversation
                          ? conversationStatusLabel(selectedConversation.status)
                          : "Elegí una conversación de la lista"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleToggleHumanTakeover}
                      disabled={!selectedConversation}
                      className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                        selectedConversation?.status === "human_takeover"
                          ? "bg-[#d4ff00]/15 text-[#d4ff00] border-[#d4ff00]/30 hover:bg-[#d4ff00]/25"
                          : "bg-[#ff7a00]/15 text-[#ff7a00] border-[#ff7a00]/30 hover:bg-[#ff7a00]/25"
                      }`}
                    >
                      {selectedConversation?.status === "human_takeover"
                        ? "Reactivar IA"
                        : "Pausar IA / Tomar Control"}
                    </button>
                  </div>
                </div>

                <div className="flex-1 p-5 overflow-y-auto flex flex-col gap-3 bg-[#12141a]">
                  {selectedConversation ? (
                    parseConversationHistory(selectedConversation.history).length > 0 ? (
                      parseConversationHistory(selectedConversation.history).map((msg, i) =>
                        msg.role === "user" ? (
                          <div key={`${selectedConversation.id}-${i}`} className="flex justify-start">
                            <div className="bg-[#20242e] p-3 rounded-2xl rounded-tl-xs max-w-md text-xs text-slate-200 border border-white/5 whitespace-pre-wrap">
                              {msg.content}
                            </div>
                          </div>
                        ) : (
                          <div key={`${selectedConversation.id}-${i}`} className="flex justify-end">
                            <div className="bg-gradient-to-r from-[#00f2fe]/20 to-[#00f2fe]/10 border border-[#00f2fe]/40 p-3 rounded-2xl rounded-tr-xs max-w-md text-xs text-white whitespace-pre-wrap">
                              {msg.content}
                            </div>
                          </div>
                        )
                      )
                    ) : (
                      <div className="flex-1 flex items-center justify-center">
                        <p className="text-xs text-slate-500">Esta conversación todavía no tiene mensajes.</p>
                      </div>
                    )
                  ) : (
                    <div className="flex-1 flex items-center justify-center">
                      <p className="text-xs text-slate-500">
                        Cuando un prospecto te escriba por Instagram, la conversación aparece acá.
                      </p>
                    </div>
                  )}
                </div>

                <form
                  onSubmit={handleSendInboxMessage}
                  className="p-3 bg-[#171920] border-t border-white/[0.08] flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={inboxInput}
                    onChange={(e) => setInboxInput(e.target.value)}
                    disabled={!selectedConversation || inboxSending}
                    placeholder={
                      selectedConversation
                        ? "Escribe una respuesta como humano..."
                        : "Seleccioná una conversación para responder"
                    }
                    className="flex-1 bg-[#14161b] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white outline-none focus:border-[#d4ff00] disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={!selectedConversation || !inboxInput.trim() || inboxSending}
                    className="p-2.5 rounded-2xl bg-[#d4ff00] text-[#14161b] hover:bg-[#c6f000] font-bold disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Send className="size-4" />
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* VIEW: PUBLICACIONES Y COMENTARIOS */}
          {activeTab === "posts" && <PostsAndComments />}

          {/* VIEW 5: SIMULADOR SANDBOX */}
          {activeTab === "sandbox" && (
            <div className="max-w-[1200px] mx-auto bg-[#1a1d24] p-8 rounded-3xl border border-white/[0.08] flex flex-col gap-6 shadow-2xl">
              <div className="flex items-center gap-3 pb-4 border-b border-white/[0.08]">
                <div className="w-10 h-10 rounded-2xl bg-[#00f2fe]/15 text-[#00f2fe] flex items-center justify-center border border-[#00f2fe]/30 font-bold">
                  <FlaskConical className="size-5" />
                </div>
                <div>
                  <h2 className="text-lg font-heading font-bold text-white">Simulador Sandbox de Pruebas</h2>
                  <p className="text-xs text-slate-400">
                    Interactúa con el motor de IA usando la configuración activa sin enviar mensajes a Instagram.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-3">
                  <label className="text-xs font-semibold text-slate-300">Mensaje del Prospecto (Entrada)</label>
                  <textarea
                    rows={4}
                    value={simProspectMsg}
                    onChange={(e) => setSimProspectMsg(e.target.value)}
                    className="w-full bg-[#14161b] p-4 rounded-2xl border border-white/10 text-xs text-white focus:outline-none focus:border-[#00f2fe] resize-none"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSimProspectMsg("¿Cuánto cobran por el servicio?")}
                      className="px-3 py-1.5 rounded-full bg-[#20242e] text-[11px] text-slate-300 hover:text-white border border-white/5"
                    >
                      Probar Pregunta de Precio
                    </button>
                    <button
                      onClick={() => setSimProspectMsg("No tengo presupuesto en este momento")}
                      className="px-3 py-1.5 rounded-full bg-[#20242e] text-[11px] text-slate-300 hover:text-white border border-white/5"
                    >
                      Probar Descalificación
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <label className="text-xs font-semibold text-slate-300">Respuesta generada por el asistente virtual</label>
                  <div className="w-full bg-[#14161b] p-4 rounded-2xl border border-[#00f2fe]/30 text-xs text-[#00f2fe] font-mono leading-relaxed min-h-[120px] whitespace-pre-wrap">
                    {sandboxLoading
                      ? "Generando respuesta con la configuración activa..."
                      : sandboxReply || "Todavía no generaste una respuesta. Escribí un mensaje y tocá \"Simular respuesta\"."}
                  </div>
                  <button
                    type="button"
                    onClick={handleRunSandbox}
                    disabled={!simProspectMsg.trim() || sandboxLoading}
                    className="self-start px-5 py-2.5 rounded-full bg-[#00f2fe] hover:bg-[#00d8e6] text-[#14161b] text-xs font-extrabold uppercase tracking-wide transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {sandboxLoading ? "Simulando..." : "Simular respuesta"}
                  </button>
                  <p className="text-[10px] text-slate-500">
                    La simulación usa la configuración activa y no envía nada a Instagram.
                  </p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
