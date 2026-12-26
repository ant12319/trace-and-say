// Shapes & Letters library in normalized 0..100 coordinate space
// Bilingual English + Spanish support for every shape and letter.

window.TRACE_DATA = {
  shapes: [
    {
      id: 'shape-circle',
      label: 'Circle',
      labelEs: 'Círculo',
      glyph: '⭕',
      emoji: '⭕',
      subtitleEn: 'Round and round!',
      subtitleEs: '¡Redondo y redondo!',
      speakEn: 'Circle!',
      speakEs: '¡Círculo!',
      introEn: "Circle! Let's trace a circle.",
      introEs: '¡Círculo! Vamos a trazar un círculo.',
      celebrateEn: 'Yay! You traced a Circle!',
      celebrateEs: '¡Muy bien! ¡Trazaste un Círculo!',
      fillColor: 'rgba(255, 122, 89, 0.08)',
      strokes: ['M 50 18 A 32 32 0 1 1 49.99 18 Z']
    },
    {
      id: 'shape-square',
      label: 'Square',
      labelEs: 'Cuadrado',
      glyph: '🟦',
      emoji: '🟦',
      subtitleEn: 'Four equal sides!',
      subtitleEs: '¡Cuatro lados iguales!',
      speakEn: 'Square!',
      speakEs: '¡Cuadrado!',
      introEn: "Square! Let's trace a square.",
      introEs: '¡Cuadrado! Vamos a trazar un cuadrado.',
      celebrateEn: 'Awesome! You traced a Square!',
      celebrateEs: '¡Genial! ¡Trazaste un Cuadrado!',
      fillColor: 'rgba(25, 130, 196, 0.08)',
      strokes: ['M 22 22 L 78 22 L 78 78 L 22 78 Z']
    },
    {
      id: 'shape-triangle',
      label: 'Triangle',
      labelEs: 'Triángulo',
      glyph: '🔺',
      emoji: '🔺',
      subtitleEn: 'Three pointy corners!',
      subtitleEs: '¡Tres esquinas!',
      speakEn: 'Triangle!',
      speakEs: '¡Triángulo!',
      introEn: "Triangle! Let's trace a triangle.",
      introEs: '¡Triángulo! Vamos a trazar un triángulo.',
      celebrateEn: 'Hooray! You traced a Triangle!',
      celebrateEs: '¡Bravo! ¡Trazaste un Triángulo!',
      fillColor: 'rgba(255, 202, 58, 0.10)',
      strokes: ['M 50 18 L 82 80 L 18 80 Z']
    },
    {
      id: 'shape-star',
      label: 'Star',
      labelEs: 'Estrella',
      glyph: '⭐',
      emoji: '⭐',
      subtitleEn: 'Twinkle, twinkle!',
      subtitleEs: '¡Brilla, brilla!',
      speakEn: 'Star!',
      speakEs: '¡Estrella!',
      introEn: "Star! Let's trace a star.",
      introEs: '¡Estrella! Vamos a trazar una estrella.',
      celebrateEn: 'Twinkle, twinkle! You traced a Star!',
      celebrateEs: '¡Brillante! ¡Trazaste una Estrella!',
      fillColor: 'rgba(255, 200, 61, 0.12)',
      strokes: ['M 50 15 L 60 39 L 85 41 L 66 57 L 72 82 L 50 69 L 28 82 L 34 57 L 15 41 L 40 39 Z']
    },
    {
      id: 'shape-heart',
      label: 'Heart',
      labelEs: 'Corazón',
      glyph: '❤️',
      emoji: '❤️',
      subtitleEn: 'Full of love!',
      subtitleEs: '¡Lleno de amor!',
      speakEn: 'Heart!',
      speakEs: '¡Corazón!',
      introEn: "Heart! Let's trace a heart.",
      introEs: '¡Corazón! Vamos a trazar un corazón.',
      celebrateEn: 'So sweet! You traced a Heart!',
      celebrateEs: '¡Qué lindo! ¡Trazaste un Corazón!',
      fillColor: 'rgba(255, 89, 94, 0.09)',
      strokes: ['M 50 82 C 20 62 14 42 22 28 C 30 16 44 19 50 32 C 56 19 70 16 78 28 C 86 42 80 62 50 82 Z']
    },
    {
      id: 'shape-diamond',
      label: 'Diamond',
      labelEs: 'Diamante',
      glyph: '🔶',
      emoji: '🔶',
      subtitleEn: 'Sparkly like a gem!',
      subtitleEs: '¡Brilla como una joya!',
      speakEn: 'Diamond!',
      speakEs: '¡Diamante!',
      introEn: "Diamond! Let's trace a diamond.",
      introEs: '¡Diamante! Vamos a trazar un diamante.',
      celebrateEn: 'Sparkly! You traced a Diamond!',
      celebrateEs: '¡Muy bien! ¡Trazaste un Diamante!',
      fillColor: 'rgba(131, 56, 236, 0.08)',
      strokes: ['M 50 15 L 82 50 L 50 85 L 18 50 Z']
    },
    {
      id: 'shape-rectangle',
      label: 'Rectangle',
      labelEs: 'Rectángulo',
      glyph: '🟩',
      emoji: '🟩',
      subtitleEn: 'Two long sides, two short!',
      subtitleEs: '¡Dos lados largos y dos cortos!',
      speakEn: 'Rectangle!',
      speakEs: '¡Rectángulo!',
      introEn: "Rectangle! Let's trace a rectangle.",
      introEs: '¡Rectángulo! Vamos a trazar un rectángulo.',
      celebrateEn: 'Great job! You traced a Rectangle!',
      celebrateEs: '¡Excelente! ¡Trazaste un Rectángulo!',
      fillColor: 'rgba(82, 183, 136, 0.09)',
      strokes: ['M 15 30 L 85 30 L 85 70 L 15 70 Z']
    },
    {
      id: 'shape-oval',
      label: 'Oval',
      labelEs: 'Óvalo',
      glyph: '🥚',
      emoji: '🥚',
      subtitleEn: 'Like a little egg!',
      subtitleEs: '¡Como un huevito!',
      speakEn: 'Oval!',
      speakEs: '¡Óvalo!',
      introEn: "Oval! Let's trace an oval.",
      introEs: '¡Óvalo! Vamos a trazar un óvalo.',
      celebrateEn: 'Wonderful! You traced an Oval!',
      celebrateEs: '¡Maravilloso! ¡Trazaste un Óvalo!',
      fillColor: 'rgba(255, 146, 76, 0.09)',
      strokes: ['M 50 24 A 35 26 0 1 1 49.99 24 Z']
    },
    {
      id: 'shape-moon',
      label: 'Moon',
      labelEs: 'Luna',
      glyph: '🌙',
      emoji: '🌙',
      subtitleEn: 'Shining in the night!',
      subtitleEs: '¡Brilla en la noche!',
      speakEn: 'Moon!',
      speakEs: '¡Luna!',
      introEn: "Moon! Let's trace a moon.",
      introEs: '¡Luna! Vamos a trazar una luna.',
      celebrateEn: 'Goodnight moon! You traced a Moon!',
      celebrateEs: '¡Buenas noches! ¡Trazaste una Luna!',
      fillColor: 'rgba(255, 202, 58, 0.11)',
      strokes: ['M 64 19 A 31 31 0 1 0 64 81 A 23 23 0 1 1 64 19 Z']
    },
    {
      id: 'shape-cloud',
      label: 'Cloud',
      labelEs: 'Nube',
      glyph: '☁️',
      emoji: '☁️',
      subtitleEn: 'Fluffy in the sky!',
      subtitleEs: '¡Suavecita en el cielo!',
      speakEn: 'Cloud!',
      speakEs: '¡Nube!',
      introEn: "Cloud! Let's trace a fluffy cloud.",
      introEs: '¡Nube! Vamos a trazar una nube.',
      celebrateEn: 'So fluffy! You traced a Cloud!',
      celebrateEs: '¡Qué suave! ¡Trazaste una Nube!',
      fillColor: 'rgba(59, 158, 255, 0.09)',
      strokes: ['M 27 72 L 73 72 A 13 13 0 0 0 75 47 A 17 17 0 0 0 43 39 A 14 14 0 0 0 26 49 A 11 11 0 0 0 27 72 Z']
    }
  ],

  upper: [
    { id: 'U-A', label: 'A', glyph: 'A', emoji: '🍎', word: 'Apple', wordEs: 'Abeja', strokes: ['M 50 18 L 22 82', 'M 50 18 L 78 82', 'M 32 60 L 68 60'] },
    { id: 'U-B', label: 'B', glyph: 'B', emoji: '🐻', word: 'Bear', wordEs: 'Ballena', strokes: ['M 28 18 L 28 82', 'M 28 18 L 58 18 C 74 18 74 49 58 49 L 28 49', 'M 28 49 L 60 49 C 78 49 78 82 60 82 L 28 82'] },
    { id: 'U-C', label: 'C', glyph: 'C', emoji: '🐱', word: 'Cat', wordEs: 'Casa', strokes: ['M 76 30 C 66 15 32 15 24 38 C 18 55 24 82 54 82 C 66 82 73 76 77 69'] },
    { id: 'U-D', label: 'D', glyph: 'D', emoji: '🐶', word: 'Dog', wordEs: 'Delfín', strokes: ['M 28 18 L 28 82', 'M 28 18 L 52 18 C 82 18 82 82 52 82 L 28 82'] },
    { id: 'U-E', label: 'E', glyph: 'E', emoji: '🐘', word: 'Elephant', wordEs: 'Elefante', strokes: ['M 28 18 L 28 82', 'M 28 18 L 74 18', 'M 28 50 L 66 50', 'M 28 82 L 74 82'] },
    { id: 'U-F', label: 'F', glyph: 'F', emoji: '🐸', word: 'Frog', wordEs: 'Flor', strokes: ['M 28 18 L 28 82', 'M 28 18 L 74 18', 'M 28 50 L 64 50'] },
    { id: 'U-G', label: 'G', glyph: 'G', emoji: '🦒', word: 'Giraffe', wordEs: 'Gato', strokes: ['M 76 30 C 66 15 30 16 23 42 C 18 62 30 82 54 82 C 70 82 77 72 77 54 L 54 54'] },
    { id: 'U-H', label: 'H', glyph: 'H', emoji: '🐴', word: 'Horse', wordEs: 'Helado', strokes: ['M 26 18 L 26 82', 'M 74 18 L 74 82', 'M 26 50 L 74 50'] },
    { id: 'U-I', label: 'I', glyph: 'I', emoji: '🍦', word: 'Ice Cream', wordEs: 'Iguana', strokes: ['M 50 18 L 50 82', 'M 32 18 L 68 18', 'M 32 82 L 68 82'] },
    { id: 'U-J', label: 'J', glyph: 'J', emoji: '🪼', word: 'Jellyfish', wordEs: 'Jirafa', strokes: ['M 64 18 L 64 64 C 64 84 34 86 28 68', 'M 44 18 L 78 18'] },
    { id: 'U-K', label: 'K', glyph: 'K', emoji: '🪁', word: 'Kite', wordEs: 'Koala', strokes: ['M 28 18 L 28 82', 'M 74 18 L 28 52', 'M 40 43 L 76 82'] },
    { id: 'U-L', label: 'L', glyph: 'L', emoji: '🦁', word: 'Lion', wordEs: 'León', strokes: ['M 28 18 L 28 82 L 74 82'] },
    { id: 'U-M', label: 'M', glyph: 'M', emoji: '🐵', word: 'Monkey', wordEs: 'Mono', strokes: ['M 20 82 L 20 18 L 50 58 L 80 18 L 80 82'] },
    { id: 'U-N', label: 'N', glyph: 'N', emoji: '🪺', word: 'Nest', wordEs: 'Nube', strokes: ['M 25 82 L 25 18 L 75 82 L 75 18'] },
    { id: 'U-O', label: 'O', glyph: 'O', emoji: '🦉', word: 'Owl', wordEs: 'Oso', strokes: ['M 50 18 A 30 32 0 1 1 49.99 18 Z'] },
    { id: 'U-P', label: 'P', glyph: 'P', emoji: '🐼', word: 'Panda', wordEs: 'Panda', strokes: ['M 28 18 L 28 82', 'M 28 18 L 58 18 C 78 18 78 52 58 52 L 28 52'] },
    { id: 'U-Q', label: 'Q', glyph: 'Q', emoji: '👑', word: 'Queen', wordEs: 'Queso', strokes: ['M 50 18 A 30 31 0 1 1 49.99 18 Z', 'M 58 64 L 80 84'] },
    { id: 'U-R', label: 'R', glyph: 'R', emoji: '🌈', word: 'Rainbow', wordEs: 'Rana', strokes: ['M 28 18 L 28 82', 'M 28 18 L 56 18 C 76 18 76 50 56 50 L 28 50', 'M 52 50 L 76 82'] },
    { id: 'U-S', label: 'S', glyph: 'S', emoji: '☀️', word: 'Sun', wordEs: 'Sol', strokes: ['M 72 28 C 66 16 32 15 28 32 C 25 46 46 48 56 52 C 74 58 76 76 62 81 C 46 86 30 80 25 70'] },
    { id: 'U-T', label: 'T', glyph: 'T', emoji: '🐢', word: 'Turtle', wordEs: 'Tortuga', strokes: ['M 20 18 L 80 18', 'M 50 18 L 50 82'] },
    { id: 'U-U', label: 'U', glyph: 'U', emoji: '☂️', word: 'Umbrella', wordEs: 'Uvas', strokes: ['M 26 18 L 26 58 C 26 86 74 86 74 58 L 74 18'] },
    { id: 'U-V', label: 'V', glyph: 'V', emoji: '🎻', word: 'Violin', wordEs: 'Vaca', strokes: ['M 22 18 L 50 82 L 78 18'] },
    { id: 'U-W', label: 'W', glyph: 'W', emoji: '🐳', word: 'Whale', wordEs: 'Wafle', strokes: ['M 16 18 L 32 82 L 50 42 L 68 82 L 84 18'] },
    { id: 'U-X', label: 'X', glyph: 'X', emoji: '🎹', word: 'Xylophone', wordEs: 'Xilófono', strokes: ['M 24 18 L 76 82', 'M 76 18 L 24 82'] },
    { id: 'U-Y', label: 'Y', glyph: 'Y', emoji: '🧶', word: 'Yarn', wordEs: 'Yoyo', strokes: ['M 22 18 L 50 50 L 78 18', 'M 50 50 L 50 82'] },
    { id: 'U-Z', label: 'Z', glyph: 'Z', emoji: '🦓', word: 'Zebra', wordEs: 'Zapato', strokes: ['M 24 18 L 76 18 L 24 82 L 76 82'] }
  ],

  lower: [
    { id: 'L-a', label: 'a', glyph: 'a', emoji: '🍎', word: 'Apple', wordEs: 'Abeja', strokes: ['M 68 42 C 56 30 28 34 28 58 C 28 80 56 84 68 68', 'M 68 38 L 68 82'] },
    { id: 'L-b', label: 'b', glyph: 'b', emoji: '🐻', word: 'Bear', wordEs: 'Ballena', strokes: ['M 30 16 L 30 82', 'M 30 50 C 44 34 74 38 74 59 C 74 80 44 84 30 70'] },
    { id: 'L-c', label: 'c', glyph: 'c', emoji: '🐱', word: 'Cat', wordEs: 'Casa', strokes: ['M 72 44 C 60 32 30 36 28 58 C 26 80 58 84 72 72'] },
    { id: 'L-d', label: 'd', glyph: 'd', emoji: '🐶', word: 'Dog', wordEs: 'Delfín', strokes: ['M 70 16 L 70 82', 'M 70 50 C 56 34 26 38 26 59 C 26 80 56 84 70 70'] },
    { id: 'L-e', label: 'e', glyph: 'e', emoji: '🐘', word: 'Elephant', wordEs: 'Elefante', strokes: ['M 28 58 L 74 58 C 74 36 30 32 28 58 C 26 82 60 84 72 73'] },
    { id: 'L-f', label: 'f', glyph: 'f', emoji: '🐸', word: 'Frog', wordEs: 'Flor', strokes: ['M 68 22 C 52 14 44 24 44 38 L 44 82', 'M 30 46 L 64 46'] },
    { id: 'L-g', label: 'g', glyph: 'g', emoji: '🦒', word: 'Giraffe', wordEs: 'Gato', strokes: ['M 68 42 C 54 30 28 34 28 54 C 28 74 54 78 68 64', 'M 68 38 L 68 76 C 68 92 40 94 30 84'] },
    { id: 'L-h', label: 'h', glyph: 'h', emoji: '🐴', word: 'Horse', wordEs: 'Helado', strokes: ['M 30 16 L 30 82', 'M 30 52 C 42 36 70 36 70 54 L 70 82'] },
    { id: 'L-i', label: 'i', glyph: 'i', emoji: '🍦', word: 'Ice Cream', wordEs: 'Iguana', strokes: ['M 50 40 L 50 82', 'M 50 22 A 3 3 0 1 1 49.9 22 Z'] },
    { id: 'L-j', label: 'j', glyph: 'j', emoji: '🪼', word: 'Jellyfish', wordEs: 'Jirafa', strokes: ['M 56 40 L 56 76 C 56 90 36 92 30 82', 'M 56 22 A 3 3 0 1 1 55.9 22 Z'] },
    { id: 'L-k', label: 'k', glyph: 'k', emoji: '🪁', word: 'Kite', wordEs: 'Koala', strokes: ['M 30 16 L 30 82', 'M 68 40 L 30 62', 'M 42 55 L 70 82'] },
    { id: 'L-l', label: 'l', glyph: 'l', emoji: '🦁', word: 'Lion', wordEs: 'León', strokes: ['M 50 16 L 50 82'] },
    { id: 'L-m', label: 'm', glyph: 'm', emoji: '🐵', word: 'Monkey', wordEs: 'Mono', strokes: ['M 18 40 L 18 82', 'M 18 52 C 26 36 50 36 50 54 L 50 82', 'M 50 52 C 58 36 82 36 82 54 L 82 82'] },
    { id: 'L-n', label: 'n', glyph: 'n', emoji: '🪺', word: 'Nest', wordEs: 'Nube', strokes: ['M 30 40 L 30 82', 'M 30 52 C 42 36 70 36 70 54 L 70 82'] },
    { id: 'L-o', label: 'o', glyph: 'o', emoji: '🦉', word: 'Owl', wordEs: 'Oso', strokes: ['M 50 38 A 22 22 0 1 1 49.99 38 Z'] },
    { id: 'L-p', label: 'p', glyph: 'p', emoji: '🐼', word: 'Panda', wordEs: 'Panda', strokes: ['M 30 38 L 30 90', 'M 30 48 C 44 34 72 38 72 56 C 72 74 44 78 30 64'] },
    { id: 'L-q', label: 'q', glyph: 'q', emoji: '👑', word: 'Queen', wordEs: 'Queso', strokes: ['M 70 38 L 70 90', 'M 70 48 C 56 34 28 38 28 56 C 28 74 56 78 70 64'] },
    { id: 'L-r', label: 'r', glyph: 'r', emoji: '🌈', word: 'Rainbow', wordEs: 'Rana', strokes: ['M 34 40 L 34 82', 'M 34 54 C 42 38 62 36 70 44'] },
    { id: 'L-s', label: 's', glyph: 's', emoji: '☀️', word: 'Sun', wordEs: 'Sol', strokes: ['M 68 44 C 60 34 34 34 32 46 C 30 56 68 58 68 70 C 68 82 38 84 30 74'] },
    { id: 'L-t', label: 't', glyph: 't', emoji: '🐢', word: 'Turtle', wordEs: 'Tortuga', strokes: ['M 48 18 L 48 74 C 48 82 58 84 66 80', 'M 32 40 L 66 40'] },
    { id: 'L-u', label: 'u', glyph: 'u', emoji: '☂️', word: 'Umbrella', wordEs: 'Uvas', strokes: ['M 28 40 L 28 66 C 28 84 70 84 70 66 L 70 40 L 70 82'] },
    { id: 'L-v', label: 'v', glyph: 'v', emoji: '🎻', word: 'Violin', wordEs: 'Vaca', strokes: ['M 26 40 L 50 82 L 74 40'] },
    { id: 'L-w', label: 'w', glyph: 'w', emoji: '🐳', word: 'Whale', wordEs: 'Wafle', strokes: ['M 18 40 L 34 82 L 50 52 L 66 82 L 82 40'] },
    { id: 'L-x', label: 'x', glyph: 'x', emoji: '🎹', word: 'Xylophone', wordEs: 'Xilófono', strokes: ['M 28 40 L 72 82', 'M 72 40 L 28 82'] },
    { id: 'L-y', label: 'y', glyph: 'y', emoji: '🧶', word: 'Yarn', wordEs: 'Yoyo', strokes: ['M 28 40 L 50 74', 'M 72 40 L 38 90'] },
    { id: 'L-z', label: 'z', glyph: 'z', emoji: '🦓', word: 'Zebra', wordEs: 'Zapato', strokes: ['M 28 40 L 72 40 L 28 82 L 72 82'] }
  ],

  numbers: [
    { id: 'N-1', label: '1', glyph: '1', emoji: '1️⃣', word: 'One', wordEs: 'Uno', strokes: ['M 42 28 L 54 18 L 54 82', 'M 34 82 L 70 82'] },
    { id: 'N-2', label: '2', glyph: '2', emoji: '2️⃣', word: 'Two', wordEs: 'Dos', strokes: ['M 28 32 C 28 16 72 16 72 34 C 72 48 52 58 26 82 L 76 82'] },
    { id: 'N-3', label: '3', glyph: '3', emoji: '3️⃣', word: 'Three', wordEs: 'Tres', strokes: ['M 28 24 C 36 16 70 16 70 33 C 70 46 54 49 44 49 C 58 49 74 54 74 68 C 74 84 36 86 26 74'] },
    { id: 'N-4', label: '4', glyph: '4', emoji: '4️⃣', word: 'Four', wordEs: 'Cuatro', strokes: ['M 62 18 L 24 62 L 78 62', 'M 62 18 L 62 82'] },
    { id: 'N-5', label: '5', glyph: '5', emoji: '5️⃣', word: 'Five', wordEs: 'Cinco', strokes: ['M 72 18 L 32 18 L 28 48 C 44 40 74 44 74 64 C 74 82 44 86 26 76'] },
    { id: 'N-6', label: '6', glyph: '6', emoji: '6️⃣', word: 'Six', wordEs: 'Seis', strokes: ['M 68 22 C 42 14 26 36 26 60 C 26 82 54 86 68 74 C 78 62 72 46 52 46 C 36 46 28 54 26 62'] },
    { id: 'N-7', label: '7', glyph: '7', emoji: '7️⃣', word: 'Seven', wordEs: 'Siete', strokes: ['M 24 18 L 76 18 L 42 82'] },
    { id: 'N-8', label: '8', glyph: '8', emoji: '8️⃣', word: 'Eight', wordEs: 'Ocho', strokes: ['M 50 48 C 28 48 28 18 50 18 C 72 18 72 48 50 48 C 24 48 24 82 50 82 C 76 82 76 48 50 48'] },
    { id: 'N-9', label: '9', glyph: '9', emoji: '9️⃣', word: 'Nine', wordEs: 'Nueve', strokes: ['M 70 38 C 70 18 30 18 30 38 C 30 56 58 58 70 44', 'M 70 38 L 70 64 C 70 84 44 86 32 78'] },
    { id: 'N-10', label: '10', glyph: '10', emoji: '🔟', word: 'Ten', wordEs: 'Diez', strokes: ['M 22 30 L 32 18 L 32 82', 'M 66 18 A 19 32 0 1 1 65.99 18 Z'] }
  ]
};

