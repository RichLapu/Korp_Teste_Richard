using Microsoft.EntityFrameworkCore;
using StockApi.Models;

namespace StockApi.Data;

public class StockDbContext : DbContext
{
    public StockDbContext(DbContextOptions<StockDbContext> options) : base(options) { }

    public DbSet<Produto> Produtos { get; set; }
}