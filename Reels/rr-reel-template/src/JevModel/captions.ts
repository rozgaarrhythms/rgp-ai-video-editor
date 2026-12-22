export interface Word {
  text: string;
  start: number;
  end: number;
}

export interface CaptionChunk {
  text: string;
  start: number;
  end: number;
  words: Word[];
}

export const CAPTIONS: CaptionChunk[] = [
  {
    "text": "This is Jev from",
    "start": 0.0,
    "end": 1.46,
    "words": [
      {
        "text": "This",
        "start": 0.0,
        "end": 0.3
      },
      {
        "text": "is",
        "start": 0.3,
        "end": 0.5
      },
      {
        "text": "Jev",
        "start": 0.5,
        "end": 1.04
      },
      {
        "text": "from",
        "start": 1.04,
        "end": 1.46
      }
    ]
  },
  {
    "text": "Type Safe AI.",
    "start": 1.46,
    "end": 2.3,
    "words": [
      {
        "text": "Type",
        "start": 1.46,
        "end": 1.74
      },
      {
        "text": "Safe",
        "start": 1.74,
        "end": 2.0
      },
      {
        "text": "AI.",
        "start": 2.0,
        "end": 2.3
      }
    ]
  },
  {
    "text": "So someone commented this",
    "start": 2.8,
    "end": 4.08,
    "words": [
      {
        "text": "So",
        "start": 2.8,
        "end": 2.88
      },
      {
        "text": "someone",
        "start": 2.88,
        "end": 3.32
      },
      {
        "text": "commented",
        "start": 3.32,
        "end": 3.8
      },
      {
        "text": "this",
        "start": 3.8,
        "end": 4.08
      }
    ]
  },
  {
    "text": "on my real.",
    "start": 4.08,
    "end": 4.92,
    "words": [
      {
        "text": "on",
        "start": 4.08,
        "end": 4.28
      },
      {
        "text": "my",
        "start": 4.28,
        "end": 4.5
      },
      {
        "text": "real.",
        "start": 4.5,
        "end": 4.92
      }
    ]
  },
  {
    "text": "I know man,",
    "start": 5.16,
    "end": 5.58,
    "words": [
      {
        "text": "I",
        "start": 5.16,
        "end": 5.26
      },
      {
        "text": "know",
        "start": 5.26,
        "end": 5.38
      },
      {
        "text": "man,",
        "start": 5.38,
        "end": 5.58
      }
    ]
  },
  {
    "text": "it's getting tiring but",
    "start": 5.86,
    "end": 7.54,
    "words": [
      {
        "text": "it's",
        "start": 5.86,
        "end": 6.58
      },
      {
        "text": "getting",
        "start": 6.58,
        "end": 6.68
      },
      {
        "text": "tiring",
        "start": 6.68,
        "end": 7.24
      },
      {
        "text": "but",
        "start": 7.24,
        "end": 7.54
      }
    ]
  },
  {
    "text": "you don't have to",
    "start": 7.54,
    "end": 8.4,
    "words": [
      {
        "text": "you",
        "start": 7.54,
        "end": 7.98
      },
      {
        "text": "don't",
        "start": 7.98,
        "end": 8.12
      },
      {
        "text": "have",
        "start": 8.12,
        "end": 8.3
      },
      {
        "text": "to",
        "start": 8.3,
        "end": 8.4
      }
    ]
  },
  {
    "text": "follow along if you",
    "start": 8.4,
    "end": 9.06,
    "words": [
      {
        "text": "follow",
        "start": 8.4,
        "end": 8.56
      },
      {
        "text": "along",
        "start": 8.56,
        "end": 8.82
      },
      {
        "text": "if",
        "start": 8.82,
        "end": 8.98
      },
      {
        "text": "you",
        "start": 8.98,
        "end": 9.06
      }
    ]
  },
  {
    "text": "don't want to get",
    "start": 9.06,
    "end": 9.98,
    "words": [
      {
        "text": "don't",
        "start": 9.06,
        "end": 9.28
      },
      {
        "text": "want",
        "start": 9.28,
        "end": 9.64
      },
      {
        "text": "to",
        "start": 9.64,
        "end": 9.86
      },
      {
        "text": "get",
        "start": 9.86,
        "end": 9.98
      }
    ]
  },
  {
    "text": "into AI and stuff.",
    "start": 9.98,
    "end": 10.84,
    "words": [
      {
        "text": "into",
        "start": 9.98,
        "end": 10.22
      },
      {
        "text": "AI",
        "start": 10.22,
        "end": 10.4
      },
      {
        "text": "and",
        "start": 10.4,
        "end": 10.64
      },
      {
        "text": "stuff.",
        "start": 10.64,
        "end": 10.84
      }
    ]
  },
  {
    "text": "But for people who",
    "start": 11.18,
    "end": 11.92,
    "words": [
      {
        "text": "But",
        "start": 11.18,
        "end": 11.24
      },
      {
        "text": "for",
        "start": 11.24,
        "end": 11.52
      },
      {
        "text": "people",
        "start": 11.52,
        "end": 11.72
      },
      {
        "text": "who",
        "start": 11.72,
        "end": 11.92
      }
    ]
  },
  {
    "text": "want to,",
    "start": 11.92,
    "end": 12.38,
    "words": [
      {
        "text": "want",
        "start": 11.92,
        "end": 12.14
      },
      {
        "text": "to,",
        "start": 12.14,
        "end": 12.38
      }
    ]
  },
  {
    "text": "a new model just",
    "start": 12.56,
    "end": 13.34,
    "words": [
      {
        "text": "a",
        "start": 12.56,
        "end": 12.6
      },
      {
        "text": "new",
        "start": 12.6,
        "end": 12.82
      },
      {
        "text": "model",
        "start": 12.82,
        "end": 13.1
      },
      {
        "text": "just",
        "start": 13.1,
        "end": 13.34
      }
    ]
  },
  {
    "text": "came in,",
    "start": 13.34,
    "end": 13.84,
    "words": [
      {
        "text": "came",
        "start": 13.34,
        "end": 13.6
      },
      {
        "text": "in,",
        "start": 13.6,
        "end": 13.84
      }
    ]
  },
  {
    "text": "it's called Jev.",
    "start": 13.96,
    "end": 14.98,
    "words": [
      {
        "text": "it's",
        "start": 13.96,
        "end": 14.16
      },
      {
        "text": "called",
        "start": 14.16,
        "end": 14.32
      },
      {
        "text": "Jev.",
        "start": 14.32,
        "end": 14.98
      }
    ]
  },
  {
    "text": "It's kind of a",
    "start": 15.18,
    "end": 15.76,
    "words": [
      {
        "text": "It's",
        "start": 15.18,
        "end": 15.4
      },
      {
        "text": "kind",
        "start": 15.4,
        "end": 15.58
      },
      {
        "text": "of",
        "start": 15.58,
        "end": 15.68
      },
      {
        "text": "a",
        "start": 15.68,
        "end": 15.76
      }
    ]
  },
  {
    "text": "different model.",
    "start": 15.76,
    "end": 16.26,
    "words": [
      {
        "text": "different",
        "start": 15.76,
        "end": 15.96
      },
      {
        "text": "model.",
        "start": 15.96,
        "end": 16.26
      }
    ]
  },
  {
    "text": "It doesn't write code,",
    "start": 16.48,
    "end": 17.64,
    "words": [
      {
        "text": "It",
        "start": 16.48,
        "end": 16.52
      },
      {
        "text": "doesn't",
        "start": 16.52,
        "end": 16.96
      },
      {
        "text": "write",
        "start": 16.96,
        "end": 17.36
      },
      {
        "text": "code,",
        "start": 17.36,
        "end": 17.64
      }
    ]
  },
  {
    "text": "it doesn't reason.",
    "start": 17.8,
    "end": 18.38,
    "words": [
      {
        "text": "it",
        "start": 17.8,
        "end": 17.84
      },
      {
        "text": "doesn't",
        "start": 17.84,
        "end": 18.16
      },
      {
        "text": "reason.",
        "start": 18.16,
        "end": 18.38
      }
    ]
  },
  {
    "text": "It doesn't even give",
    "start": 18.86,
    "end": 19.52,
    "words": [
      {
        "text": "It",
        "start": 18.86,
        "end": 18.98
      },
      {
        "text": "doesn't",
        "start": 18.98,
        "end": 19.2
      },
      {
        "text": "even",
        "start": 19.2,
        "end": 19.34
      },
      {
        "text": "give",
        "start": 19.34,
        "end": 19.52
      }
    ]
  },
  {
    "text": "you a normal answer.",
    "start": 19.52,
    "end": 20.34,
    "words": [
      {
        "text": "you",
        "start": 19.52,
        "end": 19.68
      },
      {
        "text": "a",
        "start": 19.68,
        "end": 19.76
      },
      {
        "text": "normal",
        "start": 19.76,
        "end": 20.02
      },
      {
        "text": "answer.",
        "start": 20.02,
        "end": 20.34
      }
    ]
  },
  {
    "text": "So why are people",
    "start": 20.62,
    "end": 21.58,
    "words": [
      {
        "text": "So",
        "start": 20.62,
        "end": 20.76
      },
      {
        "text": "why",
        "start": 20.76,
        "end": 21.14
      },
      {
        "text": "are",
        "start": 21.14,
        "end": 21.34
      },
      {
        "text": "people",
        "start": 21.34,
        "end": 21.58
      }
    ]
  },
  {
    "text": "talking about it?",
    "start": 21.58,
    "end": 22.48,
    "words": [
      {
        "text": "talking",
        "start": 21.58,
        "end": 21.96
      },
      {
        "text": "about",
        "start": 21.96,
        "end": 22.22
      },
      {
        "text": "it?",
        "start": 22.22,
        "end": 22.48
      }
    ]
  },
  {
    "text": "But here is the",
    "start": 23.06,
    "end": 23.92,
    "words": [
      {
        "text": "But",
        "start": 23.06,
        "end": 23.22
      },
      {
        "text": "here",
        "start": 23.22,
        "end": 23.72
      },
      {
        "text": "is",
        "start": 23.72,
        "end": 23.84
      },
      {
        "text": "the",
        "start": 23.84,
        "end": 23.92
      }
    ]
  },
  {
    "text": "interesting part about this",
    "start": 23.92,
    "end": 24.98,
    "words": [
      {
        "text": "interesting",
        "start": 23.92,
        "end": 24.28
      },
      {
        "text": "part",
        "start": 24.28,
        "end": 24.52
      },
      {
        "text": "about",
        "start": 24.52,
        "end": 24.76
      },
      {
        "text": "this",
        "start": 24.76,
        "end": 24.98
      }
    ]
  },
  {
    "text": "model. Jev is what",
    "start": 24.98,
    "end": 26.66,
    "words": [
      {
        "text": "model.",
        "start": 24.98,
        "end": 25.22
      },
      {
        "text": "Jev",
        "start": 25.22,
        "end": 26.18
      },
      {
        "text": "is",
        "start": 26.18,
        "end": 26.38
      },
      {
        "text": "what",
        "start": 26.38,
        "end": 26.66
      }
    ]
  },
  {
    "text": "you can think of",
    "start": 26.66,
    "end": 27.4,
    "words": [
      {
        "text": "you",
        "start": 26.66,
        "end": 26.84
      },
      {
        "text": "can",
        "start": 26.84,
        "end": 26.96
      },
      {
        "text": "think",
        "start": 26.96,
        "end": 27.2
      },
      {
        "text": "of",
        "start": 27.2,
        "end": 27.4
      }
    ]
  },
  {
    "text": "it as a semantic",
    "start": 27.4,
    "end": 28.76,
    "words": [
      {
        "text": "it",
        "start": 27.4,
        "end": 27.54
      },
      {
        "text": "as",
        "start": 27.54,
        "end": 27.82
      },
      {
        "text": "a",
        "start": 27.82,
        "end": 27.98
      },
      {
        "text": "semantic",
        "start": 27.98,
        "end": 28.76
      }
    ]
  },
  {
    "text": "decision maker for you.",
    "start": 28.76,
    "end": 30.16,
    "words": [
      {
        "text": "decision",
        "start": 28.76,
        "end": 29.34
      },
      {
        "text": "maker",
        "start": 29.34,
        "end": 29.66
      },
      {
        "text": "for",
        "start": 29.66,
        "end": 29.92
      },
      {
        "text": "you.",
        "start": 29.92,
        "end": 30.16
      }
    ]
  },
  {
    "text": "In plain words,",
    "start": 30.46,
    "end": 31.28,
    "words": [
      {
        "text": "In",
        "start": 30.46,
        "end": 30.54
      },
      {
        "text": "plain",
        "start": 30.54,
        "end": 30.84
      },
      {
        "text": "words,",
        "start": 30.84,
        "end": 31.28
      }
    ]
  },
  {
    "text": "it does not overthink",
    "start": 31.72,
    "end": 32.8,
    "words": [
      {
        "text": "it",
        "start": 31.72,
        "end": 31.86
      },
      {
        "text": "does",
        "start": 31.86,
        "end": 32.04
      },
      {
        "text": "not",
        "start": 32.04,
        "end": 32.28
      },
      {
        "text": "overthink",
        "start": 32.28,
        "end": 32.8
      }
    ]
  },
  {
    "text": "for your decisions.",
    "start": 32.8,
    "end": 33.6,
    "words": [
      {
        "text": "for",
        "start": 32.8,
        "end": 33.02
      },
      {
        "text": "your",
        "start": 33.02,
        "end": 33.2
      },
      {
        "text": "decisions.",
        "start": 33.2,
        "end": 33.6
      }
    ]
  },
  {
    "text": "It makes decisions on",
    "start": 33.86,
    "end": 35.24,
    "words": [
      {
        "text": "It",
        "start": 33.86,
        "end": 33.94
      },
      {
        "text": "makes",
        "start": 33.94,
        "end": 34.32
      },
      {
        "text": "decisions",
        "start": 34.32,
        "end": 34.94
      },
      {
        "text": "on",
        "start": 34.94,
        "end": 35.24
      }
    ]
  },
  {
    "text": "your behalf.",
    "start": 35.24,
    "end": 35.78,
    "words": [
      {
        "text": "your",
        "start": 35.24,
        "end": 35.42
      },
      {
        "text": "behalf.",
        "start": 35.42,
        "end": 35.78
      }
    ]
  },
  {
    "text": "Now if you compare",
    "start": 36.22,
    "end": 36.92,
    "words": [
      {
        "text": "Now",
        "start": 36.22,
        "end": 36.34
      },
      {
        "text": "if",
        "start": 36.34,
        "end": 36.56
      },
      {
        "text": "you",
        "start": 36.56,
        "end": 36.64
      },
      {
        "text": "compare",
        "start": 36.64,
        "end": 36.92
      }
    ]
  },
  {
    "text": "it to a Gemini,",
    "start": 36.92,
    "end": 38.02,
    "words": [
      {
        "text": "it",
        "start": 36.92,
        "end": 37.12
      },
      {
        "text": "to",
        "start": 37.12,
        "end": 37.38
      },
      {
        "text": "a",
        "start": 37.38,
        "end": 37.6
      },
      {
        "text": "Gemini,",
        "start": 37.6,
        "end": 38.02
      }
    ]
  },
  {
    "text": "Claude or Open AI",
    "start": 38.48,
    "end": 39.82,
    "words": [
      {
        "text": "Claude",
        "start": 38.48,
        "end": 39.08
      },
      {
        "text": "or",
        "start": 39.08,
        "end": 39.32
      },
      {
        "text": "Open",
        "start": 39.32,
        "end": 39.64
      },
      {
        "text": "AI",
        "start": 39.64,
        "end": 39.82
      }
    ]
  },
  {
    "text": "model, honestly it's not",
    "start": 39.82,
    "end": 41.74,
    "words": [
      {
        "text": "model,",
        "start": 39.82,
        "end": 40.26
      },
      {
        "text": "honestly",
        "start": 40.9,
        "end": 41.38
      },
      {
        "text": "it's",
        "start": 41.38,
        "end": 41.58
      },
      {
        "text": "not",
        "start": 41.58,
        "end": 41.74
      }
    ]
  },
  {
    "text": "a good comparison.",
    "start": 41.74,
    "end": 43.28,
    "words": [
      {
        "text": "a",
        "start": 41.74,
        "end": 42.04
      },
      {
        "text": "good",
        "start": 42.04,
        "end": 42.68
      },
      {
        "text": "comparison.",
        "start": 42.68,
        "end": 43.28
      }
    ]
  },
  {
    "text": "But if you have",
    "start": 43.54,
    "end": 44.18,
    "words": [
      {
        "text": "But",
        "start": 43.54,
        "end": 43.62
      },
      {
        "text": "if",
        "start": 43.62,
        "end": 43.84
      },
      {
        "text": "you",
        "start": 43.84,
        "end": 44.0
      },
      {
        "text": "have",
        "start": 44.0,
        "end": 44.18
      }
    ]
  },
  {
    "text": "to, you basically give",
    "start": 44.18,
    "end": 45.42,
    "words": [
      {
        "text": "to,",
        "start": 44.18,
        "end": 44.48
      },
      {
        "text": "you",
        "start": 44.74,
        "end": 44.88
      },
      {
        "text": "basically",
        "start": 44.88,
        "end": 45.28
      },
      {
        "text": "give",
        "start": 45.28,
        "end": 45.42
      }
    ]
  },
  {
    "text": "them a problem and",
    "start": 45.42,
    "end": 46.3,
    "words": [
      {
        "text": "them",
        "start": 45.42,
        "end": 45.58
      },
      {
        "text": "a",
        "start": 45.58,
        "end": 45.7
      },
      {
        "text": "problem",
        "start": 45.7,
        "end": 45.98
      },
      {
        "text": "and",
        "start": 45.98,
        "end": 46.3
      }
    ]
  },
  {
    "text": "they are like,",
    "start": 46.3,
    "end": 46.86,
    "words": [
      {
        "text": "they",
        "start": 46.3,
        "end": 46.54
      },
      {
        "text": "are",
        "start": 46.54,
        "end": 46.66
      },
      {
        "text": "like,",
        "start": 46.66,
        "end": 46.86
      }
    ]
  },
  {
    "text": "give me a second.",
    "start": 47.32,
    "end": 48.1,
    "words": [
      {
        "text": "give",
        "start": 47.32,
        "end": 47.62
      },
      {
        "text": "me",
        "start": 47.62,
        "end": 47.74
      },
      {
        "text": "a",
        "start": 47.74,
        "end": 47.82
      },
      {
        "text": "second.",
        "start": 47.82,
        "end": 48.1
      }
    ]
  },
  {
    "text": "I will think about",
    "start": 48.36,
    "end": 48.96,
    "words": [
      {
        "text": "I",
        "start": 48.36,
        "end": 48.46
      },
      {
        "text": "will",
        "start": 48.46,
        "end": 48.56
      },
      {
        "text": "think",
        "start": 48.56,
        "end": 48.72
      },
      {
        "text": "about",
        "start": 48.72,
        "end": 48.96
      }
    ]
  },
  {
    "text": "this problem and answer",
    "start": 48.96,
    "end": 50.04,
    "words": [
      {
        "text": "this",
        "start": 48.96,
        "end": 49.12
      },
      {
        "text": "problem",
        "start": 49.12,
        "end": 49.48
      },
      {
        "text": "and",
        "start": 49.48,
        "end": 49.68
      },
      {
        "text": "answer",
        "start": 49.68,
        "end": 50.04
      }
    ]
  },
  {
    "text": "you accordingly.",
    "start": 50.04,
    "end": 50.9,
    "words": [
      {
        "text": "you",
        "start": 50.04,
        "end": 50.26
      },
      {
        "text": "accordingly.",
        "start": 50.26,
        "end": 50.9
      }
    ]
  },
  {
    "text": "That's because they are",
    "start": 51.34,
    "end": 52.06,
    "words": [
      {
        "text": "That's",
        "start": 51.34,
        "end": 51.56
      },
      {
        "text": "because",
        "start": 51.56,
        "end": 51.72
      },
      {
        "text": "they",
        "start": 51.72,
        "end": 51.94
      },
      {
        "text": "are",
        "start": 51.94,
        "end": 52.06
      }
    ]
  },
  {
    "text": "generative language models.",
    "start": 52.06,
    "end": 53.52,
    "words": [
      {
        "text": "generative",
        "start": 52.06,
        "end": 52.76
      },
      {
        "text": "language",
        "start": 52.76,
        "end": 53.14
      },
      {
        "text": "models.",
        "start": 53.14,
        "end": 53.52
      }
    ]
  },
  {
    "text": "They generate tokens one",
    "start": 53.52,
    "end": 55.5,
    "words": [
      {
        "text": "They",
        "start": 53.52,
        "end": 54.14
      },
      {
        "text": "generate",
        "start": 54.14,
        "end": 54.52
      },
      {
        "text": "tokens",
        "start": 54.52,
        "end": 54.96
      },
      {
        "text": "one",
        "start": 54.96,
        "end": 55.5
      }
    ]
  },
  {
    "text": "after the other.",
    "start": 55.5,
    "end": 56.26,
    "words": [
      {
        "text": "after",
        "start": 55.5,
        "end": 55.86
      },
      {
        "text": "the",
        "start": 55.86,
        "end": 56.0
      },
      {
        "text": "other.",
        "start": 56.0,
        "end": 56.26
      }
    ]
  },
  {
    "text": "But Jev takes a",
    "start": 56.72,
    "end": 57.7,
    "words": [
      {
        "text": "But",
        "start": 56.72,
        "end": 56.72
      },
      {
        "text": "Jev",
        "start": 56.72,
        "end": 57.28
      },
      {
        "text": "takes",
        "start": 57.28,
        "end": 57.5
      },
      {
        "text": "a",
        "start": 57.5,
        "end": 57.7
      }
    ]
  },
  {
    "text": "different approach.",
    "start": 57.7,
    "end": 58.32,
    "words": [
      {
        "text": "different",
        "start": 57.7,
        "end": 57.88
      },
      {
        "text": "approach.",
        "start": 57.88,
        "end": 58.32
      }
    ]
  },
  {
    "text": "You give it context",
    "start": 58.66,
    "end": 59.52,
    "words": [
      {
        "text": "You",
        "start": 58.66,
        "end": 58.74
      },
      {
        "text": "give",
        "start": 58.74,
        "end": 58.88
      },
      {
        "text": "it",
        "start": 58.88,
        "end": 59.04
      },
      {
        "text": "context",
        "start": 59.04,
        "end": 59.52
      }
    ]
  },
  {
    "text": "and a set of",
    "start": 59.52,
    "end": 60.32,
    "words": [
      {
        "text": "and",
        "start": 59.52,
        "end": 59.92
      },
      {
        "text": "a",
        "start": 59.92,
        "end": 60.02
      },
      {
        "text": "set",
        "start": 60.02,
        "end": 60.18
      },
      {
        "text": "of",
        "start": 60.18,
        "end": 60.32
      }
    ]
  },
  {
    "text": "possible decisions and it",
    "start": 60.32,
    "end": 61.98,
    "words": [
      {
        "text": "possible",
        "start": 60.32,
        "end": 60.68
      },
      {
        "text": "decisions",
        "start": 60.68,
        "end": 61.26
      },
      {
        "text": "and",
        "start": 61.26,
        "end": 61.82
      },
      {
        "text": "it",
        "start": 61.82,
        "end": 61.98
      }
    ]
  },
  {
    "text": "returns something structured like",
    "start": 61.98,
    "end": 64.12,
    "words": [
      {
        "text": "returns",
        "start": 61.98,
        "end": 62.42
      },
      {
        "text": "something",
        "start": 62.42,
        "end": 63.04
      },
      {
        "text": "structured",
        "start": 63.04,
        "end": 63.56
      },
      {
        "text": "like",
        "start": 63.56,
        "end": 64.12
      }
    ]
  },
  {
    "text": "choice A,",
    "start": 64.12,
    "end": 65.08,
    "words": [
      {
        "text": "choice",
        "start": 64.12,
        "end": 64.7
      },
      {
        "text": "A,",
        "start": 64.7,
        "end": 65.08
      }
    ]
  },
  {
    "text": "which is 72%,",
    "start": 65.24,
    "end": 66.34,
    "words": [
      {
        "text": "which",
        "start": 65.24,
        "end": 65.34
      },
      {
        "text": "is",
        "start": 65.34,
        "end": 65.44
      },
      {
        "text": "72%,",
        "start": 65.44,
        "end": 66.34
      }
    ]
  },
  {
    "text": "choice B,",
    "start": 66.34,
    "end": 66.88,
    "words": [
      {
        "text": "choice",
        "start": 66.34,
        "end": 66.64
      },
      {
        "text": "B,",
        "start": 66.64,
        "end": 66.88
      }
    ]
  },
  {
    "text": "which is 9%,",
    "start": 67.06,
    "end": 68.08,
    "words": [
      {
        "text": "which",
        "start": 67.06,
        "end": 67.16
      },
      {
        "text": "is",
        "start": 67.16,
        "end": 67.26
      },
      {
        "text": "9%,",
        "start": 67.26,
        "end": 68.08
      }
    ]
  },
  {
    "text": "choice C,",
    "start": 68.08,
    "end": 68.66,
    "words": [
      {
        "text": "choice",
        "start": 68.08,
        "end": 68.36
      },
      {
        "text": "C,",
        "start": 68.36,
        "end": 68.66
      }
    ]
  },
  {
    "text": "which is almost 90%.",
    "start": 68.76,
    "end": 70.58,
    "words": [
      {
        "text": "which",
        "start": 68.76,
        "end": 68.92
      },
      {
        "text": "is",
        "start": 68.92,
        "end": 69.16
      },
      {
        "text": "almost",
        "start": 69.16,
        "end": 69.6
      },
      {
        "text": "90%.",
        "start": 69.6,
        "end": 70.58
      }
    ]
  },
  {
    "text": "So technically,",
    "start": 70.58,
    "end": 71.24,
    "words": [
      {
        "text": "So",
        "start": 70.58,
        "end": 70.74
      },
      {
        "text": "technically,",
        "start": 70.74,
        "end": 71.24
      }
    ]
  },
  {
    "text": "Jev is producing type",
    "start": 71.82,
    "end": 73.4,
    "words": [
      {
        "text": "Jev",
        "start": 71.82,
        "end": 72.06
      },
      {
        "text": "is",
        "start": 72.06,
        "end": 72.26
      },
      {
        "text": "producing",
        "start": 72.26,
        "end": 72.8
      },
      {
        "text": "type",
        "start": 72.8,
        "end": 73.4
      }
    ]
  },
  {
    "text": "probabilistic decisions for you,",
    "start": 73.4,
    "end": 75.58,
    "words": [
      {
        "text": "probabilistic",
        "start": 73.4,
        "end": 74.26
      },
      {
        "text": "decisions",
        "start": 74.26,
        "end": 74.76
      },
      {
        "text": "for",
        "start": 74.76,
        "end": 75.18
      },
      {
        "text": "you,",
        "start": 75.18,
        "end": 75.58
      }
    ]
  },
  {
    "text": "rather than generating string",
    "start": 75.88,
    "end": 77.52,
    "words": [
      {
        "text": "rather",
        "start": 75.88,
        "end": 76.18
      },
      {
        "text": "than",
        "start": 76.18,
        "end": 76.5
      },
      {
        "text": "generating",
        "start": 76.5,
        "end": 76.96
      },
      {
        "text": "string",
        "start": 76.96,
        "end": 77.52
      }
    ]
  },
  {
    "text": "of text.",
    "start": 77.52,
    "end": 78.6,
    "words": [
      {
        "text": "of",
        "start": 77.52,
        "end": 78.14
      },
      {
        "text": "text.",
        "start": 78.14,
        "end": 78.6
      }
    ]
  },
  {
    "text": "And I know it",
    "start": 78.78,
    "end": 79.28,
    "words": [
      {
        "text": "And",
        "start": 78.78,
        "end": 78.92
      },
      {
        "text": "I",
        "start": 78.92,
        "end": 79.0
      },
      {
        "text": "know",
        "start": 79.0,
        "end": 79.14
      },
      {
        "text": "it",
        "start": 79.14,
        "end": 79.28
      }
    ]
  },
  {
    "text": "sounds boring until you",
    "start": 79.28,
    "end": 80.56,
    "words": [
      {
        "text": "sounds",
        "start": 79.28,
        "end": 79.56
      },
      {
        "text": "boring",
        "start": 79.56,
        "end": 79.92
      },
      {
        "text": "until",
        "start": 79.92,
        "end": 80.4
      },
      {
        "text": "you",
        "start": 80.4,
        "end": 80.56
      }
    ]
  },
  {
    "text": "put this inside an",
    "start": 80.56,
    "end": 81.56,
    "words": [
      {
        "text": "put",
        "start": 80.56,
        "end": 80.72
      },
      {
        "text": "this",
        "start": 80.72,
        "end": 80.94
      },
      {
        "text": "inside",
        "start": 80.94,
        "end": 81.32
      },
      {
        "text": "an",
        "start": 81.32,
        "end": 81.56
      }
    ]
  },
  {
    "text": "AI agent.",
    "start": 81.56,
    "end": 82.12,
    "words": [
      {
        "text": "AI",
        "start": 81.56,
        "end": 81.74
      },
      {
        "text": "agent.",
        "start": 81.74,
        "end": 82.12
      }
    ]
  },
  {
    "text": "Imagine your AI receives",
    "start": 82.12,
    "end": 83.74,
    "words": [
      {
        "text": "Imagine",
        "start": 82.12,
        "end": 82.72
      },
      {
        "text": "your",
        "start": 82.72,
        "end": 83.04
      },
      {
        "text": "AI",
        "start": 83.04,
        "end": 83.26
      },
      {
        "text": "receives",
        "start": 83.26,
        "end": 83.74
      }
    ]
  },
  {
    "text": "a customer complaint.",
    "start": 83.74,
    "end": 84.86,
    "words": [
      {
        "text": "a",
        "start": 83.74,
        "end": 83.98
      },
      {
        "text": "customer",
        "start": 83.98,
        "end": 84.34
      },
      {
        "text": "complaint.",
        "start": 84.34,
        "end": 84.86
      }
    ]
  },
  {
    "text": "You don't need to",
    "start": 85.24,
    "end": 85.72,
    "words": [
      {
        "text": "You",
        "start": 85.24,
        "end": 85.28
      },
      {
        "text": "don't",
        "start": 85.28,
        "end": 85.44
      },
      {
        "text": "need",
        "start": 85.44,
        "end": 85.58
      },
      {
        "text": "to",
        "start": 85.58,
        "end": 85.72
      }
    ]
  },
  {
    "text": "write an essay,",
    "start": 85.72,
    "end": 86.46,
    "words": [
      {
        "text": "write",
        "start": 85.72,
        "end": 85.86
      },
      {
        "text": "an",
        "start": 85.86,
        "end": 86.14
      },
      {
        "text": "essay,",
        "start": 86.14,
        "end": 86.46
      }
    ]
  },
  {
    "text": "which is the empathy",
    "start": 86.72,
    "end": 87.46,
    "words": [
      {
        "text": "which",
        "start": 86.72,
        "end": 86.88
      },
      {
        "text": "is",
        "start": 86.88,
        "end": 87.0
      },
      {
        "text": "the",
        "start": 87.0,
        "end": 87.16
      },
      {
        "text": "empathy",
        "start": 87.16,
        "end": 87.46
      }
    ]
  },
  {
    "text": "follow diagram,",
    "start": 87.46,
    "end": 88.28,
    "words": [
      {
        "text": "follow",
        "start": 87.46,
        "end": 87.9
      },
      {
        "text": "diagram,",
        "start": 87.9,
        "end": 88.28
      }
    ]
  },
  {
    "text": "which is,",
    "start": 88.42,
    "end": 88.76,
    "words": [
      {
        "text": "which",
        "start": 88.42,
        "end": 88.6
      },
      {
        "text": "is,",
        "start": 88.6,
        "end": 88.76
      }
    ]
  },
  {
    "text": "I'm sorry for your",
    "start": 88.8,
    "end": 89.58,
    "words": [
      {
        "text": "I'm",
        "start": 88.8,
        "end": 88.98
      },
      {
        "text": "sorry",
        "start": 88.98,
        "end": 89.18
      },
      {
        "text": "for",
        "start": 89.18,
        "end": 89.4
      },
      {
        "text": "your",
        "start": 89.4,
        "end": 89.58
      }
    ]
  },
  {
    "text": "loss. I'm sorry for",
    "start": 89.58,
    "end": 90.52,
    "words": [
      {
        "text": "loss.",
        "start": 89.58,
        "end": 89.78
      },
      {
        "text": "I'm",
        "start": 90.0,
        "end": 90.14
      },
      {
        "text": "sorry",
        "start": 90.14,
        "end": 90.32
      },
      {
        "text": "for",
        "start": 90.32,
        "end": 90.52
      }
    ]
  },
  {
    "text": "your trouble and blah",
    "start": 90.52,
    "end": 91.4,
    "words": [
      {
        "text": "your",
        "start": 90.52,
        "end": 90.68
      },
      {
        "text": "trouble",
        "start": 90.68,
        "end": 90.94
      },
      {
        "text": "and",
        "start": 90.94,
        "end": 91.22
      },
      {
        "text": "blah",
        "start": 91.22,
        "end": 91.4
      }
    ]
  },
  {
    "text": "blah blah.",
    "start": 91.4,
    "end": 91.76,
    "words": [
      {
        "text": "blah",
        "start": 91.4,
        "end": 91.58
      },
      {
        "text": "blah.",
        "start": 91.58,
        "end": 91.76
      }
    ]
  },
  {
    "text": "You as an operator,",
    "start": 92.0,
    "end": 92.82,
    "words": [
      {
        "text": "You",
        "start": 92.0,
        "end": 92.18
      },
      {
        "text": "as",
        "start": 92.18,
        "end": 92.36
      },
      {
        "text": "an",
        "start": 92.36,
        "end": 92.56
      },
      {
        "text": "operator,",
        "start": 92.56,
        "end": 92.82
      }
    ]
  },
  {
    "text": "you need to know",
    "start": 92.82,
    "end": 93.86,
    "words": [
      {
        "text": "you",
        "start": 92.82,
        "end": 93.12
      },
      {
        "text": "need",
        "start": 93.12,
        "end": 93.46
      },
      {
        "text": "to",
        "start": 93.46,
        "end": 93.66
      },
      {
        "text": "know",
        "start": 93.66,
        "end": 93.86
      }
    ]
  },
  {
    "text": "it's a refund,",
    "start": 93.86,
    "end": 94.78,
    "words": [
      {
        "text": "it's",
        "start": 93.86,
        "end": 94.42
      },
      {
        "text": "a",
        "start": 94.42,
        "end": 94.44
      },
      {
        "text": "refund,",
        "start": 94.44,
        "end": 94.78
      }
    ]
  },
  {
    "text": "escalation, something froze,",
    "start": 94.98,
    "end": 96.56,
    "words": [
      {
        "text": "escalation,",
        "start": 94.98,
        "end": 95.56
      },
      {
        "text": "something",
        "start": 95.88,
        "end": 96.26
      },
      {
        "text": "froze,",
        "start": 96.26,
        "end": 96.56
      }
    ]
  },
  {
    "text": "something broke or not.",
    "start": 96.8,
    "end": 97.62,
    "words": [
      {
        "text": "something",
        "start": 96.8,
        "end": 97.02
      },
      {
        "text": "broke",
        "start": 97.02,
        "end": 97.24
      },
      {
        "text": "or",
        "start": 97.24,
        "end": 97.44
      },
      {
        "text": "not.",
        "start": 97.44,
        "end": 97.62
      }
    ]
  },
  {
    "text": "So it comes down",
    "start": 98.04,
    "end": 99.1,
    "words": [
      {
        "text": "So",
        "start": 98.04,
        "end": 98.12
      },
      {
        "text": "it",
        "start": 98.12,
        "end": 98.54
      },
      {
        "text": "comes",
        "start": 98.54,
        "end": 98.9
      },
      {
        "text": "down",
        "start": 98.9,
        "end": 99.1
      }
    ]
  },
  {
    "text": "to a probabilistic approach,",
    "start": 99.1,
    "end": 100.48,
    "words": [
      {
        "text": "to",
        "start": 99.1,
        "end": 99.26
      },
      {
        "text": "a",
        "start": 99.26,
        "end": 99.36
      },
      {
        "text": "probabilistic",
        "start": 99.36,
        "end": 99.9
      },
      {
        "text": "approach,",
        "start": 99.9,
        "end": 100.48
      }
    ]
  },
  {
    "text": "right? And a decision",
    "start": 100.48,
    "end": 101.8,
    "words": [
      {
        "text": "right?",
        "start": 100.48,
        "end": 100.78
      },
      {
        "text": "And",
        "start": 101.14,
        "end": 101.36
      },
      {
        "text": "a",
        "start": 101.36,
        "end": 101.5
      },
      {
        "text": "decision",
        "start": 101.5,
        "end": 101.8
      }
    ]
  },
  {
    "text": "to make.",
    "start": 101.8,
    "end": 102.24,
    "words": [
      {
        "text": "to",
        "start": 101.8,
        "end": 102.06
      },
      {
        "text": "make.",
        "start": 102.06,
        "end": 102.24
      }
    ]
  },
  {
    "text": "And this is where",
    "start": 102.46,
    "end": 103.12,
    "words": [
      {
        "text": "And",
        "start": 102.46,
        "end": 102.58
      },
      {
        "text": "this",
        "start": 102.58,
        "end": 102.74
      },
      {
        "text": "is",
        "start": 102.74,
        "end": 102.86
      },
      {
        "text": "where",
        "start": 102.86,
        "end": 103.12
      }
    ]
  },
  {
    "text": "Jev gets interesting.",
    "start": 103.12,
    "end": 104.16,
    "words": [
      {
        "text": "Jev",
        "start": 103.12,
        "end": 103.38
      },
      {
        "text": "gets",
        "start": 103.38,
        "end": 103.54
      },
      {
        "text": "interesting.",
        "start": 103.54,
        "end": 104.16
      }
    ]
  },
  {
    "text": "Type -safe says that",
    "start": 104.38,
    "end": 105.7,
    "words": [
      {
        "text": "Type",
        "start": 104.38,
        "end": 104.56
      },
      {
        "text": "-safe",
        "start": 104.56,
        "end": 104.84
      },
      {
        "text": "says",
        "start": 104.84,
        "end": 105.14
      },
      {
        "text": "that",
        "start": 105.14,
        "end": 105.7
      }
    ]
  },
  {
    "text": "Jev can make these",
    "start": 105.7,
    "end": 107.18,
    "words": [
      {
        "text": "Jev",
        "start": 105.7,
        "end": 106.6
      },
      {
        "text": "can",
        "start": 106.6,
        "end": 106.74
      },
      {
        "text": "make",
        "start": 106.74,
        "end": 106.96
      },
      {
        "text": "these",
        "start": 106.96,
        "end": 107.18
      }
    ]
  },
  {
    "text": "decisions in around 50",
    "start": 107.18,
    "end": 108.4,
    "words": [
      {
        "text": "decisions",
        "start": 107.18,
        "end": 107.56
      },
      {
        "text": "in",
        "start": 107.56,
        "end": 107.8
      },
      {
        "text": "around",
        "start": 107.8,
        "end": 108.04
      },
      {
        "text": "50",
        "start": 108.04,
        "end": 108.4
      }
    ]
  },
  {
    "text": "to 500 milliseconds.",
    "start": 108.4,
    "end": 109.86,
    "words": [
      {
        "text": "to",
        "start": 108.4,
        "end": 108.78
      },
      {
        "text": "500",
        "start": 108.78,
        "end": 109.36
      },
      {
        "text": "milliseconds.",
        "start": 109.36,
        "end": 109.86
      }
    ]
  },
  {
    "text": "Because it generate it",
    "start": 109.86,
    "end": 111.26,
    "words": [
      {
        "text": "Because",
        "start": 109.86,
        "end": 110.44
      },
      {
        "text": "it",
        "start": 110.44,
        "end": 110.68
      },
      {
        "text": "generate",
        "start": 110.68,
        "end": 111.02
      },
      {
        "text": "it",
        "start": 111.02,
        "end": 111.26
      }
    ]
  },
  {
    "text": "possible outputs in parallel,",
    "start": 111.26,
    "end": 113.56,
    "words": [
      {
        "text": "possible",
        "start": 111.26,
        "end": 111.92
      },
      {
        "text": "outputs",
        "start": 111.92,
        "end": 112.68
      },
      {
        "text": "in",
        "start": 112.68,
        "end": 113.08
      },
      {
        "text": "parallel,",
        "start": 113.08,
        "end": 113.56
      }
    ]
  },
  {
    "text": "rather than generating text",
    "start": 113.86,
    "end": 115.1,
    "words": [
      {
        "text": "rather",
        "start": 113.86,
        "end": 114.1
      },
      {
        "text": "than",
        "start": 114.1,
        "end": 114.3
      },
      {
        "text": "generating",
        "start": 114.3,
        "end": 114.7
      },
      {
        "text": "text",
        "start": 114.7,
        "end": 115.1
      }
    ]
  },
  {
    "text": "token by token.",
    "start": 115.1,
    "end": 116.02,
    "words": [
      {
        "text": "token",
        "start": 115.1,
        "end": 115.46
      },
      {
        "text": "by",
        "start": 115.46,
        "end": 115.74
      },
      {
        "text": "token.",
        "start": 115.74,
        "end": 116.02
      }
    ]
  },
  {
    "text": "So instead of using",
    "start": 116.36,
    "end": 117.1,
    "words": [
      {
        "text": "So",
        "start": 116.36,
        "end": 116.42
      },
      {
        "text": "instead",
        "start": 116.42,
        "end": 116.72
      },
      {
        "text": "of",
        "start": 116.72,
        "end": 116.86
      },
      {
        "text": "using",
        "start": 116.86,
        "end": 117.1
      }
    ]
  },
  {
    "text": "a huge reasoning model",
    "start": 117.1,
    "end": 118.6,
    "words": [
      {
        "text": "a",
        "start": 117.1,
        "end": 117.32
      },
      {
        "text": "huge",
        "start": 117.32,
        "end": 117.66
      },
      {
        "text": "reasoning",
        "start": 117.66,
        "end": 118.2
      },
      {
        "text": "model",
        "start": 118.2,
        "end": 118.6
      }
    ]
  },
  {
    "text": "for tiny task,",
    "start": 118.6,
    "end": 119.72,
    "words": [
      {
        "text": "for",
        "start": 118.6,
        "end": 118.98
      },
      {
        "text": "tiny",
        "start": 118.98,
        "end": 119.42
      },
      {
        "text": "task,",
        "start": 119.42,
        "end": 119.72
      }
    ]
  },
  {
    "text": "Jev can become a",
    "start": 120.3,
    "end": 121.38,
    "words": [
      {
        "text": "Jev",
        "start": 120.3,
        "end": 120.52
      },
      {
        "text": "can",
        "start": 120.52,
        "end": 120.7
      },
      {
        "text": "become",
        "start": 120.7,
        "end": 121.08
      },
      {
        "text": "a",
        "start": 121.08,
        "end": 121.38
      }
    ]
  },
  {
    "text": "decision layer,",
    "start": 121.38,
    "end": 122.36,
    "words": [
      {
        "text": "decision",
        "start": 121.38,
        "end": 122.02
      },
      {
        "text": "layer,",
        "start": 122.02,
        "end": 122.36
      }
    ]
  },
  {
    "text": "kind of like a",
    "start": 122.64,
    "end": 123.2,
    "words": [
      {
        "text": "kind",
        "start": 122.64,
        "end": 122.8
      },
      {
        "text": "of",
        "start": 122.8,
        "end": 122.9
      },
      {
        "text": "like",
        "start": 122.9,
        "end": 123.08
      },
      {
        "text": "a",
        "start": 123.08,
        "end": 123.2
      }
    ]
  },
  {
    "text": "model advisory system,",
    "start": 123.2,
    "end": 124.24,
    "words": [
      {
        "text": "model",
        "start": 123.2,
        "end": 123.4
      },
      {
        "text": "advisory",
        "start": 123.4,
        "end": 123.82
      },
      {
        "text": "system,",
        "start": 123.82,
        "end": 124.24
      }
    ]
  },
  {
    "text": "where Jev decides and",
    "start": 124.5,
    "end": 125.98,
    "words": [
      {
        "text": "where",
        "start": 124.5,
        "end": 124.74
      },
      {
        "text": "Jev",
        "start": 124.74,
        "end": 125.24
      },
      {
        "text": "decides",
        "start": 125.24,
        "end": 125.54
      },
      {
        "text": "and",
        "start": 125.54,
        "end": 125.98
      }
    ]
  },
  {
    "text": "Claude, GPT,",
    "start": 125.98,
    "end": 126.96,
    "words": [
      {
        "text": "Claude,",
        "start": 125.98,
        "end": 126.46
      },
      {
        "text": "GPT,",
        "start": 126.66,
        "end": 126.96
      }
    ]
  },
  {
    "text": "Gemini can take the",
    "start": 127.6,
    "end": 128.76,
    "words": [
      {
        "text": "Gemini",
        "start": 127.6,
        "end": 128.08
      },
      {
        "text": "can",
        "start": 128.08,
        "end": 128.38
      },
      {
        "text": "take",
        "start": 128.38,
        "end": 128.58
      },
      {
        "text": "the",
        "start": 128.58,
        "end": 128.76
      }
    ]
  },
  {
    "text": "heavy lifting decisions.",
    "start": 128.76,
    "end": 129.58,
    "words": [
      {
        "text": "heavy",
        "start": 128.76,
        "end": 128.86
      },
      {
        "text": "lifting",
        "start": 128.86,
        "end": 129.14
      },
      {
        "text": "decisions.",
        "start": 129.14,
        "end": 129.58
      }
    ]
  },
  {
    "text": "And that is why",
    "start": 129.84,
    "end": 130.28,
    "words": [
      {
        "text": "And",
        "start": 129.84,
        "end": 129.9
      },
      {
        "text": "that",
        "start": 129.9,
        "end": 130.02
      },
      {
        "text": "is",
        "start": 130.02,
        "end": 130.14
      },
      {
        "text": "why",
        "start": 130.14,
        "end": 130.28
      }
    ]
  },
  {
    "text": "I will not ask",
    "start": 130.28,
    "end": 131.24,
    "words": [
      {
        "text": "I",
        "start": 130.28,
        "end": 130.52
      },
      {
        "text": "will",
        "start": 130.52,
        "end": 130.64
      },
      {
        "text": "not",
        "start": 130.64,
        "end": 130.8
      },
      {
        "text": "ask",
        "start": 130.8,
        "end": 131.24
      }
    ]
  },
  {
    "text": "which is better.",
    "start": 131.24,
    "end": 132.32,
    "words": [
      {
        "text": "which",
        "start": 131.24,
        "end": 131.58
      },
      {
        "text": "is",
        "start": 131.58,
        "end": 131.86
      },
      {
        "text": "better.",
        "start": 131.86,
        "end": 132.32
      }
    ]
  },
  {
    "text": "The better question is",
    "start": 132.76,
    "end": 134.04,
    "words": [
      {
        "text": "The",
        "start": 132.76,
        "end": 132.94
      },
      {
        "text": "better",
        "start": 132.94,
        "end": 133.12
      },
      {
        "text": "question",
        "start": 133.12,
        "end": 133.46
      },
      {
        "text": "is",
        "start": 133.46,
        "end": 134.04
      }
    ]
  },
  {
    "text": "do we really need",
    "start": 134.04,
    "end": 135.02,
    "words": [
      {
        "text": "do",
        "start": 134.04,
        "end": 134.44
      },
      {
        "text": "we",
        "start": 134.44,
        "end": 134.54
      },
      {
        "text": "really",
        "start": 134.54,
        "end": 134.78
      },
      {
        "text": "need",
        "start": 134.78,
        "end": 135.02
      }
    ]
  },
  {
    "text": "a giant language model",
    "start": 135.02,
    "end": 136.42,
    "words": [
      {
        "text": "a",
        "start": 135.02,
        "end": 135.26
      },
      {
        "text": "giant",
        "start": 135.26,
        "end": 135.66
      },
      {
        "text": "language",
        "start": 135.66,
        "end": 136.06
      },
      {
        "text": "model",
        "start": 136.06,
        "end": 136.42
      }
    ]
  },
  {
    "text": "for a tiniest problem",
    "start": 136.42,
    "end": 137.62,
    "words": [
      {
        "text": "for",
        "start": 136.42,
        "end": 136.66
      },
      {
        "text": "a",
        "start": 136.66,
        "end": 136.82
      },
      {
        "text": "tiniest",
        "start": 136.82,
        "end": 137.3
      },
      {
        "text": "problem",
        "start": 137.3,
        "end": 137.62
      }
    ]
  },
  {
    "text": "that we have in",
    "start": 137.62,
    "end": 138.52,
    "words": [
      {
        "text": "that",
        "start": 137.62,
        "end": 137.82
      },
      {
        "text": "we",
        "start": 137.82,
        "end": 138.02
      },
      {
        "text": "have",
        "start": 138.02,
        "end": 138.26
      },
      {
        "text": "in",
        "start": 138.26,
        "end": 138.52
      }
    ]
  },
  {
    "text": "our day to day",
    "start": 138.52,
    "end": 139.02,
    "words": [
      {
        "text": "our",
        "start": 138.52,
        "end": 138.66
      },
      {
        "text": "day",
        "start": 138.66,
        "end": 138.76
      },
      {
        "text": "to",
        "start": 138.76,
        "end": 138.9
      },
      {
        "text": "day",
        "start": 138.9,
        "end": 139.02
      }
    ]
  },
  {
    "text": "basis? Because if the",
    "start": 139.02,
    "end": 139.92,
    "words": [
      {
        "text": "basis?",
        "start": 139.02,
        "end": 139.36
      },
      {
        "text": "Because",
        "start": 139.56,
        "end": 139.66
      },
      {
        "text": "if",
        "start": 139.66,
        "end": 139.8
      },
      {
        "text": "the",
        "start": 139.8,
        "end": 139.92
      }
    ]
  },
  {
    "text": "answer is no,",
    "start": 139.92,
    "end": 140.8,
    "words": [
      {
        "text": "answer",
        "start": 139.92,
        "end": 140.18
      },
      {
        "text": "is",
        "start": 140.18,
        "end": 140.46
      },
      {
        "text": "no,",
        "start": 140.46,
        "end": 140.8
      }
    ]
  },
  {
    "text": "we might be looking",
    "start": 141.08,
    "end": 142.56,
    "words": [
      {
        "text": "we",
        "start": 141.08,
        "end": 141.44
      },
      {
        "text": "might",
        "start": 141.44,
        "end": 141.92
      },
      {
        "text": "be",
        "start": 141.92,
        "end": 142.22
      },
      {
        "text": "looking",
        "start": 142.22,
        "end": 142.56
      }
    ]
  },
  {
    "text": "to a very different",
    "start": 142.56,
    "end": 144.0,
    "words": [
      {
        "text": "to",
        "start": 142.56,
        "end": 143.36
      },
      {
        "text": "a",
        "start": 143.36,
        "end": 143.48
      },
      {
        "text": "very",
        "start": 143.48,
        "end": 143.66
      },
      {
        "text": "different",
        "start": 143.66,
        "end": 144.0
      }
    ]
  },
  {
    "text": "category of AI.",
    "start": 144.0,
    "end": 145.14,
    "words": [
      {
        "text": "category",
        "start": 144.0,
        "end": 144.54
      },
      {
        "text": "of",
        "start": 144.54,
        "end": 144.84
      },
      {
        "text": "AI.",
        "start": 144.84,
        "end": 145.14
      }
    ]
  },
  {
    "text": "Probably there will be",
    "start": 145.36,
    "end": 146.44,
    "words": [
      {
        "text": "Probably",
        "start": 145.36,
        "end": 145.68
      },
      {
        "text": "there",
        "start": 145.68,
        "end": 145.98
      },
      {
        "text": "will",
        "start": 145.98,
        "end": 146.2
      },
      {
        "text": "be",
        "start": 146.2,
        "end": 146.44
      }
    ]
  },
  {
    "text": "future launches coming in",
    "start": 146.44,
    "end": 148.28,
    "words": [
      {
        "text": "future",
        "start": 146.44,
        "end": 146.94
      },
      {
        "text": "launches",
        "start": 146.94,
        "end": 147.48
      },
      {
        "text": "coming",
        "start": 147.48,
        "end": 147.88
      },
      {
        "text": "in",
        "start": 147.88,
        "end": 148.28
      }
    ]
  },
  {
    "text": "this space,",
    "start": 148.28,
    "end": 148.72,
    "words": [
      {
        "text": "this",
        "start": 148.28,
        "end": 148.48
      },
      {
        "text": "space,",
        "start": 148.48,
        "end": 148.72
      }
    ]
  },
  {
    "text": "I think.",
    "start": 148.72,
    "end": 149.28,
    "words": [
      {
        "text": "I",
        "start": 148.72,
        "end": 149.0
      },
      {
        "text": "think.",
        "start": 149.0,
        "end": 149.28
      }
    ]
  },
  {
    "text": "And that's a good",
    "start": 149.82,
    "end": 150.8,
    "words": [
      {
        "text": "And",
        "start": 149.82,
        "end": 150.04
      },
      {
        "text": "that's",
        "start": 150.04,
        "end": 150.58
      },
      {
        "text": "a",
        "start": 150.58,
        "end": 150.66
      },
      {
        "text": "good",
        "start": 150.66,
        "end": 150.8
      }
    ]
  },
  {
    "text": "way to take on",
    "start": 150.8,
    "end": 151.8,
    "words": [
      {
        "text": "way",
        "start": 150.8,
        "end": 150.98
      },
      {
        "text": "to",
        "start": 150.98,
        "end": 151.12
      },
      {
        "text": "take",
        "start": 151.12,
        "end": 151.32
      },
      {
        "text": "on",
        "start": 151.32,
        "end": 151.8
      }
    ]
  },
  {
    "text": "this decision.",
    "start": 151.8,
    "end": 152.46,
    "words": [
      {
        "text": "this",
        "start": 151.8,
        "end": 152.0
      },
      {
        "text": "decision.",
        "start": 152.0,
        "end": 152.46
      }
    ]
  },
  {
    "text": "And if you want",
    "start": 152.98,
    "end": 153.56,
    "words": [
      {
        "text": "And",
        "start": 152.98,
        "end": 153.18
      },
      {
        "text": "if",
        "start": 153.18,
        "end": 153.36
      },
      {
        "text": "you",
        "start": 153.36,
        "end": 153.44
      },
      {
        "text": "want",
        "start": 153.44,
        "end": 153.56
      }
    ]
  },
  {
    "text": "to read the whole",
    "start": 153.56,
    "end": 154.3,
    "words": [
      {
        "text": "to",
        "start": 153.56,
        "end": 153.7
      },
      {
        "text": "read",
        "start": 153.7,
        "end": 153.88
      },
      {
        "text": "the",
        "start": 153.88,
        "end": 154.1
      },
      {
        "text": "whole",
        "start": 154.1,
        "end": 154.3
      }
    ]
  },
  {
    "text": "article, everything related to",
    "start": 154.3,
    "end": 156.94,
    "words": [
      {
        "text": "article,",
        "start": 154.3,
        "end": 154.76
      },
      {
        "text": "everything",
        "start": 155.7,
        "end": 156.18
      },
      {
        "text": "related",
        "start": 156.18,
        "end": 156.66
      },
      {
        "text": "to",
        "start": 156.66,
        "end": 156.94
      }
    ]
  },
  {
    "text": "Jev and what this",
    "start": 156.94,
    "end": 158.34,
    "words": [
      {
        "text": "Jev",
        "start": 156.94,
        "end": 157.3
      },
      {
        "text": "and",
        "start": 157.3,
        "end": 157.8
      },
      {
        "text": "what",
        "start": 157.8,
        "end": 158.1
      },
      {
        "text": "this",
        "start": 158.1,
        "end": 158.34
      }
    ]
  },
  {
    "text": "space is,",
    "start": 158.34,
    "end": 158.9,
    "words": [
      {
        "text": "space",
        "start": 158.34,
        "end": 158.56
      },
      {
        "text": "is,",
        "start": 158.56,
        "end": 158.9
      }
    ]
  },
  {
    "text": "just comment PDF and",
    "start": 159.06,
    "end": 160.14,
    "words": [
      {
        "text": "just",
        "start": 159.06,
        "end": 159.26
      },
      {
        "text": "comment",
        "start": 159.26,
        "end": 159.56
      },
      {
        "text": "PDF",
        "start": 159.56,
        "end": 159.94
      },
      {
        "text": "and",
        "start": 159.94,
        "end": 160.14
      }
    ]
  },
  {
    "text": "I'll send a PDF",
    "start": 160.14,
    "end": 160.9,
    "words": [
      {
        "text": "I'll",
        "start": 160.14,
        "end": 160.32
      },
      {
        "text": "send",
        "start": 160.32,
        "end": 160.44
      },
      {
        "text": "a",
        "start": 160.44,
        "end": 160.66
      },
      {
        "text": "PDF",
        "start": 160.66,
        "end": 160.9
      }
    ]
  },
  {
    "text": "where you can check",
    "start": 160.9,
    "end": 162.02,
    "words": [
      {
        "text": "where",
        "start": 160.9,
        "end": 161.12
      },
      {
        "text": "you",
        "start": 161.12,
        "end": 161.26
      },
      {
        "text": "can",
        "start": 161.26,
        "end": 161.4
      },
      {
        "text": "check",
        "start": 161.4,
        "end": 162.02
      }
    ]
  },
  {
    "text": "what this model is,",
    "start": 162.58,
    "end": 163.52,
    "words": [
      {
        "text": "what",
        "start": 162.58,
        "end": 162.84
      },
      {
        "text": "this",
        "start": 162.84,
        "end": 163.06
      },
      {
        "text": "model",
        "start": 163.06,
        "end": 163.26
      },
      {
        "text": "is,",
        "start": 163.26,
        "end": 163.52
      }
    ]
  },
  {
    "text": "how it performs and",
    "start": 163.58,
    "end": 164.36,
    "words": [
      {
        "text": "how",
        "start": 163.58,
        "end": 163.7
      },
      {
        "text": "it",
        "start": 163.7,
        "end": 163.82
      },
      {
        "text": "performs",
        "start": 163.82,
        "end": 164.08
      },
      {
        "text": "and",
        "start": 164.08,
        "end": 164.36
      }
    ]
  },
  {
    "text": "stuff like that.",
    "start": 164.36,
    "end": 165.22,
    "words": [
      {
        "text": "stuff",
        "start": 164.36,
        "end": 164.82
      },
      {
        "text": "like",
        "start": 164.82,
        "end": 165.02
      },
      {
        "text": "that.",
        "start": 165.02,
        "end": 165.22
      }
    ]
  }
];
