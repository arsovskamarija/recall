import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Card } from '../models';
import { DeckService, todayString } from '../deck.service';
import { Message } from '../message/message';
import { buildSessionQueue, Rating, schedule } from '../scheduler';

@Component({
  selector: 'app-study',
  imports: [RouterLink, Message],
  templateUrl: './study.html',
  styleUrl: './study.scss',
  // Listen to the keyboard on the whole page (Space = show answer, 1-4 = rate)
  host: { '(document:keydown)': 'onKeydown($event)' },
})
export class Study {
  private readonly route = inject(ActivatedRoute);
  private readonly deckService = inject(DeckService);

  protected readonly deckId = this.route.snapshot.paramMap.get('id') ?? '';
  protected readonly deck = this.deckService.getDeck(this.deckId);

  // The cards for this session: at most 20 reviews (most overdue first) + 10 new cards.
  protected readonly queue = signal<Card[]>(
    buildSessionQueue(this.deckService.cardsInDeck(this.deckId), todayString()),
  );
  protected readonly current = computed(() => this.queue()[0]);
  protected readonly revealed = signal(false);
  protected readonly reviewed = signal(0);

  protected readonly ratings: { value: Rating; label: string; key: string }[] = [
    { value: 'again', label: 'Again', key: '1' },
    { value: 'hard', label: 'Hard', key: '2' },
    { value: 'good', label: 'Good', key: '3' },
    { value: 'easy', label: 'Easy', key: '4' },
  ];

  protected reveal(): void {
    this.revealed.set(true);
  }

  protected rate(rating: Rating): void {
    const card = this.current();
    if (!card) return;

    const updated = schedule(card, rating, todayString());
    this.deckService.updateCard(updated); // saved with its new due date

    // A wrong answer goes to the back of the queue, so I see it again this session.
    this.queue.update((cards) =>
      rating === 'again' ? [...cards.slice(1), updated] : cards.slice(1),
    );
    this.reviewed.update((n) => n + 1);
    this.revealed.set(false);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.current()) return;

    if (!this.revealed() && (event.key === ' ' || event.key === 'Enter')) {
      event.preventDefault(); // stop Space from scrolling the page
      this.reveal();
      return;
    }

    if (this.revealed()) {
      const rating = this.ratings.find((r) => r.key === event.key);
      if (rating) this.rate(rating.value);
    }
  }
}