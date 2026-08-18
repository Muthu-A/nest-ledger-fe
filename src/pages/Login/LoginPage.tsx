import { useState, type FormEvent, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  PiggyBank,
  Target,
  Wallet,
  BellRing,
  Users,
  TrendingUp,
} from "lucide-react";
import axios from "axios";
import { useTranslation } from 'react-i18next'
import logo from "../../assets/nestledger_logo.png";
import "./login.css";
import NotificationModal from "./NotificationModal";
import { requestNotificationPermission } from "../../firebase/notificationService";
import { apiPost } from "../../services/api";

interface InvitationDetails {
  familyName: string;
  expiresAt: string;
  email: string;
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [invitationCode, setInvitationCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [showJoinCode, setShowJoinCode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [invitationDetails, setInvitationDetails] =
    useState<InvitationDetails | null>(null);
  const [isLoadingInvitation, setIsLoadingInvitation] = useState(false);
  const [showNotificationCard, setShowNotificationCard] = useState(false);
  const [postAuthRedirect, setPostAuthRedirect] = useState<string | null>(null);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const auth = useAuth();
  const { t } = useTranslation();

  const shouldShowNotificationPrompt = () =>
    Notification.permission !== "granted" &&
    !localStorage.getItem("notification_dismissed");

  // Check if URL has invitation code
  useEffect(() => {
    const codeFromUrl = searchParams.get("code");
    if (codeFromUrl) {
      setInvitationCode(codeFromUrl);
      setShowJoinCode(true);
      validateInvitationCode(codeFromUrl);
    }
  }, [searchParams]);

  // Validate invitation code
  const validateInvitationCode = async (code: string) => {
    if (!code.trim()) {
      setInvitationDetails(null);
      return;
    }

    setIsLoadingInvitation(true);
    try {
      const response = await fetch(`/api/family/invite/${code.trim()}/details`);

      if (!response.ok) {
        if (response.status === 404) {
          setError(t('login.errors.inviteNotFound'));
        } else if (response.status === 400) {
          setError(t('login.errors.inviteExpired'));
        } else {
          setError(t('login.errors.inviteVerifyFailed'));
        }
        setInvitationDetails(null);
        return;
      }

      const data = await response.json();
      setInvitationDetails(data.data.invitation);
      setError(null);
    } catch (err) {
      setError("Failed to verify invitation code");
      setInvitationDetails(null);
      console.error("Invitation validation error:", err);
    } finally {
      setIsLoadingInvitation(false);
    }
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const code = e.target.value.toUpperCase();
    setInvitationCode(code);

    if (code.length > 0) {
      validateInvitationCode(code);
    } else {
      setInvitationDetails(null);
      setError(null);
    }
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (showJoinCode) {
        // Join with code mode
        if (!invitationCode.trim()) {
          throw new Error(t('login.errors.enterInviteCode'));
        }
 
        if (!invitationDetails) {
          throw new Error(t('login.errors.invalidInviteCode'));
        }
 
        // Sign up first, then login, then join the family and navigate
        if (!name.trim()) {
          throw new Error(t('login.errors.enterNameForAccount'));
        }
        await auth.signup(email, password, name.trim());
        await auth.login(email, password);

        // Now join the family
        await auth.joinFamily(invitationCode);

        // Wait briefly for AuthContext to reflect the joined familyId so ProtectedRoute doesn't redirect.
        const waitForFamily = async (timeout = 1000) => {
          const start = Date.now();
          while (Date.now() - start < timeout) {
            if (auth.familyId) return true;
            // small delay
            // eslint-disable-next-line no-await-in-loop
            await new Promise((r) => setTimeout(r, 50));
          }
          return false;
        };

        await waitForFamily();

        if (shouldShowNotificationPrompt()) {
          setPostAuthRedirect("/dashboard");
          setShowNotificationCard(true);
        } else {
          navigate("/dashboard");
        }
      } else if (isSignup) {
        // Normal signup mode
        if (!name.trim()) throw new Error(t('login.errors.nameRequired'));
        await auth.signup(email, password, name.trim());
        if (shouldShowNotificationPrompt()) {
          setPostAuthRedirect("/family/setup");
          setShowNotificationCard(true);
        } else {
          navigate("/family/setup");
        }
      } else {
        // Normal login mode
        await auth.login(email, password);

        if (shouldShowNotificationPrompt()) {
          setPostAuthRedirect("/post-login");
          setShowNotificationCard(true);
        } else {
          navigate("/post-login");
        }
      }
    } catch (err: any) {
      setError(err?.message || t('login.errors.failedToSignIn'));
    } finally {
      setIsLoading(false);
    }
  }
  const handleEnableNotifications = async () => {
    const token = await requestNotificationPermission();

    try {
      if (token) {
        await apiPost("/notifications/register-token", { token });
      }
    } catch (error) {
      console.error("Failed to register notification token:", error);
    } finally {
      setShowNotificationCard(false);
      if (postAuthRedirect) {
        navigate(postAuthRedirect);
        setPostAuthRedirect(null);
      }
    }
  };

  const handleDismissNotificationModal = () => {
    localStorage.setItem("notification_dismissed", "true");
    localStorage.setItem("notification_dismissed_at", Date.now().toString());
    setShowNotificationCard(false);

    if (postAuthRedirect) {
      navigate(postAuthRedirect);
      setPostAuthRedirect(null);
    }
  };

  return (
    <section className="login-page">
      <div className="login-container">
        {showNotificationCard && (
          <NotificationModal
            onEnable={handleEnableNotifications}
            onDismiss={handleDismissNotificationModal}
          />
        )}
        {/* Left Section - Branding */}
        <div className="login-left">
          {/* Logo */}

          {/* <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <span
              style={{
                fontSize: "2.1rem",
                fontWeight: 800,
                color: "#173322",
                letterSpacing: "-1px",
                lineHeight: 1,
              }}
            >
              Nest<span style={{ color: "#16A34A" }}>Ledger</span>
            </span>

            <span
              style={{
                color: "#16A34A",
                fontWeight: 700,
                fontSize: ".72rem",
                letterSpacing: "3px",
                textTransform: "uppercase",
              }}
            >
              AI Powered Family Finance
            </span>
          </div> */}

          {/* Heading */}

          <div
            style={{
              marginTop: "34px",
            }}
          >
            <h1
              style={{
                fontSize: "2.7rem",
                lineHeight: 1.15,
                marginBottom: "18px",
                color: "#173322",
                fontWeight: 800,
              }}
            >
              {t('login.heroTitle')}
            </h1>
 
            <p
              style={{
                color: "#5E6E65",
                fontSize: "1.05rem",
                lineHeight: 1.8,
                maxWidth: 520,
              }}
            >
              {t('login.heroSubtitle')}
            </p>
          </div>

          {/* Features */}

          <div className="login-features">
            <div className="feature-item">
              <div className="feature-icon">
                <Users size={22} color="#16a34a" />
              </div>

              <div>
                <h3>{t('login.features.familyFinanceTitle')}</h3>
                <p>{t('login.features.familyFinanceDesc')}</p>
              </div>
            </div>

            <div className="feature-item">
              <div className="feature-icon">
                <PiggyBank size={22} color="#16a34a" />
              </div>

              <div>
                <h3>{t('login.features.investmentTrackerTitle')}</h3>
                <p>{t('login.features.investmentTrackerDesc')}</p>
              </div>
            </div>

            <div className="feature-item">
              <div className="feature-icon">
                <Sparkles size={22} color="#16a34a" />
              </div>

              <div>
                <h3>{t('login.features.aiAdvisorTitle')}</h3>
                <p>{t('login.features.aiAdvisorDesc')}</p>
              </div>
            </div>

            <div className="feature-item">
              <div className="feature-icon">
                <Target size={22} color="#16a34a" />
              </div>

              <div>
                <h3>{t('login.features.smartGoalsTitle')}</h3>
                <p>{t('login.features.smartGoalsDesc')}</p>
              </div>
            </div>

            <div className="feature-item">
              <div className="feature-icon">
                <BellRing size={22} color="#16a34a" />
              </div>

              <div>
                <h3>{t('login.features.billsTitle')}</h3>
                <p>{t('login.features.billsDesc')}</p>
              </div>
            </div>

            <div className="feature-item">
              <div className="feature-icon">
                <TrendingUp size={22} color="#16a34a" />
              </div>

              <div>
                <h3>{t('login.features.healthScoreTitle')}</h3>
                <p>{t('login.features.healthScoreDesc')}</p>
              </div>
            </div>
          </div>

          {/* Bottom Premium Card */}

          {/* <div className="login-ai-card">
            <div className="login-ai-badge">✨ AI Insights</div>

            <h3>Your Personal Financial Advisor</h3>

            <p>
              Get intelligent budgeting tips, investment suggestions, emergency
              fund analysis and goal planning powered by AI.
            </p>

            <div className="login-ai-score">
              <div>
                <small>Health Score</small>

                <strong>94 / 100</strong>
              </div>

              <div>
                <small>Status</small>

                <strong style={{ color: "#16A34A" }}>Excellent</strong>
              </div>
            </div>
          </div> */}
        </div>
        {/* Right Section - Login Form */}
        <div className="login-right">
          <div className="login-card">
            <div className="login-card-header">
              <div className="login-branding" style={{ marginLeft: "-50px", cursor: "pointer" }} onClick={() => navigate("/")}>
                <img src={logo} alt="NestLedger" className="login-logo" />
              </div>
              <h2>
                {showJoinCode
                  ? invitationDetails
                    ? t('login.card.joinFamily', { familyName: invitationDetails.familyName })
                    : t('login.card.joinFamilyFallback')
                  : isSignup
                    ? t('login.card.createAccount')
                    : t('login.card.welcomeBack')}
              </h2>
              <p className="login-description" style={{ color: "var(--text)" }}>
                {showJoinCode
                  ? invitationDetails
                    ? t('login.card.joinDescription', { familyName: invitationDetails.familyName })
                    : t('login.card.enterInvitationCode')
                  : isSignup
                    ? t('login.card.signupDescription')
                    : t('login.card.signinDescription')}
              </p>
            </div>

            <form className="login-form" onSubmit={handleSubmit}>
              {/* Invitation Code Section */}
              {showJoinCode && (
                <>
                  <div className="form-group">
                    <label htmlFor="code">{t('login.form.invitationCodeLabel')}</label>
                    <div className="input-wrapper">
                      <input
                        id="code"
                        type="text"
                        placeholder={t('login.form.invitationCodePlaceholder') || 'Enter code (e.g., ABC123XYZ)'}
                        value={invitationCode}
                        onChange={handleCodeChange}
                        disabled={isLoadingInvitation}
                        maxLength={20}
                        style={{ textTransform: "uppercase", border: "none" }}
                        required={showJoinCode}
                      />
                      {isLoadingInvitation && (
                        <div className="input-loading">
                          <div className="spinner" />
                        </div>
                      )}
                    </div>
                    {invitationDetails && !error && (
                      <div className="invitation-details">
                        <p style={{ color: "#16a34a", fontSize: "0.9rem" }}>
                          {t('login.form.invitationValidFor', { familyName: invitationDetails.familyName })}
                        </p>
                        <p
                          style={{
                            color: "#666",
                            fontSize: "0.8rem",
                            marginTop: "4px",
                          }}
                        >
                          {t('login.form.expires', { date: new Date(invitationDetails.expiresAt).toLocaleDateString() })}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* <div className="divider">
                    <span>Then login or create account</span>
                  </div> */}
                </>
              )}

              {/* Email Field */}
              <div className="form-group">
                <label htmlFor="email">{t('login.form.emailLabel')}</label>
                <div className="input-wrapper">
                  <Mail size={18} className="input-icon" />
                  <input
                    style={{ border: "none" }}
                    id="email"
                    type="email"
                    placeholder={t('login.form.emailPlaceholder') || 'you@example.com'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                {showJoinCode &&
                  invitationDetails &&
                  email !== invitationDetails.email && (
                    <p
                      style={{
                        fontSize: "0.8rem",
                        color: "#ff9800",
                        marginTop: "4px",
                      }}
                    >
                      {t('login.form.invitationFor', { email: invitationDetails.email })}
                    </p>
                  )}
              </div>

              {/* Name Field (for signup or join code) */}
              {(isSignup || showJoinCode) && (
                <div className="form-group">
                  <label htmlFor="name">{t('login.form.fullNameLabel')}</label>
                  <div className="input-wrapper">
                    <input
                      style={{ border: "none" }}
                      id="name"
                      type="text"
                      placeholder={t('login.form.fullNamePlaceholder') || 'Your full name'}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required={isSignup}
                    />
                  </div>
                </div>
              )}

              {/* Password Field */}
              <div className="form-group">
                <label htmlFor="password">{t('login.form.passwordLabel')}</label>
                <div className="input-wrapper">
                  <Lock size={18} className="input-icon" />
                  <input
                    style={{ border: "none" }}
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder={t('login.form.passwordPlaceholder') || 'Enter your password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Remember & Forgot (only in normal login) */}
              {/* {!showJoinCode && !isSignup && (
                <div className="form-footer">
                  <label className="remember-me">
                    <input type="checkbox" />
                    <span>Remember me</span>
                  </label>
                  <a
                    href="#"
                    className="forgot-password"
                    onClick={(e) => {
                      e.preventDefault();
                      alert("Forgot password flow not implemented");
                    }}
                  >
                    Forgot password?
                  </a>
                </div>
              )} */}

              {/* Error Message */}
              {error && (
                <div className="error-message">
                  <span>{error}</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                className="button primary login-button"
                disabled={
                  isLoading ||
                  (showJoinCode && !invitationDetails) ||
                  isLoadingInvitation
                }
              >
                {isLoading
                  ? showJoinCode
                    ? t('login.buttons.joining')
                    : isSignup
                      ? t('login.buttons.creating')
                      : t('login.buttons.signingIn')
                  : showJoinCode
                    ? t('login.buttons.joinFamily')
                    : isSignup
                      ? t('login.buttons.signUp')
                      : t('login.buttons.signIn')}
              </button>
            </form>

            {/* Bottom Actions */}
            <div className="login-footer">
              {!showJoinCode ? (
                <>
                  <div className="divider">
                    <span>
                      {isSignup ? t('login.buttons.haveAccount') : t('login.buttons.dontHaveAccount')}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="button secondary signup-button"
                    onClick={() => {
                      setIsSignup(!isSignup);
                      setError(null);
                    }}
                  >
                    {isSignup ? t('login.buttons.backToSignIn') : t('login.buttons.createFamilyAccount')}
                  </button>

                  <div className="divider">
                    <span>{t('login.buttons.or')}</span>
                  </div>

                  <button
                    type="button"
                    className="button outline join-code-button"
                    onClick={() => {
                      setShowJoinCode(true);
                      setError(null);
                      setIsSignup(false);
                    }}
                  >
                    {t('login.buttons.joinWithCode')}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="button text back-button"
                  onClick={() => {
                    setShowJoinCode(false);
                    setInvitationCode("");
                    setInvitationDetails(null);
                    setError(null);
                  }}
                >
                  {t('login.buttons.backArrow')}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
