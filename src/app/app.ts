import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NotificationsComponent } from './components/notifications/notifications';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    NotificationsComponent
  ],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {

}