// src/data/mockData.js
export const mockSubjects = [
  {
    id: 'cs101',
    code: 'CS101',
    name: 'Introduction to Computer Science',
    description: 'Fundamentals of programming and algorithms',
    notesCount: 5,
    icon: '💻'
  },
  {
    id: 'math201',
    code: 'MATH201',
    name: 'Calculus I',
    description: 'Differential and integral calculus',
    notesCount: 8,
    icon: '📊'
  },
  {
    id: 'phy101',
    code: 'PHY101',
    name: 'Physics Fundamentals',
    description: 'Basic principles of mechanics and thermodynamics',
    notesCount: 6,
    icon: '⚛️'
  },
  {
    id: 'eng101',
    code: 'ENG101',
    name: 'English Composition',
    description: 'Writing and communication skills',
    notesCount: 4,
    icon: '📝'
  },
  {
    id: 'bio101',
    code: 'BIO101',
    name: 'Biology Basics',
    description: 'Introduction to cellular biology',
    notesCount: 7,
    icon: '🧬'
  }
];

export const mockNotes = [
  {
    id: 'note1',
    subjectId: 'cs101',
    title: 'Lecture 1 - Introduction to Programming',
    description: 'Basic concepts of variables, data types, and control structures',
    fileName: 'cs101_lecture1.pdf',
    fileSize: '2.3 MB',
    uploadDate: '2024-01-15',
    downloadCount: 42,
    fileType: 'pdf'
  },
  {
    id: 'note2',
    subjectId: 'cs101',
    title: 'Data Structures Overview',
    description: 'Arrays, linked lists, stacks, and queues',
    fileName: 'data_structures_notes.pdf',
    fileSize: '3.1 MB',
    uploadDate: '2024-01-20',
    downloadCount: 38,
    fileType: 'pdf'
  },
  {
    id: 'note3',
    subjectId: 'math201',
    title: 'Calculus Limits and Continuity',
    description: 'Detailed notes on limits and continuity concepts',
    fileName: 'calculus_limits.pdf',
    fileSize: '1.8 MB',
    uploadDate: '2024-01-10',
    downloadCount: 56,
    fileType: 'pdf'
  },
  {
    id: 'note4',
    subjectId: 'phy101',
    title: 'Newton\'s Laws of Motion',
    description: 'Complete notes with examples and derivations',
    fileName: 'newton_laws.pdf',
    fileSize: '2.5 MB',
    uploadDate: '2024-01-05',
    downloadCount: 29,
    fileType: 'pdf'
  }
];