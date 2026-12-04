using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Writer.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddCharacterRelations : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddUniqueConstraint(
                name: "AK_Characters_Id_ProjectId",
                table: "Characters",
                columns: new[] { "Id", "ProjectId" });

            migrationBuilder.CreateTable(
                name: "CharacterRelations",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ProjectId = table.Column<Guid>(type: "uuid", nullable: false),
                    FirstCharacterId = table.Column<Guid>(type: "uuid", nullable: false),
                    SecondCharacterId = table.Column<Guid>(type: "uuid", nullable: false),
                    SourceCharacterId = table.Column<Guid>(type: "uuid", nullable: false),
                    Label = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    ReverseLabel = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    Description = table.Column<string>(type: "character varying(4000)", maxLength: 4000, nullable: true),
                    Status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    LastEditedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CharacterRelations", x => x.Id);
                    table.CheckConstraint("CK_CharacterRelations_SourceIsParticipant", "\"SourceCharacterId\" = \"FirstCharacterId\" OR \"SourceCharacterId\" = \"SecondCharacterId\"");
                    table.ForeignKey(
                        name: "FK_CharacterRelations_Characters_FirstCharacterId_ProjectId",
                        columns: x => new { x.FirstCharacterId, x.ProjectId },
                        principalTable: "Characters",
                        principalColumns: new[] { "Id", "ProjectId" },
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_CharacterRelations_Characters_SecondCharacterId_ProjectId",
                        columns: x => new { x.SecondCharacterId, x.ProjectId },
                        principalTable: "Characters",
                        principalColumns: new[] { "Id", "ProjectId" },
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_CharacterRelations_Projects_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "Projects",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_CharacterRelations_FirstCharacterId_ProjectId",
                table: "CharacterRelations",
                columns: new[] { "FirstCharacterId", "ProjectId" });

            migrationBuilder.CreateIndex(
                name: "IX_CharacterRelations_ProjectId_FirstCharacterId_SecondCharacterId",
                table: "CharacterRelations",
                columns: new[] { "ProjectId", "FirstCharacterId", "SecondCharacterId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_CharacterRelations_SecondCharacterId_ProjectId",
                table: "CharacterRelations",
                columns: new[] { "SecondCharacterId", "ProjectId" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "CharacterRelations");

            migrationBuilder.DropUniqueConstraint(
                name: "AK_Characters_Id_ProjectId",
                table: "Characters");
        }
    }
}
