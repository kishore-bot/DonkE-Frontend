export type StoryCharacter = {
  id: string;
  name: string;
  role?: string;
};

export const storyRoster: Record<'Black Bulls' | 'Golden Dawn' | 'Other leads', readonly StoryCharacter[]> = {
  'Black Bulls': [
    { id: 'asta', name: 'Asta', role: 'Anti-Magic' },
    { id: 'yami', name: 'Yami Sukehiro', role: 'Captain' },
    { id: 'nacht', name: 'Nacht Faust', role: 'Vice-Captain' },
    { id: 'noelle', name: 'Noelle Silva' },
    { id: 'finral', name: 'Finral Roulacase' },
    { id: 'magna', name: 'Magna Swing' },
    { id: 'luck', name: 'Luck Voltia' },
    { id: 'gauche', name: 'Gauche Adlai' },
    { id: 'vanessa', name: 'Vanessa Enoteca' },
    { id: 'charmy', name: 'Charmy Pappitson' },
    { id: 'gordon', name: 'Gordon Agrippa' },
    { id: 'grey', name: 'Grey' },
    { id: 'zora', name: 'Zora Ideale' },
    { id: 'henry', name: 'Henry Legorant' },
    { id: 'secre', name: 'Secré Swallowtail', role: 'Nero' },
  ],
  'Golden Dawn': [
    { id: 'yuno', name: 'Yuno', role: 'Wind Magic' },
    { id: 'mimosa', name: 'Mimosa Vermillion' },
    { id: 'william', name: 'William Vangeance', role: 'Captain' },
    { id: 'langris', name: 'Langris Vaude' },
    { id: 'klaus', name: 'Klaus Lunettes' },
    { id: 'shiren', name: 'Shiren Tium' },
    { id: 'hamon', name: 'Hamon Caseus' },
    { id: 'alecdora', name: 'Alecdora Sandler' },
    { id: 'letoile', name: 'Letoile Becquerel' },
    { id: 'david', name: 'David Swallow' },
  ],
  'Other leads': [
    { id: 'julius', name: 'Julius Novachrono', role: 'Wizard King' },
    { id: 'sekke', name: 'Sekke Bronzazza', role: 'Green Mantis' },
  ],
};
