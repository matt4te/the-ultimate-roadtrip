// The looks to choose from. Saves hold a look's place in this list: never reorder it, only add to the end (and raise LOOKS in src/rules/trip.ts).
export type Hair = 'cap' | 'short' | 'curly' | 'ponytail' | 'long' | 'puffs';
export type Look = { who: 'Girl' | 'Boy'; hair: Hair; hairColor: string; skin: string; shirt: string; pack: string };

export const HEROES: Look[] = [
  { who: 'Girl', hair: 'ponytail', hairColor: '#7a3f2a', skin: '#f0b98a', shirt: '#d9573f', pack: '#efb765' },
  { who: 'Boy', hair: 'cap', hairColor: '#4b3a4f', skin: '#f0b98a', shirt: '#3f8a86', pack: '#efb765' },
  { who: 'Girl', hair: 'puffs', hairColor: '#2f2230', skin: '#9a623f', shirt: '#e3a03c', pack: '#3f8a86' },
  { who: 'Boy', hair: 'curly', hairColor: '#2f2230', skin: '#8a5636', shirt: '#d9573f', pack: '#3f8a86' },
  { who: 'Girl', hair: 'long', hairColor: '#e0a94f', skin: '#f6cda6', shirt: '#4f6f9c', pack: '#d9573f' },
  { who: 'Boy', hair: 'short', hairColor: '#2f2636', skin: '#d99a6a', shirt: '#7d5a86', pack: '#efb765' },
];
