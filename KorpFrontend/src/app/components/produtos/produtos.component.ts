import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-produtos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './produtos.component.html',
  styleUrl: './produtos.component.css'
})
export class Produtos implements OnInit {
  produtos: any[] = [];
  novoProduto = { codigo: '', descricao: '', saldo: 0 };
  mensagemErro = '';
  mensagemSucesso = ''; // <-- Nova variável para a mensagem verde
  salvando = false;     // <-- Nova variável para bloquear o botão

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carregarProdutos();
  }

  carregarProdutos(): void {
    this.apiService.listarProdutos().subscribe({
      next: (dados) => {
        this.produtos = dados;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.mensagemErro = 'Erro ao carregar os produtos do estoque.';
        console.error(err);
        this.cdr.detectChanges();
      }
    });
  }

  salvarProduto(): void {
    this.salvando = true; // Bloqueia o botão imediatamente
    this.mensagemErro = '';
    this.mensagemSucesso = '';
    this.cdr.detectChanges(); // Atualiza a tela para mostrar que o botão bloqueou

    this.apiService.cadastrarProduto(this.novoProduto).subscribe({
      next: () => {
        this.mensagemSucesso = '✅ Produto cadastrado com sucesso!';
        this.novoProduto = { codigo: '', descricao: '', saldo: 0 }; // Limpa o formulário
        this.salvando = false; // Desbloqueia o botão
        this.carregarProdutos(); // Recarrega a tabela

        // Faz a mensagem de sucesso sumir após 3 segundos
        setTimeout(() => {
          this.mensagemSucesso = '';
          this.cdr.detectChanges();
        }, 3000);
      },
      error: (err) => {
        this.mensagemErro = '❌ Erro ao cadastrar o produto.';
        console.error(err);
        this.salvando = false; // Desbloqueia o botão mesmo em caso de erro
        this.cdr.detectChanges();
      }
    });
  }
}