import { Routes } from '@angular/router';
import { DeckList } from './deck-list/deck-list';
import { DeckDetail } from './deck-detail/deck-detail';
import { Study } from './study/study';

export const routes: Routes = [
  { path: '', component: DeckList, title: 'Recall – My decks' },
  { path: 'deck/:id', component: DeckDetail, title: 'Recall – Deck' },
  { path: 'deck/:id/study', component: Study, title: 'Recall – Study' },
  { path: '**', redirectTo: '' }, // unknown address -> go to the deck list
];