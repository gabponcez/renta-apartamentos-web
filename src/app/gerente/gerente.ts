import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-gerente',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule],
  templateUrl: './gerente.html',
  styleUrls: ['./gerente.css']
})
export class GerenteComponent implements OnInit {
  mostrarMenu: boolean = false;
  opcionSeleccionada: string = 'reservas';
  mostrarReportes: boolean = false;

  reservas: any[] = [];
  usuarios: any[] = [];
  empleados: any[] = [];
  inmuebles: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarReservas();
    this.cargarUsuarios();
    this.cargarInmuebles();
  }

  seleccionarOpcion(opcion: string): void {
    this.opcionSeleccionada = opcion;
    this.mostrarReportes = opcion === 'reportes';
  }

  cargarReservas(): void {
    this.http.get<any[]>('http://localhost:8080/reserva/buscar').subscribe({
      next: (data) => this.reservas = data,
      error: () => alert('Error al cargar reservas')
    });
  }

  cargarUsuarios(): void {
    this.http.get<any[]>('http://localhost:8080/usuario/buscar').subscribe({
      next: (data) => {
        this.usuarios = data;
        this.empleados = data.filter(u => u.rol?.idRol === 3); 
      },
      error: () => alert('Error al cargar usuarios')
    });
  }

  cargarInmuebles(): void {
    this.http.get<any[]>('http://localhost:8080/inmueble/buscar').subscribe({
      next: (data) => this.inmuebles = data,
      error: () => alert('Error al cargar inmuebles')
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

  irAReportes(): void {
    this.seleccionarOpcion('reportes');
  }

  descargarReporte(tipo: string): void {
    let endpoint = '';
    let nombreArchivo = '';

    if (tipo === 'estado') {
      endpoint = 'http://localhost:8080/reserva/reporte/reservas-estado-pdf';
      nombreArchivo = 'reporte_reservas_estado.pdf';
    } else if (tipo === 'inmuebles') {
      endpoint = 'http://localhost:8080/reserva/reporte/inmuebles-mas-reservados-pdf';
      nombreArchivo = 'reporte_inmuebles_mas_reservados.pdf';
    }

    this.http.get(endpoint, { responseType: 'blob' }).subscribe(blob => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = nombreArchivo;
      link.click();
    });
  }

  logout(): void {
    localStorage.removeItem('USUARIO');
    window.location.href = '/login';
  }
}
