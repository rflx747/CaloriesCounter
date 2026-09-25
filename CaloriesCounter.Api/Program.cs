using Microsoft.EntityFrameworkCore;
using CaloriesCounter.Api;
using CaloriesCounter.Api.Models;
using CaloriesCounter.Api.DTOs; 
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.OpenApi.Models;


var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(opt => 
    opt.UseSqlite("Data Source=calories.db"));

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Enter your JWT token"
    });
    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme { Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" } },
            new string[] {}
        }
    });
});

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = false,
            ValidateAudience = false,
            ValidateLifetime = true, 
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!))
        };
    });
builder.Services.AddAuthorization();
var app = builder.Build();
app.UseAuthentication(); 
app.UseAuthorization();
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "Calories Tracker API v1");
    c.RoutePrefix = string.Empty; 
});

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
}

app.MapGet("/api/products", async (AppDbContext db) =>
{
    return await db.Products.ToListAsync();
});

app.MapPost("/api/products", async (Product product, AppDbContext db) =>
{
    db.Products.Add(product);
    await db.SaveChangesAsync();
    return Results.Created($"/api/products/{product.Id}", product);
});

app.MapPost("/api/products/seed", async (AppDbContext db) =>
{
    if (await db.Products.AnyAsync())
    {
        return Results.Ok(new { message = "Database already has products." });
    }

    db.Products.AddRange(
        new Product { Name = "Chicken Breast", Calories = 165, Protein = 31, Fat = 3.6, Carbs = 0 },
        new Product { Name = "Cottage Cheese 5%", Calories = 121, Protein = 17, Fat = 5, Carbs = 3 },
        new Product { Name = "Eggs (2 whole)", Calories = 143, Protein = 12.6, Fat = 9.5, Carbs = 0.7 },
        new Product { Name = "Oatmeal", Calories = 389, Protein = 16.9, Fat = 6.9, Carbs = 66.3 }
    );

    await db.SaveChangesAsync();
    return Results.Ok(new { message = "Seed products added successfully!" });
}).RequireAuthorization();

app.MapPost("/api/auth/register", async (UserRegisterDto dto, AppDbContext db) =>
{
    if (await db.Users.AnyAsync(u => u.Email == dto.Email))
    {
        return Results.BadRequest(new { message = "User with this email already exists." });
    }

    string passwordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password);

    var user = new User
    {
        Email = dto.Email,
        PasswordHash = passwordHash,
        DailyCaloriesGoal = 2000, 
        DailyProteinGoal = 150,
        DailyFatGoal = 70,
        DailyCarbsGoal = 250
    };

    db.Users.Add(user);
    await db.SaveChangesAsync();

    return Results.Ok(new { message = "User registered successfully!", userId = user.Id });
});

app.MapPost("/api/auth/login", async (UserLoginDto dto, AppDbContext db, IConfiguration config) =>
{
    var user = await db.Users.FirstOrDefaultAsync(u => u.Email == dto.Email);
    
    if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
    {
        return Results.BadRequest(new { message = "Invalid email or password." });
    }

    var claims = new[]
    {
        new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
        new Claim(ClaimTypes.Email, user.Email)
    };

    var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(config["Jwt:Key"]!));
    var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

    var token = new JwtSecurityToken(
        claims: claims,
        expires: DateTime.UtcNow.AddDays(1),
        signingCredentials: creds
    );
    var jwt = new JwtSecurityTokenHandler().WriteToken(token);

    return Results.Ok(new { token = jwt });
});

app.MapPost("/api/meals", async (MealLogCreateDto dto, ClaimsPrincipal user, AppDbContext db) =>
{
    var userIdStr = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
    if (!int.TryParse(userIdStr, out int userId)) return Results.Unauthorized();

    var product = await db.Products.FindAsync(dto.ProductId);
    if (product == null) return Results.NotFound();

    var mealLog = new MealLog
    {
        UserId = userId,
        ProductId = dto.ProductId,
        Grams = dto.Grams,
        ConsumedAt = DateTime.UtcNow.Date
    };

    db.MealLogs.Add(mealLog);
    await db.SaveChangesAsync();

    return Results.Ok(mealLog.Id);
}).RequireAuthorization();

app.MapGet("/api/meals", async (DateTime? date, ClaimsPrincipal principal, AppDbContext db) =>
{
    var userIdStr = principal.FindFirst(ClaimTypes.NameIdentifier)?.Value;
    if (!int.TryParse(userIdStr, out int userId)) return Results.Unauthorized();

    var user = await db.Users.FindAsync(userId);
    if (user == null) return Results.NotFound();

    var targetDate = date?.Date ?? DateTime.UtcNow.Date;

    var logs = await db.MealLogs
        .Include(m => m.Product)
        .Where(m => m.UserId == userId && m.ConsumedAt == targetDate)
        .ToListAsync();

    var totalCalories = logs.Sum(m => m.Product!.Calories * m.Grams / 100.0);
    var totalProtein = logs.Sum(m => m.Product!.Protein * m.Grams / 100.0);
    var totalFat = logs.Sum(m => m.Product!.Fat * m.Grams / 100.0);
    var totalCarbs = logs.Sum(m => m.Product!.Carbs * m.Grams / 100.0);

    var summary = new
    {
        Date = targetDate,
        Consumed = new
        {
            Calories = totalCalories,
            Protein = totalProtein,
            Fat = totalFat,
            Carbs = totalCarbs
        },
        Remaining = new
        {
            Calories = user.DailyCaloriesGoal - totalCalories,
            Protein = user.DailyProteinGoal - totalProtein,
            Fat = user.DailyFatGoal - totalFat,
            Carbs = user.DailyCarbsGoal - totalCarbs
        },
        Meals = logs.Select(m => new
        {
            m.Id,
            ProductName = m.Product!.Name,
            m.Grams,
            Calories = m.Product!.Calories * m.Grams / 100.0
        })
    };

    return Results.Ok(summary);
}).RequireAuthorization();

app.MapDelete("/api/meals/{id}", async (int id, ClaimsPrincipal principal, AppDbContext db) =>
{
    var userIdStr = principal.FindFirst(ClaimTypes.NameIdentifier)?.Value;
    if (!int.TryParse(userIdStr, out int userId)) return Results.Unauthorized();

    var mealLog = await db.MealLogs.FindAsync(id);
    if (mealLog == null) return Results.NotFound();
    
    if (mealLog.UserId != userId) return Results.Forbid();

    db.MealLogs.Remove(mealLog);
    await db.SaveChangesAsync();

    return Results.Ok();
}).RequireAuthorization();

app.Run();