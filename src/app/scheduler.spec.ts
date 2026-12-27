import { Card } from './models';
import { addDays, buildSessionQueue, localDateString, schedule } from './scheduler';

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

describe('localDateString', () => {
  it('uses my local date, not UTC, late at night', () => {
    // 31 December, 23:30 local time
    expect(localDateString(new Date(2026, 11, 31, 23, 30))).toBe('2026-12-31');
    // 1 January, 00:30 local time (in UTC this is still 31 December in Skopje)
    expect(localDateString(new Date(2027, 0, 1, 0, 30))).toBe('2027-01-01');
  });
});

describe('buildSessionQueue', () => {
  function card(id: string, interval: number, dueDate: string): Card {
    return { ...newCard(), id, interval, dueDate };
  }

  it('limits a session to 20 reviews after a missed week, most overdue first', () => {
    const cards = Array.from({ length: 300 }, (_, i) =>
      card(`r${i}`, 6, addDays('2026-12-01', i % 20)),
    );
    const queue = buildSessionQueue(cards, TODAY);
    expect(queue.length).toBe(20);
    expect(queue[0].dueDate).toBe('2026-12-01');
  });

  it('adds at most 10 new cards', () => {
    const cards = Array.from({ length: 15 }, (_, i) => card(`n${i}`, 0, TODAY));
    expect(buildSessionQueue(cards, TODAY).length).toBe(10);
  });

  it('skips cards that are not due yet', () => {
    const cards = [card('future', 6, '2027-01-05'), card('due', 6, TODAY)];
    const queue = buildSessionQueue(cards, TODAY);
    expect(queue.map((c) => c.id)).toEqual(['due']);
  });
});