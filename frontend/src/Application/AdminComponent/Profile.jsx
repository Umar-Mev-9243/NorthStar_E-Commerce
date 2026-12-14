import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BadgeCheck,
  ChevronRight,
  CircleUserRound,
  Fingerprint,
  KeyRound,
  LockKeyhole,
  LogOut,
  Mail,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContextValue.js";
import { useToast } from "../../context/ToastContextValue.js";
import { ASCIItoInitials } from "../../utils/ASCIItoInitials.js";
import "../styles/admin-profile.css";

function DetailItem({ icon: Icon, label, value, helper }) {
  return (
    <div className="ns-profile-detail">
      <span className="ns-profile-detail-icon" aria-hidden="true">
        <Icon size={17} strokeWidth={1.8} />
      </span>
      <div className="ns-profile-detail-copy">
        <span className="ns-profile-detail-label">{label}</span>
        <strong className="ns-profile-detail-value">{value}</strong>
        {helper ? <span className="ns-profile-detail-helper">{helper}</span> : null}
      </div>
    </div>
  );
}

export default function Profile() {
  const { user, logOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const fullName = user?.fullName?.trim() || "Administrator";
  const email = user?.email || "No email available";
  const role = user?.role || "admin";
  const authProvider = String(user?.authProvider || "local").toLowerCase();
  const initials = ASCIItoInitials(fullName) || "NS";
  const isGoogleAccount = authProvider === "google";

  useEffect(() => {
    if (!logoutDialogOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isLoggingOut) {
        setLogoutDialogOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [logoutDialogOpen, isLoggingOut]);

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await logOut();
      showToast("You have been signed out successfully.", "success");
      navigate("/login", { replace: true });
    } catch (error) {
      showToast(
        error?.message || "Unable to complete sign out. Please try again.",
        "error",
        "Sign out failed"
      );
      // AuthContext clears the local user and token in its finally block.
      // Return to login even if the server-side sign-out request fails.
      navigate("/login", { replace: true });
    } finally {
      setIsLoggingOut(false);
      setLogoutDialogOpen(false);
    }
  };

  return (
    <div className="ns-admin-profile">
      <motion.div
        className="ns-profile-intro"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.2, 0.7, 0.2, 1] }}
      >
        <div>
          <span className="ns-profile-eyebrow">
            <CircleUserRound size={13} aria-hidden="true" />
            ACCOUNT CENTER
          </span>
          <h2>Administrator profile</h2>
          <p>Review your North Star account details and security options.</p>
        </div>
        <span className="ns-profile-console-mark">
          <ShieldCheck size={16} aria-hidden="true" />
          Admin console
        </span>
      </motion.div>

      <motion.section
        className="ns-profile-hero ns-profile-glass"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.04 }}
        aria-label="Administrator identity"
      >
        <div className="ns-profile-hero-main">
          <div className="ns-profile-avatar" aria-hidden="true">
            <span>{initials}</span>
            <i />
          </div>
          <div className="ns-profile-hero-copy">
            <div className="ns-profile-name-row">
              <h3>{fullName}</h3>
              <span className="ns-profile-role-pill">
                <BadgeCheck size={13} aria-hidden="true" />
                Administrator
              </span>
            </div>
            <p className="ns-profile-email">
              <Mail size={14} aria-hidden="true" />
              {email}
            </p>
            <p className="ns-profile-description">
              Your administrator identity for managing the North Star store.
            </p>
          </div>
        </div>
        <div className="ns-profile-hero-side">
          <span className="ns-profile-side-label">ACCOUNT TYPE</span>
          <strong>North Star Admin</strong>
          <span className="ns-profile-side-footnote">Role-based console access</span>
        </div>
      </motion.section>

      <div className="ns-profile-content-grid">
        <motion.section
          className="ns-profile-card ns-profile-glass"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.08 }}
          aria-labelledby="ns-profile-account-title"
        >
          <div className="ns-profile-card-heading">
            <span className="ns-profile-card-icon" aria-hidden="true">
              <Fingerprint size={18} />
            </span>
            <div>
              <h3 id="ns-profile-account-title">Account information</h3>
              <p>Your account details currently available to North Star.</p>
            </div>
          </div>

          <div className="ns-profile-details-grid">
            <DetailItem
              icon={UserRound}
              label="Full name"
              value={fullName}
            />
            <DetailItem
              icon={Mail}
              label="Email address"
              value={email}
            />
            <DetailItem
              icon={ShieldCheck}
              label="Account role"
              value={String(role).replaceAll("_", " ")}
              helper="Access is controlled by your assigned role."
            />
            <DetailItem
              icon={KeyRound}
              label="Authentication method"
              value={isGoogleAccount ? "Google sign-in" : "Email and password"}
              helper={isGoogleAccount ? "Managed by your Google account." : "Managed through North Star authentication."}
            />
          </div>
        </motion.section>

        <motion.section
          className="ns-profile-card ns-profile-glass ns-profile-security-card"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.12 }}
          aria-labelledby="ns-profile-security-title"
        >
          <div className="ns-profile-card-heading">
            <span className="ns-profile-card-icon" aria-hidden="true">
              <LockKeyhole size={18} />
            </span>
            <div>
              <h3 id="ns-profile-security-title">Security</h3>
              <p>Manage how you authenticate to your account.</p>
            </div>
          </div>

          <div className="ns-profile-security-callout">
            <span className="ns-profile-security-symbol" aria-hidden="true">
              <ShieldCheck size={20} />
            </span>
            <div>
              <strong>{isGoogleAccount ? "Google account protection" : "Password management"}</strong>
              <p>
                {isGoogleAccount
                  ? "Your sign-in credentials are managed by Google. Update them through your Google account settings."
                  : "Use the password reset flow to update the password associated with this account."}
              </p>
            </div>
          </div>

          {!isGoogleAccount ? (
            <button
              type="button"
              className="ns-profile-secondary-action"
              onClick={() => navigate("/forgot-password")}
            >
              Reset password
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          ) : (
            <span className="ns-profile-provider-note">External authentication provider</span>
          )}
        </motion.section>
      </div>

      <motion.section
        className="ns-profile-signout ns-profile-glass"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: 0.16 }}
        aria-labelledby="ns-profile-signout-title"
      >
        <div className="ns-profile-signout-copy">
          <span className="ns-profile-signout-icon" aria-hidden="true">
            <LogOut size={18} />
          </span>
          <div>
            <h3 id="ns-profile-signout-title">Sign out of North Star</h3>
            <p>End this administrator session on the current device.</p>
          </div>
        </div>
        <button
          type="button"
          className="ns-profile-logout-button"
          onClick={() => setLogoutDialogOpen(true)}
        >
          <LogOut size={16} aria-hidden="true" />
          Sign out
        </button>
      </motion.section>

      <AnimatePresence>
        {logoutDialogOpen ? (
          <motion.div
            className="ns-profile-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !isLoggingOut) {
                setLogoutDialogOpen(false);
              }
            }}
          >
            <motion.section
              className="ns-profile-confirm-dialog"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="ns-profile-confirm-title"
              aria-describedby="ns-profile-confirm-description"
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.2, 0.7, 0.2, 1] }}
            >
              <button
                type="button"
                className="ns-profile-dialog-close"
                onClick={() => setLogoutDialogOpen(false)}
                disabled={isLoggingOut}
                aria-label="Close sign out confirmation"
              >
                <X size={17} />
              </button>
              <span className="ns-profile-dialog-icon" aria-hidden="true">
                <LogOut size={21} />
              </span>
              <h3 id="ns-profile-confirm-title">Sign out of your account?</h3>
              <p id="ns-profile-confirm-description">
                You'll need to sign in again to access the North Star admin console.
              </p>
              <div className="ns-profile-dialog-actions">
                <button
                  type="button"
                  className="ns-profile-dialog-cancel"
                  onClick={() => setLogoutDialogOpen(false)}
                  disabled={isLoggingOut}
                >
                  Stay signed in
                </button>
                <button
                  type="button"
                  className="ns-profile-dialog-confirm"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                >
                  <LogOut size={15} aria-hidden="true" />
                  {isLoggingOut ? "Signing out…" : "Sign out"}
                </button>
              </div>
            </motion.section>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
