import { useEffect, useState } from 'react';
import servicioCatalogos from '../Servicios/servicioCatalogos';
import { listarUsuarios } from '../Servicios/servicioUsuarios';
import type { TipoActivo, Marca, ModeloActivo, EstadoActivo, Area, Espacio } from '../Tipos/catalogos';
import type { Usuario } from '../Tipos/permisos';

export function usarCatalogos(marcaIdSeleccionada?: number) {
  const [tiposActivo, setTiposActivo] = useState<TipoActivo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [modelos, setModelos] = useState<ModeloActivo[]>([]);
  const [estados, setEstados] = useState<EstadoActivo[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [espacios, setEspacios] = useState<Espacio[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    Promise.all([
      servicioCatalogos.obtenerTiposActivo(),
      servicioCatalogos.obtenerMarcas(),
      servicioCatalogos.obtenerEstadosActivo(),
      servicioCatalogos.obtenerAreas(),
      servicioCatalogos.obtenerEspacios(),
      listarUsuarios(),
    ])
      .then(([tipos, marcasData, estadosData, areasData, espaciosData, usuariosData]) => {
        setTiposActivo(tipos);
        setMarcas(marcasData);
        setEstados(estadosData);
        setAreas(areasData);
        setEspacios(espaciosData);
        setUsuarios(usuariosData);
      })
      .finally(() => setCargando(false));
  }, []);

  useEffect(() => {
    if (marcaIdSeleccionada) {
      servicioCatalogos.obtenerModelos(marcaIdSeleccionada).then(setModelos);
    } else {
      setModelos([]);
    }
  }, [marcaIdSeleccionada]);

  return { tiposActivo, marcas, modelos, estados, areas, espacios, usuarios, cargando };
}
