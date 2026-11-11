
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { SearchBarComponent } from '../../../../shared/componentes/search-bar-client/search-bar.component';
import { SaveButtonComponent } from '../../../../shared/componentes/save-button/save-button.component';
import { FormsModule } from '@angular/forms';
import { AdministrationService } from '../../../../core/services/administration.service';

@Component({
  selector: 'app-manage-credits',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    SearchBarComponent,
    SaveButtonComponent,
    FormsModule
  ],
  templateUrl: './manage-credits.component.html',
  styleUrl: './manage-credits.component.css'
})
export class ManageCreditsComponent {

  modulo = 'manage-credits';

  dataManageCredits: any[] = [];

  collectorCol = [
    'nombre',
    'monto',
    'abonoSemanal',
    'semanas',
    'fechaEntrega'
  ];

  // Modales
  showSuccessModal = false;
  successMessage = '';

  showErrorModal = false;
  errorMessage = '';

  constructor(
    private administrationService: AdministrationService
  ) {}

  // Recibir crédito seleccionado
  cargarCredito(response: any): void {

    console.log('Respuesta recibida:', response);

    this.dataManageCredits = [{
      idCredito: response.credito?.idCredito,
      nombre: response.cliente?.nombre,
      monto: response.credito?.monto,
      abonoSemanal: response.credito?.abonoSemanal,
      semanas: response.credito?.semanas,
      fechaEntrega: response.credito?.fechaEntrega,
      referencia: response.credito?.referencia
    }];

    console.log('Datos para la tabla:', this.dataManageCredits);
  }

  // Limpiar crédito seleccionado
  limpiarCredito(): void {
    this.dataManageCredits = [];
  }

  // Cerrar modal de éxito
  closeSuccessModal(): void {
    this.showSuccessModal = false;
  }

  // Cerrar modal de error
  closeErrorModal(): void {
    this.showErrorModal = false;
  }

  // Cancelar crédito
  cancelCredit(): void {

    if (!this.dataManageCredits.length) {
      this.errorMessage = 'Debes seleccionar un crédito.';
      this.showErrorModal = true;
      return;
    }

    const idCredito = this.dataManageCredits[0].idCredito;

    this.administrationService.cancelCredit(idCredito).subscribe({

      next: (response: any) => {

        console.log('Crédito cancelado:', response);

        this.limpiarCredito();

        this.successMessage =
          response?.message || 'El crédito se canceló correctamente.';

        this.showSuccessModal = true;
      },

      error: (error: any) => {

        console.error('Error al cancelar crédito:', error);

        this.errorMessage =
          error.error?.message ||
          'No fue posible cancelar el crédito.';

        this.showErrorModal = true;
      }

    });
  }

  // Guardar cambios del crédito
  guardarCambios(): void {

    if (!this.dataManageCredits.length) {
      this.errorMessage = 'Debes seleccionar un crédito.';
      this.showErrorModal = true;
      return;
    }

    const credito = this.dataManageCredits[0];

    const body = {
      idCredito: credito.idCredito,
      monto: Number(credito.monto),
      semanas: Number(credito.semanas)
    };

    this.administrationService.updateCredit(body).subscribe({

      next: (response: any) => {

        console.log('Crédito actualizado:', response);

        this.limpiarCredito();

        this.successMessage =
          response?.message || 'El crédito se actualizó correctamente.';

        this.showSuccessModal = true;
      },

      error: (error: any) => {

        console.error('Error al actualizar crédito:', error);

        this.errorMessage =
          error.error?.message ||
          'No fue posible actualizar el crédito.';

        this.showErrorModal = true;
      }

    });
  }

}
