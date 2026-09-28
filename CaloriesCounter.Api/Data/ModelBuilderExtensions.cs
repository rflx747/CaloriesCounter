using Microsoft.EntityFrameworkCore;
using CaloriesCounter.Api.Models;

namespace CaloriesCounter.Api.Data;
public static class ModelBuilderExtensions
{
    public static void SeedProducts(this ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Product>().HasData(

            new Product { Id = 1, Name = "Chicken Breast (Raw)", Calories = 113, Protein = 24.0, Fat = 1.9, Carbs = 0.4 },
            new Product { Id = 2, Name = "Chicken Breast (Boiled)", Calories = 137, Protein = 30.0, Fat = 1.8, Carbs = 0.0 },
            new Product { Id = 3, Name = "Chicken Breast (Pan-Fried)", Calories = 195, Protein = 28.0, Fat = 8.0, Carbs = 0.0 },
            new Product { Id = 4, Name = "Chicken Thigh (Skinless, Raw)", Calories = 120, Protein = 20.0, Fat = 4.5, Carbs = 0.0 },
            new Product { Id = 5, Name = "Beef Tenderloin (Raw)", Calories = 143, Protein = 26.0, Fat = 4.0, Carbs = 0.0 },
            new Product { Id = 6, Name = "Pork Tenderloin (Raw)", Calories = 143, Protein = 26.0, Fat = 3.5, Carbs = 0.0 },
            new Product { Id = 7, Name = "Pork & Beef Mince (Raw)", Calories = 250, Protein = 17.0, Fat = 20.0, Carbs = 0.0 },
            new Product { Id = 8, Name = "Beef & Pork Cutlet (Fried)", Calories = 230, Protein = 15.0, Fat = 16.0, Carbs = 6.0 },
            new Product { Id = 9, Name = "Chicken Cutlet (Fried)", Calories = 190, Protein = 18.0, Fat = 10.0, Carbs = 6.0 },
            new Product { Id = 10, Name = "Whole Egg (Boiled/Raw)", Calories = 155, Protein = 13.0, Fat = 11.0, Carbs = 1.1 },
            new Product { Id = 11, Name = "Sausages", Calories = 260, Protein = 11.0, Fat = 24.0, Carbs = 2.0 },
            new Product { Id = 12, Name = "Pollock / Hake (Raw)", Calories = 80, Protein = 18.0, Fat = 1.0, Carbs = 0.0 },
            new Product { Id = 13, Name = "Tuna (Canned in Water)", Calories = 86, Protein = 19.0, Fat = 1.0, Carbs = 0.0 },
            new Product { Id = 14, Name = "Crab Sticks", Calories = 100, Protein = 8.0, Fat = 1.0, Carbs = 15.0 },
            new Product { Id = 15, Name = "Cottage Cheese 5%", Calories = 121, Protein = 21.0, Fat = 5.0, Carbs = 3.0 },
            new Product { Id = 16, Name = "Cottage Cheese 9%", Calories = 159, Protein = 16.7, Fat = 9.0, Carbs = 2.0 },
            new Product { Id = 17, Name = "Cottage Cheese Pancakes", Calories = 210, Protein = 14.0, Fat = 8.0, Carbs = 20.0 },
            new Product { Id = 18, Name = "Milk 2.5%", Calories = 54, Protein = 2.9, Fat = 2.5, Carbs = 4.8 },
            new Product { Id = 19, Name = "Kefir 2.5%", Calories = 53, Protein = 3.0, Fat = 2.5, Carbs = 4.0 },
            new Product { Id = 20, Name = "Sour Cream 15%", Calories = 160, Protein = 2.6, Fat = 15.0, Carbs = 3.6 },
            new Product { Id = 21, Name = "Hard Cheese", Calories = 350, Protein = 25.0, Fat = 27.0, Carbs = 0.0 },
            new Product { Id = 22, Name = "Butter 82.5%", Calories = 748, Protein = 0.6, Fat = 82.5, Carbs = 0.8 },
            new Product { Id = 23, Name = "Plain Greek Yogurt", Calories = 60, Protein = 10.0, Fat = 0.4, Carbs = 3.6 },
            new Product { Id = 24, Name = "Buckwheat (Dry)", Calories = 343, Protein = 13.0, Fat = 3.4, Carbs = 72.0 },
            new Product { Id = 25, Name = "Buckwheat (Cooked)", Calories = 110, Protein = 4.2, Fat = 1.1, Carbs = 23.0 },
            new Product { Id = 26, Name = "White Rice (Dry)", Calories = 365, Protein = 7.0, Fat = 0.7, Carbs = 80.0 },
            new Product { Id = 27, Name = "White Rice (Cooked)", Calories = 130, Protein = 2.7, Fat = 0.3, Carbs = 28.0 },
            new Product { Id = 28, Name = "Oats / Oatmeal (Dry)", Calories = 389, Protein = 17.0, Fat = 7.0, Carbs = 66.0 },
            new Product { Id = 29, Name = "Oatmeal (Cooked in Water)", Calories = 75, Protein = 2.5, Fat = 1.5, Carbs = 13.0 },
            new Product { Id = 30, Name = "Pasta (Dry)", Calories = 350, Protein = 12.0, Fat = 1.5, Carbs = 71.0 },
            new Product { Id = 31, Name = "Pasta (Cooked)", Calories = 140, Protein = 5.0, Fat = 0.6, Carbs = 28.0 },
            new Product { Id = 32, Name = "Bulgur (Dry)", Calories = 342, Protein = 12.0, Fat = 1.3, Carbs = 76.0 },
            new Product { Id = 33, Name = "Bulgur (Cooked)", Calories = 83, Protein = 3.0, Fat = 0.2, Carbs = 18.6 },
            new Product { Id = 34, Name = "Potato (Boiled / Mashed)", Calories = 85, Protein = 2.0, Fat = 0.5, Carbs = 18.0 },
            new Product { Id = 35, Name = "Potato (Pan-Fried)", Calories = 192, Protein = 2.8, Fat = 9.5, Carbs = 24.0 },
            new Product { Id = 36, Name = "Cucumber", Calories = 15, Protein = 0.8, Fat = 0.1, Carbs = 3.6 },
            new Product { Id = 37, Name = "Tomato", Calories = 18, Protein = 0.9, Fat = 0.2, Carbs = 3.9 },
            new Product { Id = 38, Name = "White Cabbage", Calories = 25, Protein = 1.3, Fat = 0.1, Carbs = 5.8 },
            new Product { Id = 39, Name = "Yellow Onion", Calories = 40, Protein = 1.1, Fat = 0.1, Carbs = 9.0 },
            new Product { Id = 40, Name = "Carrot", Calories = 41, Protein = 0.9, Fat = 0.2, Carbs = 10.0 },
            new Product { Id = 41, Name = "Garlic", Calories = 149, Protein = 6.4, Fat = 0.5, Carbs = 33.0 },
            new Product { Id = 42, Name = "Zucchini", Calories = 17, Protein = 1.2, Fat = 0.3, Carbs = 3.1 },
            new Product { Id = 43, Name = "Fresh Herbs (Dill / Parsley)", Calories = 40, Protein = 3.0, Fat = 0.5, Carbs = 6.0 },
            new Product { Id = 44, Name = "White Bread ( Loaf)", Calories = 265, Protein = 9.0, Fat = 3.0, Carbs = 49.0 },
            new Product { Id = 45, Name = "Rye Bread", Calories = 210, Protein = 6.5, Fat = 1.2, Carbs = 43.0 },
            new Product { Id = 46, Name = "Lavash / Flatbread", Calories = 275, Protein = 8.0, Fat = 1.0, Carbs = 58.0 },
            new Product { Id = 47, Name = "Apple", Calories = 52, Protein = 0.3, Fat = 0.2, Carbs = 14.0 },
            new Product { Id = 48, Name = "Banana", Calories = 89, Protein = 1.1, Fat = 0.3, Carbs = 23.0 },
            new Product { Id = 49, Name = "Orange", Calories = 47, Protein = 0.9, Fat = 0.1, Carbs = 12.0 },
            new Product { Id = 50, Name = "Peanuts (Roasted)", Calories = 567, Protein = 26.0, Fat = 49.0, Carbs = 16.0 },
            new Product { Id = 51, Name = "Sunflower Seeds", Calories = 584, Protein = 21.0, Fat = 51.0, Carbs = 20.0 },
            new Product { Id = 52, Name = "Sunflower Oil", Calories = 884, Protein = 0.0, Fat = 100.0, Carbs = 0.0 },
            new Product { Id = 53, Name = "Olive Oil", Calories = 884, Protein = 0.0, Fat = 100.0, Carbs = 0.0 },
            new Product { Id = 54, Name = "Avocado", Calories = 160, Protein = 2.0, Fat = 15.0, Carbs = 8.5 },
            new Product { Id = 55, Name = "Whey Protein Powder", Calories = 380, Protein = 80.0, Fat = 4.0, Carbs = 6.0 }
        );
    }
}