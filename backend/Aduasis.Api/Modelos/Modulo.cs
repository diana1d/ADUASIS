namespace Aduasis.Api.Modelos;

public class Modulo
{
    public int Id { get; set; }
    public string Codigo { get; set; } = string.Empty;
    public string Nombre { get; set; } = string.Empty;
    public string? Descripcion { get; set; }
    public string? Icono { get; set; }
    public string? Ruta { get; set; }
    public int Orden { get; set; }
    public bool Activo { get; set; } = true;

    // Navegación
    public ICollection<PermisoRol> PermisosRol { get; set; } = new List<PermisoRol>();
}
