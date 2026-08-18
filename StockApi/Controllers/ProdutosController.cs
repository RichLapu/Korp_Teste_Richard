using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StockApi.Data;
using StockApi.Models;

namespace StockApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProdutosController : ControllerBase
{
    private readonly StockDbContext _context;

    public ProdutosController(StockDbContext context)
    {
        _context = context;
    }

    // GET: api/produtos
    [HttpGet]
    public async Task<IActionResult> ListarProdutos()
    {
        // O uso do LINQ aqui (através do EF Core) simplifica a busca no banco
        var produtos = await _context.Produtos.ToListAsync();
        return Ok(produtos);
    }

    // POST: api/produtos
    [HttpPost]
    public async Task<IActionResult> CadastrarProduto([FromBody] Produto produto)
    {
        // Validação dos campos obrigatórios exigidos no escopo[cite: 1]
        if (string.IsNullOrWhiteSpace(produto.Codigo) || string.IsNullOrWhiteSpace(produto.Descricao))
        {
            return BadRequest(new { Mensagem = "Os campos Código e Descrição são obrigatórios." });
        }

        // Caso o saldo não seja enviado, forçamos para 0 como segurança
        if (produto.Saldo < 0)
        {
             return BadRequest(new { Mensagem = "O saldo inicial não pode ser negativo." });
        }

        _context.Produtos.Add(produto);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(ListarProdutos), new { id = produto.Id }, produto);
    }

    // PUT: api/produtos/5/baixar-estoque
    [HttpPut("{id}/baixar-estoque")]
    public async Task<IActionResult> BaixarEstoque(int id, [FromBody] BaixaEstoqueRequest request)
    {
        if (id != request.ProdutoId)
            return BadRequest(new { Mensagem = "IDs divergentes." });

        var produto = await _context.Produtos.FindAsync(id);
        
        if (produto == null)
            return NotFound(new { Mensagem = "Produto não encontrado." });

        // Validação para impedir que o saldo fique negativo
        if (produto.Saldo < request.Quantidade)
            return BadRequest(new { Mensagem = "Saldo insuficiente para o produto solicitado." });

        // Atualiza o saldo conforme exigido no escopo
        produto.Saldo -= request.Quantidade;
        
        await _context.SaveChangesAsync();

        return Ok(new { Mensagem = "Estoque atualizado com sucesso.", NovoSaldo = produto.Saldo });
    }

}