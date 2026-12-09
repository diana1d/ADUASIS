interface PropsMensajeError {
  mensaje: string;
  onReintentar?: () => void;
}

/**
 * Alerta de error reutilizable.
 */
export default function MensajeError({ mensaje, onReintentar }: PropsMensajeError) {
  return (
    <div className="alert alert-danger d-flex align-items-center gap-2" role="alert">
      <i className="bi bi-exclamation-triangle-fill"></i>
      <span className="flex-grow-1">{mensaje}</span>
      {onReintentar && (
        <button className="btn btn-sm btn-outline-danger" onClick={onReintentar}>
          Reintentar
        </button>
      )}
    </div>
  );
}
