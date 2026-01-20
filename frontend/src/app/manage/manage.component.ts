import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppointmentService, Appointment } from '../appointment.service';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-manage',
  templateUrl: './manage.component.html',
  styleUrls: ['./manage.component.css']
})
export class ManageComponent implements OnInit {
  appointments: Appointment[] = [];
  filteredAppointments: Appointment[] = [];
  
  filterOption = 'future'; // 'future' or 'past'
  isEditing = false;
  editingAppointment: Appointment | null = null;

  dateError = '';
  timeError = '';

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

  goToAppointments(): void {
    this.router.navigate(['/appointments']);
  }

  validateDateAndTime(): boolean {
    this.dateError = '';
    this.timeError = '';
    
    // Validate date is not in the past
    if (this.editingAppointment && this.editingAppointment.date) {
      const selectedDate = new Date(this.editingAppointment.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Set to start of today
      
      if (selectedDate < today) {
        this.dateError = 'Appointment date cannot be in the past';
        return false;
      }
    }

    // Validate time is within business hours (9 AM - 6 PM)
    if (this.editingAppointment && this.editingAppointment.time) {
      const [hours, minutes] = this.editingAppointment.time.split(':').map(Number);
      if (hours < 9 || hours > 18 || (hours === 18 && minutes > 0)) {
        this.timeError = 'Appointment time must be between 9:00 AM and 6:00 PM';
        return false;
      }
    }

    return true;
  }

  editAppointment(appointment: Appointment): void {
    this.isEditing = true;
    this.editingAppointment = { ...appointment };
    // Set minimum date to today for edit form
    const today = new Date().toISOString().split('T')[0];
    setTimeout(() => {
      const dateInput = document.getElementById('editDate') as HTMLInputElement;
      if (dateInput) {
        dateInput.min = today;
      }
    }, 100);
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.editingAppointment = null;
    this.dateError = '';
    this.timeError = '';
  }

  updateAppointment(): void {
    if (!this.editingAppointment) return;
    
    // Validate the edited appointment
    if (!this.validateDateAndTime()) {
      return;
    }

    this.appointmentService.updateAppointment(this.editingAppointment.id, this.editingAppointment).subscribe(
      () => {
        this.loadAppointments();
        this.cancelEdit();
      },
      error => {
        if (error.status === 401 || error.status === 403) {
          this.authService.logout();
          this.router.navigate(['/login']);
        } else {
          console.error('Error updating appointment:', error);
          alert('Failed to update appointment');
        }
      }
    );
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

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  get currentUser(): any {
    return this.authService.currentUserValue;
  }
}
