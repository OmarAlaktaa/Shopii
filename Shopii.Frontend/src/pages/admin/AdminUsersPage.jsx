import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { ROLE_OPTIONS, getRoleLabel } from '../../utils/authorization.js'
import {
  changeUserRole,
  deleteUser,
  getUsers,
  updateUserByAdmin,
} from '../../services/auth/authService.js'
import { formatDate } from '../../utils/format.js'
import { includesQuery, normalizeText, paginateItems } from '../../utils/adminSearch.js'
import { Notice } from '../../components/common/PageParts.jsx'
import { Pagination } from '../../components/common/Pagination.jsx'
import { EmptyState, ErrorState } from '../../components/common/States.jsx'
import { Skeleton } from '../../components/common/Skeleton.jsx'
import { Spinner } from '../../components/common/Spinner.jsx'

const FETCH_PAGE_SIZE = 100
const PAGE_SIZE = 10

const SEARCH_FIELDS = [
  { value: 'email', label: 'Email' },
  { value: 'userId', label: 'User ID' },
  { value: 'role', label: 'Role' },
  { value: 'verification', label: 'Verification' },
]

function normalizeUsers(data) {
  return Array.isArray(data) ? data : data?.items ?? []
}

function matchesUser(user, field, query) {
  if (!normalizeText(query)) return true
  if (field === 'userId') return includesQuery(user.userId, query)
  if (field === 'role') return includesQuery(getRoleLabel(user), query)
  if (field === 'verification') {
    const status = user.isVerified ? 'verified' : 'unverified'
    return includesQuery(status, query)
  }
  return includesQuery(user.email, query)
}

