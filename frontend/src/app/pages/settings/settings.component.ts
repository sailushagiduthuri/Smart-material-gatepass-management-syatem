import { Component, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SettingsService, SettingsData } from '../../services/settings.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css'],
})
export class SettingsComponent implements OnInit {
  preferences = {
    launchPage: 'dashboard',
    notifications: 'all',
    autoRefresh: true,
  };

  loadingSettings = false;
  savingSettings = false;

  constructor(
    private settingsService: SettingsService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadSettings();
  }

  loadSettings(): void {
    this.loadingSettings = true;
    this.settingsService.getSettings().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.preferences.launchPage = res.data.start_page || 'dashboard';
          this.preferences.notifications = res.data.notification_preference || 'all';
          this.preferences.autoRefresh = res.data.auto_refresh;

          // Sync with local storage as secondary fallback for legacy/theme scripts
          localStorage.setItem('hpvp_settings', JSON.stringify(this.preferences));
        }
        this.loadingSettings = false;
      },
      error: (err) => {
        this.loadingSettings = false;
        console.error('Failed to load settings from server:', err);
      }
    });
  }

  saveSettings(): void {
    this.savingSettings = true;
    const payload: SettingsData = {
      start_page: this.preferences.launchPage,
      notification_preference: this.preferences.notifications,
      auto_refresh: this.preferences.autoRefresh,
    };

    this.settingsService.saveSettings(payload).subscribe({
      next: (res) => {
        this.savingSettings = false;
        if (res.success) {
          localStorage.setItem('hpvp_settings', JSON.stringify(this.preferences));
          this.snackBar.open('Settings saved successfully', 'Close', {
            duration: 3000,
            panelClass: ['snackbar-success'],
          });
        }
      },
      error: (err) => {
        this.savingSettings = false;
        this.snackBar.open(err.error?.message || 'Failed to save settings', 'Close', {
          duration: 3000,
        });
      }
    });
  }
}
