import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { formatDate, formatTime, initialsFromEmail } from "../utils/format.js";
import { formatPermissionLabel, getRoleLabel } from "../utils/authorization.js";
import { PasswordField, TextField } from "../components/common/Field.jsx";
import { Icon } from "../components/common/Icon.jsx";
import { Notice, PageIntro } from "../components/common/PageParts.jsx";
import { Spinner } from "../components/common/Spinner.jsx";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ProfilePage() {
  useDocumentTitle("Your account");
  const { user, updateProfile, signOut, expiresAt, roleMismatch, permissions } = useAuth();
  const { pushToast } = useToast();

  const [email, setEmail] = useState(user?.email ?? "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const role = getRoleLabel(user);
  const verification = user.isVerified ? "Verified" : "Unverified";
  const expiresLabel = expiresAt
    ? `${formatDate(expiresAt)} at ${formatTime(expiresAt)}`
    : "Not available";
  const permissionSummary =
    permissions.length > 0 ? permissions.map(formatPermissionLabel).join(" · ") : "Standard account access";

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!email.trim()) nextErrors.email = "Enter an email address.";
    else if (!EMAIL_PATTERN.test(email.trim()))
      nextErrors.email = "Enter a valid email address.";
    if (password && password.length < 8)
      nextErrors.password = "Use at least 8 characters.";
    if (password !== confirm)
      nextErrors.confirm = "The passwords do not match.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setFormError("");
    setSaving(true);
    try {
      const profile = await updateProfile({
        email: email.trim(),
        password: password || undefined,
      });
      setEmail(profile.email);
      setPassword("");
      setConfirm("");
      pushToast(
        password ? "Email and password updated." : "Your profile was updated.",
        "success",
      );
    } catch (caught) {
      setFormError(caught.message || "The profile could not be updated.");
    } finally {
      setSaving(false);
    }
  }

  function handleSignOut() {
    // The protected layout owns the redirect. Clearing the session here sends
    // the visitor to sign-in, where the "Signed out." toast confirms the action.
    signOut();
    pushToast("Signed out.", "info");
  }

  return (
    <div className="container account-page">
      <PageIntro
        eyebrow="Your account"
        title="The person behind the bag."
        lede="Keep the details the API knows about you up to date. There is no name, phone, or address on the account — the backend has no profile fields beyond email, role, and verification."
        aside={
          <div className="account-monogram" aria-hidden="true">
            {initialsFromEmail(user.email)}
            <span>{role}</span>
          </div>
        }
      />

      {roleMismatch ? (
        <Notice tone="warning" title="Sign in again to refresh access">
          Your account role was changed. Your current sign-in still uses the previous role until you sign in again.
        </Notice>
      ) : null}

      <div className="account-layout">
        <section className="account-card">
          <div className="account-card__head">
            <p className="eyebrow">Profile</p>
            <h2>Account details</h2>
            <p>
              Update your email address and, if you’d like, set a new password. Leave the password fields blank to keep your current password.
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {formError ? (
              <Notice tone="error" title="The profile could not be updated">
                {formError}
              </Notice>
            ) : null}

            <fieldset className="account-fieldset" disabled={saving}>
              <TextField
                id="profile-email"
                name="email"
                label="Email address"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                error={errors.email}
                hint="This is also your sign-in address."
              />

              <div className="field-grid field-grid--2">
                <PasswordField
                  id="profile-password"
                  name="password"
                  label="New password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  error={errors.password}
                  hint="Leave blank to keep it."
                />
                <PasswordField
                  id="profile-confirm"
                  name="confirm"
                  label="Confirm new password"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                  error={errors.confirm}
                />
              </div>
            </fieldset>

            <div className="account-form__actions">
              <button type="submit" className="btn btn--dark" disabled={saving}>
                {saving ? (
                  <>
                    <Spinner label="Saving profile" size="sm" /> Saving…
                  </>
                ) : (
                  "Update profile"
                )}
              </button>
              <Link to="/orders" className="text-link">
                View orders <Icon name="arrow-right" size={15} />
              </Link>
            </div>
          </form>

          <Notice tone="info" title="A quick note">
            Changing your password does not sign you out on this device. For security, choose a strong password you don’t use elsewhere.
          </Notice>
        </section>

        <aside className="account-sidebar">
          <div className="account-card account-card--session">
            <div className="account-card__head">
              <p className="eyebrow">Session</p>
              <h2>Signed in</h2>
            </div>
            <dl className="account-facts">
              <div>
                <dt>Email</dt>
                <dd>{user.email}</dd>
              </div>
              <div>
                <dt>Token expires</dt>
                <dd>{expiresLabel}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  <span className="account-status">
                    <span className="account-status__dot" aria-hidden="true" />
                    Active
                  </span>
                </dd>
              </div>
            </dl>
            <button
              type="button"
              className="btn btn--outline btn--wide"
              onClick={handleSignOut}
            >
              <Icon name="logout" size={16} /> Sign out
            </button>
            <p className="account-card__note">
              Signing out clears the token from this browser. The bag and orders
              stay with the account.
            </p>
          </div>

          <div className="account-card">
            <div className="account-card__head">
              <p className="eyebrow">On record</p>
              <h2>Account facts</h2>
            </div>
            <dl className="account-facts">
              <div>
                <dt>Role</dt>
                <dd>{role}</dd>
              </div>
              <div>
                <dt>Access</dt>
                <dd>{permissionSummary}</dd>
              </div>
              <div>
                <dt>Verification</dt>
                <dd>{verification}</dd>
              </div>
              <div>
                <dt>Member since</dt>
                <dd>{formatDate(user.createdAt)}</dd>
              </div>
              <div>
                <dt>Account id</dt>
                <dd className="mono account-facts__id">{user.userId}</dd>
              </div>
            </dl>
          </div>

          <div className="account-card">
            <div className="account-card__head">
              <p className="eyebrow">Shortcuts</p>
              <h2>Keep going</h2>
            </div>
            <ul className="account-links">
              <li>
                <Link to="/orders">
                  Your orders <Icon name="arrow-right" size={15} />
                </Link>
              </li>
              <li>
                <Link to="/cart">
                  Your bag <Icon name="arrow-right" size={15} />
                </Link>
              </li>
              <li>
                <Link to="/shop">
                  The full edit <Icon name="arrow-right" size={15} />
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
