import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DeckService, todayString } from '../deck.service';
import { parseBackup, toBackupJson } from '../import-export';
import { Message } from '../message/message';

type ImportStatus = 'idle' | 'loading' | 'success' | 'error';

@Component({
  selector: 'app-deck-list',
  imports: [RouterLink, FormsModule, Message],
  templateUrl: './deck-list.html',
  styleUrl: './deck-list.scss',
})
export class DeckList {
  protected readonly deckService = inject(DeckService);

  protected newDeckName = '';

  protected readonly importStatus = signal<ImportStatus>('idle');
  protected readonly importMessage = signal('');

  protected addDeck(): void {
    const name = this.newDeckName.trim();
    if (!name) return;
    this.deckService.addDeck(name, '');
    this.newDeckName = '';
  }

  // Downloads all decks and cards as a JSON file.
  protected exportBackup(): void {
    const json = toBackupJson({
      decks: this.deckService.decks(),
      cards: this.deckService.cards(),
    });
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `recall-backup-${todayString()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  // Reads a chosen file, validates it, and replaces all data if it's valid.
  protected async importBackup(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.importStatus.set('loading');
    this.importMessage.set('Reading the file…');
    try {
      const text = await file.text(); // reading a file is asynchronous
      const data = parseBackup(text); // throws an Error if the file is invalid
      this.deckService.replaceAll(data.decks, data.cards);
      this.importStatus.set('success');
      this.importMessage.set(`Imported ${data.decks.length} decks and ${data.cards.length} cards.`);
    } catch (error) {
      this.importStatus.set('error');
      this.importMessage.set(error instanceof Error ? error.message : 'The file could not be imported.');
    } finally {
      input.value = ''; // lets me choose the same file again
    }
  }
}