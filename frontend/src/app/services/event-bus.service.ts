import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EventBusService {
  private events = new Subject<{ name: string; payload?: any }>();

  emit(name: string, payload?: any): void {
    this.events.next({ name, payload });
  }

  on(name: string): Observable<any> {
    return new Observable((subscriber) => {
      const sub = this.events.subscribe((evt) => {
        if (evt.name === name) subscriber.next(evt.payload);
      });
      return () => sub.unsubscribe();
    });
  }
}
