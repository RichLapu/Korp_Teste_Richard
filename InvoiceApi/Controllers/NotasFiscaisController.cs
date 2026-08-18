using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using InvoiceApi.Data;
using InvoiceApi.Models;

namespace InvoiceApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class NotasFiscaisController : ControllerBase
{
    private readonly InvoiceDbContext _context;
    private readonly HttpClient _httpClient;

    public NotasFiscaisController(InvoiceDbContext context, IHttpClientFactory httpClientFactory)
    {
        _context = context;
        _httpClient = httpClientFactory.CreateClient("StockApiClient");
    }

    // GET: api/notasfiscais
    [HttpGet]
    public async Task<IActionResult> ListarNotas()
    {
        // Uso de LINQ para trazer a nota junto com seus itens[cite: 1]
        var notas = await _context.NotasFiscais
                                  .Include(n => n.Itens)
                                  .ToListAsync();
        return Ok(notas);
    }

    // POST: api/notasfiscais
    [HttpPost]
    public async Task<IActionResult> CriarNotaFiscal([FromBody] NotaFiscal request)
    {
        if (request.Itens == null || !request.Itens.Any())
        {
            return BadRequest(new { Mensagem = "A nota fiscal deve conter ao menos um produto." });
        }

        // Garante o status inicial exigido[cite: 1]
        request.Status = "Aberta"; 
        
        _context.NotasFiscais.Add(request);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(ListarNotas), new { id = request.Id }, request);
    }

    // POST: api/notasfiscais/5/imprimir
    [HttpPost("{id}/imprimir")]
    public async Task<IActionResult> ImprimirNotaFiscal(int id)
    {
        // Uso de LINQ para buscar a nota específica[cite: 1]
        var nota = await _context.NotasFiscais
                                 .Include(n => n.Itens)
                                 .FirstOrDefaultAsync(n => n.Id == id);

        if (nota == null)
            return NotFound(new { Mensagem = "Nota fiscal não encontrada." });

        if (nota.Status != "Aberta")
            return BadRequest(new { Mensagem = "Apenas notas com status 'Aberta' podem ser impressas." }); // Regra do escopo[cite: 1]

        // Comunicação com o Serviço de Estoque
        foreach (var item in nota.Itens)
        {
            var payload = new { ProdutoId = item.ProdutoId, Quantidade = item.Quantidade };
            
            try 
            {
                
                var response = await _httpClient.PutAsJsonAsync($"http://localhost:5089/api/produtos/{item.ProdutoId}/baixar-estoque", payload);

                if (!response.IsSuccessStatusCode)
                {
                    return StatusCode(503, new { 
                        Mensagem = "Falha ao comunicar com o Serviço de Estoque. A impressão foi abortada e o saldo não foi alterado." 
                    });
                }
            }
            catch (HttpRequestException)
            {
                // Captura exatamente o cenário de queda do microsserviço
                return StatusCode(503, new { 
                    Mensagem = "O Serviço de Estoque está indisponível. A impressão foi abortada. O saldo dos produtos não foi alterado." 
                });
            }
        }

        // Atualiza o status após finalização com sucesso[cite: 1]
        nota.Status = "Fechada";
        await _context.SaveChangesAsync();

        return Ok(new { Mensagem = "Nota fiscal impressa e fechada com sucesso!" });
    }
}