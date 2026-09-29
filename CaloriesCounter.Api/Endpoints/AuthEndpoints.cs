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
            var normalizedEmail = dto.Email.ToLower();

            if (await db.Users.AnyAsync(u => u.Email == normalizedEmail))
                return Results.BadRequest("Email already exists.");

            var salt = BCrypt.Net.BCrypt.GenerateSalt();
            var hashedPassword = BCrypt.Net.BCrypt.HashPassword(dto.Password, salt);

            var user = new User
            {
                Email = normalizedEmail,
                PasswordHash = hashedPassword,
                DailyCaloriesGoal = 0,
                DailyProteinGoal = 0,
                DailyFatGoal = 0,
                DailyCarbsGoal = 0
            };

            db.Users.Add(user);
            await db.SaveChangesAsync();

            return Results.Ok(user.Id);
        });

        group.MapPost("/login", async (UserLoginDto dto, AppDbContext db) =>
        {
            var normalizedEmail = dto.Email.ToLower();
            var user = await db.Users.FirstOrDefaultAsync(u => u.Email == normalizedEmail);
            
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
                Expires = DateTime.UtcNow.AddDays(30),
                SigningCredentials = new SigningCredentials(
                    new SymmetricSecurityKey(key),
                    SecurityAlgorithms.HmacSha256Signature)
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);
            
            var tokenString = tokenHandler.WriteToken(token);
            return Results.Ok(new { Token = tokenString });
        });
    }
}