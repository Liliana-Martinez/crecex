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
}

  actualizarPago(pago: any): void {
  this.administrationService.updatePayment(pago.idPago, {}).subscribe({
    next: (response) => {

      // Actualizar la fila en la tabla
      this.dataManagePayments.data =
        this.dataManagePayments.data.map((item) => {

          if (item.idPago !== pago.idPago) {
            return item;
          }

          return {
            ...item,
            cantidadPagada: response.cantidadPagada,
            extras: response.extras,
            adeudo: response.adeudo,
            recargos: response.recargos,
            estado: response.estado,
            tipoPago: response.tipoPago,
            fechaPagada: response.fechaPagada
          };
        });

      // Mostrar mensaje de éxito
      this.successMessage =
        response.message || 'El pago se restableció correctamente.';

      this.showSuccessModal = true;

    },

    error: (error) => {
      console.error('Error al actualizar el pago:', error);

      this.errorMessage =
        error.error?.message || 'No se pudo restablecer el pago.';

      this.showErrorModal = true;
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