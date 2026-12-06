using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace StajFlow.Api.Data.Migrations
{
    public partial class RemoveUnusedShortlistedStatus : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_Applications_Status",
                table: "Applications");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Applications_Status",
                table: "Applications",
                sql: "[Status] IN ('Submitted','UnderReview','Accepted','Rejected','Withdrawn')");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_Applications_Status",
                table: "Applications");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Applications_Status",
                table: "Applications",
                sql: "[Status] IN ('Submitted','UnderReview','Shortlisted','Accepted','Rejected','Withdrawn')");
        }
    }
}
