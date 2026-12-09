using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Aduasis.Api.Datos.Migraciones
{
    /// <inheritdoc />
    public partial class CrearTablasModulosPermisosRol : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "modulos",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    codigo = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    nombre = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    descripcion = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    icono = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    ruta = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    orden = table.Column<int>(type: "integer", nullable: false, defaultValue: 0),
                    activo = table.Column<bool>(type: "boolean", nullable: false, defaultValue: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_modulos", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "permisos_rol",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    rol_id = table.Column<int>(type: "integer", nullable: false),
                    modulo_id = table.Column<int>(type: "integer", nullable: false),
                    puede_ver = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    puede_crear = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    puede_editar = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    puede_eliminar = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_permisos_rol", x => x.id);
                    table.ForeignKey(
                        name: "FK_permisos_rol_modulos_modulo_id",
                        column: x => x.modulo_id,
                        principalTable: "modulos",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_permisos_rol_roles_rol_id",
                        column: x => x.rol_id,
                        principalTable: "roles",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "modulos",
                columns: new[] { "id", "activo", "codigo", "descripcion", "icono", "nombre", "orden", "ruta" },
                values: new object[,]
                {
                    { 1, true, "panel", null, "bi-speedometer2", "Panel", 1, "/panel" },
                    { 2, true, "activos", null, "bi-pc-display", "Activos", 2, "/activos" },
                    { 3, true, "ubicaciones", null, "bi-geo-alt", "Ubicaciones", 3, "/ubicaciones" },
                    { 4, true, "mantenimientos", null, "bi-tools", "Mantenimientos", 4, "/mantenimientos" },
                    { 5, true, "tickets", null, "bi-ticket-perforated", "Tickets", 5, "/tickets" },
                    { 6, true, "visualizacion3d", null, "bi-box", "Visualización 3D", 6, "/visualizacion" },
                    { 7, true, "reportes", null, "bi-bar-chart", "Reportes", 7, "/reportes" },
                    { 8, true, "usuarios", null, "bi-people", "Usuarios", 8, "/usuarios" },
                    { 9, true, "configuracion", null, "bi-gear", "Configuración", 9, "/configuracion" }
                });

            migrationBuilder.InsertData(
                table: "permisos_rol",
                columns: new[] { "id", "modulo_id", "puede_crear", "puede_editar", "puede_eliminar", "puede_ver", "rol_id" },
                values: new object[,]
                {
                    { 1, 1, true, true, true, true, 1 },
                    { 2, 2, true, true, true, true, 1 },
                    { 3, 3, true, true, true, true, 1 },
                    { 4, 4, true, true, true, true, 1 },
                    { 5, 5, true, true, true, true, 1 },
                    { 6, 6, true, true, true, true, 1 },
                    { 7, 7, true, true, true, true, 1 },
                    { 8, 8, true, true, true, true, 1 },
                    { 9, 9, true, true, true, true, 1 }
                });

            migrationBuilder.InsertData(
                table: "permisos_rol",
                columns: new[] { "id", "modulo_id", "puede_ver", "rol_id" },
                values: new object[] { 10, 1, true, 3 });

            migrationBuilder.InsertData(
                table: "permisos_rol",
                columns: new[] { "id", "modulo_id", "puede_editar", "puede_ver", "rol_id" },
                values: new object[] { 11, 2, true, true, 3 });

            migrationBuilder.InsertData(
                table: "permisos_rol",
                columns: new[] { "id", "modulo_id", "puede_ver", "rol_id" },
                values: new object[] { 12, 3, true, 3 });

            migrationBuilder.InsertData(
                table: "permisos_rol",
                columns: new[] { "id", "modulo_id", "puede_crear", "puede_editar", "puede_ver", "rol_id" },
                values: new object[,]
                {
                    { 13, 4, true, true, true, 3 },
                    { 14, 5, true, true, true, 3 }
                });

            migrationBuilder.InsertData(
                table: "permisos_rol",
                columns: new[] { "id", "modulo_id", "puede_ver", "rol_id" },
                values: new object[,]
                {
                    { 15, 6, true, 3 },
                    { 16, 7, true, 3 },
                    { 17, 1, true, 2 },
                    { 18, 3, true, 2 }
                });

            migrationBuilder.InsertData(
                table: "permisos_rol",
                columns: new[] { "id", "modulo_id", "puede_crear", "puede_ver", "rol_id" },
                values: new object[] { 19, 5, true, true, 2 });

            migrationBuilder.InsertData(
                table: "permisos_rol",
                columns: new[] { "id", "modulo_id", "puede_ver", "rol_id" },
                values: new object[] { 20, 6, true, 2 });

            migrationBuilder.CreateIndex(
                name: "IX_modulos_codigo",
                table: "modulos",
                column: "codigo",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_permisos_rol_modulo_id",
                table: "permisos_rol",
                column: "modulo_id");

            migrationBuilder.CreateIndex(
                name: "IX_permisos_rol_rol_id_modulo_id",
                table: "permisos_rol",
                columns: new[] { "rol_id", "modulo_id" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "permisos_rol");

            migrationBuilder.DropTable(
                name: "modulos");
        }
    }
}
