using System.ComponentModel.DataAnnotations;

namespace InvoiceApi.Models;

public class NotaFiscal
{
    [Key]
    public int Id { get; set; }
    public int NumeroSequencial { get; set; }
    public string Status { get; set; } = "Aberta"; // Status inicial exigido pelo escopo

    // Relacionamento para o Entity Framework
    public List<ItemNotaFiscal> Itens { get; set; } = new();
}