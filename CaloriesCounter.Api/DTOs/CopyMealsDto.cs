using CaloriesCounter.Api.Models;

namespace CaloriesCounter.Api.DTOs;

public class CopyMealsDto
{
    public DateTime FromDate { get; set; }
    public DateTime ToDate { get; set; }
    
    public MealType? FromMealType { get; set; }
    public MealType? ToMealType { get; set; }
}