using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CaloriesCounter.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddDailyWaterGoal : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "DailyWaterGoal",
                table: "Users",
                type: "integer",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DailyWaterGoal",
                table: "Users");
        }
    }
}
