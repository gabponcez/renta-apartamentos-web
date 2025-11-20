import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  correo: string = '';
  contrasena: string = '';

  constructor(private http: HttpClient, private router: Router) {}

  login() {
    const datos = {
      correo: this.correo,
      contrasena: this.contrasena
    };

    this.http.post<any>('http://localhost:8080/usuario/login', datos).subscribe({
      next: (usuario) => {
        console.log('Usuario recibido:', usuario);
        localStorage.setItem('USUARIO', JSON.stringify(usuario));

        const rolId = usuario.rol?.idRol;

        switch (rolId) {
          case 1: // Admin
            this.router.navigate(['/admin']);
            break;
          case 2: // Gerente
            this.router.navigate(['/gerente']);
            break;
          case 3: // Empleado
            this.router.navigate(['/empleado']);
            break;
          case 4: // Cliente
            this.router.navigate(['/cliente']);
            break;
          default:
            alert(`Rol no reconocido: ${rolId}`);
        }
      },
      error: () => {
        alert('Credenciales inválidas');
      }
    });
  }
}

