import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-notas-fiscais',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './notas-fiscais.component.html',
  styleUrl: './notas-fiscais.component.css'
})
export class NotasFiscais implements OnInit {
  notas: any[] = [];
  produtos: any[] = [];
  
  // Dados para nova nota
  numeroSequencial: number = 1000;
  produtoIdSelecionado: number | null = null;
  quantidadeSelecionada: number = 1;
  
  // Variáveis de feedback e controle de botões
  mensagemErro = '';
  mensagemSucesso = ''; // Substituímos a variável antiga 'mensagem'
  
  carregando: boolean = true;
  salvandoNota: boolean = false; // Bloqueia o botão de criar
  imprimindoNotaId: number | null = null; // Bloqueia o botão de imprimir da linha específica

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef 
  ) {}

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados(): void {
    this.carregando = true;

    // 1. Busca as notas fiscais
    this.apiService.listarNotas().subscribe({
      next: (dados: any[]) => {
        // Ordena as notas de forma decrescente (mais recentes no topo baseadas no ID)
        this.notas = dados.sort((a, b) => b.id - a.id);

        // Calcula o próximo número sequencial
        if (this.notas && this.notas.length > 0) {
          const maiorNumero = Math.max(...this.notas.map(n => n.numeroSequencial || n.numero || 0));
          this.numeroSequencial = maiorNumero + 1;
        } else {
          this.numeroSequencial = 1000; // Começa no 1000 se o banco estiver vazio
        }

        this.cdr.detectChanges(); // Atualiza a tela imediatamente
      },
      error: (err) => console.error('Erro ao buscar notas', err)
    });

    // 2. Busca os produtos
    this.apiService.listarProdutos().subscribe({
      next: (dados) => {
        this.produtos = dados;
        this.carregando = false; // Desliga a mensagem de "Carregando..."
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erro ao buscar produtos', err);
        this.carregando = false;
        this.cdr.detectChanges(); 
      }
    });
  }

  criarNota(): void {
    // 1. Encontra o produto completo na lista usando o ID selecionado
    const produtoSelecionado = this.produtos.find(p => p.id === Number(this.produtoIdSelecionado));

    // 2. Validação: Verifica se o produto foi selecionado
    if (!produtoSelecionado) {
      this.mensagemErro = 'Por favor, selecione um produto válido.';
      this.mensagemSucesso = '';
      return; // Interrompe a execução
    }

    // 3. Validação: Verifica se a quantidade desejada é maior que o saldo em estoque
    if (this.quantidadeSelecionada > produtoSelecionado.saldo) {
      this.mensagemErro = `Estoque insuficiente! Você tem apenas ${produtoSelecionado.saldo} unidade(s) de ${produtoSelecionado.descricao}.`;
      this.mensagemSucesso = '';
      return; // Interrompe a execução para não salvar no banco
    }

    // Bloqueia o botão e limpa avisos antigos
    this.salvandoNota = true; 
    this.mensagemErro = '';
    this.mensagemSucesso = '';
    this.cdr.detectChanges();

    // Se passar pelas validações, monta a nota e envia para a API
    const novaNota = {
      numeroSequencial: Number(this.numeroSequencial),
      itens: [
        {
          produtoId: Number(this.produtoIdSelecionado),
          quantidade: Number(this.quantidadeSelecionada)
        }
      ]
    };

    this.apiService.criarNotaFiscal(novaNota).subscribe({
      next: () => {
        this.mensagemSucesso = '✅ Nota fiscal criada com sucesso!';
        this.salvandoNota = false; // Desbloqueia o botão
        this.produtoIdSelecionado = null; // Limpa o select de produto
        this.quantidadeSelecionada = 1; // Reseta a quantidade
        
        this.carregarDados(); // Recarrega os dados para atualizar a tabela

        // Faz o aviso verde sumir após 3 segundos
        setTimeout(() => {
          this.mensagemSucesso = '';
          this.cdr.detectChanges();
        }, 3000);
      },
      error: (err) => {
        this.mensagemErro = '❌ Erro ao criar nota fiscal. Verifique se o número já existe.';
        this.salvandoNota = false; // Desbloqueia o botão em caso de erro
        this.cdr.detectChanges();
        console.error('Detalhe do Erro:', err);
      }
    });
  }

  imprimirNota(id: number): void {
    // Bloqueia apenas o botão desta nota específica
    this.imprimindoNotaId = id; 
    this.mensagemErro = '';
    this.mensagemSucesso = '';
    this.cdr.detectChanges();

    this.apiService.imprimirNotaFiscal(id).subscribe({
      next: (res: any) => {
        this.mensagemSucesso = res.mensagem || '🖨️ Nota fiscal impressa e estoque baixado com sucesso!';
        this.imprimindoNotaId = null; // Desbloqueia o botão
        this.carregarDados();

        // Faz o aviso verde sumir após 3 segundos
        setTimeout(() => {
          this.mensagemSucesso = '';
          this.cdr.detectChanges();
        }, 3000);
      },
      error: (err) => {
        // Exibe a mensagem amigável de tratamento de falha vinda do backend
        this.mensagemErro = err.error?.mensagem || '❌ O Serviço de Estoque está indisponível. Impressão abortada.';
        this.imprimindoNotaId = null; // Desbloqueia o botão
        this.cdr.detectChanges();
        console.error(err);
      }
    });
  }
}