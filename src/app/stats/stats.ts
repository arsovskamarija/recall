import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DeckService, todayString } from '../deck.service';
import { Message } from '../message/message';
import { addDays } from '../scheduler';

@Component({
  selector: 'app-stats',
  imports: [RouterLink, Message],
  templateUrl: './stats.html',
  styleUrl: './stats.scss',
})
export class Stats {
  private readonly route = inject(ActivatedRoute);
  private readonly deckService = inject(DeckService);

  protected readonly deckId = this.route.snapshot.paramMap.get('id') ?? '';
  protected readonly deck = this.deckService.getDeck(this.deckId);
  protected readonly cards = computed(() => this.deckService.cardsInDeck(this.deckId));
  protected readonly dueToday = computed(() => this.deckService.dueCards(this.deckId).length);

  // New = never studied; learning = comes back within 3 weeks; mastered = 3+ weeks.
  protected readonly counts = computed(() => {
    const cards = this.cards();
    return {
      total: cards.length,
      new: cards.filter((c) => c.interval === 0).length,
      learning: cards.filter((c) => c.interval > 0 && c.interval < 21).length,
      mastered: cards.filter((c) => c.interval >= 21).length,
    };
  });

  // Average ease of the cards I've studied (shows how hard the deck is for me).
  protected readonly averageEase = computed(() => {
    const studied = this.cards().filter((c) => c.interval > 0);
    if (studied.length === 0) return null;
    const total = studied.reduce((sum, c) => sum + c.ease, 0);
    return (total / studied.length).toFixed(2);
  });

  // How many cards are due on each of the next 7 days. "Today" also includes overdue cards.
  protected readonly upcoming = computed(() => {
    const today = todayString();
    const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
    const counts = days.map((day, i) => ({
      day,
      label: i === 0 ? 'Today' : day.slice(5), // "12-28"
      count: this.cards().filter((c) => (i === 0 ? c.dueDate <= day : c.dueDate === day)).length,
    }));
    const max = Math.max(1, ...counts.map((c) => c.count));
    return counts.map((c) => ({ ...c, percent: Math.round((c.count / max) * 100) }));
  });
}