import { TestBed } from '@angular/core/testing';
import { Message } from './message';

describe('Message', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Message] }).compileComponents();
  });

  it('uses role="alert" for errors so screen readers announce them', () => {
    const fixture = TestBed.createComponent(Message);
    fixture.componentRef.setInput('type', 'error');
    fixture.detectChanges();
    expect(fixture.nativeElement.getAttribute('role')).toBe('alert');
  });

  it('uses role="status" for other messages', () => {
    const fixture = TestBed.createComponent(Message);
    fixture.componentRef.setInput('type', 'empty');
    fixture.detectChanges();
    expect(fixture.nativeElement.getAttribute('role')).toBe('status');
  });
});