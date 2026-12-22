import { useEffect, useMemo, useReducer, useState } from "react";
import "./family.css";
import FamilyIcon from "../../assets/family-icon.png";
import useAuth from "../../hooks/useAuth";
import type { Member } from "../../context/AuthContext";
import {
  Search,
  Mail,
  User,
  HeartHandshake,
  Crown,
  Eye,
  Users,
  Clock3,
  UserCheck,
  XCircle,
} from "lucide-react";
import { formatDate } from "../../utils/helpers";
import { useNavigate } from "react-router-dom";
import DeleteConfirmModal from "../../components/common/DeleteConfirmModal";
import Button from "../../components/common/Button";
import DashboardSkeleton from "../Dashboard/DashboardSkeleton";
import { useTranslation } from "react-i18next";
import { WealthHero } from "../../components/wealth/WealthHero";
import {
  familyWealthReducer,
  initialFamilyWealthState,
  loadFamilyWealth,
} from "../../utils/familyWealthState";
import { TooltipProvider } from "../../components/common/Tooltip";
import { WealthTrend } from "../../components/wealth/WealthTrend";
import { WealthComposition } from "../../components/wealth/WealthComposition";
import { CategoryTable } from "../../components/wealth/CategoryTable";

type FamilyMember = Member & { status?: string; joined?: string };

const getStatusIcon = (status: string) => {
  switch (status.toLowerCase()) {
    case "pending":
      return <Clock3 size={18} color="#F59E0B" />;

    case "joined":
      return <UserCheck size={18} color="#16A34A" />;

    case "expired":
      return <XCircle size={18} color="#EF4444" />;

    default:
      return <Clock3 size={18} color="#94A3B8" />;
  }
};

const getStatusClass = (status: string) => {
  switch (status.toLowerCase()) {
    case "pending":
      return "pending";

    case "joined":
      return "joined";

    case "expired":
      return "expired";

    default:
      return "";
  }
};

