import { Injectable, signal } from '@angular/core';
import { Notification } from '../models/notification';

@Injectable({ providedIn: 'root' })
export class NotificationService {

  private _notifications = signal<Notification[]>([]);
  notifications = this._notifications.asReadonly();

  private counter = 0;

  show(
    message: string,
    type: Notification['type'] = 'success',
    duration = 3000
) {

    console.log("SHOW NOTIFICATION :", message);

    const id = ++this.counter;

    const notif: Notification = {
        id,
        message,
        type
    };

    this._notifications.update(list => [...list, notif]);

    setTimeout(() => {
        this.remove(id);
    }, duration);

}

  remove(id: number) {
    this._notifications.update(list =>
      list.filter(n => n.id !== id)
    );
  }

  clear() {
    this._notifications.set([]);
  }
}