import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AppointmentService, Appointment } from '../appointment.service';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-appointment-form',
  templateUrl: './appointment-form.component.html',
  styleUrls: ['./appointment-form.component.css']
})
export class AppointmentFormComponent implements OnInit {
  isEditing = false;
  appointmentId: string | null = null;
  
  appointment = {
    patientName: '',
    doctorName: '',
    date: '',
    time: ''
  };

  dateError = '';
  timeError = '';

  constructor(
    private appointmentService: AppointmentService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Check if we're editing an existing appointment
    this.appointmentId = this.route.snapshot.paramMap.get('id');
    if (this.appointmentId) {
      this.isEditing = true;
      this.loadAppointment();
    }
    
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    setTimeout(() => {
      const dateInput = document.getElementById('date') as HTMLInputElement;
      if (dateInput) {
        dateInput.min = today;
      }
    }, 100);
  }

  loadAppointment(): void {
    if (!this.appointmentId) return;
    
    this.appointmentService.getAppointments().subscribe(
      appointments => {
        const appointment = appointments.find(apt => apt.id === this.appointmentId);
        if (appointment) {
          this.appointment = {
            patientName: appointment.patientName,
            doctorName: appointment.doctorName,
            date: appointment.date,
            time: appointment.time
          };
        }
      },
      error => {
        if (error.status === 401 || error.status === 403) {
          this.authService.logout();
          this.router.navigate(['/login']);
        } else {
          console.error('Error loading appointment:', error);
          this.router.navigate(['/appointments']);
        }
      }
    );
  }

  validateDateAndTime(): boolean {
    this.dateError = '';
    this.timeError = '';
    
    // Validate date is not in the past
    if (this.appointment.date) {
      const selectedDate = new Date(this.appointment.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Set to start of today
      
      if (selectedDate < today) {
        this.dateError = 'Appointment date cannot be in the past';
        return false;
      }
    }

    // Validate time is within business hours (9 AM - 6 PM)
    if (this.appointment.time) {
      const [hours, minutes] = this.appointment.time.split(':').map(Number);
      if (hours < 9 || hours > 18 || (hours === 18 && minutes > 0)) {
        this.timeError = 'Appointment time must be between 9:00 AM and 6:00 PM';
        return false;
      }
    }

    return true;
  }

  saveAppointment(): void {
    // Clear previous errors
    this.dateError = '';
    this.timeError = '';
    
    if (!this.appointment.patientName || !this.appointment.doctorName || 
        !this.appointment.date || !this.appointment.time) {
      alert('Please fill in all fields');
      return;
    }

    if (!this.validateDateAndTime()) {
      return;
    }

    if (this.isEditing && this.appointmentId) {
      // Update existing appointment
      this.appointmentService.updateAppointment(this.appointmentId, this.appointment).subscribe(
        () => {
          this.router.navigate(['/appointments']);
        },
        error => {
          if (error.status === 401 || error.status === 403) {
            this.authService.logout();
            this.router.navigate(['/login']);
          } else {
            console.error('Error updating appointment:', error);
          }
        }
      );
    } else {
      // Add new appointment
      this.appointmentService.addAppointment(this.appointment).subscribe(
        () => {
          this.router.navigate(['/appointments']);
        },
        error => {
          if (error.status === 401 || error.status === 403) {
            this.authService.logout();
            this.router.navigate(['/login']);
          } else {
            console.error('Error adding appointment:', error);
          }
        }
      );
    }
  }

  cancel(): void {
    this.router.navigate(['/appointments']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  get currentUser(): any {
    return this.authService.currentUserValue;
  }
}
