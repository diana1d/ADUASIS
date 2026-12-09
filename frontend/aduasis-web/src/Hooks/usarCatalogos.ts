import { useEffect, useState } from 'react';
import servicioCatalogos from '../Servicios/servicioCatalogos';
import type { TipoActivo, Marca, ModeloActivo, EstadoActivo, Area, Espacio } from '../Tipos/catalogos';

/**
 * Hook que carga todos los catálogos necesarios para el formulario de activos.
 * Los modelos se filtran por marca cuando el usuario selecciona una.
 * Los espacios y áreas se filtran por piso.
 */
export function usarCatalogos(marcaIdSeleccionada?: number) {
  const [tiposActivo, setTiposActivo] = useState<TipoActivo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [modelos, setModelos] = useState<ModeloActivo[]>([]);
  const [estados, setEstados] = useState<EstadoActivo[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [espacios, setEspacios] = useState<Espacio[]>([]);
  const [cargando, setCargando] = useState(true);

  // Cargar catálogos estáticos una sola vez
  useEffect(() => {
    Promise.all([
      servicioCatalogos.obtenerTiposActivo(),
      servicioCatalogos.obtenerMarcas(),
      servicioCatalogos.obtenerEstadosActivo(),
      servicioCatalogos.obtenerAreas(),
      servicioCatalogos.obtenerEspacios(),
    ])
      .then(([tipos, marcasData, estadosData, areasData, espaciosData]) => {
        setTiposActivo(tipos);
        setMarcas(marcasData);
        setEstados(estadosData);
        setAreas(areasData);
        setEspacios(espaciosData);
      })
      .finally(() => setCargando(false));
  }, []);

  // Recargar modelos cuando cambia la marca seleccionada
  useEffect(() => {
    if (marcaIdSeleccionada) {
      servicioCatalogos
        .obtenerModelos(marcaIdSeleccionada)
        .then(setModelos);
    } else {
      setModelos([]);
    }
  }, [marcaIdSeleccionada]);

  return { tiposActivo, marcas, modelos, estados, areas, espacios, cargando };
}
