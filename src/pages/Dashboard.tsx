import { useMemo, useState } from 'react'
import CadastroEditModal from '../components/CadastroEditModal'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import {
  CADASTRO_FIELD_GROUPS,
  CADASTRO_FIELDS,
  ageFromBirthDate,
  displayFieldValue,
  formatAddressLine,
  formatDateBR,
  formatDateTimeBR,
  getCadastroCompleteness,
  getCadastroInventoryFields,
  getGroupCompleteness,
  getPlanoEmoji,
  FORM_BOARD_EMOJI,
  isFieldFilled,
  sortCadastroFields,
  type CadastroFieldGroupId,
  type CadastroFieldSort,
} from '../data/cadastroFields'
import { getPlanoNome, planosDisponiveis } from '../data/planos'
import { usePageTitle } from '../utils/usePageTitle'
import { fullName, userInitials } from '../utils/cadastroAccount'

type GroupFilter = 'all' | CadastroFieldGroupId

function FormBoardEmoji({
  emoji,
  className,
}: {
  emoji: string
  className?: string
}) {
  return (
    <span
      className={`form-board-emoji${className ? ` ${className}` : ''}`}
      aria-hidden="true"
    >
      {emoji}
    </span>
  )
}

function Dashboard() {
  usePageTitle('Painel de cadastro — Voe Mais')
  const navigate = useNavigate()
  const { user, deleteAccount } = useAuth()
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState<GroupFilter>('all')
  const [sort, setSort] = useState<CadastroFieldSort>('priority')
  const [copied, setCopied] = useState('')
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [deleting, setDeleting] = useState(false)

  const completeness = useMemo(
    () => (user ? getCadastroCompleteness(user) : { filled: 0, total: 0, percent: 0 }),
    [user],
  )

  const groupStats = useMemo(
    () =>
      CADASTRO_FIELD_GROUPS.map((item) => ({
        ...item,
        ...(user
          ? getGroupCompleteness(user, item.id)
          : { filled: 0, total: 0, percent: 0 }),
      })),
    [user],
  )

  const inventoryGroups = useMemo(() => {
    if (!user) return []
    const needle = query.trim().toLowerCase()
    const filtered = getCadastroInventoryFields().filter((field) => {
      if (group !== 'all' && field.group !== group) return false
      const value = field.getValue(user)
      const groupLabel =
        CADASTRO_FIELD_GROUPS.find((item) => item.id === field.group)?.label ?? ''
      if (!needle) return true
      return (
        field.label.toLowerCase().includes(needle) ||
        value.toLowerCase().includes(needle) ||
        groupLabel.toLowerCase().includes(needle)
      )
    })

    const byGroup = new Map<CadastroFieldGroupId, typeof filtered>()
    for (const field of filtered) {
      const bucket = byGroup.get(field.group) ?? []
      bucket.push(field)
      byGroup.set(field.group, bucket)
    }

    return CADASTRO_FIELD_GROUPS.filter((item) => byGroup.has(item.id)).map((item) => ({
      ...item,
      fields: sortCadastroFields(byGroup.get(item.id) ?? [], sort, user),
    }))
  }, [user, query, group, sort])

  const inventoryCount = useMemo(
    () => inventoryGroups.reduce((total, item) => total + item.fields.length, 0),
    [inventoryGroups],
  )

  if (!user) return null

  const name = fullName(user)
  const age = ageFromBirthDate(user.dataNascimento)
  const plano = planosDisponiveis.find((item) => item.id === user.plano)
  const local =
    [user.endereco.cidade, user.endereco.estado].filter(Boolean).join('/') || 'Não informado'
  const address = formatAddressLine(user)
  const updatedLabel = formatDateTimeBR(user.ultimaAtualizacao ?? user.dataCadastro)

  const copyValue = async (label: string, value: string) => {
    if (!value.trim()) return
    try {
      await navigator.clipboard.writeText(value)
      setCopied(label)
      window.setTimeout(() => setCopied(''), 1800)
    } catch {
      setCopied('')
    }
  }

  const exportCsv = () => {
    const header = 'Campo,Valor'
    const body = CADASTRO_FIELDS.map((field) => {
      const value = field.getValue(user).replaceAll('"', '""')
      return `"${field.label}","${value}"`
    }).join('\n')
    const blob = new Blob([`\uFEFF${header}\n${body}\n`], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `cadastro-${user.nome.toLowerCase() || 'voemais'}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className="form-board-page" id="main-content">
      <div className="form-board">
        <nav className="form-board-breadcrumb" aria-label="Você está em">
          <Link to="/">
            <FormBoardEmoji emoji={FORM_BOARD_EMOJI.home} /> Início
          </Link>
          <span aria-hidden="true">/</span>
          <span>
            <FormBoardEmoji emoji={FORM_BOARD_EMOJI.panel} /> Painel de cadastro
          </span>
        </nav>

        <header className="form-board-toolbar">
          <div>
            <p className="form-board-kicker">
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.panel} /> Painel de cadastro
            </p>
            <h1 className="form-board-title">Dados enviados no formulário</h1>
            <p className="form-board-updated">
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.updated} />
              Última atualização: {updatedLabel || 'agora'}
            </p>
          </div>
          <div className="form-board-actions">
            <button type="button" className="btn btn-secondary" onClick={exportCsv}>
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.export} /> Exportar CSV
            </button>
            <button type="button" className="btn btn-outline" onClick={() => window.print()}>
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.print} /> Imprimir
            </button>
            <Link to="/dashboard/atividade" className="btn btn-outline">
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.activity} /> Histórico e milhas
            </Link>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setEditOpen(true)}
            >
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.edit} /> Atualizar cadastro
            </button>
          </div>
        </header>

        <CadastroEditModal open={editOpen} onClose={() => setEditOpen(false)} />

        <section className="form-board-hero" aria-labelledby="form-board-user-name">
          <div className="form-board-avatar" aria-hidden="true">
            {userInitials(user)}
          </div>
          <div className="form-board-hero-copy">
            <p className="form-board-hero-label">
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.holder} /> Titular do cadastro
            </p>
            <h2 id="form-board-user-name" className="form-board-name">
              {name || 'Nome'}
            </h2>
            <p className="form-board-hero-meta">
              <span>
                <FormBoardEmoji emoji="✉️" /> {displayFieldValue(user.email)}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <FormBoardEmoji emoji="📱" /> {displayFieldValue(user.telefone)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="form-board-plan-chip">
                <FormBoardEmoji emoji={getPlanoEmoji(user.plano)} />
                {getPlanoNome(user.plano)}
              </span>
            </p>
            {address ? (
              <p className="form-board-hero-address">
                <FormBoardEmoji emoji={FORM_BOARD_EMOJI.location} /> {address}
              </p>
            ) : null}
          </div>
        </section>

        <section className="form-board-kpis" aria-label="Indicadores do cadastro">
          <article className="form-board-kpi">
            <p className="form-board-kpi-label">
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.completeness} className="form-board-emoji--kpi" />
              Completude
            </p>
            <p className="form-board-kpi-value">{completeness.percent}%</p>
            <p className="form-board-kpi-hint">
              {completeness.filled} de {completeness.total} campos obrigatórios
            </p>
          </article>
          <article className="form-board-kpi">
            <p className="form-board-kpi-label">
              <FormBoardEmoji emoji={getPlanoEmoji(user.plano)} className="form-board-emoji--kpi" />
              Plano
            </p>
            <p className="form-board-kpi-value">{getPlanoNome(user.plano)}</p>
            <p className="form-board-kpi-hint">{plano?.descricao ?? 'Selecionado no formulário'}</p>
          </article>
          <article className="form-board-kpi">
            <p className="form-board-kpi-label">
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.location} className="form-board-emoji--kpi" />
              Cidade / UF
            </p>
            <p className="form-board-kpi-value">{local}</p>
            <p className="form-board-kpi-hint">{displayFieldValue(user.endereco.bairro)}</p>
          </article>
          <article className="form-board-kpi">
            <p className="form-board-kpi-label">
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.birth} className="form-board-emoji--kpi" />
              Nascimento
            </p>
            <p className="form-board-kpi-value">
              {age !== null ? `${age} anos` : displayFieldValue(formatDateBR(user.dataNascimento))}
            </p>
            <p className="form-board-kpi-hint">
              {age !== null ? formatDateBR(user.dataNascimento) : 'Informado no formulário'}
            </p>
          </article>
        </section>

        <section className="form-board-details" aria-labelledby="form-board-details-title">
          <div className="form-board-section-head">
            <h3 id="form-board-details-title">
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.details} className="form-board-emoji--heading" />
              Detalhe por grupo
            </h3>
            <p>Cada informação abaixo veio diretamente do formulário de cadastro.</p>
          </div>
          <div className="form-board-groups">
            {CADASTRO_FIELD_GROUPS.map((item) => (
              <article key={item.id} className="form-board-card" aria-labelledby={`group-${item.id}`}>
                <h4 id={`group-${item.id}`}>
                  <FormBoardEmoji emoji={item.emoji} className="form-board-emoji--heading" />
                  {item.label}
                </h4>
                <dl className="form-board-fields">
                  {sortCadastroFields(
                    CADASTRO_FIELDS.filter((field) => field.group === item.id),
                    'priority',
                    user,
                  ).map((field) => {
                    const value = field.getValue(user)
                    const canCopy = field.id === 'email' || field.id === 'telefone' || field.id === 'cpf'
                    return (
                      <div
                        key={field.id}
                        className={`form-board-field${field.highlight ? ' is-name' : ''}`}
                      >
                        <dt>
                          <FormBoardEmoji emoji={field.emoji} /> {field.label}
                        </dt>
                        <dd>
                          <span>{displayFieldValue(value)}</span>
                          {canCopy && isFieldFilled(value) ? (
                            <button
                              type="button"
                              className="form-board-copy"
                              onClick={() => copyValue(field.label, value)}
                            >
                              {copied === field.label ? (
                                <>
                                  <FormBoardEmoji emoji={FORM_BOARD_EMOJI.copied} /> Copiado
                                </>
                              ) : (
                                <>
                                  <FormBoardEmoji emoji={FORM_BOARD_EMOJI.copy} /> Copiar
                                </>
                              )}
                            </button>
                          ) : null}
                        </dd>
                      </div>
                    )
                  })}
                </dl>
              </article>
            ))}
          </div>
        </section>

        {completeness.percent < 100 ? (
          <aside className="form-board-alert" role="status">
            <p>
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.alert} className="form-board-emoji--alert" />
              Este cadastro está {completeness.percent}% completo. Atualize o formulário para
              preencher os campos pendentes.
            </p>
            <Link to="/cadastro" className="btn btn-primary btn-sm">
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.complete} /> Completar agora
            </Link>
          </aside>
        ) : null}

        <section className="form-board-progress" aria-labelledby="form-board-progress-title">
          <div className="form-board-section-head">
            <h3 id="form-board-progress-title">
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.progress} className="form-board-emoji--heading" />
              Preenchimento por grupo
            </h3>
            <p>Cada barra corresponde aos campos obrigatórios daquele bloco do formulário.</p>
          </div>
          <ul className="form-board-bars">
            {groupStats.map((item) => (
              <li key={item.id}>
                <div className="form-board-bar-meta">
                  <span>
                    <FormBoardEmoji emoji={item.emoji} /> {item.label}
                  </span>
                  <span>
                    {item.filled}/{item.total}
                  </span>
                </div>
                <div
                  className="form-board-bar"
                  role="meter"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={item.percent}
                  aria-label={`${item.label}: ${item.percent}%`}
                >
                  <span style={{ width: `${item.percent}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="form-board-table-section" aria-labelledby="form-board-table-title">
          <div className="form-board-section-head form-board-section-head--row">
            <div>
              <h3 id="form-board-table-title">
                <FormBoardEmoji emoji={FORM_BOARD_EMOJI.inventory} className="form-board-emoji--heading" />
                Inventário de campos
              </h3>
              <p>Campos agrupados conforme os blocos do formulário; busque, filtre e ordene dentro de cada grupo.</p>
            </div>
            <p className="form-board-count" role="status" aria-live="polite">
              <FormBoardEmoji emoji="🧮" /> {inventoryCount}{' '}
              {inventoryCount === 1 ? 'campo' : 'campos'}
            </p>
          </div>

          <div className="form-board-filters">
            <label className="form-board-search">
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.search} className="form-board-emoji--search" />
              <span className="visually-hidden">Buscar campo ou valor</span>
              <input
                type="search"
                className="form-input"
                placeholder="Buscar campo ou valor"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <label className="form-board-filter">
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.filter} className="form-board-emoji--filter" />
              <span className="visually-hidden">Filtrar por grupo</span>
              <select
                className="form-select"
                value={group}
                onChange={(event) => setGroup(event.target.value as GroupFilter)}
              >
                <option value="all">🗂️ Todos os grupos</option>
                {CADASTRO_FIELD_GROUPS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.emoji} {item.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-board-filter">
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.sort} className="form-board-emoji--filter" />
              <span className="visually-hidden">Ordenar</span>
              <select
                className="form-select"
                value={sort}
                onChange={(event) => setSort(event.target.value as CadastroFieldSort)}
              >
                <option value="priority">⭐ Por relevância</option>
                <option value="label">🔤 Ordenar por campo</option>
                <option value="value">🔢 Ordenar por valor</option>
              </select>
            </label>
          </div>

          {inventoryCount === 0 ? (
            <div className="form-board-empty">
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.empty} className="form-board-emoji--empty" />
              <p>Nenhum campo encontrado para essa busca.</p>
              <button type="button" className="btn btn-secondary" onClick={() => { setQuery(''); setGroup('all') }}>
                <FormBoardEmoji emoji={FORM_BOARD_EMOJI.clear} /> Limpar filtros
              </button>
            </div>
          ) : (
            <div className="form-board-table-wrap">
              <table className="form-board-table form-board-table--grouped">
                <caption className="visually-hidden">
                  Campos do formulário de cadastro de {name}, agrupados por bloco
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Campo</th>
                    <th scope="col">Valor</th>
                    <th scope="col">Situação</th>
                  </tr>
                </thead>
                {inventoryGroups.map((groupDef) => (
                  <tbody key={groupDef.id} className="form-board-table-group">
                    <tr className="form-board-table-group-head">
                      <th colSpan={3} scope="colgroup" id={`inventory-group-${groupDef.id}`}>
                        <FormBoardEmoji emoji={groupDef.emoji} className="form-board-emoji--heading" />
                        {groupDef.label}
                      </th>
                    </tr>
                    {groupDef.fields.map((field) => {
                      const value = field.getValue(user)
                      const filled = isFieldFilled(value)
                      return (
                        <tr key={field.id} className={field.highlight ? 'is-highlight' : undefined}>
                          <th scope="row">
                            <FormBoardEmoji emoji={field.emoji} /> {field.label}
                          </th>
                          <td className={field.highlight ? 'form-board-cell-name' : undefined}>
                            {displayFieldValue(value)}
                          </td>
                          <td>
                            <span className={`form-board-status ${filled ? 'is-ok' : 'is-empty'}`}>
                              <FormBoardEmoji emoji={filled ? FORM_BOARD_EMOJI.statusOk : FORM_BOARD_EMOJI.statusPending} />
                              {filled ? 'Preenchido' : 'Pendente'}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                ))}
              </table>
            </div>
          )}
        </section>

        <section className="form-board-danger" aria-labelledby="form-board-delete-title">
          <div className="form-board-section-head">
            <h3 id="form-board-delete-title">
              <FormBoardEmoji emoji="🧪" className="form-board-emoji--heading" />
              Zona de testes
            </h3>
            <p>
              Remove permanentemente sua conta e todos os dados do cadastro no servidor. Esta ação não
              pode ser desfeita.
            </p>
          </div>
          {!deleteOpen ? (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => {
                setDeleteOpen(true)
                setDeleteError('')
                setDeleteConfirm('')
              }}
            >
              Excluir minha conta
            </button>
          ) : (
            <div className="form-board-danger-panel" role="group" aria-labelledby="form-board-delete-title">
              <p className="form-board-danger-hint">
                Para confirmar, digite <strong>EXCLUIR</strong> (em maiúsculas) e clique em apagar.
              </p>
              <label className="form-board-danger-field">
                <span className="visually-hidden">Confirmação de exclusão</span>
                <input
                  type="text"
                  className="form-input"
                  value={deleteConfirm}
                  onChange={(event) => setDeleteConfirm(event.target.value)}
                  placeholder="EXCLUIR"
                  autoComplete="off"
                  disabled={deleting}
                />
              </label>
              {deleteError ? (
                <p className="form-board-danger-error" role="alert">
                  {deleteError}
                </p>
              ) : null}
              <div className="form-board-danger-actions">
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={deleting}
                  onClick={() => {
                    void (async () => {
                      if (deleteConfirm.trim() !== 'EXCLUIR') {
                        setDeleteError('Digite EXCLUIR para confirmar.')
                        return
                      }
                      setDeleting(true)
                      setDeleteError('')
                      try {
                        await deleteAccount()
                        navigate('/', { replace: true })
                      } catch (error) {
                        setDeleteError(
                          error instanceof Error ? error.message : 'Não foi possível excluir a conta.',
                        )
                      } finally {
                        setDeleting(false)
                      }
                    })()
                  }}
                >
                  {deleting ? 'Excluindo…' : 'Apagar conta permanentemente'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={deleting}
                  onClick={() => {
                    setDeleteOpen(false)
                    setDeleteConfirm('')
                    setDeleteError('')
                  }}
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default Dashboard
