import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-empleado',
  standalone: true,
  imports: [CommonModule, HttpClientModule, RouterModule, FormsModule],
  templateUrl: './empleado.html',
  styleUrls: ['./empleado.css']
})
export class EmpleadoComponent implements OnInit {
  reservas: any[] = [];
  usuarios: any[] = [];
  inmuebles: any[] = [];
  pagos: any[] = [];
  reservasPagadas: any[] = [];

  nuevaReserva: any = {
    fechaInicio: '',
    fechaFin: '',
    fechaCreacion: new Date(),
    estadoReserva: '',
    fechaLimitePago: '',
    totalRenta: 0,
    observaciones: '',
    idUsuario: 1,
    idInmueble: 1,
    idTipoPeriodo: 1
  };

  reservaEditando: any = null;
  mostrarMenu: boolean = false;
  opcionSeleccionada: string = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarReservas();
    this.cargarUsuarios();
    this.cargarInmuebles();
    this.cargarPagos();
  }

  seleccionarOpcion(opcion: string): void {
    this.opcionSeleccionada = opcion;
    this.reservaEditando = null;
  }

  cargarReservas(): void {
    this.http.get<any[]>('http://localhost:8080/reserva/buscar').subscribe({
      next: (data) => this.reservas = data,
      error: () => alert('Error al cargar reservas')
    });
  }

  cargarUsuarios(): void {
    this.http.get<any[]>('http://localhost:8080/usuario/buscar').subscribe({
      next: (data) => this.usuarios = data,
      error: () => alert('Error al cargar usuarios')
    });
  }

  cargarInmuebles(): void {
    this.http.get<any[]>('http://localhost:8080/inmueble/buscar').subscribe({
      next: (data) => this.inmuebles = data,
      error: () => alert('Error al cargar inmuebles')
    });
  }

  cargarPagos(): void {
    this.http.get<any[]>('http://localhost:8080/pago/buscar').subscribe({
      next: (data) => {
        this.pagos = data;
        this.reservasPagadas = this.pagos.map(p => ({
          ...p,
          reserva: this.reservas.find(r => r.idReserva === p.idReserva),
          usuario: this.usuarios.find(u => u.idUsuario === p.idUsuario),
          tipoPago: p.tipoPago || {}
        }));
      },
      error: () => alert('Error al cargar pagos')
    });
  }

  obtenerNombreUsuario(id: number): string {
    const u = this.usuarios.find(u => u.idUsuario === id);
    return u ? u.nombre : `Usuario #${id}`;
  }

  obtenerNombreInmueble(id: number): string {
    const i = this.inmuebles.find(i => i.idInmueble === id);
    return i ? i.nombre : `Inmueble #${id}`;
  }

  agregarReserva(): void {
    this.http.post('http://localhost:8080/reserva/guardar', this.nuevaReserva).subscribe({
      next: () => {
        alert('Reserva agregada');
        this.cargarReservas();
        this.nuevaReserva = {
          fechaInicio: '',
          fechaFin: '',
          fechaCreacion: new Date(),
          estadoReserva: '',
          fechaLimitePago: '',
          totalRenta: 0,
          observaciones: '',
          idUsuario: 1,
          idInmueble: 1,
          idTipoPeriodo: 1
        };
      },
      error: () => alert('Error al agregar reserva')
    });
  }

  seleccionarReservaParaEditar(r: any): void {
    this.reservaEditando = { ...r };
  }

  guardarReservaEditada(): void {
    this.http.put(`http://localhost:8080/reserva/editar/${this.reservaEditando.idReserva}`, this.reservaEditando).subscribe({
      next: () => {
        alert('Reserva editada');
        this.cargarReservas();
        this.reservaEditando = null;
      },
      error: () => alert('Error al editar reserva')
    });
  }

  eliminarReserva(id: number): void {
    this.http.delete(`http://localhost:8080/reserva/eliminar/${id}`).subscribe({
      next: () => {
        alert('Reserva eliminada');
        this.cargarReservas();
      },
      error: () => alert('Error al eliminar reserva')
    });
  }

  logout(): void {
    localStorage.removeItem('USUARIO');
    window.location.href = '/login';
  }
}
