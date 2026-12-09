using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Aduasis.Api.Datos.Migraciones
{
    /// <inheritdoc />
    public partial class CrearTablasMantenimientos : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "mantenimientos",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    numero_correlativo = table.Column<int>(type: "integer", nullable: false),
                    trimestre = table.Column<int>(type: "integer", nullable: false),
                    anio = table.Column<int>(type: "integer", nullable: false),
                    fecha_inicio = table.Column<DateOnly>(type: "date", nullable: false),
                    fecha_fin = table.Column<DateOnly>(type: "date", nullable: true),
                    lugar = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    area_organizacional = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    observaciones = table.Column<string>(type: "text", nullable: true),
                    registrado_por_id = table.Column<int>(type: "integer", nullable: false),
                    creado_en = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_mantenimientos", x => x.id);
                    table.ForeignKey(
                        name: "FK_mantenimientos_usuarios_registrado_por_id",
                        column: x => x.registrado_por_id,
                        principalTable: "usuarios",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "mantenimiento_detalle",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    mantenimiento_id = table.Column<int>(type: "integer", nullable: false),
                    activo_id = table.Column<int>(type: "integer", nullable: false),
                    fecha = table.Column<DateOnly>(type: "date", nullable: false),
                    numero_fila = table.Column<int>(type: "integer", nullable: false),
                    trabajo_lg = table.Column<bool>(type: "boolean", nullable: false),
                    trabajo_cp = table.Column<bool>(type: "boolean", nullable: false),
                    trabajo_mc = table.Column<bool>(type: "boolean", nullable: false),
                    trabajo_as = table.Column<bool>(type: "boolean", nullable: false),
                    trabajo_ds = table.Column<bool>(type: "boolean", nullable: false),
                    trabajo_ed = table.Column<bool>(type: "boolean", nullable: false),
                    trabajo_observacion = table.Column<string>(type: "text", nullable: true),
                    estado_equipo = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    precinto_tipo = table.Column<string>(type: "character varying(2)", maxLength: 2, nullable: true),
                    precinto_justificacion = table.Column<string>(type: "character varying(1)", maxLength: 1, nullable: true),
                    precinto_numero = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_mantenimiento_detalle", x => x.id);
                    table.ForeignKey(
                        name: "FK_mantenimiento_detalle_activos_activo_id",
                        column: x => x.activo_id,
                        principalTable: "activos",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_mantenimiento_detalle_mantenimientos_mantenimiento_id",
                        column: x => x.mantenimiento_id,
                        principalTable: "mantenimientos",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "idx_mantenimiento_detalle_activo_id",
                table: "mantenimiento_detalle",
                column: "activo_id");

            migrationBuilder.CreateIndex(
                name: "idx_mantenimiento_detalle_mantenimiento_id",
                table: "mantenimiento_detalle",
                column: "mantenimiento_id");

            migrationBuilder.CreateIndex(
                name: "idx_mantenimientos_anio_correlativo",
                table: "mantenimientos",
                columns: new[] { "anio", "numero_correlativo" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_mantenimientos_registrado_por_id",
                table: "mantenimientos",
                column: "registrado_por_id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "mantenimiento_detalle");

            migrationBuilder.DropTable(
                name: "mantenimientos");
        }
    }
}
