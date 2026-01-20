import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppointmentService, Appointment } from '../appointment.service';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-appointments',
  templateUrl: './appointments.component.html',
  styleUrls: ['./appointments.component.css']
})
export class AppointmentsComponent implements OnInit {
  appointments: Appointment[] = [];
  filteredAppointments: Appointment[] = [];
  
  filterOption = 'future'; // 'future' or 'past'

  constructor(
    private appointmentService: AppointmentService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.appointmentService.getAppointments().subscribe(
      data => {
        this.appointments = data;
        this.applyFilter();
      },
      error => {
        if (error.status === 401 || error.status === 403) {
          this.authService.logout();
          this.router.navigate(['/login']);
        } else {
          console.error('Error loading appointments:', error);
        }
      }
    );
  }

  applyFilter(): void {
    const now = new Date();
    now.setHours(0, 0, 0, 0); // Start of today
    
    if (this.filterOption === 'future') {
      this.filteredAppointments = this.appointments
        .filter(apt => new Date(apt.date) >= now)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    } else {
      this.filteredAppointments = this.appointments
        .filter(apt => new Date(apt.date) < now)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }
  }

  onFilterChange(): void {
    this.applyFilter();
  }

  editAppointment(appointment: Appointment): void {
    this.router.navigate(['/edit', appointment.id]);
  }

  deleteAppointment(id: string): void {
    if (confirm('Are you sure you want to delete this appointment?')) {
      this.appointmentService.deleteAppointment(id).subscribe(
        () => this.loadAppointments(),
        error => {
          if (error.status === 401 || error.status === 403) {
            this.authService.logout();
            this.router.navigate(['/login']);
          } else {
            console.error('Error deleting appointment:', error);
          }
        }
      );
    }
  }

  canEditAppointment(appointment: Appointment): boolean {
    const appointmentDate = new Date(appointment.date);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return appointmentDate >= now;
  }

  addNewAppointment(): void {
    this.router.navigate(['/add']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  get currentUser(): any {
    return this.authService.currentUserValue;
  }
}
