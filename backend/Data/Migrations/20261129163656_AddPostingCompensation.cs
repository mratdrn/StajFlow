using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace StajFlow.Api.Data.Migrations
{
    public partial class AddPostingCompensation : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "IsPaid",
                table: "InternshipPostings",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.Sql("""
                WITH RankedPostings AS (
                    SELECT [Id], ROW_NUMBER() OVER (ORDER BY [Id]) AS [Position]
                    FROM [InternshipPostings]
                )
                UPDATE posting SET [IsPaid] = 1
                FROM [InternshipPostings] AS posting
                INNER JOIN RankedPostings AS ranked ON ranked.[Id] = posting.[Id]
                WHERE ranked.[Position] % 2 = 1;
                """);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IsPaid",
                table: "InternshipPostings");
        }
    }
}
