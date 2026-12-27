import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Card } from '../models';
import { DeckService, todayString } from '../deck.service';

type Filter = 'all' | 'due' | 'struggling' | 'mastered';

@Component({
  selector: 'app-deck-detail',
  imports: [RouterLink, FormsModule],
  templateUrl: './deck-detail.html',
  styleUrl: './deck-detail.scss',
})
export class DeckDetail {
  private readonly route = inject(ActivatedRoute);
  protected readonly deckService = inject(DeckService);

  // Read the :id from the URL, e.g. /deck/internet-programming
  private readonly params = toSignal(this.route.paramMap);
  protected readonly deckId = computed(() => this.params()?.get('id') ?? '');
  protected readonly deck = computed(() => this.deckService.getDeck(this.deckId()));
  protected readonly cards = computed(() => this.deckService.cardsInDeck(this.deckId()));
  protected readonly dueCount = computed(() => this.deckService.dueCards(this.deckId()).length);

  // Filter buttons and search box
  protected readonly filterOptions: { value: Filter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'due', label: 'Due today' },
    { value: 'struggling', label: 'Struggling' },
    { value: 'mastered', label: 'Mastered' },
  ];
  protected readonly filter = signal<Filter>('all');
  protected readonly search = signal('');

  protected readonly filteredCards = computed(() => {
    const text = this.search().toLowerCase();
    return this.cards()
      .filter((card) => this.matchesFilter(card, this.filter()))
      .filter(
        (card) =>
          card.question.toLowerCase().includes(text) ||
          card.answer.toLowerCase().includes(text),
      );
  });

  // The "Add a card" form
  protected newQuestion = '';
  protected newAnswer = '';

  // Editing: which card is being edited, and the text in its fields
  protected readonly editingId = signal<string | null>(null);
  protected editQuestion = '';
  protected editAnswer = '';

  protected addCard(deckId: string): void {
    const question = this.newQuestion.trim();
    const answer = this.newAnswer.trim();
    if (!question || !answer) return;
    this.deckService.addCard(deckId, question, answer);
    this.newQuestion = '';
    this.newAnswer = '';
  }

  protected startEdit(card: Card): void {
    this.editingId.set(card.id);
    this.editQuestion = card.question;
    this.editAnswer = card.answer;
  }

  protected saveEdit(card: Card): void {
    const question = this.editQuestion.trim();
    const answer = this.editAnswer.trim();
    if (!question || !answer) return;
    // Keep the scheduling fields; only the text changes.
    this.deckService.updateCard({ ...card, question, answer });
    this.editingId.set(null);
  }

  protected cancelEdit(): void {
    this.editingId.set(null);
  }

  protected deleteCard(id: string): void {
    this.deckService.deleteCard(id);
  }

  private matchesFilter(card: Card, filter: Filter): boolean {
    switch (filter) {
      case 'due':
        return card.dueDate <= todayString();
      case 'struggling':
        return card.ease < 2.3; // ease drops when I answer wrong or "hard"
      case 'mastered':
        return card.interval >= 21; // comes back in 3+ weeks
      default:
        return true;
    }
  }
}