FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY ["CaloriesCounter.Api/CaloriesCounter.Api.csproj", "CaloriesCounter.Api/"]
RUN dotnet restore "CaloriesCounter.Api/CaloriesCounter.Api.csproj"

COPY . .
WORKDIR "/src/CaloriesCounter.Api"
RUN dotnet publish "CaloriesCounter.Api.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app/publish .

EXPOSE 8080
ENTRYPOINT ["sh", "-c", "ASPNETCORE_URLS=http://+:${PORT:-8080} dotnet CaloriesCounter.Api.dll"]