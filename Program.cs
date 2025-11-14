using BookManagementApi.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();

// Configuração do Entity Framework
builder.Services.AddDbContext<BookContext>(options =>
{
    var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
    
    // Usar PostgreSQL como padrão, mas permitir MySQL também
    if (connectionString?.Contains("mysql", StringComparison.OrdinalIgnoreCase) == true)
    {
        // Configuração MySQL seria assim:
        // options.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString));
        throw new InvalidOperationException("Configuração MySQL não implementada neste exemplo. Use PostgreSQL.");
    }
    else
    {
        options.UseNpgsql(connectionString);
    }
});

// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

// Configurar CORS para desenvolvimento
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// Usar CORS
app.UseCors("AllowAll");

// Servir arquivos estáticos
app.UseDefaultFiles();
app.UseStaticFiles();

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

// Rota de fallback para SPA (opcional)
app.MapFallbackToFile("index.html");

// Garantir que o banco de dados seja criado
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<BookContext>();
    context.Database.EnsureCreated();
}

app.Run();
