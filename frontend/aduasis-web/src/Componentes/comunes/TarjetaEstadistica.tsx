interface PropsTarjetaEstadistica {
  titulo: string;
  valor: number | string;
  icono: string;
  colorIcono?: string;
  acento?: string;
}

export default function TarjetaEstadistica({
  titulo, valor, icono, acento = '#3b82f6',
}: PropsTarjetaEstadistica) {
  return (
    <div style={{
      background: '#1e293b',
      borderRadius: 12,
      border: '1px solid rgba(255,255,255,0.07)',
      borderTop: `3px solid ${acento}`,
      padding: '20px',
      height: '100%',
      boxShadow: '0 4px 20px rgba(0,0,0,0.25)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{
          background: `${acento}20`,
          borderRadius: 10, width: 50, height: 50, flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <i className={`bi ${icono}`} style={{ fontSize: 22, color: acento }} />
        </div>
        <div>
          <div style={{ fontSize: '2rem', fontWeight: 700, lineHeight: 1, color: '#f1f5f9' }}>
            {valor}
          </div>
          <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 3 }}>{titulo}</div>
        </div>
      </div>
    </div>
  );
}
