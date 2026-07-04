import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../services/notifications';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  template: `
<div class="toast-container">

    @for (n of service.notifications(); track n.id) {

        <div style="background:green;color:white;padding:10px;margin:10px;">

            {{ n.message }}

        </div>

    }

</div>
`
})
export class NotificationsComponent {

  service = inject(NotificationService);

}