using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Aduasis.Api.Datos.Migraciones
{
    /// <inheritdoc />
    public partial class EspacioConArea : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "AreaId",
                table: "espacios",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_espacios_AreaId",
                table: "espacios",
                column: "AreaId");

            migrationBuilder.AddForeignKey(
                name: "FK_espacios_areas_AreaId",
                table: "espacios",
                column: "AreaId",
                principalTable: "areas",
                principalColumn: "id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_espacios_areas_AreaId",
                table: "espacios");

            migrationBuilder.DropIndex(
                name: "IX_espacios_AreaId",
                table: "espacios");

            migrationBuilder.DropColumn(
                name: "AreaId",
                table: "espacios");
        }
    }
}
