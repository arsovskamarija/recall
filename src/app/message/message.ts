import { Component, input } from '@angular/core';

export type MessageType = 'empty' | 'error' | 'success' | 'loading';

// A reusable message box for empty, error, success and loading states.
// Errors get role="alert" so screen readers announce them immediately.
@Component({
  selector: 'app-message',
  templateUrl: './message.html',
  styleUrl: './message.scss',
  host: { '[attr.role]': "type() === 'error' ? 'alert' : 'status'" },
})
export class Message {
  readonly type = input<MessageType>('empty');
}