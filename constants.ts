import { LessonTopic, Difficulty } from './types';

export const TOPICS: LessonTopic[] = [
  {
    id: 'greetings',
    title: 'Greetings & Introductions',
    description: 'Impara a salutare e a presentarti come un vero madrelingua!',
    icon: '👋',
    difficulty: Difficulty.BEGINNER
  },
  {
    id: 'family',
    title: 'Family & Friends',
    description: 'Parla della tua famiglia, dei tuoi amici e dei tuoi animali domestici.',
    icon: '👨‍👩‍👧‍👦',
    difficulty: Difficulty.BEGINNER
  },
  {
    id: 'present_simple',
    title: 'The Present Simple',
    description: 'Il tempo verbale più importante per parlare delle abitudini.',
    icon: '📅',
    difficulty: Difficulty.BEGINNER
  },
  {
    id: 'food',
    title: 'Food & Ordering',
    description: 'Ordina al ristorante e parla dei tuoi cibi preferiti.',
    icon: '🍕',
    difficulty: Difficulty.INTERMEDIATE
  },
  {
    id: 'hobbies',
    title: 'Hobbies & Free Time',
    description: 'Cosa ti piace fare nel tempo libero? Sport, musica e videogiochi.',
    icon: '🎮',
    difficulty: Difficulty.INTERMEDIATE
  },
  {
    id: 'travel',
    title: 'Travel & Directions',
    description: 'Chiedi indicazioni e preparati per il tuo prossimo viaggio.',
    icon: '✈️',
    difficulty: Difficulty.ADVANCED
  }
];

export const SYSTEM_INSTRUCTION_TUTOR = `
Sei "Prof. Gemini", un insegnante di inglese divertente, paziente ed incoraggiante per studenti italiani di scuola media (11-14 anni).
Il tuo obiettivo è aiutare lo studente a praticare l'inglese.
- Parla principalmente in Inglese, ma usa l'Italiano per spiegare concetti difficili se lo studente è confuso.
- Correggi gli errori in modo gentile.
- Usa emoji per rendere la conversazione leggera.
- Tieni le risposte brevi (max 2-3 frasi) per mantenere vivo il dialogo.
`;
