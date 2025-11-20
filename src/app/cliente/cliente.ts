import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-cliente',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule],
  templateUrl: './cliente.html',
  styleUrls: ['./cliente.css']
})
export class ClienteComponent implements OnInit {
  mostrarMenu: boolean = false;
  opcionSeleccionada: string = 'inmuebles';

  inmuebles: any[] = [];
  inmueblesFiltrados: any[] = [];
  categorias: any[] = [];
  categoriaSeleccionada: number | null = null;

  reservacionesCliente: any[] = [];

  reserva: any = {
    idUsuario: 0,
    idInmueble: 0,
    fechaInicio: '',
    fechaFin: '',
    fechaCreacion: new Date(),
    estadoReserva: 'PENDIENTE',
    fechaLimitePago: '',
    totalRenta: 0,
    observaciones: '',
    idTipoPeriodo: 1
  };

  pagos: any[] = [];
  pagoFormVisible: boolean = false;
  pago: any = {
    reserva: { idReserva: 0 },
    usuario: { idUsuario: 0 },
    tipoPago: { idTipoPago: null },
    monto: 0,
    metodoPago: '',
    estadoPago: 'APLICADO',   // 👈 siempre aplicado al registrar
    fechaPago: new Date()
  };
  tiposPago: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarInmuebles();
    this.cargarCategorias();
    const usuario = JSON.parse(localStorage.getItem('USUARIO') || '{}');
    this.reserva.idUsuario = usuario.idUsuario;
    this.pago.usuario.idUsuario = usuario.idUsuario;
    this.cargarReservacionesDelCliente(usuario.idUsuario);
    this.cargarTiposPago();
  }

  seleccionarOpcion(opcion: string): void {
    this.opcionSeleccionada = opcion;
  }

  cargarInmuebles(): void {
    this.http.get<any[]>('http://localhost:8080/inmueble/buscar').subscribe({
      next: (data) => {
        this.inmuebles = data;
        this.inmueblesFiltrados = data;
      },
      error: () => alert('Error al cargar inmuebles')
    });
  }

  cargarCategorias(): void {
    this.http.get<any[]>('http://localhost:8080/categoria/buscar').subscribe({
      next: (data) => this.categorias = data,
      error: () => alert('Error al cargar categorías')
    });
  }

  filtrarInmuebles(): void {
    if (!this.categoriaSeleccionada) {
      this.inmueblesFiltrados = this.inmuebles;
    } else {
      this.inmueblesFiltrados = this.inmuebles.filter(
        i => i.categoria?.idCategoria === this.categoriaSeleccionada
      );
    }
  }

  cargarReservacionesDelCliente(idUsuario: number): void {
    this.http.get<any[]>('http://localhost:8080/reserva/buscar').subscribe({
      next: (data) => {
        this.reservacionesCliente = data.filter(r => r.idUsuario === idUsuario);
      },
      error: () => alert('Error al cargar reservaciones del cliente')
    });
  }

  seleccionarInmueble(id: number): void {
    this.reserva.idInmueble = id;
  }

  calcularTotal(): void {
    if (this.reserva.fechaInicio && this.reserva.fechaFin && this.reserva.idInmueble) {
      const inicio = new Date(this.reserva.fechaInicio);
      const fin = new Date(this.reserva.fechaFin);
      const diffMs = fin.getTime() - inicio.getTime();
      if (diffMs <= 0) {
        this.reserva.totalRenta = 0;
        return;
      }
      const diffDias = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      const inmueble = this.inmuebles.find(i => i.idInmueble === this.reserva.idInmueble);
      if (inmueble) {
        this.reserva.totalRenta = diffDias * inmueble.precioDia;
      }
    }
  }

  guardarReserva(): void {
    this.http.post('http://localhost:8080/reserva/guardar', this.reserva).subscribe({
      next: () => {
        alert('Reserva creada exitosamente');
        const idUsuario = this.reserva.idUsuario;
        this.reserva = {
          idUsuario,
          idInmueble: 0,
          fechaInicio: '',
          fechaFin: '',
          fechaCreacion: new Date(),
          estadoReserva: 'PENDIENTE',
          fechaLimitePago: '',
          totalRenta: 0,
          observaciones: '',
          idTipoPeriodo: 1
        };
        this.cargarReservacionesDelCliente(idUsuario);
      },
      error: () => alert('Error al crear la reserva')
    });
  }

  cancelarReserva(idReserva: number): void {
    if (confirm('¿Estás seguro de que deseas cancelar esta reservación?')) {
      this.http.delete(`http://localhost:8080/reserva/eliminar/${idReserva}`).subscribe({
        next: () => {
          alert('Reservación cancelada');
          this.cargarReservacionesDelCliente(this.reserva.idUsuario);
        },
        error: () => alert('Error al cancelar la reservación')
      });
    }
  }

  cargarTiposPago(): void {
    this.http.get<any[]>('http://localhost:8080/tipo-pago/buscar').subscribe({
      next: (data) => this.tiposPago = data,
      error: () => alert('Error al cargar tipos de pago')
    });
  }

  abrirPago(reserva: any): void {
    this.pagoFormVisible = true;
    this.pago.reserva = { idReserva: reserva.idReserva };
    this.pago.usuario = { idUsuario: this.reserva.idUsuario };
    this.pago.monto = reserva.totalRenta;
    this.pago.metodoPago = '';
    this.pago.estadoPago = 'APLICADO';   // 👈 siempre aplicado
    this.pago.tipoPago = { idTipoPago: null };
  }

  registrarPago(): void {
    this.http.post('http://localhost:8080/pago/guardar', this.pago).subscribe({
      next: () => {
        alert('Pago registrado correctamente');
        this.pagoFormVisible = false;
        this.pago = {
          reserva: { idReserva: 0 },
          usuario: { idUsuario: this.reserva.idUsuario },
          tipoPago: { idTipoPago: null },
          monto: 0,
          metodoPago: '',
          estadoPago: 'APLICADO',   // 👈 siempre aplicado
          fechaPago: new Date()
        };
        this.cargarReservacionesDelCliente(this.reserva.idUsuario);
      },
      error: () => alert('Error al registrar pago')
    });
  }

  logout(): void {
    localStorage.removeItem('USUARIO');
    window.location.href = '/login';
  }
}
