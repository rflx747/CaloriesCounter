using CaloriesCounter.Api.Services;
using Xunit;

namespace CaloriesCounter.Tests;

public class NutritionCalculatorTests
{
    [Theory]
    [InlineData(165.0, 400.0, 660.0)] 
    [InlineData(83.0, 150.0, 124.5)]  
    [InlineData(200.0, 0.0, 0.0)]    
    public void CalculateNutrient_ShouldReturnCorrectValue(double per100g, double grams, double expected)
    {
        var result = NutritionCalculator.CalculateNutrient(per100g, grams);
        Assert.Equal(expected, result);
    }

    [Fact]
    public void CalculatePercentage_ShouldReturnCorrectSplit()
    {
        var percentage = NutritionCalculator.CalculatePercentage(133.3, 204.1);
        Assert.Equal(65.3, percentage);
    }

    [Fact]
    public void CalculatePercentage_WhenZero_ShouldReturnZero()
    {
        var percentage = NutritionCalculator.CalculatePercentage(10.0, 0.0);
        Assert.Equal(0, percentage);
    }
}