// Tag shapes with kind = 'shape'
window.TRACE_DATA.shapes.forEach((item) => {
  item.kind = 'shape';
});

// Enrich letter items with English & Spanish spoken phrases
['upper', 'lower'].forEach((group) => {
  const isLower = group === 'lower';
  window.TRACE_DATA[group].forEach((item) => {
    const letterName = item.label.toUpperCase();
    item.kind = 'letter';
    item.subtitleEn = `${item.label} is for ${item.word}`;
    item.subtitleEs = `${item.label} de ${item.wordEs}`;
    item.speakEn = `Letter ${letterName}! ${letterName} is for ${item.word}.`;
    item.speakEs = `¡Letra ${letterName}! ${letterName} de ${item.wordEs}.`;
    item.introEn = isLower
      ? `Little ${letterName}! ${letterName} is for ${item.word}.`
      : `Letter ${letterName}! ${letterName} is for ${item.word}.`;
    item.introEs = isLower
      ? `¡Letra ${letterName} minúscula! ${letterName} de ${item.wordEs}.`
      : `¡Letra ${letterName}! ${letterName} de ${item.wordEs}.`;
    item.celebrateEn = `Great job! You traced the letter ${letterName}! ${letterName} is for ${item.word}!`;
    item.celebrateEs = `¡Muy bien! ¡Trazaste la letra ${letterName}! ¡${letterName} de ${item.wordEs}!`;
    item.fillColor = 'rgba(255, 122, 89, 0.04)';
  });
});

// Enrich number items (1–10) with English & Spanish spoken phrases
window.TRACE_DATA.numbers.forEach((item) => {
  item.kind = 'number';
  item.subtitleEn = `Number ${item.word}`;
  item.subtitleEs = `Número ${item.wordEs}`;
  item.speakEn = `Number ${item.word}!`;
  item.speakEs = `¡Número ${item.wordEs}!`;
  item.introEn = `Number ${item.word}! Let's trace ${item.word}.`;
  item.introEs = `¡Número ${item.wordEs}! Vamos a trazar el ${item.wordEs}.`;
  item.celebrateEn = `Yay! You traced the number ${item.word}!`;
  item.celebrateEs = `¡Muy bien! ¡Trazaste el número ${item.wordEs}!`;
  item.fillColor = 'rgba(59, 158, 255, 0.06)';
});

// Combined flat list of all shapes, letters, and numbers
window.TRACE_ALL_ITEMS = [
  ...window.TRACE_DATA.shapes,
  ...window.TRACE_DATA.numbers,
  ...window.TRACE_DATA.upper,
  ...window.TRACE_DATA.lower
];
