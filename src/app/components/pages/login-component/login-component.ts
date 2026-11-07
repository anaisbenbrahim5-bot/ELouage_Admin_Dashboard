import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-login-component',
  styleUrl: './login-component.css',
  templateUrl: './login-component.html',
})
export class LoginComponent {
   showPassword = false;
  loading = false;
  errorMessage = '';

  onSubmit() {
    // TODO: connect to the auth service once the URL is available
  }
}
