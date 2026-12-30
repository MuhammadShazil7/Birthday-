// Change everything here. No other file needs editing.
export default {
  name: 'Kinza',
  birthMonth: 1, birthDay: 1,
  // true = the button stays locked until her birthday (midnight on her phone)
  lockUntilBirthday: false,
  from: 'Shazil',

  // Voice note: save your recording as public/voice.mp3
  voice: 'voice.mp3',
  intro: 'The whole world celebrates on 1st January. Some of us are celebrating you.',

  // The letter inside the envelope. Write it in your own words.
  letter: [
    'Dear Kinza, my Mechanic,',
    'I get to sit beside you in class, and somehow that ordinary seat became my favourite place.',
    'I call you Mechanic because you always fix me. A bad mood does not stand a chance when you are around.',
    'You make me feel special. Today I want you to feel just as special.',
    'Happy birthday.',
  ],

  // Memories: copy pictures into public/photos and set photo: 'photos/1.jpg'
  memories: [
    { photo: '', emoji: '🌸', caption: 'That smile' },
    { photo: '', emoji: '🌙', caption: 'Our class seat' },
    { photo: '', emoji: '☕', caption: 'Little moments' },
    { photo: '', emoji: '🦋', caption: 'Many more to come' },
  ],

  // Cards: click to open
  cards: [
    { emoji: '🔧', title: 'My Mechanic', text: 'No tools, no manual, and you still fix my mood every time. Best mechanic in the world.', color: '#4db8ff' },
    { emoji: '🪑', title: 'The seat beside you', text: 'Of all the seats in class, the one next to you is the best.', color: '#ff7a45' },
    { emoji: '💌', title: 'A wish for you', text: 'Happy birthday, Kinza! I hope this year gives you as much joy as you give everyone around you.', color: '#ff4d8d' },
    { emoji: '🌟', title: 'You shine', text: 'You make ordinary days feel special. Never forget how much you matter.', color: '#ffc145' },
    { emoji: '🚀', title: 'Big dreams', text: 'May every plan you are quietly working on take off this year.', color: '#5ee6c5' },
    { emoji: '🤗', title: 'A big hug', text: 'This card holds one giant hug. Open it whenever you need it.', color: '#9d7bff' },
  ],

  // Spinning 3D ring (scroll to rotate, click to open)
  reasons: [
    { emoji: '😄', title: 'Your laugh', text: 'It is contagious, and the best kind.', color: '#ff4d8d' },
    { emoji: '💛', title: 'Your heart', text: 'You care even when nobody is watching.', color: '#ffc145' },
    { emoji: '🧠', title: 'Your mind', text: 'You always see a way through.', color: '#5ee6c5' },
    { emoji: '🔥', title: 'Your energy', text: 'Every room wakes up when you walk in.', color: '#ff7a45' },
    { emoji: '🫶', title: 'Your loyalty', text: 'You show up. Every single time.', color: '#9d7bff' },
    { emoji: '✨', title: 'Just you', text: 'There is nobody else quite like you.', color: '#4db8ff' },
  ],

  // Hidden inside the balloons she pops
  balloonNotes: ['Caring', 'Loyal', 'Amazing', 'My Mechanic', 'One of a kind', 'So loved'],

  // Gift boxes: click to unwrap
  gifts: [
    { prize: '🍕', label: 'One dinner treat, your choice', color: '#ff4d8d', ribbon: '#ffc145' },
    { prize: '🎬', label: 'A movie night, you pick the film', color: '#9d7bff', ribbon: '#5ee6c5' },
    { prize: '🎁', label: 'One wish I will try my best to grant', color: '#2fc9a8', ribbon: '#fff4e6' },
  ],
};
