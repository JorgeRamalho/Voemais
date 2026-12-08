import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { bookingService, type ReservationRecord } from '../services/booking.service'
import { FORM_BOARD_EMOJI } from '../data/cadastroFields'
import {
  formatActivityDate,
  formatActivityDateTime,
  getMemberActivity,
  travelStatusLabel,
} from '../data/memberActivity'
import { getPlanoNome } from '../data/planos'
import { usePageTitle } from '../utils/usePageTitle'
import { fullName } from '../utils/cadastroAccount'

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

function reservationStatusLabel(status: ReservationRecord['status']): string {
  if (status === 'confirmed') return 'Confirmada'
  if (status === 'cancelled') return 'Cancelada'
  return 'Pendente'
}

function formatMoney(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function DashboardActivity() {
  usePageTitle('Histórico e milhas — Voe Mais')
  const { user } = useAuth()
  const [reservations, setReservations] = useState<ReservationRecord[]>([])
  const [reservationsLoading, setReservationsLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    let cancelled = false
    void bookingService
      .listReservations()
      .then((items) => {
        if (!cancelled) setReservations(items)
      })
      .finally(() => {
        if (!cancelled) setReservationsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [user])

  if (!user) return null

  const activity = getMemberActivity(user)
  const holder = fullName(user) || user.email

  return (
    <main className="form-board-page" id="main-content">
      <div className="form-board">
        <nav className="form-board-breadcrumb" aria-label="Você está em">
          <Link to="/">
            <FormBoardEmoji emoji={FORM_BOARD_EMOJI.home} /> Início
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/dashboard">
            <FormBoardEmoji emoji={FORM_BOARD_EMOJI.panel} /> Painel
          </Link>
          <span aria-hidden="true">/</span>
          <span>
            <FormBoardEmoji emoji={FORM_BOARD_EMOJI.activity} /> Histórico e milhas
          </span>
        </nav>

        <header className="form-board-toolbar">
          <div>
            <p className="form-board-kicker">
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.activity} /> Programa Voe Mais
            </p>
            <h1 className="form-board-title">
              <FormBoardEmoji emoji="✈️" className="form-board-emoji--title" />
              Histórico, acessos e milhas
            </h1>
            <p className="form-board-updated">
              Titular: <strong>{holder}</strong> · Plano {getPlanoNome(user.plano)} · Matrícula{' '}
              {user.matricula}
            </p>
          </div>
          <div className="form-board-actions">
            <Link to="/dashboard" className="btn btn-secondary">
              <FormBoardEmoji emoji={FORM_BOARD_EMOJI.panel} /> Voltar ao painel
            </Link>
            <Link to="/reservas" className="btn btn-primary">
              <FormBoardEmoji emoji="🧳" /> Nova reserva
            </Link>
          </div>
        </header>

        <section className="form-board-kpis" aria-label="Resumo do programa">
          <article className="form-board-kpi">
            <p className="form-board-kpi-label">
              <FormBoardEmoji emoji="🪙" className="form-board-emoji--kpi" />
              Saldo de milhas
            </p>
            <p className="form-board-kpi-value">
              {activity.milesBalance.toLocaleString('pt-BR')}
            </p>
            <p className="form-board-kpi-hint">
              {activity.milesPending.toLocaleString('pt-BR')} em processamento ·{' '}
              {activity.milesExpiring.toLocaleString('pt-BR')} expiram em{' '}
              {formatActivityDate(activity.milesExpiringOn)}
            </p>
          </article>
          <article className="form-board-kpi">
            <p className="form-board-kpi-label">
              <FormBoardEmoji emoji="🧳" className="form-board-emoji--kpi" />
              Viagens
            </p>
            <p className="form-board-kpi-value">
              {reservations.length > 0 ? reservations.length : activity.travels.length}
            </p>
            <p className="form-board-kpi-hint">
              {reservations.length > 0
                ? 'Reservas salvas no portal'
                : `${activity.travels.filter((t) => t.status === 'upcoming').length} próxima(s) na agenda`}
            </p>
          </article>
          <article className="form-board-kpi">
            <p className="form-board-kpi-label">
              <FormBoardEmoji emoji="🔐" className="form-board-emoji--kpi" />
              Acessos
            </p>
            <p className="form-board-kpi-value">{activity.accesses.length}</p>
            <p className="form-board-kpi-hint">
              Último: {formatActivityDateTime(activity.accesses[0]?.at ?? '')}
            </p>
          </article>
          <article className="form-board-kpi">
            <p className="form-board-kpi-label">
              <FormBoardEmoji emoji="🏢" className="form-board-emoji--kpi" />
              Companhias
            </p>
            <p className="form-board-kpi-value">{activity.airlineScores.length}</p>
            <p className="form-board-kpi-hint">
              Líder: {activity.airlineScores[0]?.airlineCode} ({activity.airlineScores[0]?.score}{' '}
              pts)
            </p>
          </article>
        </section>

        <section className="form-board-table-section" aria-labelledby="activity-reservations-title">
          <div className="form-board-section-head">
            <h3 id="activity-reservations-title">
              <FormBoardEmoji emoji="🧾" className="form-board-emoji--heading" />
              Histórico de reservas
            </h3>
            <p>Reservas confirmadas no site e gravadas no banco de dados da Voe Mais.</p>
          </div>
          {reservationsLoading ? (
            <p role="status">Carregando reservas…</p>
          ) : reservations.length === 0 ? (
            <p>
              Nenhuma reserva registrada ainda.{' '}
              <Link to="/reservas">Faça uma reserva</Link> estando logado para aparecer aqui.
            </p>
          ) : (
            <div className="form-board-table-wrap">
              <table className="form-board-table">
                <thead>
                  <tr>
                    <th scope="col">Data</th>
                    <th scope="col">Código</th>
                    <th scope="col">Reserva</th>
                    <th scope="col">Valor</th>
                    <th scope="col">Situação</th>
                  </tr>
                </thead>
                <tbody>
                  {reservations.map((item) => (
                    <tr key={item.id}>
                      <td>{formatActivityDate(item.travelDate ?? item.createdAt)}</td>
                      <td>{item.referenceCode}</td>
                      <td>
                        {item.kind === 'flight' ? '✈️' : '🏨'} {item.title}
                        {item.subtitle ? ` · ${item.subtitle}` : ''}
                      </td>
                      <td>{formatMoney(item.amountCents)}</td>
                      <td>
                        <span className="form-board-status is-ok">
                          {reservationStatusLabel(item.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="form-board-table-section" aria-labelledby="activity-travel-title">
          <div className="form-board-section-head">
            <h3 id="activity-travel-title">
              <FormBoardEmoji emoji="🧳" className="form-board-emoji--heading" />
              Histórico de viagens (programa)
            </h3>
            <p>Demonstração do programa de milhas por matrícula — complementar às reservas reais acima.</p>
          </div>
          <div className="form-board-table-wrap">
            <table className="form-board-table">
              <thead>
                <tr>
                  <th scope="col">Data</th>
                  <th scope="col">Rota</th>
                  <th scope="col">Companhia</th>
                  <th scope="col">Milhas</th>
                  <th scope="col">Situação</th>
                </tr>
              </thead>
              <tbody>
                {activity.travels.map((trip) => (
                  <tr key={trip.id}>
                    <td>{formatActivityDate(trip.date)}</td>
                    <td>{trip.route}</td>
                    <td>
                      {trip.airlineCode} · {trip.airline}
                    </td>
                    <td>
                      {trip.milesEarned > 0
                        ? trip.milesEarned.toLocaleString('pt-BR')
                        : '—'}
                    </td>
                    <td>
                      <span
                        className={`form-board-status${
                          trip.status === 'completed'
                            ? ' is-ok'
                            : trip.status === 'upcoming'
                              ? ''
                              : ' is-empty'
                        }`}
                      >
                        {travelStatusLabel(trip.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="form-board-table-section" aria-labelledby="activity-access-title">
          <div className="form-board-section-head">
            <h3 id="activity-access-title">
              <FormBoardEmoji emoji="🔐" className="form-board-emoji--heading" />
              Histórico de acessos
            </h3>
            <p>Entradas recentes na conta pelo site e aplicativo.</p>
          </div>
          <div className="form-board-table-wrap">
            <table className="form-board-table">
              <thead>
                <tr>
                  <th scope="col">Data e hora</th>
                  <th scope="col">Canal</th>
                  <th scope="col">Dispositivo</th>
                  <th scope="col">Local</th>
                  <th scope="col">Resultado</th>
                </tr>
              </thead>
              <tbody>
                {activity.accesses.map((entry) => (
                  <tr key={entry.id}>
                    <td>{formatActivityDateTime(entry.at)}</td>
                    <td>{entry.channel === 'web' ? 'Site' : 'App'}</td>
                    <td>{entry.device}</td>
                    <td>{entry.location}</td>
                    <td>
                      <span
                        className={`form-board-status ${
                          entry.result === 'success' ? 'is-ok' : 'is-empty'
                        }`}
                      >
                        {entry.result === 'success' ? 'Sucesso' : 'Falhou'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="form-board-table-section" aria-labelledby="activity-miles-title">
          <div className="form-board-section-head">
            <h3 id="activity-miles-title">
              <FormBoardEmoji emoji="🪙" className="form-board-emoji--heading" />
              Milhas e movimentações
            </h3>
            <p>Créditos, resgates e bonificações do programa.</p>
          </div>
          <div className="form-board-table-wrap">
            <table className="form-board-table">
              <thead>
                <tr>
                  <th scope="col">Data</th>
                  <th scope="col">Descrição</th>
                  <th scope="col">Tipo</th>
                  <th scope="col">Milhas</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {activity.ledger.map((item) => (
                  <tr key={item.id}>
                    <td>{formatActivityDate(item.date)}</td>
                    <td>{item.description}</td>
                    <td>{item.type === 'credit' ? 'Crédito' : 'Débito'}</td>
                    <td>
                      {item.type === 'debit' ? '−' : '+'}
                      {item.miles.toLocaleString('pt-BR')}
                    </td>
                    <td>
                      <span
                        className={`form-board-status ${
                          item.status === 'confirmed' ? 'is-ok' : ''
                        }`}
                      >
                        {item.status === 'confirmed' ? 'Confirmado' : 'Processando'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="form-board-table-section" aria-labelledby="activity-airlines-title">
          <div className="form-board-section-head">
            <h3 id="activity-airlines-title">
              <FormBoardEmoji emoji="🏢" className="form-board-emoji--heading" />
              Pontuação por companhia
            </h3>
            <p>Voos acumulados, milhas e nível de relacionamento por parceira aérea.</p>
          </div>
          <div className="form-board-table-wrap">
            <table className="form-board-table">
              <thead>
                <tr>
                  <th scope="col">Companhia</th>
                  <th scope="col">Voos</th>
                  <th scope="col">Milhas</th>
                  <th scope="col">Pontuação</th>
                  <th scope="col">Nível</th>
                </tr>
              </thead>
              <tbody>
                {activity.airlineScores.map((row) => (
                  <tr key={row.airlineCode}>
                    <th scope="row">
                      {row.airlineCode} · {row.airline}
                    </th>
                    <td>{row.flights}</td>
                    <td>{row.miles.toLocaleString('pt-BR')}</td>
                    <td>{row.score}</td>
                    <td>{row.tier}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  )
}

export default DashboardActivity