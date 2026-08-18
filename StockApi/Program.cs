using Microsoft.EntityFrameworkCore;
using StockApi.Data;
using StockApi.Models;

var builder = WebApplication.CreateBuilder(args);

// 1. Configuração do CORS para o Angular (Porta 4200)
builder.Services.AddCors(options =>
{
    options.AddPolicy("PermitirFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// 2. Configuração do Banco de Dados MySQL (AWS RDS)
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<StockDbContext>(options =>
    options.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString)));

builder.Services.AddControllers();
builder.Services.AddOpenApi();

var app = builder.Build();

// 3. Ativação do CORS antes das rotas
app.UseCors("PermitirFrontend");

app.MapOpenApi();
app.MapControllers();

app.Run();