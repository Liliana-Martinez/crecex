import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import jsPDF from 'jspdf';
import { PrintButtonComponent } from '../../shared/componentes/print-button/print-button.component';
import { SearchBarComponent } from '../../shared/componentes/search-bar-client/search-bar.component';
import { ClienteCollector } from '../../models/ClienteCollector';
export interface Collector {
  name: string;
  address: string;
  phone: string;
  guarantorp: string;
  guarantors: string;
}

@Component({
  selector: 'app-collectors',
  imports: [
    SearchBarComponent,
    PrintButtonComponent,
    MatTableModule,
    CommonModule
  ],
  templateUrl: './collectors.component.html',
  styleUrl: './collectors.component.css'
})
export class CollectorsComponent {
  modulo: string = 'collectors';
  dataCollector = new MatTableDataSource<Collector>();
  collectorCol: string[] = ['name','address','phone','guarantorp','guarantors'];
  clienteParaImprimir!: ClienteCollector;
  showErrorModal = false;
  errorMessage = '';
  asignarDatos(respuesta: ClienteCollector): void {
    console.log('Asignar datos:', respuesta);
    const avalPrincipal = respuesta.avales?.[0];
    const avalSecundario = respuesta.avales?.[1];
    const collector: Collector = {
      name: `${respuesta.cliente.nombre} ${respuesta.cliente.apellidoPaterno} ${respuesta.cliente.apellidoMaterno}`,
      address: respuesta.cliente.domicilio,
      phone: respuesta.cliente.telefono,
      guarantorp: avalPrincipal? `${avalPrincipal.nombre} ${avalPrincipal.apellidoPaterno} ${avalPrincipal.apellidoMaterno}`: '',
      guarantors: avalSecundario? `${avalSecundario.nombre} ${avalSecundario.apellidoPaterno} ${avalSecundario.apellidoMaterno}`: ''
    };
    this.clienteParaImprimir = respuesta;
    this.dataCollector.data = [collector];
  }
  closeErrorModal(): void {
    this.showErrorModal = false;
  }
  
imprimirCliente(): void {
  if (!this.clienteParaImprimir) {
    this.errorMessage = 'Debes seleccionar un cliente para poder imprimir.';
    this.showErrorModal = true;
    return;
  }
  if (!this.clienteParaImprimir.credito) {
    this.errorMessage = 'El cliente no tiene crédito.';
    this.showErrorModal = true;
    return;
  }
  const c = this.clienteParaImprimir;
  const doc = new jsPDF();
  const fecha = new Date().toLocaleDateString();
  const cliente = c.cliente;
  const generarPDF = (incluirLogo: boolean): void => {
    try {
      // Encabezado del PDF
      if (incluirLogo) {
        doc.addImage(logo, 'JPEG', 10, 10, 20, 20);
      }
      doc.setFontSize(16);
      doc.text('Recopiladores', 105, 15, { align: 'center' });
      doc.setFontSize(10);
      doc.text(`Fecha: ${fecha}`, 200, 10, { align: 'right' });
      const zonaInfo =`Zona: ${cliente.codigoZona}        Promotor: ${cliente.promotor}`;
      doc.text(zonaInfo, 105, 22, { align: 'center' });
      let y = 35;
      const lh = 6;
      const seccion = (titulo: string) => {
        doc.setFillColor(220, 220, 220);
        doc.rect(10, y, 190, 8, 'F');
        doc.setTextColor(0);
        doc.setFontSize(12);
        doc.text(titulo, 12, y + 6);
        y += 10;
        doc.setDrawColor(180);
        doc.line(10, y - 2, 200, y - 2);
        y += 2;
      };
      // Datos del cliente
      seccion('Datos del Cliente');
      const filasCliente = [
        [
          `Nombre: ${cliente.nombre} ${cliente.apellidoPaterno} ${cliente.apellidoMaterno}`,
          `Domicilio: ${cliente.domicilio}`,
          `Ciudad: ${cliente.ciudad}`
        ],
        [
          `Colonia: ${cliente.colonia}`,
          `Teléfono: ${cliente.telefono}`,
          `Clasificación: ${cliente.clasificacion}`
        ],
        [
          `Edad: ${cliente.edad}`,
          `Tipo Cliente: ${cliente.tipoCliente}`,
          `Puntos: ${cliente.puntos}`
        ],
        [
          `Trabajo: ${cliente.trabajo}`,
          `Domicilio Trabajo: ${cliente.domicilioTrabajo}`,
          `Teléfono Trabajo: ${cliente.telefonoTrabajo}`
        ],
        [
          `Referencia: ${cliente.nombreReferencia}`,
          `Domicilio Ref.: ${cliente.domicilioReferencia}`,
          `Teléfono Ref.: ${cliente.telefonoReferencia}`
        ]
      ];

      filasCliente.forEach(fila => {
        doc.setFontSize(10);
        doc.text(fila[0], 12, y);
        doc.text(fila[1], 90, y);
        doc.text(fila[2], 150, y);
        y += lh;
      });

      y += 4;

      // Garantías del cliente
      seccion('Garantías del Cliente');

      if (c.garantiasCliente.length > 0) {
        c.garantiasCliente.forEach(g => {
          doc.setFontSize(10);
          doc.text(`• ${g.descripcion}`, 15, y);
          y += lh;
        });
      } else {
        doc.text('No disponible', 15, y);
        y += lh;
      }

      y += 4;

      // Avales
      seccion('Avales');

      const avales = c.avales;
      const columnaX = [15, 105];
      let yAvales = y;

      if (avales.length === 1) {
        const aval = avales[0];

        doc.setFontSize(11);
        doc.text(
          `Aval 1: ${aval.nombre} ${aval.apellidoPaterno} ${aval.apellidoMaterno}`,
          15,
          yAvales
        );

        yAvales += lh;

        const datosAval = [
          `Domicilio: ${aval.domicilio}`,
          `Teléfono: ${aval.telefono}`,
          `Edad: ${aval.edad}`,
          `Trabajo: ${aval.trabajo}`,
          `Domicilio Trabajo: ${aval.domicilioTrabajo}`,
          `Tel. Trabajo: ${aval.telefonoTrabajo}`
        ];

        datosAval.forEach(line => {
          doc.setFontSize(10);
          doc.text(line, 20, yAvales);
          yAvales += lh;
        });

        doc.setFontSize(12);
        doc.setFillColor(220, 220, 220);
        doc.rect(10, yAvales, 190, 8, 'F');
        doc.setTextColor(0);
        doc.text('Garantías del Aval:', 12, yAvales + 6);

        yAvales += 10;

        doc.setDrawColor(180);
        doc.line(10, yAvales - 2, 200, yAvales - 2);

        yAvales += 2;

        const garantiasAval = c.garantiasAval.filter(
          g => g.idAval === aval.idAval
        );

        if (garantiasAval.length > 0) {
          garantiasAval.forEach(g => {
            doc.text(`• ${g.descripcion}`, 25, yAvales);
            yAvales += lh;
          });
        } else {
          doc.text('No disponible', 25, yAvales);
          yAvales += lh;
        }

        y = yAvales + 4;

      } else {
        let maxY = yAvales;

        for (let i = 0; i < Math.min(2, avales.length); i++) {
          const aval = avales[i];
          const x = columnaX[i];
          let yCol = yAvales;

          doc.setFontSize(11);
          doc.text(
            `Aval ${i + 1}: ${aval.nombre} ${aval.apellidoPaterno} ${aval.apellidoMaterno}`,
            x,
            yCol
          );

          yCol += lh;

          const datosAval = [
            `Domicilio: ${aval.domicilio}`,
            `Teléfono: ${aval.telefono}`,
            `Edad: ${aval.edad}`,
            `Trabajo: ${aval.trabajo}`,
            `Domicilio Trabajo: ${aval.domicilioTrabajo}`,
            `Tel. Trabajo: ${aval.telefonoTrabajo}`
          ];

          datosAval.forEach(line => {
            doc.setFontSize(10);
            doc.text(line, x + 5, yCol);
            yCol += lh;
          });

          doc.setFontSize(12);
          doc.setFillColor(220, 220, 220);
          doc.rect(x, yCol, 90, 8, 'F');
          doc.setTextColor(0);
          doc.text('Garantías del Aval:', x + 5, yCol + 6);

          yCol += 10;

          doc.setDrawColor(180);
          doc.line(x, yCol - 2, x + 90, yCol - 2);

          yCol += 2;

          const garantiasAval = c.garantiasAval.filter(
            g => g.idAval === aval.idAval
          );

          if (garantiasAval.length > 0) {
            garantiasAval.forEach(g => {
              doc.text(`• ${g.descripcion}`, x + 10, yCol);
              yCol += lh;
            });
          } else {
            doc.text('No disponible', x + 10, yCol);
            yCol += lh;
          }

          maxY = Math.max(maxY, yCol);
        }

        y = maxY + 4;
      }

      // Control de cumplimiento de pago
      seccion('Control de Cumplimiento de Pago');

      const credito = c.credito;
      const pagos = c.pagos;

      doc.setFontSize(11);
      doc.text(`Monto: $${credito.monto}`, 15, y);
      doc.text(`Abono semanal: $${credito.abonoSemanal}`, 80, y);

      y += lh + 2;

      const columnasPorFila = 6;
      const anchoColumna = 180 / columnasPorFila;
      const altoCasilla = lh + 3;
      const totalPagos = pagos.length;
      const filasNecesarias = Math.ceil(totalPagos / columnasPorFila);

      for (let fila = 0; fila < filasNecesarias; fila++) {
        const inicio = fila * columnasPorFila;
        const fin = Math.min(inicio + columnasPorFila, totalPagos);
        const pagosFila = pagos.slice(inicio, fin);

        pagosFila.forEach((pago, index) => {
          const x = 15 + index * anchoColumna;
          const fechaPago = new Date(pago.fechaEsperada).toLocaleDateString();

          doc.setFontSize(9);
          doc.text(fechaPago, x + 2, y);
        });

        y += lh;

        pagosFila.forEach((_, index) => {
          const x = 15 + index * anchoColumna;
          const yRect = y - 4;

          doc.setDrawColor(100);
          doc.rect(x, yRect, anchoColumna - 2, altoCasilla);

          const xCentro = x + (anchoColumna - 2) / 2;

          doc.line(
            xCentro,
            yRect,
            xCentro,
            yRect + altoCasilla
          );
        });

        y += altoCasilla + 3;
      }

      // Guardar PDF
      doc.save(`${cliente.nombre}.pdf`);

      console.log('PDF generado correctamente');

    } catch (error) {
      console.error('Error al generar el PDF:', error);
      this.errorMessage = 'Ocurrió un error al generar el PDF.';
      this.showErrorModal = true;
    }
  };

  // Carga del logotipo
  const logo = new Image();

  logo.onload = () => {
    generarPDF(true);
  };

  logo.onerror = () => {
    console.warn('No se pudo cargar el logo. Se generará el PDF sin él.');
    generarPDF(false);
  };

  logo.src = '/logo2.jpeg';
}

}