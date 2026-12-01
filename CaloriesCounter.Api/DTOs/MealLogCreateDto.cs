using CaloriesCounter.Api.Models;
namespace CaloriesCounter.Api.DTOs;
public class MealLogCreateDto
{
    public int ProductId { get; set; }
    public double Grams { get; set; }
    public MealType MealType { get; set; } 
    public DateTime? ConsumedAt { get; set; }
}