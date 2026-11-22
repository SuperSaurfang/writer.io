using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Writer.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class RememberLastOpenedProject : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "LastOpenedProjectId",
                table: "UserAccounts",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_UserAccounts_LastOpenedProjectId",
                table: "UserAccounts",
                column: "LastOpenedProjectId");

            migrationBuilder.AddForeignKey(
                name: "FK_UserAccounts_Projects_LastOpenedProjectId",
                table: "UserAccounts",
                column: "LastOpenedProjectId",
                principalTable: "Projects",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_UserAccounts_Projects_LastOpenedProjectId",
                table: "UserAccounts");

            migrationBuilder.DropIndex(
                name: "IX_UserAccounts_LastOpenedProjectId",
                table: "UserAccounts");

            migrationBuilder.DropColumn(
                name: "LastOpenedProjectId",
                table: "UserAccounts");
        }
    }
}
