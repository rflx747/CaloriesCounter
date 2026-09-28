using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace CaloriesCounter.Api.Migrations
{
    /// <inheritdoc />
    public partial class SeedBasicProducts : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "Products",
                columns: new[] { "Id", "Calories", "Carbs", "Fat", "Name", "Protein", "UserId" },
                values: new object[,]
                {
                    { 1, 113.0, 0.40000000000000002, 1.8999999999999999, "Chicken Breast (Raw)", 24.0, null },
                    { 2, 137.0, 0.0, 1.8, "Chicken Breast (Boiled)", 30.0, null },
                    { 3, 195.0, 0.0, 8.0, "Chicken Breast (Pan-Fried)", 28.0, null },
                    { 4, 120.0, 0.0, 4.5, "Chicken Thigh (Skinless, Raw)", 20.0, null },
                    { 5, 143.0, 0.0, 4.0, "Beef Tenderloin (Raw)", 26.0, null },
                    { 6, 143.0, 0.0, 3.5, "Pork Tenderloin (Raw)", 26.0, null },
                    { 7, 250.0, 0.0, 20.0, "Pork & Beef Mince (Raw)", 17.0, null },
                    { 8, 230.0, 6.0, 16.0, "Beef & Pork Cutlet (Fried)", 15.0, null },
                    { 9, 190.0, 6.0, 10.0, "Chicken Cutlet (Fried)", 18.0, null },
                    { 10, 155.0, 1.1000000000000001, 11.0, "Whole Egg (Boiled/Raw)", 13.0, null },
                    { 11, 260.0, 2.0, 24.0, "Sausages", 11.0, null },
                    { 12, 80.0, 0.0, 1.0, "Pollock / Hake (Raw)", 18.0, null },
                    { 13, 86.0, 0.0, 1.0, "Tuna (Canned in Water)", 19.0, null },
                    { 14, 100.0, 15.0, 1.0, "Crab Sticks", 8.0, null },
                    { 15, 121.0, 3.0, 5.0, "Cottage Cheese 5%", 21.0, null },
                    { 16, 159.0, 2.0, 9.0, "Cottage Cheese 9%", 16.699999999999999, null },
                    { 17, 210.0, 20.0, 8.0, "Cottage Cheese Pancakes", 14.0, null },
                    { 18, 54.0, 4.7999999999999998, 2.5, "Milk 2.5%", 2.8999999999999999, null },
                    { 19, 53.0, 4.0, 2.5, "Kefir 2.5%", 3.0, null },
                    { 20, 160.0, 3.6000000000000001, 15.0, "Sour Cream 15%", 2.6000000000000001, null },
                    { 21, 350.0, 0.0, 27.0, "Hard Cheese", 25.0, null },
                    { 22, 748.0, 0.80000000000000004, 82.5, "Butter 82.5%", 0.59999999999999998, null },
                    { 23, 60.0, 3.6000000000000001, 0.40000000000000002, "Plain Greek Yogurt", 10.0, null },
                    { 24, 343.0, 72.0, 3.3999999999999999, "Buckwheat (Dry)", 13.0, null },
                    { 25, 110.0, 23.0, 1.1000000000000001, "Buckwheat (Cooked)", 4.2000000000000002, null },
                    { 26, 365.0, 80.0, 0.69999999999999996, "White Rice (Dry)", 7.0, null },
                    { 27, 130.0, 28.0, 0.29999999999999999, "White Rice (Cooked)", 2.7000000000000002, null },
                    { 28, 389.0, 66.0, 7.0, "Oats / Oatmeal (Dry)", 17.0, null },
                    { 29, 75.0, 13.0, 1.5, "Oatmeal (Cooked in Water)", 2.5, null },
                    { 30, 350.0, 71.0, 1.5, "Pasta (Dry)", 12.0, null },
                    { 31, 140.0, 28.0, 0.59999999999999998, "Pasta (Cooked)", 5.0, null },
                    { 32, 342.0, 76.0, 1.3, "Bulgur (Dry)", 12.0, null },
                    { 33, 83.0, 18.600000000000001, 0.20000000000000001, "Bulgur (Cooked)", 3.0, null },
                    { 34, 85.0, 18.0, 0.5, "Potato (Boiled / Mashed)", 2.0, null },
                    { 35, 192.0, 24.0, 9.5, "Potato (Pan-Fried)", 2.7999999999999998, null },
                    { 36, 15.0, 3.6000000000000001, 0.10000000000000001, "Cucumber", 0.80000000000000004, null },
                    { 37, 18.0, 3.8999999999999999, 0.20000000000000001, "Tomato", 0.90000000000000002, null },
                    { 38, 25.0, 5.7999999999999998, 0.10000000000000001, "White Cabbage", 1.3, null },
                    { 39, 40.0, 9.0, 0.10000000000000001, "Yellow Onion", 1.1000000000000001, null },
                    { 40, 41.0, 10.0, 0.20000000000000001, "Carrot", 0.90000000000000002, null },
                    { 41, 149.0, 33.0, 0.5, "Garlic", 6.4000000000000004, null },
                    { 42, 17.0, 3.1000000000000001, 0.29999999999999999, "Zucchini", 1.2, null },
                    { 43, 40.0, 6.0, 0.5, "Fresh Herbs (Dill / Parsley)", 3.0, null },
                    { 44, 265.0, 49.0, 3.0, "White Bread ( Loaf)", 9.0, null },
                    { 45, 210.0, 43.0, 1.2, "Rye Bread", 6.5, null },
                    { 46, 275.0, 58.0, 1.0, "Lavash / Flatbread", 8.0, null },
                    { 47, 52.0, 14.0, 0.20000000000000001, "Apple", 0.29999999999999999, null },
                    { 48, 89.0, 23.0, 0.29999999999999999, "Banana", 1.1000000000000001, null },
                    { 49, 47.0, 12.0, 0.10000000000000001, "Orange", 0.90000000000000002, null },
                    { 50, 567.0, 16.0, 49.0, "Peanuts (Roasted)", 26.0, null },
                    { 51, 584.0, 20.0, 51.0, "Sunflower Seeds", 21.0, null },
                    { 52, 884.0, 0.0, 100.0, "Sunflower Oil", 0.0, null },
                    { 53, 884.0, 0.0, 100.0, "Olive Oil", 0.0, null },
                    { 54, 160.0, 8.5, 15.0, "Avocado", 2.0, null },
                    { 55, 380.0, 6.0, 4.0, "Whey Protein Powder", 80.0, null }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 3);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 4);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 5);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 6);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 7);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 8);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 9);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 10);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 11);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 12);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 13);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 14);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 15);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 16);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 17);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 18);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 19);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 20);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 21);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 22);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 23);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 24);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 25);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 26);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 27);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 28);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 29);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 30);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 31);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 32);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 33);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 34);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 35);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 36);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 37);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 38);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 39);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 40);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 41);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 42);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 43);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 44);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 45);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 46);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 47);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 48);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 49);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 50);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 51);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 52);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 53);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 54);

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 55);
        }
    }
}
