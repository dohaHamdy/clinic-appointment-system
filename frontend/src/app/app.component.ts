import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    // Check authentication status on app initialization
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
    }
  }

  get currentUser(): any {
    return this.authService.currentUserValue;
  }
}
