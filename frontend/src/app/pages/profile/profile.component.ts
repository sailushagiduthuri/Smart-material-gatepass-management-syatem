import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ProfileService, ProfileData } from '../../services/profile.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
})
export class ProfileComponent implements OnInit {
  userProfile: ProfileData | null = null;
  loadingProfile = false;

  // Change Password Form State
  showPasswordForm = false;
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  passwordError = '';
  passwordSuccess = '';
  submittingPassword = false;

  // 2FA action state
  twoFaLoading = false;
  twoFaSuccess = '';

  constructor(
    public authService: AuthService,
    private profileService: ProfileService
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.loadingProfile = true;
    this.profileService.getProfile().subscribe({
      next: (res) => {
        if (res.success) {
          this.userProfile = res.data;
          
          // Keep active cached user in local session up to date
          const currentUser = this.authService.getCurrentUser();
          if (currentUser) {
            currentUser.fullName = res.data.name;
            currentUser.email = res.data.email;
            currentUser.department = res.data.department;
            currentUser.two_factor_enabled = res.data.two_factor_enabled;
            // setSession maintains state
            this.authService.setSession(this.authService.getToken() || '', currentUser);
          }
        }
        this.loadingProfile = false;
      },
      error: () => {
        this.loadingProfile = false;
      }
    });
  }

  togglePasswordForm(): void {
    this.showPasswordForm = !this.showPasswordForm;
    this.resetPasswordForm();
  }

  resetPasswordForm(): void {
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
    this.passwordError = '';
    this.passwordSuccess = '';
  }

  changePassword(): void {
    this.passwordError = '';
    this.passwordSuccess = '';

    if (!this.currentPassword || !this.newPassword || !this.confirmPassword) {
      this.passwordError = 'All password fields are required';
      return;
    }

    if (this.newPassword.length < 8) {
      this.passwordError = 'New password must be at least 8 characters long';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.passwordError = 'New password and confirmation do not match';
      return;
    }

    this.submittingPassword = true;
    this.profileService.changePassword(this.currentPassword, this.newPassword).subscribe({
      next: (res) => {
        this.submittingPassword = false;
        if (res.success) {
          this.passwordSuccess = 'Password changed successfully!';
          setTimeout(() => {
            this.showPasswordForm = false;
            this.resetPasswordForm();
          }, 2000);
        } else {
          this.passwordError = res.message || 'Password update failed';
        }
      },
      error: (err) => {
        this.submittingPassword = false;
        this.passwordError = err.error?.message || 'Current password validation failed';
      }
    });
  }

  toggle2FA(): void {
    if (!this.userProfile) return;
    this.twoFaLoading = true;
    this.twoFaSuccess = '';

    const isEnabled = this.userProfile.two_factor_enabled === 1;
    const action = isEnabled ? this.profileService.disable2FA() : this.profileService.enable2FA();

    action.subscribe({
      next: (res) => {
        this.twoFaLoading = false;
        if (res.success) {
          this.twoFaSuccess = isEnabled ? '2FA disabled successfully' : '2FA enabled successfully';
          if (this.userProfile) {
            this.userProfile.two_factor_enabled = isEnabled ? 0 : 1;
          }
          setTimeout(() => this.twoFaSuccess = '', 3000);
        }
      },
      error: (err) => {
        this.twoFaLoading = false;
        console.error('2FA change failed:', err);
      }
    });
  }
}