export default function FamilyPage() {
  const { t } = useTranslation();
  const auth = useAuth();
  const navigate = useNavigate();
  const [members, setMembers] = useState<FamilyMember[]>(
    (auth.family?.members as FamilyMember[]) ?? [],
  );
  const [wealthState, dispatchWealth] = useReducer(
    familyWealthReducer,
    initialFamilyWealthState,
  );
  const [search, setSearch] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteMessage, setInviteMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [inviteResult, setInviteResult] = useState<{
    email: string;
    code: string;
    expiresAt?: string;
  } | null>(null);
  const [isShowingInviteSuccess, setIsShowingInviteSuccess] = useState(false);
  const [recentActivity, setRecentActivity] = useState<string[]>([]);
  const [activityFilter, setActivityFilter] = useState<
    "all" | "pending" | "joined" | "expired"
  >("all");

  const isOwner = auth.user?.id === auth.family?.ownerId;

  useEffect(() => {
    let active = true;

    async function loadFamily() {
      if (!auth.family?.id) {
        dispatchWealth({
          type: "error",
          error: new Error("Family is unavailable"),
        });
        return;
      }

      dispatchWealth({ type: "loading" });
      setLoading(true);

      const wealthResult = await loadFamilyWealth(() => auth.getFamilyWealth());
      if (wealthResult.status === "error") {
        if (active) {
          dispatchWealth({ type: "error", error: wealthResult.error });
        }
        console.error("Failed to load family wealth", wealthResult.error);
      } else if (active) {
        dispatchWealth({ type: "success", data: wealthResult.data });
      }

      try {
        const response: any = await auth.refreshFamily();
        if (active) {
          setMembers(response?.members ?? []);
          setRecentActivity(response?.recentActivities ?? []);
        }
      } catch (err) {
        console.error("Failed to refresh family", err);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadFamily();

    return () => {
      active = false;
    };
  }, [auth.family?.id]);

  const filteredMembers = useMemo(() => {
    const list = members.length ? members : (auth.family?.members ?? []);
    const query = search.trim().toLowerCase();
    if (!query) return list;
    return list.filter((member) => {
      const name = String(member.name ?? "").toLowerCase();
      const email = String(member.email ?? "").toLowerCase();
      const role = String(member.role ?? "").toLowerCase();
      return (
        name.includes(query) || email.includes(query) || role.includes(query)
      );
    });
  }, [members, auth.family?.members, search]);

  const filteredActivity = useMemo(() => {
    if (activityFilter === "all") return recentActivity;
    return recentActivity.filter(
      (activity: any) =>
        activity.status?.toLowerCase() === activityFilter.toLowerCase(),
    );
  }, [recentActivity, activityFilter]);

  async function handleProceed() {
    if (!inviteEmail) return;
    setLoading(true);
    try {
      const response: any = await auth.inviteMember(inviteEmail);
      console.log("Invite response:", response);

      const invitationCode =
        response?.invitationCode || response?.data?.invitationCode || "";
      const expiresAt = response?.expiresAt || response?.data?.expiresAt || "";

      setInviteResult({
        email: inviteEmail,
        code: invitationCode,
        expiresAt: expiresAt ? formatDate(expiresAt) : "",
      });
      setIsShowingInviteSuccess(true);
    } catch (err) {
      console.error("Error inviting member:", err);
      setInviteMessage(t("errors.tryAgain"));
    } finally {
      setLoading(false);
      setInviteEmail("");
      setInviteName("");
    }
    if (location.pathname === "/family/setup") navigate("/dashboard");
  }

  async function handleRemove(id: string) {
    setLoading(true);
    try {
      await auth.removeMember(id);
      setLoading(false);
      const response: any = await auth.refreshFamily();
      setMembers(response?.members ?? []);
    } catch {
      // Ignore individual member remove errors while preserving UI state
    } finally {
      setShowDeleteModal(false);
      setLoading(false);
      setDeleteId(null);
    }
  }
  const familyName = auth.family?.name || t("family.defaultFamilyName");
  const totalMembers = members.length;

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <section className="page family-page">
      <div className="family-top">
        {/* <div className="family-hero">
          <div className="family-hero-left">
            <div className="family-icon-wrapper">
              <img
                src={FamilyIcon}
                alt="Family icon"
                style={{
                  height: "100px",
                  width: "100px",
                  borderRadius: "200px",
                }}
              />
            </div>
            <div className="family-badge" style={{ color: "var(--ink)" }}>
              {familyName} 👑
              <p className="family-tagline" style={{ color: "var(--ink)" }}>
                {t("family.togetherForBetterFuture")}
              </p>
              <div className="family-meta">
                <span style={{ color: "var(--ink)" }}>
                  👥 {totalMembers} {t("family.members")}
                </span>
                <span style={{ color: "var(--ink)" }}>•</span>
                <span style={{ color: "var(--ink)" }}>{t("family.created")} Jan 2026</span>
               
              </div>
            </div>
          </div>
        </div> */}

        {/* <div className="family-summary-cards">
          {stats.map((item) => {
            const Icon = item.Icon;
            return (
              <div key={item.label} className={`summary-card ${item.variant}`}>
                <div className="summary-card-top">
                  <div className="summary-card-icon" style={{marginTop:'-10px' }}>
                    <Icon size={18} />
                  </div>
                  <div style={{flexDirection:'column'}}>
                  <strong className="summary-value" style={{ color: "var(--text)" }}>{item.value}</strong>
                  <span className="summary-label">{item.label}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div> */}
      </div>

 <TooltipProvider delayDuration={150}>
       {wealthState.status === "success" ? (
         <>
           <WealthHero data={wealthState.data} />
           <div className="grid gap-6 lg:grid-cols-2">
             <WealthComposition data={wealthState.data} />
             <WealthTrend data={wealthState.data} />
           </div>
           <CategoryTable
             data={{
               ...wealthState.data,
               holdingsByCategory: wealthState.data.holdingsByCategory ?? [],
             }}
           />
         </>
       ) : (
         <div
           className="rounded-3xl border border-border/70 p-6 text-center text-muted-foreground"
           role={wealthState.status === "error" ? "alert" : "status"}
         >
           {wealthState.status === "error"
             ? t("family.wealthUnavailable")
             : t("common.loading")}
         </div>
       )}
       </TooltipProvider>

      <div className="family-grid">
        <div className="members-panel">
          <div className="members-header">
            <h3>{t("family.members")} ({totalMembers})</h3>
            <div className="table-controls">
              <div className="search-box">
                <Search size={18} />
                <input
                  type="search"
                  placeholder={t("family.searchMember")}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="members-table">
            <div className="table-scroll">
              <table className="">
                <thead>
                  <tr>
                    <th>{t("income.member")}</th>
                    <th>{t("auth.role")}</th>
                    <th>{t("goals.status")}</th>
                    <th>{t("family.created")}</th>
                    <th>{t("income.actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMembers.map((member: any) => {
                    const status = t("family.active");
                    const joined = String(formatDate(member.joinedAt) ?? "-");
                    const displayName = String(member.userId.name ?? "");
                    const displayEmail = String(member.userId.email ?? "");
                    const roleText =
                      member.role === "owner"
                        ? t("family.owner")
                        : member.role === "viewer"
                          ? t("family.viewer")
                          : t("family.member");
                    const roleIcon =
                      member.role === "owner" ? (
                        <Crown size={14} />
                      ) : member.role === "viewer" ? (
                        <Eye size={14} />
                      ) : (
                        <Users size={14} />
                      );
                    return (
                      <tr key={member.id} className="table-row-hover">
                        <td>
                          <div className="member-cell">
                            <div className="avatar">
                              {displayName.charAt(0)}
                            </div>
                            <div className="member-info">
                              <div className="member-name-row">
                                <strong>{displayName}</strong>
                                {member.role === "owner" ? (
                                  <Crown
                                    size={14}
                                    className="member-role-icon owner-icon"
                                  />
                                ) : null}
                              </div>
                              <div
                                className="member-email"
                                style={{ color: "var(--text)" }}
                              >
                                {displayEmail}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`role-badge ${member.role}`}>
                            <span className="role-badge-icon">{roleIcon}</span>
                            {roleText}
                          </span>
                        </td>
                        <td>
                          <div className={`status ${"online"}`}>{status}</div>
                        </td>
                        <td>{joined}</td>
                        <td>
                          {isOwner && auth?.user?.id !== member.userId._id ? (
                            <button
                              style={{
                                background: "transparent",
                                color: "red",
                              }}
                              className="button small ghost"
                              onClick={() => {
                                setDeleteId(member.userId._id);
                                setShowDeleteModal(true);
                              }}
                            >
                              {t("family.removeMember")}
                            </button>
                          ) : (
                            <span className="action-placeholder">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* <div className="recent-activity">
            <h4>Recent Activity</h4>
            <ul>
              <li>Hari joined the family — 12 Mar 2026 • 10:30 AM</li>
              <li>Invitation sent to Priya — 10 Mar 2026 • 06:45 PM</li>
              <li>Keerthi joined the family — 05 Mar 2026 • 09:20 AM</li>
            </ul>
          </div> */}
        </div>

        <aside className="invite-panel">
          <div className="invite-card">
            <h4>{t("family.inviteMember")}</h4>
            <p>{t("family.togetherForBetterFuture")}</p>

            <div style={{ marginTop: "20px" }}>
              <label htmlFor="name">{t("auth.name")}</label>
              <div className="input-wrapper">
                <User size={18} className="input-icon" />
                <input
                  style={{ border: "none" }}
                  id="name"
                  type="text"
                  placeholder={t("family.searchMember")}
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                />
              </div>
            </div>

            <div style={{ marginTop: "20px" }}>
              <label htmlFor="email">{t("auth.email")}</label>
              <div className="input-wrapper">
                <Mail size={18} className="input-icon" />
                <input
                  style={{ border: "none" }}
                  id="email"
                  type="email"
                  placeholder={t("family.inviteEmailPlaceholder")}
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            {inviteMessage && <p className="invite-message">{inviteMessage}</p>}
            <div style={{ marginTop: "20px" }}>
              <Button
                style={{
                  cursor:
                    !inviteEmail || !isOwner || loading
                      ? "not-allowed"
                      : "pointer",
                }}
                disabled={!inviteEmail || !isOwner || loading}
                loading={loading}
                text={t("family.inviteMember")}
                onClick={handleProceed}
              />
            </div>
          </div>
        </aside>
      </div>

      <div className="family-bottom" style={{ marginTop: "-5px" }}>
        <div className="recent-activity-card">
          <div className="card-header">
            {/* <div className="card-icon green-icon">
              <Clock4 size={20} />
            </div> */}
            <div>
              <h4>{t("family.recentActivity")}</h4>
              <div className="activity-filters" style={{ marginTop: "10px" }}>
                <button
                  className={`filter-btn ${activityFilter === "all" ? "active" : ""}`}
                  onClick={() => setActivityFilter("all")}
                >
                  {t("auth.all")}
                </button>
                <button
                  className={`filter-btn ${activityFilter === "pending" ? "active" : ""}`}
                  onClick={() => setActivityFilter("pending")}
                >
                  {t("family.pending")}
                </button>
                <button
                  className={`filter-btn ${activityFilter === "joined" ? "active" : ""}`}
                  onClick={() => setActivityFilter("joined")}
                >
                  {t("family.joined")}
                </button>
                <button
                  className={`filter-btn ${activityFilter === "expired" ? "active" : ""}`}
                  onClick={() => setActivityFilter("expired")}
                >
                  {t("family.expired")}
                </button>
              </div>
            </div>
          </div>

          {filteredActivity.length > 0 ? (
            <ul className="activity-list">
              {filteredActivity.map((activity: any) => (
                <li key={activity.id || activity.email}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                    }}
                  >
                    <div
                      className={`activity-icon ${getStatusClass(activity.status)}`}
                    >
                      {getStatusIcon(activity.status)}
                    </div>

                    <div>
                      <strong>{activity.email}</strong>

                      <p>
                        {activity.status === "pending"
                          ? `${t("family.sentOn")} ${new Date(activity.sendTime).toLocaleDateString()}`
                          : activity.status === "joined"
                            ? `${t("family.joinedOn")} ${new Date(activity.joinedAt).toLocaleDateString()}`
                            : `${t("family.expiredOn")} ${new Date(
                                activity.expiredAt || activity.sendTime,
                              ).toLocaleDateString()}`}
                      </p>
                      {activity.status === "pending" &&
                        activity.invitationCode && (
                          <p>
                            {t("family.invitationCode")}:{" "}
                            <span
                              className="invitation-code"
                              style={{
                                color: "var(--ink)",
                                fontWeight: "bold",
                              }}
                            >
                              {activity.invitationCode}
                            </span>
                          </p>
                        )}
                    </div>
                  </div>

                  <span
                    className={`status-badge ${getStatusClass(activity.status)}`}
                  >
                    {activity.status === "pending"
                      ? t("family.pending")
                      : activity.status === "joined"
                        ? t("family.joined")
                        : activity.status === "expired"
                          ? t("family.expired")
                          : t("family.active")}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}

          {/* <ul className="activity-list">
            <li>
              <div>
                <strong>Hari joined the family</strong>
                <p>12 Mar 2026 · 10:30 AM</p>
              </div>
              <span className="status-badge">Completed</span>
            </li>
            <li>
              <div>
                <strong>Invitation sent to Priya</strong>
                <p>10 Mar 2026 · 06:45 PM</p>
              </div>
              <span className="status-badge pending">Pending</span>
            </li>
            <li>
              <div>
                <strong>Keerthi joined the family</strong>
                <p>05 Mar 2026 · 09:20 AM</p>
              </div>
              <span className="status-badge">Completed</span>
            </li>
          </ul> */}
        </div>

        <div className="family-promo-card">
          <div className="promo-content">
            <div className="promo-icon">
              <HeartHandshake size={48} />
            </div>
            <h3>{t("family.strongerTogether")}</h3>
            <p>{t("family.strongerTogetherDescription")}</p>
          </div>
        </div>
      </div>

      {isShowingInviteSuccess && inviteResult && (
        <div
          className="invite-success-overlay"
          onClick={() => {
            setInviteResult(null);
            setIsShowingInviteSuccess(false);
          }}
        >
          <div
            className="invite-success-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="invite-success-close"
              onClick={() => {
                setInviteResult(null);
                setIsShowingInviteSuccess(false);
              }}
              aria-label={t("common.close")}
            >
              ✕
            </button>

            <div className="invite-success-header">
              <div className="success-icon">✅</div>

              <div>
                <h4>{t("family.invitationSent")}</h4>
                <p>{inviteResult.email}</p>
              </div>
            </div>

            <label>{t("family.invitationCode")}</label>

            <div className="invite-code-box">
              <span>{inviteResult.code}</span>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigator.clipboard.writeText(inviteResult.code);
                }}
              >
                📋 {t("family.copy")}
              </button>
            </div>

            {inviteResult.expiresAt && (
              <small>
                {t("family.expiresOn")} {new Date(inviteResult.expiresAt).toLocaleDateString()}
              </small>
            )}
          </div>
        </div>
      )}

      {showDeleteModal && (
        <DeleteConfirmModal
          title={t("family.deleteUser")}
          description={t("family.user")}
          onClose={() => {
            setShowDeleteModal(false);
            setDeleteId(null);
          }}
          handleSubmit={() => handleRemove(deleteId as string)}
        />
      )}
    </section>
  );
}
