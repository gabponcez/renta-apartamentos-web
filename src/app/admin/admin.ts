import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, HttpClientModule, RouterModule, FormsModule],
  templateUrl: './admin.html',
  styleUrls: ['./admin.css']
})
export class AdminComponent implements OnInit {
  inmuebles: any[] = [];
  inmueblesFiltrados: any[] = [];   // ✅ lista filtrada
  usuarios: any[] = [];
  roles: any[] = [];
  categorias: any[] = [];
  mostrarMenu: boolean = false;
  opcionSeleccionada: string = '';
  categoriaSeleccionada: number | null = null; // ✅ categoría seleccionada

  nuevoInmueble: any = {
    nombre: '',
    descripcion: '',
    precioDia: 0,
    precioMes: 0,
    idEstado: 1,
    categoria: { idCategoria: 1 },
    idZona: 1,
    idPropietario: 1,
    capacidadPersonas: 1,
    fechaRegistro: new Date(),
    fechaCreacion: new Date(),
    usuarioCreacion: 'admin'
  };
  inmuebleEditando: any = null;

  nuevoUsuario: any = {
    nombre: '',
    correo: '',
    contrasena: '',
    telefono: '',
    estado: '',
    rol: { idRol: '' }
  };
  usuarioEditando: any = null;

  imagenSeleccionada: File | null = null;
  idInmuebleParaImagen: number = 0;
  urlImagenSubida: string = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarInmuebles();
    this.cargarUsuarios();
    this.cargarRoles();
    this.cargarCategorias();
  }

  seleccionarOpcion(opcion: string): void {
    this.opcionSeleccionada = opcion;
    this.inmuebleEditando = null;
    this.usuarioEditando = null;
  }

  cargarInmuebles(): void {
    this.http.get<any[]>('http://localhost:8080/inmueble/buscar').subscribe({
      next: (data) => {
        this.inmuebles = data;
        this.inmueblesFiltrados = data; // ✅ por defecto muestra todos
      },
      error: () => alert('Error al cargar inmuebles')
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

  agregarInmueble(): void {
    this.http.post('http://localhost:8080/inmueble/guardar', this.nuevoInmueble).subscribe({
      next: () => {
        alert('Inmueble agregado');
        this.cargarInmuebles();
        this.nuevoInmueble = {
          nombre: '',
          descripcion: '',
          precioDia: 0,
          precioMes: 0,
          idEstado: 1,
          categoria: { idCategoria: 1 },
          idZona: 1,
          idPropietario: 1,
          capacidadPersonas: 1,
          fechaRegistro: new Date(),
          fechaCreacion: new Date(),
          usuarioCreacion: 'admin'
        };
      },
      error: () => alert('Error al agregar inmueble')
    });
  }

  seleccionarParaEditar(i: any): void {
    this.inmuebleEditando = { ...i };
  }

  guardarEdicion(): void {
    this.http.put(`http://localhost:8080/inmueble/editar/${this.inmuebleEditando.idInmueble}`, this.inmuebleEditando).subscribe({
      next: () => {
        alert('Inmueble editado');
        this.cargarInmuebles();
        this.inmuebleEditando = null;
      },
      error: () => alert('Error al editar inmueble')
    });
  }

  eliminarInmueble(id: number): void {
    this.http.delete(`http://localhost:8080/inmueble/eliminar/${id}`).subscribe({
      next: () => {
        alert('Inmueble eliminado');
        this.cargarInmuebles();
      },
      error: () => alert('Error al eliminar inmueble')
    });
  }

  cargarUsuarios(): void {
    this.http.get<any[]>('http://localhost:8080/usuario/buscar').subscribe({
      next: (data) => this.usuarios = data,
      error: () => alert('Error al cargar usuarios')
    });
  }

  cargarRoles(): void {
    this.http.get<any[]>('http://localhost:8080/rol/buscar').subscribe({
      next: (data) => this.roles = data,
      error: () => alert('Error al cargar roles')
    });
  }

  cargarCategorias(): void {
    this.http.get<any[]>('http://localhost:8080/categoria/buscar').subscribe({
      next: (data) => this.categorias = data,
      error: () => alert('Error al cargar categorías')
    });
  }

  agregarUsuario(): void {
    this.http.post('http://localhost:8080/usuario/guardar', this.nuevoUsuario).subscribe({
      next: () => {
        alert('Usuario agregado');
        this.cargarUsuarios();
        this.nuevoUsuario = {
          nombre: '',
          correo: '',
          contrasena: '',
          telefono: '',
          estado: '',
          rol: { idRol: '' }
        };
      },
      error: () => alert('Error al agregar usuario')
    });
  }

  seleccionarUsuarioParaEditar(u: any): void {
    this.usuarioEditando = {
      ...u,
      rol: { idRol: u.rol?.idRol || '' }
    };
  }

  guardarUsuarioEditado(): void {
    this.http.put(`http://localhost:8080/usuario/editar/${this.usuarioEditando.idUsuario}`, this.usuarioEditando).subscribe({
      next: () => {
        alert('Usuario editado');
        this.cargarUsuarios();
        this.usuarioEditando = null;
      },
      error: () => alert('Error al editar usuario')
    });
  }

  eliminarUsuario(id: number): void {
    this.http.delete(`http://localhost:8080/usuario/eliminar/${id}`).subscribe({
      next: () => {
        alert('Usuario eliminado');
        this.cargarUsuarios();
      },
      error: () => alert('Error al eliminar usuario')
    });
  }

  subirImagen(): void {
    if (!this.imagenSeleccionada || !this.idInmuebleParaImagen) {
      alert('Selecciona un archivo y un inmueble');
      return;
    }

    const formData = new FormData();
    formData.append('archivo', this.imagenSeleccionada);
    formData.append('idInmueble', this.idInmuebleParaImagen.toString());

    this.http.post<number>('http://localhost:8080/imagen/subir', formData).subscribe({
      next: (idImagen) => {
        alert('Imagen subida correctamente');
        this.urlImagenSubida = `http://localhost:8080/imagen/ver/${idImagen}`;
        this.imagenSeleccionada = null;
        this.idInmuebleParaImagen = 0;
        this.cargarInmuebles();
      },
      error: () => alert('Error al subir imagen')
    });
  }

  onArchivoSeleccionado(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input?.files && input.files.length > 0) {
      this.imagenSeleccionada = input.files[0];
    } else {
      this.imagenSeleccionada = null;
    }
  }

  logout(): void {
    localStorage.removeItem('USUARIO');
    window.location.href = '/login';
  }
}
