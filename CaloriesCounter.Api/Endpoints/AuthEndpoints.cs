using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using Microsoft.EntityFrameworkCore;
using CaloriesCounter.Api.Data;
using CaloriesCounter.Api.DTOs;
using CaloriesCounter.Api.Models;

namespace CaloriesCounter.Api.Endpoints;

public static class AuthEndpoints
{
    public static void MapAuthEndpoints(this WebApplication app, string jwtKey)
    {
        var group = app.MapGroup("/api/auth");

        group.MapPost("/register", async (UserRegisterDto dto, AppDbContext db) =>
        {
            if (await db.Users.AnyAsync(u => u.Email == dto.Email))
                return Results.BadRequest("Email already exists.");

            var salt = BCrypt.Net.BCrypt.GenerateSalt();
            var hashedPassword = BCrypt.Net.BCrypt.HashPassword(dto.Password, salt);

            var user = new User
            {
                Email = dto.Email,
                PasswordHash = hashedPassword,
                DailyCaloriesGoal = dto.DailyCaloriesGoal,
                DailyProteinGoal = dto.DailyProteinGoal,
                DailyFatGoal = dto.DailyFatGoal,
                DailyCarbsGoal = dto.DailyCarbsGoal
            };

            db.Users.Add(user);
            await db.SaveChangesAsync();

            return Results.Ok(user.Id);
        });

        group.MapPost("/login", async (UserLoginDto dto, AppDbContext db) =>
        {
            var user = await db.Users.FirstOrDefaultAsync(u => u.Email == dto.Email);
            if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
                return Results.Unauthorized();

            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.ASCII.GetBytes(jwtKey);
            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                    new Claim(ClaimTypes.Email, user.Email)
                }),
                Expires = DateTime.UtcNow.AddHours(2),
                SigningCredentials = new SigningCredentials(
                    new SymmetricSecurityKey(key),
                    SecurityAlgorithms.HmacSha256Signature)
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);
            return Results.Ok(tokenHandler.WriteToken(token));
        });
    }
}