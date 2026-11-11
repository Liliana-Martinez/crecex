import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Observable } from 'rxjs';

import { SearchBarComponent } from '../../../../shared/componentes/search-bar-client/search-bar.component';
import { AdministrationService } from '../../../../core/services/administration.service';

@Component({
  selector: 'app-manage-payments',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    SearchBarComponent,
    MatTableModule,
    MatTooltipModule
  ],
  templateUrl: './manage-payments.component.html',
  styleUrl: './manage-payments.component.css'
})
export class ManagePaymentsComponent {

  modulo = 'manage-payments';

  dataManagePayments = new MatTableDataSource<any>([]);

  displayedColumns: string[] = [
    'numeroSemana',
    'cantidad',
    'cantidadPagada',
    'fechaEsperada',
    'fechaPagada',
    'acciones'
  ];

  // Modales
  showErrorModal = false;
  showSuccessModal = false;

  errorMessage = '';
  successMessage = '';
  nombreCliente: string = '';
  constructor(
    private administrationService: AdministrationService
  ) {}

  cargarPagos(response: any): void {
    console.log('Respuesta:', response);
    this.dataManagePayments.data = response?.pagos || [];
    this.nombreCliente = response?.cliente?.nombre || '';
    this.dataManagePayments.data = response?.pagos || [];
  }

  eliminarPago(pago: any): void {

  console.log('Pago seleccionado:', pago);
  console.log('ID del pago:', pago.idPago);

  if (!pago.idPago) {
    console.error('El pago no tiene un idPago válido.');
    return;
  }

  this.administrationService.deletePayment(pago.idPago).subscribe({

    next: (response) => {
      console.log('Respuesta del servidor:', response);
    },

    error: (error) => {
      console.error('Error al conectar con el servidor:', error);
    }

  });
}

  // Ejecutar procesos de pagos
  ejecutarProceso(proceso: string): void {

    const procesos: Record<string, () => Observable<any>> = {
      atrasos: () => this.administrationService.ejecutarAtrasos(),
      adelantos: () => this.administrationService.ejecutarAdelantos(),
      falla: () => this.administrationService.ejecutarFalla()
    };

    const ejecutar = procesos[proceso];

    if (!ejecutar) {
      this.errorMessage = 'Proceso no válido.';
      this.showErrorModal = true;
      return;
    }

    ejecutar().subscribe({
      next: (response) => {
        console.log('Respuesta del servidor:', response);

        this.successMessage =
          response.message || 'Proceso ejecutado correctamente.';

        this.showSuccessModal = true;
      },

      error: (error) => {
        console.error('Error al ejecutar el proceso:', error);

        this.errorMessage =
          error.error?.message || 'Error al ejecutar el proceso.';

        this.showErrorModal = true;
      }
    });
  }

  // Cerrar modal de error
  closeErrorModal(): void {
    this.showErrorModal = false;
  }

  // Cerrar modal de éxito
  closeSuccessModal(): void {
    this.showSuccessModal = false;
  }

}