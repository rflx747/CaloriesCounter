using CaloriesCounter.Api.Models;

namespace CaloriesCounter.Api.DTOs;

public class CopyMealsDto
{
    public DateOnly FromDate { get; set; }
    public DateOnly ToDate { get; set; }
    
    public MealType? MealType { get; set; }
}