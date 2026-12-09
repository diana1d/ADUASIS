using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Aduasis.Api.Datos.Migraciones
{
    /// <inheritdoc />
    public partial class ModuloCatalogosEIndicesParciales : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "idx_tipos_activo_nombre",
                table: "tipos_activo");

            migrationBuilder.DropIndex(
                name: "idx_pisos_edificio_nombre",
                table: "pisos");

            migrationBuilder.DropIndex(
                name: "idx_modelos_activo_marca_nombre",
                table: "modelos_activo");

            migrationBuilder.DropIndex(
                name: "idx_marcas_nombre",
                table: "marcas");

            migrationBuilder.DropIndex(
                name: "idx_estados_activo_nombre",
                table: "estados_activo");

            migrationBuilder.DropIndex(
                name: "idx_espacios_piso_nombre",
                table: "espacios");

            migrationBuilder.DropIndex(
                name: "idx_edificios_nombre",
                table: "edificios");

            migrationBuilder.DropIndex(
                name: "idx_areas_piso_nombre",
                table: "areas");

            migrationBuilder.InsertData(
                table: "modulos",
                columns: new[] { "id", "activo", "codigo", "descripcion", "icono", "nombre", "orden", "ruta" },
                values: new object[] { 10, true, "catalogos", null, "bi-journal-bookmark", "Catálogos", 10, "/catalogos" });

            migrationBuilder.InsertData(
                table: "permisos_rol",
                columns: new[] { "id", "modulo_id", "puede_crear", "puede_editar", "puede_eliminar", "puede_ver", "rol_id" },
                values: new object[] { 21, 10, true, true, true, true, 1 });

            migrationBuilder.CreateIndex(
                name: "idx_tipos_activo_nombre",
                table: "tipos_activo",
                column: "nombre",
                unique: true,
                filter: "activo");

            migrationBuilder.CreateIndex(
                name: "idx_pisos_edificio_nombre",
                table: "pisos",
                columns: new[] { "edificio_id", "nombre" },
                unique: true,
                filter: "activo");

            migrationBuilder.CreateIndex(
                name: "idx_modelos_activo_marca_nombre",
                table: "modelos_activo",
                columns: new[] { "marca_id", "nombre" },
                unique: true,
                filter: "activo");

            migrationBuilder.CreateIndex(
                name: "idx_marcas_nombre",
                table: "marcas",
                column: "nombre",
                unique: true,
                filter: "activo");

            migrationBuilder.CreateIndex(
                name: "idx_estados_activo_nombre",
                table: "estados_activo",
                column: "nombre",
                unique: true,
                filter: "activo");

            migrationBuilder.CreateIndex(
                name: "idx_espacios_piso_nombre",
                table: "espacios",
                columns: new[] { "piso_id", "nombre" },
                unique: true,
                filter: "activo");

            migrationBuilder.CreateIndex(
                name: "idx_edificios_nombre",
                table: "edificios",
                column: "nombre",
                unique: true,
                filter: "activo");

            migrationBuilder.CreateIndex(
                name: "idx_areas_piso_nombre",
                table: "areas",
                columns: new[] { "piso_id", "nombre" },
                unique: true,
                filter: "activo");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "idx_tipos_activo_nombre",
                table: "tipos_activo");

            migrationBuilder.DropIndex(
                name: "idx_pisos_edificio_nombre",
                table: "pisos");

            migrationBuilder.DropIndex(
                name: "idx_modelos_activo_marca_nombre",
                table: "modelos_activo");

            migrationBuilder.DropIndex(
                name: "idx_marcas_nombre",
                table: "marcas");

            migrationBuilder.DropIndex(
                name: "idx_estados_activo_nombre",
                table: "estados_activo");

            migrationBuilder.DropIndex(
                name: "idx_espacios_piso_nombre",
                table: "espacios");

            migrationBuilder.DropIndex(
                name: "idx_edificios_nombre",
                table: "edificios");

            migrationBuilder.DropIndex(
                name: "idx_areas_piso_nombre",
                table: "areas");

            migrationBuilder.DeleteData(
                table: "permisos_rol",
                keyColumn: "id",
                keyValue: 21);

            migrationBuilder.DeleteData(
                table: "modulos",
                keyColumn: "id",
                keyValue: 10);

            migrationBuilder.CreateIndex(
                name: "idx_tipos_activo_nombre",
                table: "tipos_activo",
                column: "nombre",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "idx_pisos_edificio_nombre",
                table: "pisos",
                columns: new[] { "edificio_id", "nombre" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "idx_modelos_activo_marca_nombre",
                table: "modelos_activo",
                columns: new[] { "marca_id", "nombre" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "idx_marcas_nombre",
                table: "marcas",
                column: "nombre",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "idx_estados_activo_nombre",
                table: "estados_activo",
                column: "nombre",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "idx_espacios_piso_nombre",
                table: "espacios",
                columns: new[] { "piso_id", "nombre" });

            migrationBuilder.CreateIndex(
                name: "idx_edificios_nombre",
                table: "edificios",
                column: "nombre",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "idx_areas_piso_nombre",
                table: "areas",
                columns: new[] { "piso_id", "nombre" });
        }
    }
}
