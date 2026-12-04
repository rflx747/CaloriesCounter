using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using Microsoft.EntityFrameworkCore;
using CaloriesCounter.Api.Models;
using CaloriesCounter.Api.DTOs;
using CaloriesCounter.Api.Data;
using CaloriesCounter.Api.Services;
using System.Globalization;

namespace CaloriesCounter.Api.Endpoints;

public static class AuthEndpoints
{
    public static void MapAuthEndpoints(this WebApplication app, string jwtKey)
    {
        var group = app.MapGroup("/api/auth");

        group.MapPost("/register", async (
            UserRegisterDto dto,
            AppDbContext db,
            ICacheService cache,
            IEmailService emailService) =>
        {
            var normalizedEmail = dto.Email.Trim().ToLowerInvariant();
            var existingUser = await db.Users.FirstOrDefaultAsync(u => u.Email == normalizedEmail);

            if (existingUser != null && existingUser.IsEmailVerified)
                return Results.BadRequest("Email already exists.");

            var salt = BCrypt.Net.BCrypt.GenerateSalt();
            var hashedPassword = BCrypt.Net.BCrypt.HashPassword(dto.Password, salt);

            User user;
            if (existingUser != null)
            {
                existingUser.PasswordHash = hashedPassword;
                user = existingUser;
            }
            else
            {
                user = new User
                {
                    Email = normalizedEmail,
                    PasswordHash = hashedPassword,
                    IsEmailVerified = false,
                    DailyCaloriesGoal = 0,
                    DailyProteinGoal = 0,
                    DailyFatGoal = 0,
                    DailyCarbsGoal = 0
                };
                db.Users.Add(user);
            }

            await db.SaveChangesAsync();

            var code = GenerateOtpCode();
            await cache.SetAsync($"otp:verify:{normalizedEmail}", code, TimeSpan.FromMinutes(10));
            await cache.SetAsync($"otp:cooldown:{normalizedEmail}", "1", TimeSpan.FromSeconds(60));
            await emailService.SendOtpAsync(normalizedEmail, "Verify your email", code);

            return Results.Ok(new { userId = user.Id, message = "Verification code sent to your email." });
        });

        group.MapPost("/verify-email", async (
            VerifyEmailDto dto,
            AppDbContext db,
            ICacheService cache) =>
        {
            var normalizedEmail = dto.Email.Trim().ToLowerInvariant();
            var cacheKey = $"otp:verify:{normalizedEmail}";
            var savedCode = await cache.GetAsync<string>(cacheKey);

            if (savedCode == null || savedCode != dto.Code.Trim())
                return Results.BadRequest("Invalid or expired verification code.");

            var user = await db.Users.FirstOrDefaultAsync(u => u.Email == normalizedEmail);
            if (user == null)
                return Results.NotFound("User not found.");

            user.IsEmailVerified = true;
            await db.SaveChangesAsync();
            await cache.RemoveAsync(cacheKey);

            var tokenString = GenerateJwtToken(user, jwtKey);
            return Results.Ok(new { token = tokenString });
        });

        group.MapPost("/resend-code", async (
            ResendOtpDto dto,
            AppDbContext db,
            ICacheService cache,
            IEmailService emailService) =>
        {
            var normalizedEmail = dto.Email.Trim().ToLowerInvariant();
            var cooldownKey = $"otp:cooldown:{normalizedEmail}";

            if (await cache.GetAsync<string>(cooldownKey) != null)
                return Results.BadRequest("Please wait 60 seconds before requesting a new code.");

            var user = await db.Users.FirstOrDefaultAsync(u => u.Email == normalizedEmail);
            if (user == null || user.IsEmailVerified)
                return Results.BadRequest("Account not found or already verified.");

            var code = GenerateOtpCode();
            await cache.SetAsync($"otp:verify:{normalizedEmail}", code, TimeSpan.FromMinutes(10));
            await cache.SetAsync(cooldownKey, "1", TimeSpan.FromSeconds(60));
            await emailService.SendOtpAsync(normalizedEmail, "Verify your email", code);

            return Results.Ok(new { message = "Verification code resent." });
        });

        group.MapPost("/login", async (UserLoginDto dto, AppDbContext db) =>
        {
            var normalizedEmail = dto.Email.Trim().ToLowerInvariant();
            var user = await db.Users.FirstOrDefaultAsync(u => u.Email == normalizedEmail);

            if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
                return Results.Unauthorized();

            if (!user.IsEmailVerified)
                return Results.Json(
                    new { message = "Email is not verified.", requiresVerification = true },
                    statusCode: 403);

            var tokenString = GenerateJwtToken(user, jwtKey);
            return Results.Ok(new { token = tokenString });
        });

        group.MapPost("/demo", async (string? date, AppDbContext db, DemoSeeder demoSeeder) =>
        {
            DateTime? targetDate = DateTime.TryParseExact(
                date,
                "yyyy-MM-dd",
                CultureInfo.InvariantCulture,
                DateTimeStyles.None,
                out var parsed)
                ? parsed
                : null;

            var demoUser = await demoSeeder.EnsureDemoAccountAsync(db, targetDate, forceReset: true);
            var token = GenerateJwtToken(demoUser, jwtKey);
            return Results.Ok(new { token });
        });

        group.MapPost("/forgot-password", async (
            ForgotPasswordDto dto,
            AppDbContext db,
            ICacheService cache,
            IEmailService emailService) =>
        {
            var normalizedEmail = dto.Email.Trim().ToLowerInvariant();
            var cooldownKey = $"otp:reset-cooldown:{normalizedEmail}";

            if (await cache.GetAsync<string>(cooldownKey) != null)
                return Results.BadRequest("Please wait 60 seconds before requesting a new code.");

            var user = await db.Users.FirstOrDefaultAsync(u => u.Email == normalizedEmail);
            if (user != null)
            {
                var code = GenerateOtpCode();
                await cache.SetAsync($"otp:reset:{normalizedEmail}", code, TimeSpan.FromMinutes(10));
                await cache.SetAsync(cooldownKey, "1", TimeSpan.FromSeconds(60));
                await emailService.SendOtpAsync(normalizedEmail, "Reset your password", code);
            }

            return Results.Ok(new { message = "If the email exists, a reset code has been sent." });
        });

        group.MapPost("/reset-password", async (
            ResetPasswordDto dto,
            AppDbContext db,
            ICacheService cache) =>
        {
            if (string.IsNullOrWhiteSpace(dto.NewPassword) || dto.NewPassword.Length < 6)
                return Results.BadRequest("Password must be at least 6 characters.");

            var normalizedEmail = dto.Email.Trim().ToLowerInvariant();
            var cacheKey = $"otp:reset:{normalizedEmail}";
            var savedCode = await cache.GetAsync<string>(cacheKey);

            if (savedCode == null || savedCode != dto.Code.Trim())
                return Results.BadRequest("Invalid or expired reset code.");

            var user = await db.Users.FirstOrDefaultAsync(u => u.Email == normalizedEmail);
            if (user == null)
                return Results.NotFound("User not found.");

            var salt = BCrypt.Net.BCrypt.GenerateSalt();
            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword, salt);
            user.IsEmailVerified = true;
            await db.SaveChangesAsync();
            await cache.RemoveAsync(cacheKey);

            return Results.Ok(new { message = "Password has been reset successfully." });
        });
    }

    private static string GenerateOtpCode()
    {
        return RandomNumberGenerator.GetInt32(100000, 1000000).ToString();
    }

    private static string GenerateJwtToken(User user, string jwtKey)
    {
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
        return tokenHandler.WriteToken(token);
    }
}