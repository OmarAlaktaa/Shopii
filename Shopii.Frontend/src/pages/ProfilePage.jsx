import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { formatDate, formatTime, initialsFromEmail } from "../utils/format.js";
import { formatPermissionLabel, getRoleLabel } from "../utils/authorization.js";
import { PasswordField, TextField } from "../components/common/Field.jsx";
import { GoogleSignInButton } from "../components/common/GoogleSignInButton.jsx";
import { Icon } from "../components/common/Icon.jsx";
import { Notice, PageIntro } from "../components/common/PageParts.jsx";
import { Spinner } from "../components/common/Spinner.jsx";
import { useLanguage } from '../context/LanguageContext.jsx'
import { translate } from '../services/localization/translator.js'
import { linkGoogle } from '../services/auth/authService.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ProfilePage() {
  const { t } = useLanguage()

  useDocumentTitle(t('profile.doc.title'));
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
  const verification = user.isVerified ? t('profile.verified') : t('profile.unverified');
  const expiresLabel = expiresAt
    ? t('profile.session.expiresAt', { date: formatDate(expiresAt), time: formatTime(expiresAt) })
    : t('common.notAvailable');
  const permissionSummary =
    permissions.length > 0 ? permissions.map(formatPermissionLabel).join(" · ") : t('profile.facts.standardAccess');

  async function handleSubmit(event) {

    event.preventDefault();
    const nextErrors = {};
    if (!email.trim()) nextErrors.email = translate('profile.validation.emailRequired');
    else if (!EMAIL_PATTERN.test(email.trim()))
      nextErrors.email = translate('profile.validation.emailInvalid');
    if (password && password.length < 8)
      nextErrors.password = translate('profile.validation.passwordShort');
    if (password !== confirm)
      nextErrors.confirm = translate('profile.validation.mismatch');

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
        password ? t('profile.toast.password') : translate('profile.toast.profile'),
        "success",
      );
    } catch (caught) {
      setFormError(caught.message || translate('profile.errorFallback'));
    } finally {
      setSaving(false);
    }
  }

  function handleSignOut() {

    // The protected layout owns the redirect. Clearing the session here sends
    // the visitor to sign-in, where the translate('profile.toast.signedOut') toast confirms the action.
    signOut();
    pushToast(translate('profile.toast.signedOut'), "info");
  }

  async function handleGoogleLink(idToken) {
    try {
      await linkGoogle(idToken)
      pushToast(t('google.linkSuccess'), 'success')
    } catch (caught) {
      pushToast(caught.message || t('google.errorFallback'), 'error')
    }
  }

  return (
    <div className="container account-page">
      <PageIntro
        eyebrow={t('profile.doc.title')}
        title={t('profile.title')}
        lede={t('profile.lede')}
        aside={
          <div className="account-monogram" aria-hidden="true">
            {initialsFromEmail(user.email)}
            <span>{role}</span>
          </div>
        }
      />

      {roleMismatch ? (
        <Notice tone="warning" title={t('profile.roleNoticeTitle')}>
          {t('profile.roleNoticeBody')}
        </Notice>
      ) : null}

      <div className="account-layout">
        <section className="account-card">
          <div className="account-card__head">
            <p className="eyebrow">{t('profile.cardTitle')}</p>
            <h2>{t('profile.cardHeading')}</h2>
            <p>
              {t('profile.cardBody')}
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {formError ? (
              <Notice tone="error" title={t('profile.errorTitle')}>
                {formError}
              </Notice>
            ) : null}

            <fieldset className="account-fieldset" disabled={saving}>
              <TextField
                id="profile-email"
                name="email"
                label={t('profile.email')}
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                error={errors.email}
                hint={t('profile.emailHint')}
              />

              <div className="field-grid field-grid--2">
                <PasswordField
                  id="profile-password"
                  name="password"
                  label={t('profile.newPassword')}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  error={errors.password}
                  hint={t('profile.passwordHint')}
                />
                <PasswordField
                  id="profile-confirm"
                  name="confirm"
                  label={t('profile.confirmPassword')}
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
                    <Spinner label={t('profile.savingLabel')} size="sm" /> {t('profile.saving')}
                  </>
                ) : (
                  t('profile.update')
                )}
              </button>
              <Link to="/orders" className="text-link">
                {t('profile.viewOrders')} <Icon name="arrow-right" size={15} />
              </Link>
            </div>
          </form>

          <Notice tone="info" title={t('profile.noteTitle')}>
            {t('profile.noteBody')}
          </Notice>
        </section>

        <aside className="account-sidebar">
          <div className="account-card">
            <div className="account-card__head">
              <p className="eyebrow">{t('google.linkEyebrow')}</p>
              <h2>{t('google.linkTitle')}</h2>
              <p>{t('google.linkBody')}</p>
            </div>
            <GoogleSignInButton
              onCredential={handleGoogleLink}
              showDivider={false}
            />
          </div>

          <div className="account-card account-card--session">
            <div className="account-card__head">
              <p className="eyebrow">{t('profile.session.title')}</p>
              <h2>{t('profile.session.signedIn')}</h2>
            </div>
            <dl className="account-facts">
              <div>
                <dt>{t('profile.session.email')}</dt>
                <dd>{user.email}</dd>
              </div>
              <div>
                <dt>{t('profile.session.expires')}</dt>
                <dd>{expiresLabel}</dd>
              </div>
              <div>
                <dt>{t('profile.session.status')}</dt>
                <dd>
                  <span className="account-status">
                    <span className="account-status__dot" aria-hidden="true" />
                    {t('profile.session.active')}
                  </span>
                </dd>
              </div>
            </dl>
            <button
              type="button"
              className="btn btn--outline btn--wide"
              onClick={handleSignOut}
            >
              <Icon name="logout" size={16} /> {t('profile.session.signOut')}
            </button>
            <p className="account-card__note">
              {t('profile.session.signOutNote')}
            </p>
          </div>

          <div className="account-card">
            <div className="account-card__head">
              <p className="eyebrow">{t('profile.facts.title')}</p>
              <h2>{t('profile.facts.heading')}</h2>
            </div>
            <dl className="account-facts">
              <div>
                <dt>{t('profile.facts.role')}</dt>
                <dd>{role}</dd>
              </div>
              <div>
                <dt>{t('profile.facts.access')}</dt>
                <dd>{permissionSummary}</dd>
              </div>
              <div>
                <dt>{t('profile.facts.verification')}</dt>
                <dd>{verification}</dd>
              </div>
              <div>
                <dt>{t('profile.facts.memberSince')}</dt>
                <dd>{formatDate(user.createdAt)}</dd>
              </div>
              <div>
                <dt>{t('profile.facts.id')}</dt>
                <dd className="mono account-facts__id">{user.userId}</dd>
              </div>
            </dl>
          </div>

          <div className="account-card">
            <div className="account-card__head">
              <p className="eyebrow">{t('profile.shortcuts.title')}</p>
              <h2>{t('profile.shortcuts.heading')}</h2>
            </div>
            <ul className="account-links">
              <li>
                <Link to="/orders">
                  {t('profile.shortcuts.orders')} <Icon name="arrow-right" size={15} />
                </Link>
              </li>
              <li>
                <Link to="/cart">
                  {t('profile.shortcuts.bag')} <Icon name="arrow-right" size={15} />
                </Link>
              </li>
              <li>
                <Link to="/shop">
                  {t('profile.shortcuts.edit')} <Icon name="arrow-right" size={15} />
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
