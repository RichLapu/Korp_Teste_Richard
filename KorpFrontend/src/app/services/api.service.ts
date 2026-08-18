import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private stockApiUrl = 'http://localhost:5089/api/produtos';
  private invoiceApiUrl = 'http://localhost:5138/api/notasfiscais';

  constructor(private http: HttpClient) { }

  listarProdutos(): Observable<any> {
    return this.http.get(this.stockApiUrl).pipe(catchError(this.tratarErro));
  }

  cadastrarProduto(produto: any): Observable<any> {
    return this.http.post(this.stockApiUrl, produto).pipe(catchError(this.tratarErro));
  }

  listarNotas(): Observable<any> {
    return this.http.get(this.invoiceApiUrl).pipe(catchError(this.tratarErro));
  }

  criarNotaFiscal(nota: any): Observable<any> {
    // Adicionamos o console.log para ver o que estamos enviando
    console.log('Enviando para API:', JSON.stringify(nota));
    return this.http.post(this.invoiceApiUrl, nota).pipe(
      catchError(this.tratarErro)
    );
  }

  imprimirNotaFiscal(id: number): Observable<any> {
    return this.http.post(`${this.invoiceApiUrl}/${id}/imprimir`, {}).pipe(catchError(this.tratarErro));
  }

  private tratarErro(error: any) {
    console.error('Erro detectado na requisição:', error);
    return throwError(() => error);
  }
}