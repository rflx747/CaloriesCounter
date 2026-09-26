using FluentValidation;
using CaloriesCounter.Api.DTOs;

namespace CaloriesCounter.Api.Validators;

public class MealLogCreateDtoValidator : AbstractValidator<MealLogCreateDto>
{
    public MealLogCreateDtoValidator()
    {
        RuleFor(x => x.ProductId)
            .GreaterThan(0)
            .WithMessage("ProductId must be greater than 0.");

        RuleFor(x => x.Grams)
            .InclusiveBetween(1.0, 5000.0)
            .WithMessage("Grams must be between 1 and 5000.");
    }
}