/**
 * Módulo de Reportes — próximamente.
 * Página placeholder hasta la implementación del Sprint de reportes.
 */
export default function PaginaReportes() {
  const reportesPlaceholder = [
    { icono: 'bi-pc-display', titulo: 'Inventario de activos', descripcion: 'Listado completo de activos tecnológicos con estado y ubicación.' },
    { icono: 'bi-tools', titulo: 'Historial de mantenimientos', descripcion: 'Registro de mantenimientos preventivos y correctivos por período.' },
    { icono: 'bi-geo-alt', titulo: 'Activos por área', descripcion: 'Distribución de equipos por área organizacional y piso.' },
    { icono: 'bi-ticket-perforated', titulo: 'Tickets por activo', descripcion: 'Incidencias registradas vinculadas a cada activo tecnológico.' },
    { icono: 'bi-bar-chart', titulo: 'Estado del parque tecnológico', descripcion: 'Resumen del estado operativo, en mantenimiento y dados de baja.' },
    { icono: 'bi-file-earmark-pdf', titulo: 'Planillas de mantenimiento', descripcion: 'Exportación de planillas R-472 y R-473 por período trimestral.' },
  ];

  return (
    <div className="container-fluid px-4 py-4">
      <div className="d-flex align-items-center mb-4">
        <i className="bi bi-bar-chart fs-3 text-primary me-3" />
        <div>
          <h4 className="mb-0">Reportes</h4>
          <span className="text-muted small">Informes y exportaciones del sistema</span>
        </div>
      </div>

      <div className="alert alert-info d-flex align-items-center gap-2 mb-4">
        <i className="bi bi-info-circle-fill" />
        <span>Este módulo se encuentra en desarrollo. Los reportes estarán disponibles próximamente.</span>
      </div>

      <div className="row g-3">
        {reportesPlaceholder.map((r, i) => (
          <div key={i} className="col-md-6 col-xl-4">
            <div className="card shadow-sm h-100">
              <div className="card-body d-flex gap-3 align-items-start">
                <div className="bg-primary bg-opacity-10 rounded p-2">
                  <i className={`bi ${r.icono} fs-4 text-primary`} />
                </div>
                <div>
                  <div className="fw-semibold">{r.titulo}</div>
                  <div className="text-muted small">{r.descripcion}</div>
                </div>
              </div>
              <div className="card-footer bg-transparent">
                <button className="btn btn-sm btn-outline-secondary w-100" disabled>
                  <i className="bi bi-download me-1" />Próximamente
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