export function AdminUsersPage() {
  useDocumentTitle('Manage users')
  const { user: currentUser, refreshProfile } = useAuth()
  const { pushToast } = useToast()
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [busyKey, setBusyKey] = useState('')
  const [drafts, setDrafts] = useState({})
  const [search, setSearch] = useState('')
  const [searchField, setSearchField] = useState('email')

  const load = useCallback(
    ({ signal }) => getUsers({ pageNumber: 1, pageSize: FETCH_PAGE_SIZE, signal }),
    [],
  )

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    load({ signal: controller.signal })
      .then((result) => {
        if (!active) return
        setData(result)
        setStatus('success')
      })
      .catch((caught) => {
        if (!active || caught?.name === 'AbortError') return
        setError(caught)
        setStatus('error')
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [load, reloadKey])

  function reload() {
    setStatus('loading')
    setError(null)
    setReloadKey((key) => key + 1)
  }

  function goToPage(nextPage) {
    setPage(nextPage)
  }

  const users = useMemo(() => normalizeUsers(data), [data])
  const filtered = useMemo(
    () => users.filter((entry) => matchesUser(entry, searchField, search)),
    [users, searchField, search],
  )
  const paged = useMemo(() => paginateItems(filtered, page, PAGE_SIZE), [filtered, page])
  const visibleUsers = paged.items

  function updateDraft(userId, patch) {
    setDrafts((current) => ({
      ...current,
      [userId]: {
        roleId: current[userId]?.roleId,
        email: current[userId]?.email,
        isVerified: current[userId]?.isVerified,
        password: current[userId]?.password ?? '',
        ...(current[userId] || {}),
        ...patch,
      },
    }))
  }

  function draftFor(user) {
    return {
      roleId: user.roleId,
      email: user.email,
      isVerified: Boolean(user.isVerified),
      password: '',
      ...(drafts[user.userId] || {}),
    }
  }

  function hasRoleChanged(user, draft) {
    return Number(draft.roleId) !== Number(user.roleId)
  }

  function hasDetailsChanged(user, draft) {
    return (
      String(draft.email ?? '').trim() !== String(user.email ?? '') ||
      Boolean(draft.isVerified) !== Boolean(user.isVerified) ||
      Boolean(String(draft.password ?? '').trim())
    )
  }

  async function handleRoleSave(target) {
    const draft = draftFor(target)
    const roleId = Number(draft.roleId)
    if (!roleId || !hasRoleChanged(target, draft)) return
    if (target.userId === currentUser?.userId) return

    setBusyKey(`role:${target.userId}`)
    try {
      await changeUserRole(target.userId, roleId)
      pushToast('Role updated.', 'success')
      pushToast('That user must sign in again for the new role to take effect.', 'info')
      setReloadKey((key) => key + 1)
    } catch (caught) {
      pushToast(caught.message || 'The role could not be changed.', 'error')
    } finally {
      setBusyKey('')
    }
  }

  async function handleDetailsSave(target) {
    const draft = draftFor(target)
    if (!hasDetailsChanged(target, draft)) return
    if (!draft.email?.trim()) {
      pushToast('Email is required.', 'error')
      return
    }

    setBusyKey(`details:${target.userId}`)
    try {
      await updateUserByAdmin(target.userId, {
        email: draft.email.trim(),
        isVerified: Boolean(draft.isVerified),
        password: draft.password || undefined,
      })
      pushToast('User details updated.', 'success')
      if (target.userId === currentUser?.userId) {
        await refreshProfile().catch(() => {})
      }
      updateDraft(target.userId, { password: '' })
      setReloadKey((key) => key + 1)
    } catch (caught) {
      pushToast(caught.message || 'The user could not be updated.', 'error')
    } finally {
      setBusyKey('')
    }
  }

  async function handleDelete(target) {
    if (target.userId === currentUser?.userId) return
    const label = target.email || target.userId
    const confirmed = window.confirm(`Delete ${label}? This cannot be undone.`)
    if (!confirmed) return

    setBusyKey(`delete:${target.userId}`)
    try {
      await deleteUser(target.userId)
      pushToast('User deleted.', 'success')
      setReloadKey((key) => key + 1)
    } catch (caught) {
      pushToast(caught.message || 'The user could not be deleted.', 'error')
    } finally {
      setBusyKey('')
    }
  }

  return (
    <section className="admin-section">
      <div className="admin-section__head">
        <div>
          <p className="eyebrow">Users</p>
          <h2>Accounts and roles</h2>
          <p className="admin-muted">Assign roles by user ID. General account updates do not include role changes.</p>
        </div>
        <p className="admin-muted">{status === 'success' ? `${filtered.length} of ${users.length}` : ' '}</p>
      </div>

      <Notice tone="info" title="Role changes need a fresh sign-in">
        Role permissions are stored in the account, but the JWT role claim is only refreshed when the user signs in again.
      </Notice>

      <div className="admin-toolbar">
        <label className="field admin-toolbar__search">
          <span className="field__label">Search users</span>
          <input
            className="input"
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Type to filter..."
          />
        </label>
        <label className="field admin-toolbar__field">
          <span className="field__label">Search by</span>
          <div className="select-wrap">
            <select
              className="input select"
              value={searchField}
              onChange={(event) => {
                setSearchField(event.target.value)
                setPage(1)
              }}
            >
              {SEARCH_FIELDS.map((field) => (
                <option key={field.value} value={field.value}>{field.label}</option>
              ))}
            </select>
          </div>
        </label>
        {search ? (
          <button type="button" className="btn btn--outline btn--small admin-toolbar__clear" onClick={() => { setSearch(''); setPage(1) }}>
            Clear
          </button>
        ) : null}
      </div>

      {status === 'loading' ? (
        <div className="admin-list" aria-busy="true">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="skeleton--order-row" />
          ))}
        </div>
      ) : null}

      {status === 'error' ? (
        <ErrorState title="Users could not be loaded" message={error?.message} onRetry={reload} />
      ) : null}

      {status === 'success' && users.length === 0 ? (
        <EmptyState icon="user" title="No users found." message="Users will appear here once accounts exist." />
      ) : null}

      {status === 'success' && users.length > 0 && filtered.length === 0 ? (
        <EmptyState icon="search" title="No matching users." message="Try a different search term or search field." />
      ) : null}

      {status === 'success' && visibleUsers.length > 0 ? (
        <div className="admin-list">
          {visibleUsers.map((entry) => {
            const draft = draftFor(entry)
            const roleBusy = busyKey === `role:${entry.userId}`
            const detailsBusy = busyKey === `details:${entry.userId}`
            const deleteBusy = busyKey === `delete:${entry.userId}`
            const isSelf = entry.userId === currentUser?.userId
            const roleChanged = hasRoleChanged(entry, draft)
            const detailsChanged = hasDetailsChanged(entry, draft)
            return (
              <article key={entry.userId} className="admin-record">
                <div className="admin-record__main">
                  <div>
                    <p className="eyebrow">{isSelf ? 'Your account' : 'User'}</p>
                    <h3 className="admin-record__title">{entry.email}</h3>
                    <p className="admin-muted">
                      {getRoleLabel(entry)} · {entry.isVerified ? 'Verified' : 'Unverified'} · Created {formatDate(entry.createdAt)}
                    </p>
                    <p className="admin-record__id mono">{entry.userId}</p>
                  </div>
                  <div className="admin-record__status">
                    <span className={`status-pill ${entry.isVerified ? 'is-progress' : 'is-pending'}`.trim()}>
                      {entry.isVerified ? 'Verified' : 'Unverified'}
                    </span>
                  </div>
                </div>

                <div className="admin-record__grid">
                  <label className="field">
                    <span className="field__label">Role</span>
                    <div className="select-wrap">
                      <select
                        className="input select"
                        value={draft.roleId}
                        disabled={isSelf}
                        onChange={(event) => updateDraft(entry.userId, { roleId: Number(event.target.value) })}
                      >
                        {ROLE_OPTIONS.map((role) => (
                          <option key={role.id} value={role.id}>
                            {role.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    {isSelf ? <p className="field__hint">You can’t change your own role here.</p> : null}
                  </label>

                  <div className="admin-record__actions">
                    <button
                      type="button"
                      className="btn btn--dark btn--small"
                      disabled={roleBusy || isSelf || !roleChanged}
                      onClick={() => handleRoleSave(entry)}
                    >
                      {roleBusy ? <><Spinner size="sm" /> Saving…</> : 'Save role'}
                    </button>
                    <button
                      type="button"
                      className="btn btn--outline btn--small"
                      disabled={deleteBusy || isSelf}
                      onClick={() => handleDelete(entry)}
                    >
                      {deleteBusy ? <><Spinner size="sm" /> Deleting…</> : 'Delete user'}
                    </button>
                  </div>
                </div>

                <details className="admin-details">
                  <summary>Edit account details</summary>
                  <div className="admin-details__body">
                    <div className="admin-form-grid">
                      <label className="field">
                        <span className="field__label">Email</span>
                        <input
                          className="input"
                          type="email"
                          value={draft.email}
                          onChange={(event) => updateDraft(entry.userId, { email: event.target.value })}
                        />
                      </label>
                      <label className="field">
                        <span className="field__label">New password</span>
                        <input
                          className="input"
                          type="password"
                          value={draft.password}
                          onChange={(event) => updateDraft(entry.userId, { password: event.target.value })}
                          placeholder="Leave blank to keep current password"
                        />
                      </label>
                      <label className="admin-check">
                        <input
                          type="checkbox"
                          checked={Boolean(draft.isVerified)}
                          onChange={(event) => updateDraft(entry.userId, { isVerified: event.target.checked })}
                        />
                        <span>Account verified</span>
                      </label>
                    </div>
                    <div className="admin-record__actions">
                      <button
                        type="button"
                        className="btn btn--outline btn--small"
                        disabled={detailsBusy || !detailsChanged}
                        onClick={() => handleDetailsSave(entry)}
                      >
                        {detailsBusy ? <><Spinner size="sm" /> Saving…</> : 'Save details'}
                      </button>
                    </div>
                  </div>
                </details>
              </article>
            )
          })}
        </div>
      ) : null}

      {status === 'success' && paged.totalPages > 1 ? (
        <Pagination page={paged.page} totalPages={paged.totalPages} onPageChange={goToPage} label="Users pages" />
      ) : null}
    </section>
  )
}
