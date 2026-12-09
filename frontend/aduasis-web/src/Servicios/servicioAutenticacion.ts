import clienteHttp from './clienteHttp';
import type { RespuestaAutenticacion, SolicitudLogin } from '../Tipos/autenticacion';

const servicioAutenticacion = {
  login: async (solicitud: SolicitudLogin): Promise<RespuestaAutenticacion> => {
    const respuesta = await clienteHttp.post<RespuestaAutenticacion>(
      '/autenticacion/login',
      solicitud
    );
    return respuesta.data;
  },

  cerrarSesion: async (): Promise<void> => {
    const tokenRefresco = localStorage.getItem('aduasis_token_refresco');
    if (tokenRefresco) {
      await clienteHttp.post('/autenticacion/cerrar-sesion', { tokenRefresco });
    }
  },
};

export default servicioAutenticacion;
