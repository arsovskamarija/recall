import { Card } from './models';
import { addDays, schedule } from './scheduler';

const TODAY = '2026-12-26';

// A brand-new card, never studied.
function newCard(): Card {
  return {
    id: 'test',
    deckId: 'deck',
    question: 'Q',
    answer: 'A',
    ease: 2.5,
    interval: 0,
    repetitions: 0,
    dueDate: TODAY,
  };
}

describe('schedule (SM-2)', () => {
  it('shows a new card again tomorrow after the first correct answer', () => {
    const result = schedule(newCard(), 'good', TODAY);
    expect(result.interval).toBe(1);
    expect(result.repetitions).toBe(1);
    expect(result.dueDate).toBe('2026-12-27');
  });

  it('uses 6 days for the second correct answer, then interval x ease', () => {
    const first = schedule(newCard(), 'good', TODAY);
    const second = schedule(first, 'good', TODAY);
    const third = schedule(second, 'good', TODAY);
    expect(second.interval).toBe(6);
    expect(third.interval).toBe(15); // 6 x 2.5
  });

  it('resets the streak and brings the card back tomorrow when I get it wrong', () => {
    const learned = schedule(schedule(newCard(), 'good', TODAY), 'good', TODAY);
    const forgotten = schedule(learned, 'again', TODAY);
    expect(forgotten.repetitions).toBe(0);
    expect(forgotten.interval).toBe(1);
    expect(forgotten.dueDate).toBe('2026-12-27');
  });

  it('raises the ease for "easy" and lowers it for "hard"', () => {
    expect(schedule(newCard(), 'easy', TODAY).ease).toBe(2.6);
    expect(schedule(newCard(), 'hard', TODAY).ease).toBe(2.36);
  });

  it('never lets the ease drop below 1.3', () => {
    let card = newCard();
    for (let i = 0; i < 10; i++) {
      card = schedule(card, 'again', TODAY);
    }
    expect(card.ease).toBe(1.3);
  });

  it('does not change the original card', () => {
    const card = newCard();
    schedule(card, 'good', TODAY);
    expect(card.repetitions).toBe(0);
  });
});

describe('addDays', () => {
  it('works across the end of a month and a year', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-02-27', 2)).toBe('2026-03-01');
  });
});