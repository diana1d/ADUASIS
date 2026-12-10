/**
 * Módulo de Tickets — próximamente.
 * Página placeholder hasta la integración con osTicket / GLPI (Sprint 5).
 */
export default function PaginaTickets() {
  return (
    <div className="container-fluid px-4 py-4">
      <div className="d-flex align-items-center mb-4">
        <i className="bi bi-ticket-perforated fs-3 text-primary me-3" />
        <div>
          <h4 className="mb-0">Tickets</h4>
          <span className="text-muted small">Gestión de incidencias y soporte técnico</span>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm text-center py-3">
            <div className="fs-1 fw-bold text-primary">—</div>
            <div className="text-muted small">Tickets abiertos</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm text-center py-3">
            <div className="fs-1 fw-bold text-warning">—</div>
            <div className="text-muted small">En progreso</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm text-center py-3">
            <div className="fs-1 fw-bold text-success">—</div>
            <div className="text-muted small">Resueltos</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm text-center py-3">
            <div className="fs-1 fw-bold text-danger">—</div>
            <div className="text-muted small">Vencidos</div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-header d-flex justify-content-between align-items-center">
          <span><i className="bi bi-list-ul me-2" />Lista de tickets</span>
          <button className="btn btn-primary btn-sm" disabled>
            <i className="bi bi-plus-lg me-1" />Nuevo ticket
          </button>
        </div>
        <div className="card-body text-center py-5 text-muted">
          <i className="bi bi-ticket-perforated display-4 d-block mb-3 opacity-25" />
          <h5>Módulo en desarrollo</h5>
          <p className="mb-0 small">
            La integración con el sistema de tickets (osTicket / GLPI) se implementará en el Sprint 5.<br />
            Permitirá crear, gestionar y vincular tickets directamente con los activos tecnológicos.
          </p>
        </div>
      </div>
    </div>
  );
}
