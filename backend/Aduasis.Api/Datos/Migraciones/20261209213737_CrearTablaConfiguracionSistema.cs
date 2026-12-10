using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Aduasis.Api.Datos.Migraciones
{
    /// <inheritdoc />
    public partial class CrearTablaConfiguracionSistema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "configuracion_sistema",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    clave = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    valor = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    descripcion = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    grupo = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_configuracion_sistema", x => x.id);
                });

            migrationBuilder.InsertData(
                table: "configuracion_sistema",
                columns: new[] { "id", "clave", "descripcion", "grupo", "valor" },
                values: new object[,]
                {
                    { 1, "institucion_nombre", "Nombre de la institución", "Institución", "Aduana Nacional" },
                    { 2, "institucion_sigla", "Sigla de la institución", "Institución", "AN" },
                    { 3, "institucion_regional", "Nombre de la regional", "Institución", "Gerencia Regional La Paz" },
                    { 4, "institucion_direccion", "Dirección de la institución", "Institución", "La Paz, Bolivia" },
                    { 5, "lugar_default", "Lugar por defecto en planillas", "Planillas", "La Paz" },
                    { 6, "area_org_default", "Área organizacional por defecto", "Planillas", "GRLPZ/ILP" },
                    { 7, "trimestre_actual", "Trimestre actual (1-4)", "Planillas", "1" },
                    { 8, "anio_actual", "Año actual", "Planillas", "2026" },
                    { 9, "sistema_nombre", "Nombre del sistema", "Sistema", "ADUASIS" },
                    { 10, "sistema_version", "Versión del sistema", "Sistema", "1.0.0" }
                });

            migrationBuilder.CreateIndex(
                name: "idx_configuracion_sistema_clave",
                table: "configuracion_sistema",
                column: "clave",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "configuracion_sistema");
        }
    }
}
