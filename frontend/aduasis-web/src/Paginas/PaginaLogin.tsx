import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { usarSesion } from '../Hooks/usarSesion';
import servicioAutenticacion from '../Servicios/servicioAutenticacion';

export default function PaginaLogin() {
  const [credencial, setCredencial] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const { iniciarSesion } = usarSesion();
  const navegar = useNavigate();

  const manejarLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      const respuesta = await servicioAutenticacion.login({ credencial, contrasena });
      iniciarSesion(respuesta.accessToken, respuesta.tokenRefresco, respuesta.usuario);
      navegar('/panel');
    } catch {
      setError('Credenciales inválidas. Verifica tu usuario y contraseña.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)',
    }}>
      <div style={{
        width: '100%', maxWidth: 420,
        background: '#1e293b',
        borderRadius: 16,
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        overflow: 'hidden',
      }}>
        {/* Encabezado */}
        <div style={{
          background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)',
          padding: '28px 32px', textAlign: 'center',
        }}>
          <img src="/logo_aduana.png" alt="Aduana"
            style={{ width: 52, height: 52, objectFit: 'contain', marginBottom: 12 }} />
          <h4 style={{ color: '#fff', fontWeight: 700, margin: 0, letterSpacing: 2 }}>ADUASIS</h4>
          <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.82rem', marginTop: 4 }}>
            Aduana Nacional – Gerencia Regional La Paz
          </div>
        </div>

        {/* Formulario */}
        <div style={{ padding: '28px 32px' }}>
          <div style={{ color: '#94a3b8', fontSize: '0.85rem', textAlign: 'center', marginBottom: 20 }}>
            Inicia sesión para continuar
          </div>

          {error && (
            <div style={{
              background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 8, padding: '10px 14px', color: '#fca5a5',
              fontSize: '0.85rem', marginBottom: 16, display: 'flex', gap: 8, alignItems: 'center',
            }}>
              <i className="bi bi-exclamation-triangle-fill" />
              {error}
            </div>
          )}

          <form onSubmit={manejarLogin}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ color: '#cbd5e1', fontSize: '0.83rem', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                Correo o nombre de usuario
              </label>
              <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 8, overflow: 'hidden' }}>
                <span style={{ padding: '0 12px', color: '#64748b', fontSize: 16 }}>
                  <i className="bi bi-person" />
                </span>
                <input
                  type="text"
                  placeholder="admin o admin@aduasis.gob.bo"
                  value={credencial}
                  onChange={(e) => setCredencial(e.target.value)}
                  required autoFocus
                  style={{
                    flex: 1, background: 'transparent', border: 'none', outline: 'none',
                    color: '#e2e8f0', padding: '10px 12px 10px 0', fontSize: '0.9rem',
                  }}
                />
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ color: '#cbd5e1', fontSize: '0.83rem', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                Contraseña
              </label>
              <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 8, overflow: 'hidden' }}>
                <span style={{ padding: '0 12px', color: '#64748b', fontSize: 16 }}>
                  <i className="bi bi-lock" />
                </span>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                  required
                  style={{
                    flex: 1, background: 'transparent', border: 'none', outline: 'none',
                    color: '#e2e8f0', padding: '10px 12px 10px 0', fontSize: '0.9rem',
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={cargando}
              style={{
                width: '100%', padding: '11px',
                background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)',
                border: 'none', borderRadius: 8, color: '#fff',
                fontWeight: 600, fontSize: '0.95rem', cursor: cargando ? 'not-allowed' : 'pointer',
                opacity: cargando ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}
            >
              {cargando
                ? <><span className="spinner-border spinner-border-sm" />Ingresando...</>
                : <><i className="bi bi-box-arrow-in-right" />Ingresar</>
              }
            </button>
          </form>
        </div>

        <div style={{ padding: '12px 32px', borderTop: '1px solid rgba(255,255,255,0.07)', textAlign: 'center', color: '#475569', fontSize: '0.78rem' }}>
          Sistema de Gestión de Activos Tecnológicos
        </div>
      </div>
    </div>
  );
}
