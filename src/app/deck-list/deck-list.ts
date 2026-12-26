import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DeckService } from '../deck.service';

@Component({
  selector: 'app-deck-list',
  imports: [RouterLink, FormsModule],
  templateUrl: './deck-list.html',
  styleUrl: './deck-list.scss',
})
export class DeckList {
  // inject() gives this screen access to the shared DeckService.
  protected readonly deckService = inject(DeckService);

  // The text typed into the "New deck name" field.
  protected newDeckName = '';

  protected addDeck(): void {
    const name = this.newDeckName.trim();
    if (!name) return; // don't create a deck with an empty name
    this.deckService.addDeck(name, '');
    this.newDeckName = '';
  }
}