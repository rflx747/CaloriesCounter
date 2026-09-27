using System.Text.Json.Serialization;

namespace CaloriesCounter.Api.DTOs;

public class UsdaResponse
{
    [JsonPropertyName("foods")]
    public List<UsdaFood> Foods { get; set; } = new();
}

public class UsdaFood
{
    [JsonPropertyName("description")]
    public string? Description { get; set; }

    [JsonPropertyName("foodNutrients")]
    public List<UsdaNutrient> Nutrients { get; set; } = new();
}

public class UsdaNutrient
{
    [JsonPropertyName("nutrientName")]
    public string? Name { get; set; }

    [JsonPropertyName("unitName")]
    public string? UnitName { get; set; }

    [JsonPropertyName("value")]
    public double Value { get; set; }
}