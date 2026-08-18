import { Routes } from '@angular/router';

// Caminhos atualizados apontando para os arquivos renomeados
import { Produtos } from './components/produtos/produtos.component';
import { NotasFiscais } from './components/notas-fiscais/notas-fiscais.component';

export const routes: Routes = [
  { path: 'produtos', component: Produtos },
  { path: 'notas-fiscais', component: NotasFiscais },
  { path: '', redirectTo: '/produtos', pathMatch: 'full' }
];