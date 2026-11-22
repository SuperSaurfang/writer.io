using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Writer.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddChapterOrdering : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Chapters_BookId_CreatedAt",
                table: "Chapters");

            migrationBuilder.AddColumn<int>(
                name: "SortOrder",
                table: "Chapters",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.Sql(
                """
                WITH ordered_chapters AS (
                    SELECT "Id",
                           (ROW_NUMBER() OVER (
                               PARTITION BY "BookId"
                               ORDER BY "CreatedAt", "Id"
                           ) - 1)::integer AS "SortOrder"
                    FROM "Chapters"
                )
                UPDATE "Chapters" AS chapter
                SET "SortOrder" = ordered_chapters."SortOrder"
                FROM ordered_chapters
                WHERE chapter."Id" = ordered_chapters."Id";
                """);

            migrationBuilder.CreateIndex(
                name: "IX_Chapters_BookId_SortOrder",
                table: "Chapters",
                columns: new[] { "BookId", "SortOrder" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Chapters_BookId_SortOrder",
                table: "Chapters");

            migrationBuilder.DropColumn(
                name: "SortOrder",
                table: "Chapters");

            migrationBuilder.CreateIndex(
                name: "IX_Chapters_BookId_CreatedAt",
                table: "Chapters",
                columns: new[] { "BookId", "CreatedAt" });
        }
    }
}
