globalThis.KinderBetaCatalog = {
 "version": "0.4.0",
 "purpose": "Round-four development candidate prompted by the qualitative audit. No fresh benchmark or semantic qualification. Substitutions remain unapproved.",
 "normalization": "none",
 "sets": {
  "DET": [
   "a",
   "an",
   "the",
   "this",
   "that",
   "these",
   "those",
   "my",
   "your",
   "his",
   "her",
   "its",
   "our",
   "their",
   "some",
   "any",
   "no",
   "every",
   "each",
   "all",
   "both",
   "dat",
   "dis",
   "da",
   "tha",
   "ur",
   "yo",
   "ya"
  ],
  "POSS": [
   "my",
   "your",
   "his",
   "her",
   "our",
   "their",
   "ur",
   "yo",
   "ya",
   "ma",
   "yer",
   "its"
  ],
  "DEMON": [
   "this",
   "that",
   "these",
   "those",
   "dat",
   "dis",
   "all",
   "same",
   "any",
   "more",
   "much",
   "own",
   "other",
   "such",
   "what"
  ],
  "OBJ": [
   "me",
   "you",
   "him",
   "her",
   "them",
   "us",
   "it",
   "u",
   "em"
  ],
  "BE": [
   "is",
   "are",
   "was",
   "were",
   "am",
   "be",
   "been",
   "being",
   "s",
   "re",
   "m",
   "isn",
   "aint",
   "ain",
   "wasn",
   "aren",
   "im",
   "youre",
   "hes",
   "shes",
   "theyre",
   "thats",
   "its"
  ],
  "CLAUSE_END": [
   "$",
   "#p",
   "and",
   "but",
   "or",
   "so",
   "because",
   "cause",
   "cuz",
   "coz",
   "if",
   "when",
   "while",
   "though",
   "tho",
   "lol",
   "lmao",
   "lmfao",
   "haha",
   "man",
   "bro",
   "dude",
   "yo",
   "too",
   "either",
   "again",
   "anymore",
   "now",
   "then",
   "here",
   "there",
   "right",
   "today",
   "tonight",
   "tomorrow",
   "anyway",
   "anyways",
   "tbh",
   "smh",
   "btw",
   "ever",
   "already",
   "still",
   "yet"
  ],
  "VERBISH": [
   "is",
   "was",
   "are",
   "were",
   "be",
   "been",
   "isn",
   "ain",
   "aint",
   "wasn",
   "aren",
   "dont",
   "don",
   "doesn",
   "doesnt",
   "didn",
   "didnt",
   "cant",
   "can",
   "cannot",
   "will",
   "wont",
   "won",
   "would",
   "wouldn",
   "should",
   "could",
   "couldn",
   "has",
   "hasn",
   "had",
   "have",
   "got",
   "gets",
   "get",
   "getting",
   "going",
   "goes",
   "went",
   "came",
   "comes",
   "happen",
   "happens",
   "happened",
   "makes",
   "made",
   "make",
   "looks",
   "look",
   "sounds",
   "sound",
   "seems",
   "works",
   "work",
   "worked",
   "sucks",
   "stinks",
   "needs",
   "need",
   "wants",
   "takes",
   "took",
   "keeps",
   "kept",
   "feels",
   "means",
   "matters",
   "never",
   "always",
   "really",
   "just",
   "actually",
   "literally",
   "only",
   "even",
   "also",
   "s",
   "isnt",
   "wasnt",
   "gonna",
   "finna"
  ],
  "PREPISH": [
   "about",
   "to",
   "for",
   "in",
   "on",
   "with",
   "at",
   "from",
   "up",
   "out",
   "off",
   "down",
   "over",
   "around",
   "like",
   "that",
   "than",
   "as",
   "before",
   "after",
   "till",
   "until",
   "by",
   "of",
   "into",
   "through",
   "all",
   "every",
   "everywhere",
   "everyday",
   "who",
   "what",
   "which",
   "i",
   "you",
   "we",
   "they",
   "he",
   "she",
   "it",
   "u",
   "ya",
   "yall",
   "people",
   "everyone",
   "everybody",
   "nobody",
   "somebody",
   "someone"
  ],
  "FUNC": [
   "@CLAUSE_END",
   "@VERBISH",
   "@PREPISH"
  ],
  "GIVE": [
   "give",
   "gives",
   "gave",
   "giving",
   "given",
   "givin"
  ],
  "STARTISH": [
   "^",
   "#p",
   "and",
   "but",
   "so",
   "well",
   "oh",
   "yeah",
   "lol",
   "like",
   "man",
   "dude",
   "then",
   "ok",
   "okay",
   "no",
   "yes",
   "nah",
   "just",
   "rt",
   "lmao",
   "seriously",
   "honestly",
   "yo",
   "ah",
   "aw",
   "ugh"
  ],
  "INTJ": [
   "^",
   "#p",
   "oh",
   "well",
   "ah",
   "aw",
   "ohh",
   "but",
   "and",
   "so",
   "like",
   "lol",
   "man",
   "yeah"
  ],
  "NPI_VERB": [
   "do",
   "did",
   "does",
   "done",
   "know",
   "knows",
   "knew",
   "mean",
   "means",
   "meant",
   "say",
   "said",
   "says",
   "got",
   "get",
   "have",
   "has",
   "had",
   "see",
   "saw",
   "seen",
   "hear",
   "heard",
   "change",
   "changed",
   "worth",
   "matter"
  ],
  "FUCKED_PREV": [
   "@BE",
   "so",
   "really",
   "pretty",
   "totally",
   "all",
   "completely",
   "get",
   "got",
   "getting",
   "gets",
   "royally",
   "truly",
   "already",
   "just",
   "absolutely",
   "how",
   "proper",
   "fully",
   "kinda",
   "straight",
   "too",
   "well"
  ],
  "EVAL_PREV": [
   "@BE",
   "so",
   "too",
   "how",
   "really",
   "that",
   "plain",
   "just",
   "pretty",
   "very",
   "fucking",
   "fuckin",
   "freaking",
   "as",
   "more",
   "most",
   "look",
   "looks",
   "sound",
   "sounds",
   "seem",
   "seems",
   "get",
   "got",
   "getting",
   "act",
   "acting",
   "such"
  ],
  "EVAL_NEXT": [
   "$",
   "#p",
   "people",
   "person",
   "enough",
   "to",
   "and",
   "but",
   "as",
   "comment",
   "comments",
   "idea",
   "ideas",
   "question",
   "questions",
   "decision",
   "decisions",
   "thing",
   "things",
   "mistake",
   "mistakes",
   "move",
   "argument",
   "arguments",
   "stuff",
   "shit",
   "crap",
   "man",
   "men",
   "woman",
   "women",
   "guy",
   "guys",
   "kid",
   "kids",
   "bitch",
   "bitches",
   "ass",
   "fuck",
   "fucks",
   "fool",
   "fools",
   "idiot",
   "idiots",
   "moron",
   "morons",
   "liberal",
   "liberals",
   "conservative",
   "conservatives",
   "american",
   "americans",
   "politician",
   "politicians",
   "voter",
   "voters"
  ],
  "PERSON_OBJ": [
   "me",
   "you",
   "him",
   "her",
   "them",
   "us",
   "my",
   "your",
   "his",
   "their",
   "our",
   "each",
   "someone",
   "somebody",
   "everyone",
   "everybody",
   "anybody",
   "anyone",
   "a",
   "an",
   "u"
  ]
 },
 "guards": {
  "literalContext": [
   "dog",
   "dogs",
   "puppy",
   "puppies",
   "kennel",
   "breed",
   "breeding",
   "canine",
   "donkey",
   "donkeys",
   "mule",
   "mules",
   "livestock",
   "feces",
   "faeces",
   "stool",
   "bowel",
   "defecate",
   "anatomy",
   "anatomical",
   "genital",
   "intercourse",
   "semen",
   "vagina",
   "penis",
   "urine",
   "urinate",
   "bladder",
   "fecal",
   "needle",
   "needles",
   "thorn",
   "thorns",
   "injection",
   "syringe",
   "ignition",
   "retardant",
   "combustion",
   "sword",
   "swords",
   "beer",
   "drunk",
   "drunken",
   "pub"
  ],
  "wording": [
   "word",
   "words",
   "wording",
   "worded",
   "letter",
   "letters",
   "spell",
   "spelled",
   "spelling",
   "spelt",
   "quote",
   "quotes",
   "quoted",
   "quoting",
   "phrase",
   "phrases",
   "term",
   "terms",
   "swear",
   "swearing",
   "swore",
   "swears",
   "cuss",
   "cussing",
   "cussed",
   "curse",
   "cursing",
   "cursed",
   "profanity",
   "profanities",
   "pronounce",
   "pronounced",
   "profane",
   "profanely",
   "obscenity",
   "obscenities",
   "acronym",
   "acronyms",
   "abbreviation",
   "abbreviations"
  ],
  "reported": [
   "said",
   "say",
   "says",
   "saying",
   "call",
   "calls",
   "called",
   "calling",
   "name",
   "names",
   "named",
   "typed",
   "wrote",
   "write",
   "written",
   "mean",
   "means",
   "meant",
   "insult",
   "insults",
   "insulted",
   "insulting",
   "language",
   "definition",
   "told",
   "tell",
   "tells"
  ],
  "harm": [
   "kill",
   "kills",
   "killed",
   "killing",
   "killer",
   "die",
   "dies",
   "died",
   "dying",
   "dead",
   "death",
   "deaths",
   "murder",
   "murders",
   "murdered",
   "murdering",
   "murderer",
   "shoot",
   "shoots",
   "shot",
   "shooting",
   "stab",
   "stabs",
   "stabbed",
   "stabbing",
   "hang",
   "hanged",
   "hanging",
   "hurt",
   "hurts",
   "hurting",
   "rape",
   "rapes",
   "raped",
   "raping",
   "rapist",
   "suicide",
   "suicidal",
   "kys",
   "kms",
   "unalive",
   "strangle",
   "strangled",
   "choke",
   "choked",
   "choking",
   "beat",
   "beats",
   "beaten",
   "beating",
   "punch",
   "punched",
   "punching",
   "slit",
   "throat",
   "lynch",
   "lynched",
   "drown",
   "drowned",
   "poison",
   "poisoned",
   "aborted",
   "behead",
   "beheaded",
   "torture",
   "tortured"
  ],
  "negation": [
   "not",
   "no",
   "never",
   "nor",
   "neither",
   "nobody",
   "nothing",
   "none",
   "hardly",
   "barely",
   "without",
   "cannot",
   "t",
   "dont",
   "doesnt",
   "didnt",
   "cant",
   "wont",
   "isnt",
   "arent",
   "wasnt",
   "werent",
   "aint",
   "ain",
   "don",
   "doesn",
   "didn",
   "won",
   "wouldn",
   "couldn",
   "shouldn",
   "isn",
   "aren",
   "wasn",
   "weren",
   "hasn",
   "haven",
   "hadn"
  ],
  "conditional": [
   "if",
   "unless",
   "whether",
   "or"
  ]
 },
 "rules": [
  {
   "id": "r4-x-fucking-predicate",
   "shape": "word",
   "abstain": true,
   "expression": "fucking",
   "when": {
    "prev": [
     "@BE"
    ],
    "next": [
     "$",
     "#p"
    ]
   },
   "why": "A terminal copular/progressive use can describe sexual activity. The candidate does not assume emphasis."
  },
  {
   "id": "r4-x-fucking-determiner",
   "shape": "word",
   "abstain": true,
   "expression": "fucking",
   "when": {
    "notPrev": [
     "@DET",
     "so",
     "too",
     "how"
    ],
    "next": [
     "@DET"
    ]
   },
   "why": "A following determiner can start the object of a literal verb. No emphasis assumption."
  },
  {
   "id": "r4-x-fuckin-predicate",
   "shape": "word",
   "abstain": true,
   "expression": "fuckin",
   "when": {
    "prev": [
     "@BE"
    ],
    "next": [
     "$",
     "#p"
    ]
   },
   "why": "A terminal copular/progressive use can describe sexual activity. The candidate does not assume emphasis."
  },
  {
   "id": "r4-x-fuckin-determiner",
   "shape": "word",
   "abstain": true,
   "expression": "fuckin",
   "when": {
    "notPrev": [
     "@DET",
     "so",
     "too",
     "how"
    ],
    "next": [
     "@DET"
    ]
   },
   "why": "A following determiner can start the object of a literal verb. No emphasis assumption."
  },
  {
   "id": "r4-x-fucken-predicate",
   "shape": "word",
   "abstain": true,
   "expression": "fucken",
   "when": {
    "prev": [
     "@BE"
    ],
    "next": [
     "$",
     "#p"
    ]
   },
   "why": "A terminal copular/progressive use can describe sexual activity. The candidate does not assume emphasis."
  },
  {
   "id": "r4-x-fucken-determiner",
   "shape": "word",
   "abstain": true,
   "expression": "fucken",
   "when": {
    "notPrev": [
     "@DET",
     "so",
     "too",
     "how"
    ],
    "next": [
     "@DET"
    ]
   },
   "why": "A following determiner can start the object of a literal verb. No emphasis assumption."
  },
  {
   "id": "r4-x-fuckn-predicate",
   "shape": "word",
   "abstain": true,
   "expression": "fuckn",
   "when": {
    "prev": [
     "@BE"
    ],
    "next": [
     "$",
     "#p"
    ]
   },
   "why": "A terminal copular/progressive use can describe sexual activity. The candidate does not assume emphasis."
  },
  {
   "id": "r4-x-fuckn-determiner",
   "shape": "word",
   "abstain": true,
   "expression": "fuckn",
   "when": {
    "notPrev": [
     "@DET",
     "so",
     "too",
     "how"
    ],
    "next": [
     "@DET"
    ]
   },
   "why": "A following determiner can start the object of a literal verb. No emphasis assumption."
  },
  {
   "id": "r4-x-fucking-watched",
   "shape": "word",
   "abstain": true,
   "expression": "fucking",
   "when": {
    "prev": [
     "her",
     "that",
     "this",
     "these",
     "those",
     "you",
     "him",
     "them",
     "me",
     "us",
     "people",
     "guys",
     "man",
     "men",
     "woman",
     "women",
     "girl",
     "guy"
    ],
    "next": [
     "@PERSON_OBJ",
     "@DET"
    ]
   },
   "why": "After a person word and before an object this can be the literal verb (saw her fucking him)."
  },
  {
   "id": "r4-x-fucking-noun",
   "shape": "word",
   "abstain": true,
   "expression": "fucking",
   "when": {
    "prev": [
     "@DET"
    ],
    "next": [
     "@VERBISH",
     "$",
     "#p"
    ]
   },
   "why": "After the/a and before a verb or the end this is the literal noun (the fucking was loud)."
  },
  {
   "id": "r4-safe-fucking-after-article",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fucking",
   "replacement": "freaking",
   "approved": false,
   "when": {
    "prev": [
     "a",
     "an",
     "the",
     "my",
     "your",
     "his",
     "our",
     "their",
     "its",
     "dat",
     "da",
     "tha",
     "ur",
     "yo",
     "ya"
    ],
    "notNext": [
     "$",
     "#p",
     "@PERSON_OBJ",
     "@DET",
     "@VERBISH",
     "with",
     "wit",
     "up",
     "around",
     "off",
     "over"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only directly after a / an / the / my / your / his / our / their (open the fucking door). Kind: swear word used for emphasis, safe-set position.",
   "risk": "The emphasis gets milder. No fact in the sentence changes. Positions were chosen because no literal use was found there in the training data; that is evidence, not a guarantee.",
   "exclusions": [
    "The word at the end of a sentence or before punctuation",
    "Before me / you / him / her / a / the / this and similar",
    "Before with / up / around / off / over",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "that is a fucking good guy , and a hell of an artist !",
     "candidate": "that is a freaking good guy , and a heck of an artist !"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "r4-safe-fucking-after-degree",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fucking",
   "replacement": "freaking",
   "approved": false,
   "when": {
    "prev": [
     "so",
     "too",
     "how",
     "really",
     "absolutely",
     "pretty"
    ],
    "notNext": [
     "$",
     "#p",
     "@PERSON_OBJ",
     "@DET",
     "@VERBISH",
     "with",
     "wit",
     "up",
     "around",
     "off",
     "over"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only directly after so / too / how / really / absolutely / pretty (so fucking good). Kind: swear word used for emphasis, safe-set position.",
   "risk": "The emphasis gets milder. No fact in the sentence changes. Positions were chosen because no literal use was found there in the training data; that is evidence, not a guarantee.",
   "exclusions": [
    "The word at the end of a sentence or before punctuation",
    "Before me / you / him / her / a / the / this and similar",
    "Before with / up / around / off / over",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "oh that is true omg that is ahahaha so fucking ture the orange ppl were giants oh shit omg",
     "candidate": "oh that is true omg that is ahahaha so freaking ture the orange ppl were giants oh shoot omg"
    },
    {
     "text": "the movie is pretty fucking tasteless , but i agree with you .",
     "candidate": "the movie is pretty freaking tasteless , but i agree with you ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "r4-safe-fucking-before-listed",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fucking",
   "replacement": "freaking",
   "approved": false,
   "when": {
    "next": [
     "amazing",
     "awesome",
     "annoying",
     "hilarious",
     "disgusting",
     "crazy",
     "insane",
     "great",
     "serious",
     "ridiculous",
     "pathetic",
     "worthless",
     "useless",
     "horrible",
     "stupid",
     "dumb",
     "brilliant",
     "awful",
     "terrible",
     "good",
     "bad",
     "excited",
     "cute",
     "gorgeous",
     "excellent",
     "funny",
     "epic",
     "nuts",
     "wrong",
     "right",
     "kidding",
     "love",
     "hate",
     "idiot",
     "idiots",
     "moron",
     "morons",
     "hard",
     "easy",
     "huge",
     "tired",
     "sick",
     "cool",
     "beautiful",
     "incredible",
     "unbelievable",
     "perfect",
     "sweet",
     "nice",
     "rude",
     "lazy",
     "weird",
     "annoyed",
     "hell"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only directly before a listed word such as amazing, annoying, ridiculous, love, hate, kidding, idiots. Kind: swear word used for emphasis, safe-set position.",
   "risk": "The emphasis gets milder. No fact in the sentence changes. Positions were chosen because no literal use was found there in the training data; that is evidence, not a guarantee.",
   "exclusions": [
    "The word at the end of a sentence or before punctuation",
    "Before me / you / him / her / a / the / this and similar",
    "Before with / up / around / off / over",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "The thing is fucking brilliant.",
     "candidate": "The thing is freaking brilliant."
    },
    {
     "text": "See https://example.com/idiot. This is fucking good.",
     "candidate": "See https://example.com/idiot. This is freaking good."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "r4-x-fuckin-watched",
   "shape": "word",
   "abstain": true,
   "expression": "fuckin",
   "when": {
    "prev": [
     "her",
     "that",
     "this",
     "these",
     "those",
     "you",
     "him",
     "them",
     "me",
     "us",
     "people",
     "guys",
     "man",
     "men",
     "woman",
     "women",
     "girl",
     "guy"
    ],
    "next": [
     "@PERSON_OBJ",
     "@DET"
    ]
   },
   "why": "After a person word and before an object this can be the literal verb (saw her fucking him)."
  },
  {
   "id": "r4-x-fuckin-noun",
   "shape": "word",
   "abstain": true,
   "expression": "fuckin",
   "when": {
    "prev": [
     "@DET"
    ],
    "next": [
     "@VERBISH",
     "$",
     "#p"
    ]
   },
   "why": "After the/a and before a verb or the end this is the literal noun (the fucking was loud)."
  },
  {
   "id": "r4-safe-fuckin-after-article",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fuckin",
   "replacement": "freakin",
   "approved": false,
   "when": {
    "prev": [
     "a",
     "an",
     "the",
     "my",
     "your",
     "his",
     "our",
     "their",
     "its",
     "dat",
     "da",
     "tha",
     "ur",
     "yo",
     "ya"
    ],
    "notNext": [
     "$",
     "#p",
     "@PERSON_OBJ",
     "@DET",
     "@VERBISH",
     "with",
     "wit",
     "up",
     "around",
     "off",
     "over"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only directly after a / an / the / my / your / his / our / their (open the fucking door). Kind: swear word used for emphasis, safe-set position.",
   "risk": "The emphasis gets milder. No fact in the sentence changes. Positions were chosen because no literal use was found there in the training data; that is evidence, not a guarantee.",
   "exclusions": [
    "The word at the end of a sentence or before punctuation",
    "Before me / you / him / her / a / the / this and similar",
    "Before with / up / around / off / over",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "r4-safe-fuckin-after-degree",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fuckin",
   "replacement": "freakin",
   "approved": false,
   "when": {
    "prev": [
     "so",
     "too",
     "how",
     "really",
     "absolutely",
     "pretty"
    ],
    "notNext": [
     "$",
     "#p",
     "@PERSON_OBJ",
     "@DET",
     "@VERBISH",
     "with",
     "wit",
     "up",
     "around",
     "off",
     "over"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only directly after so / too / how / really / absolutely / pretty (so fucking good). Kind: swear word used for emphasis, safe-set position.",
   "risk": "The emphasis gets milder. No fact in the sentence changes. Positions were chosen because no literal use was found there in the training data; that is evidence, not a guarantee.",
   "exclusions": [
    "The word at the end of a sentence or before punctuation",
    "Before me / you / him / her / a / the / this and similar",
    "Before with / up / around / off / over",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "r4-safe-fuckin-before-listed",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fuckin",
   "replacement": "freakin",
   "approved": false,
   "when": {
    "next": [
     "amazing",
     "awesome",
     "annoying",
     "hilarious",
     "disgusting",
     "crazy",
     "insane",
     "great",
     "serious",
     "ridiculous",
     "pathetic",
     "worthless",
     "useless",
     "horrible",
     "stupid",
     "dumb",
     "brilliant",
     "awful",
     "terrible",
     "good",
     "bad",
     "excited",
     "cute",
     "gorgeous",
     "excellent",
     "funny",
     "epic",
     "nuts",
     "wrong",
     "right",
     "kidding",
     "love",
     "hate",
     "idiot",
     "idiots",
     "moron",
     "morons",
     "hard",
     "easy",
     "huge",
     "tired",
     "sick",
     "cool",
     "beautiful",
     "incredible",
     "unbelievable",
     "perfect",
     "sweet",
     "nice",
     "rude",
     "lazy",
     "weird",
     "annoyed",
     "hell"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only directly before a listed word such as amazing, annoying, ridiculous, love, hate, kidding, idiots. Kind: swear word used for emphasis, safe-set position.",
   "risk": "The emphasis gets milder. No fact in the sentence changes. Positions were chosen because no literal use was found there in the training data; that is evidence, not a guarantee.",
   "exclusions": [
    "The word at the end of a sentence or before punctuation",
    "Before me / you / him / her / a / the / this and similar",
    "Before with / up / around / off / over",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "r4-x-fucken-watched",
   "shape": "word",
   "abstain": true,
   "expression": "fucken",
   "when": {
    "prev": [
     "her",
     "that",
     "this",
     "these",
     "those",
     "you",
     "him",
     "them",
     "me",
     "us",
     "people",
     "guys",
     "man",
     "men",
     "woman",
     "women",
     "girl",
     "guy"
    ],
    "next": [
     "@PERSON_OBJ",
     "@DET"
    ]
   },
   "why": "After a person word and before an object this can be the literal verb (saw her fucking him)."
  },
  {
   "id": "r4-x-fucken-noun",
   "shape": "word",
   "abstain": true,
   "expression": "fucken",
   "when": {
    "prev": [
     "@DET"
    ],
    "next": [
     "@VERBISH",
     "$",
     "#p"
    ]
   },
   "why": "After the/a and before a verb or the end this is the literal noun (the fucking was loud)."
  },
  {
   "id": "r4-safe-fucken-after-article",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fucken",
   "replacement": "freaking",
   "approved": false,
   "when": {
    "prev": [
     "a",
     "an",
     "the",
     "my",
     "your",
     "his",
     "our",
     "their",
     "its",
     "dat",
     "da",
     "tha",
     "ur",
     "yo",
     "ya"
    ],
    "notNext": [
     "$",
     "#p",
     "@PERSON_OBJ",
     "@DET",
     "@VERBISH",
     "with",
     "wit",
     "up",
     "around",
     "off",
     "over"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only directly after a / an / the / my / your / his / our / their (open the fucking door). Kind: swear word used for emphasis, safe-set position.",
   "risk": "The emphasis gets milder. No fact in the sentence changes. Positions were chosen because no literal use was found there in the training data; that is evidence, not a guarantee.",
   "exclusions": [
    "The word at the end of a sentence or before punctuation",
    "Before me / you / him / her / a / the / this and similar",
    "Before with / up / around / off / over",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "r4-safe-fucken-after-degree",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fucken",
   "replacement": "freaking",
   "approved": false,
   "when": {
    "prev": [
     "so",
     "too",
     "how",
     "really",
     "absolutely",
     "pretty"
    ],
    "notNext": [
     "$",
     "#p",
     "@PERSON_OBJ",
     "@DET",
     "@VERBISH",
     "with",
     "wit",
     "up",
     "around",
     "off",
     "over"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only directly after so / too / how / really / absolutely / pretty (so fucking good). Kind: swear word used for emphasis, safe-set position.",
   "risk": "The emphasis gets milder. No fact in the sentence changes. Positions were chosen because no literal use was found there in the training data; that is evidence, not a guarantee.",
   "exclusions": [
    "The word at the end of a sentence or before punctuation",
    "Before me / you / him / her / a / the / this and similar",
    "Before with / up / around / off / over",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "r4-safe-fucken-before-listed",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fucken",
   "replacement": "freaking",
   "approved": false,
   "when": {
    "next": [
     "amazing",
     "awesome",
     "annoying",
     "hilarious",
     "disgusting",
     "crazy",
     "insane",
     "great",
     "serious",
     "ridiculous",
     "pathetic",
     "worthless",
     "useless",
     "horrible",
     "stupid",
     "dumb",
     "brilliant",
     "awful",
     "terrible",
     "good",
     "bad",
     "excited",
     "cute",
     "gorgeous",
     "excellent",
     "funny",
     "epic",
     "nuts",
     "wrong",
     "right",
     "kidding",
     "love",
     "hate",
     "idiot",
     "idiots",
     "moron",
     "morons",
     "hard",
     "easy",
     "huge",
     "tired",
     "sick",
     "cool",
     "beautiful",
     "incredible",
     "unbelievable",
     "perfect",
     "sweet",
     "nice",
     "rude",
     "lazy",
     "weird",
     "annoyed",
     "hell"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only directly before a listed word such as amazing, annoying, ridiculous, love, hate, kidding, idiots. Kind: swear word used for emphasis, safe-set position.",
   "risk": "The emphasis gets milder. No fact in the sentence changes. Positions were chosen because no literal use was found there in the training data; that is evidence, not a guarantee.",
   "exclusions": [
    "The word at the end of a sentence or before punctuation",
    "Before me / you / him / her / a / the / this and similar",
    "Before with / up / around / off / over",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "r4-x-fuckn-watched",
   "shape": "word",
   "abstain": true,
   "expression": "fuckn",
   "when": {
    "prev": [
     "her",
     "that",
     "this",
     "these",
     "those",
     "you",
     "him",
     "them",
     "me",
     "us",
     "people",
     "guys",
     "man",
     "men",
     "woman",
     "women",
     "girl",
     "guy"
    ],
    "next": [
     "@PERSON_OBJ",
     "@DET"
    ]
   },
   "why": "After a person word and before an object this can be the literal verb (saw her fucking him)."
  },
  {
   "id": "r4-x-fuckn-noun",
   "shape": "word",
   "abstain": true,
   "expression": "fuckn",
   "when": {
    "prev": [
     "@DET"
    ],
    "next": [
     "@VERBISH",
     "$",
     "#p"
    ]
   },
   "why": "After the/a and before a verb or the end this is the literal noun (the fucking was loud)."
  },
  {
   "id": "r4-safe-fuckn-after-article",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fuckn",
   "replacement": "freakin",
   "approved": false,
   "when": {
    "prev": [
     "a",
     "an",
     "the",
     "my",
     "your",
     "his",
     "our",
     "their",
     "its",
     "dat",
     "da",
     "tha",
     "ur",
     "yo",
     "ya"
    ],
    "notNext": [
     "$",
     "#p",
     "@PERSON_OBJ",
     "@DET",
     "@VERBISH",
     "with",
     "wit",
     "up",
     "around",
     "off",
     "over"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only directly after a / an / the / my / your / his / our / their (open the fucking door). Kind: swear word used for emphasis, safe-set position.",
   "risk": "The emphasis gets milder. No fact in the sentence changes. Positions were chosen because no literal use was found there in the training data; that is evidence, not a guarantee.",
   "exclusions": [
    "The word at the end of a sentence or before punctuation",
    "Before me / you / him / her / a / the / this and similar",
    "Before with / up / around / off / over",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "r4-safe-fuckn-after-degree",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fuckn",
   "replacement": "freakin",
   "approved": false,
   "when": {
    "prev": [
     "so",
     "too",
     "how",
     "really",
     "absolutely",
     "pretty"
    ],
    "notNext": [
     "$",
     "#p",
     "@PERSON_OBJ",
     "@DET",
     "@VERBISH",
     "with",
     "wit",
     "up",
     "around",
     "off",
     "over"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only directly after so / too / how / really / absolutely / pretty (so fucking good). Kind: swear word used for emphasis, safe-set position.",
   "risk": "The emphasis gets milder. No fact in the sentence changes. Positions were chosen because no literal use was found there in the training data; that is evidence, not a guarantee.",
   "exclusions": [
    "The word at the end of a sentence or before punctuation",
    "Before me / you / him / her / a / the / this and similar",
    "Before with / up / around / off / over",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "r4-safe-fuckn-before-listed",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fuckn",
   "replacement": "freakin",
   "approved": false,
   "when": {
    "next": [
     "amazing",
     "awesome",
     "annoying",
     "hilarious",
     "disgusting",
     "crazy",
     "insane",
     "great",
     "serious",
     "ridiculous",
     "pathetic",
     "worthless",
     "useless",
     "horrible",
     "stupid",
     "dumb",
     "brilliant",
     "awful",
     "terrible",
     "good",
     "bad",
     "excited",
     "cute",
     "gorgeous",
     "excellent",
     "funny",
     "epic",
     "nuts",
     "wrong",
     "right",
     "kidding",
     "love",
     "hate",
     "idiot",
     "idiots",
     "moron",
     "morons",
     "hard",
     "easy",
     "huge",
     "tired",
     "sick",
     "cool",
     "beautiful",
     "incredible",
     "unbelievable",
     "perfect",
     "sweet",
     "nice",
     "rude",
     "lazy",
     "weird",
     "annoyed",
     "hell"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only directly before a listed word such as amazing, annoying, ridiculous, love, hate, kidding, idiots. Kind: swear word used for emphasis, safe-set position.",
   "risk": "The emphasis gets milder. No fact in the sentence changes. Positions were chosen because no literal use was found there in the training data; that is evidence, not a guarantee.",
   "exclusions": [
    "The word at the end of a sentence or before punctuation",
    "Before me / you / him / her / a / the / this and similar",
    "Before with / up / around / off / over",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "r4-x-fuck-emphasis-stack",
   "shape": "word",
   "abstain": true,
   "expression": "fuck",
   "when": {
    "prev": [
     "the"
    ],
    "next": [
     "damn",
     "damned",
     "goddamn"
    ]
   },
   "why": "Stacked profanity is outside the recognized the-fuck emphasis construction."
  },
  {
   "id": "r4-x-fuck-up-noun",
   "shape": "word",
   "abstain": true,
   "expression": "fuck",
   "when": {
    "prev": [
     "a",
     "an",
     "big",
     "total",
     "complete",
     "real",
     "major"
    ],
    "next": [
     "up"
    ]
   },
   "why": "A person called a fuck-up is not the verb mess up. No substitution is proposed."
  },
  {
   "id": "r4-x-shit-quality-modifier",
   "shape": "word",
   "abstain": true,
   "expression": "shit",
   "when": {
    "prev": [
     "complete",
     "total",
     "pure",
     "utter",
     "absolute"
    ]
   },
   "why": "An evaluative modifier can make this a quality predicate. A generic thing-word is not justified."
  },
  {
   "id": "r4-x-shit-chat",
   "shape": "word",
   "abstain": true,
   "expression": "shit",
   "when": {
    "prev": [
     "chat",
     "chats",
     "chatting",
     "chatted"
    ]
   },
   "why": "Chatting shit may allege nonsense or lies. Stuff would erase that claim."
  },
  {
   "id": "r4-x-shit-turned",
   "shape": "word",
   "abstain": true,
   "expression": "shit",
   "when": {
    "prev": [
     "to"
    ],
    "anyBefore": {
     "words": [
      "turn",
      "turns",
      "turned",
      "turning"
     ],
     "window": 8
    }
   },
   "why": "Turned to shit is an evaluative outcome; a generic thing-word would erase it."
  },
  {
   "id": "r4-x-shit-level",
   "shape": "word",
   "abstain": true,
   "expression": "shit",
   "when": {
    "prev": [
     "of"
    ],
    "prev2": [
     "level",
     "levels"
    ]
   },
   "why": "A level of shit may describe poor quality or dysfunction rather than objects."
  },
  {
   "id": "r4-x-shit-rt",
   "shape": "word",
   "abstain": true,
   "expression": "shit",
   "when": {
    "prev": [
     "rt"
    ]
   },
   "why": "After RT this may be an exclamation; the candidate does not assume a noun."
  },
  {
   "id": "r4-shit-bad",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "bad",
   "approved": false,
   "when": {
    "prev": [
     "as"
    ],
    "next": [
     "as"
    ]
   },
   "sense": "BAD",
   "rationale": "The adjective comparison as shit as is rendered as bad as; the comparison remains.",
   "risk": "Bounded construction from a development audit. The surrounding context can still defeat the interpretation.",
   "exclusions": [
    "Quotation or talk about wording",
    "Possible-harm or literal-use context",
    "Unsupported surrounding language"
   ],
   "examples": [
    {
     "text": "you 're right , the media is just as shit as we are when it comes to facts .",
     "candidate": "you 're right , the media is just as bad as we are when it comes to facts ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "r4-shit-terrible",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "terrible",
   "approved": false,
   "when": {
    "prev": [
     "its"
    ],
    "next": [
     "@CLAUSE_END",
     "at",
     "for",
     "in",
     "compared"
    ]
   },
   "sense": "BAD",
   "rationale": "In a terminal its crap judgment, keep the poor-quality predicate instead of changing it to stuff.",
   "risk": "Bounded construction from a development audit. The surrounding context can still defeat the interpretation.",
   "exclusions": [
    "Quotation or talk about wording",
    "Possible-harm or literal-use context",
    "Unsupported surrounding language"
   ],
   "examples": [
    {
     "text": "Its shit for beginners.",
     "candidate": "Its terrible for beginners."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "r4-x-crap-quality-modifier",
   "shape": "word",
   "abstain": true,
   "expression": "crap",
   "when": {
    "prev": [
     "complete",
     "total",
     "pure",
     "utter",
     "absolute"
    ]
   },
   "why": "An evaluative modifier can make this a quality predicate. A generic thing-word is not justified."
  },
  {
   "id": "r4-x-crap-chat",
   "shape": "word",
   "abstain": true,
   "expression": "crap",
   "when": {
    "prev": [
     "chat",
     "chats",
     "chatting",
     "chatted"
    ]
   },
   "why": "Chatting shit may allege nonsense or lies. Stuff would erase that claim."
  },
  {
   "id": "r4-x-crap-turned",
   "shape": "word",
   "abstain": true,
   "expression": "crap",
   "when": {
    "prev": [
     "to"
    ],
    "anyBefore": {
     "words": [
      "turn",
      "turns",
      "turned",
      "turning"
     ],
     "window": 8
    }
   },
   "why": "Turned to shit is an evaluative outcome; a generic thing-word would erase it."
  },
  {
   "id": "r4-x-crap-level",
   "shape": "word",
   "abstain": true,
   "expression": "crap",
   "when": {
    "prev": [
     "of"
    ],
    "prev2": [
     "level",
     "levels"
    ]
   },
   "why": "A level of shit may describe poor quality or dysfunction rather than objects."
  },
  {
   "id": "r4-x-crap-rt",
   "shape": "word",
   "abstain": true,
   "expression": "crap",
   "when": {
    "prev": [
     "rt"
    ]
   },
   "why": "After RT this may be an exclamation; the candidate does not assume a noun."
  },
  {
   "id": "r4-crap-bad",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "bad",
   "approved": false,
   "when": {
    "prev": [
     "as"
    ],
    "next": [
     "as"
    ]
   },
   "sense": "BAD",
   "rationale": "The adjective comparison as shit as is rendered as bad as; the comparison remains.",
   "risk": "Bounded construction from a development audit. The surrounding context can still defeat the interpretation.",
   "exclusions": [
    "Quotation or talk about wording",
    "Possible-harm or literal-use context",
    "Unsupported surrounding language"
   ],
   "examples": [
    {
     "text": "This is as crap as that.",
     "candidate": "This is as bad as that."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "r4-crap-terrible",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "terrible",
   "approved": false,
   "when": {
    "prev": [
     "its"
    ],
    "next": [
     "@CLAUSE_END",
     "at",
     "for",
     "in",
     "compared"
    ]
   },
   "sense": "BAD",
   "rationale": "In a terminal its crap judgment, keep the poor-quality predicate instead of changing it to stuff.",
   "risk": "Bounded construction from a development audit. The surrounding context can still defeat the interpretation.",
   "exclusions": [
    "Quotation or talk about wording",
    "Possible-harm or literal-use context",
    "Unsupported surrounding language"
   ],
   "examples": [
    {
     "text": "Its crap.",
     "candidate": "Its terrible."
    },
    {
     "text": "Its crap, but usable.",
     "candidate": "Its terrible, but usable."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-fuck",
   "shape": "word",
   "abstain": true,
   "expression": "fuck",
   "when": {
    "next": [
     "yourself",
     "yourselves",
     "himself",
     "herself",
     "themselves",
     "myself",
     "me"
    ]
   },
   "why": "Hostile or literal idiom with no clean twin."
  },
  {
   "id": "e-fuck-heck",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fuck",
   "replacement": "heck",
   "approved": false,
   "when": {
    "prev": [
     "the",
     "da",
     "tha",
     "actual"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "\"what the fuck\" becomes \"what the heck\". Runs only when the word before is: the, da, tha, actual. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [
    {
     "text": "What the fuck is happening?",
     "candidate": "What the heck is happening?"
    },
    {
     "text": "shes pissing me the fuck off today .",
     "candidate": "shes pissing me the heck off today ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-fuck-heck-2",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fuck",
   "replacement": "heck",
   "approved": false,
   "when": {
    "prev": [
     "as"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "\"as fuck\" becomes \"as heck\". Runs only when the word before is: as. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [
    {
     "text": "i think you are fine as fuck 59",
     "candidate": "i think you are fine as heck 59"
    },
    {
     "text": "i 'm honestly impressed as fuck by obama 's patience .",
     "candidate": "i 'm honestly impressed as heck by obama 's patience ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-fuck-cow",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fuck",
   "replacement": "cow",
   "approved": false,
   "when": {
    "prev": [
     "holy"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only when the word before is: holy. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [
    {
     "text": "you mean that 's what i 'm gonna see in may holy fuck that shit is incredible ! !",
     "candidate": "you mean that 's what i 'm gonna see in may holy cow that stuff is incredible ! !"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-fuck-hoot",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fuck",
   "replacement": "hoot",
   "approved": false,
   "when": {
    "prev": [
     "a"
    ],
    "anyBefore": {
     "words": [
      "@GIVE"
     ],
     "window": 3
    }
   },
   "sense": "CARE",
   "rationale": "\"give a fuck\" becomes \"give a hoot\". Runs only when the word before is: a; one of [give / gives / gave / giving] appears within 3 words before. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [
    {
     "text": "I do not give a fuck.",
     "candidate": "I do not give a hoot."
    },
    {
     "text": "yeah , google doesn 't give a fuck except that it 's come out .",
     "candidate": "yeah , google doesn 't give a hoot except that it 's come out ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-fuck-goodness",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fuck",
   "replacement": "goodness",
   "approved": false,
   "when": {
    "prev": [
     "for"
    ],
    "next": [
     "sake",
     "sakes"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only when the word before is: for; the word after is: sake, sakes. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-fuck-off-go-away",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "fuck off",
   "replacement": "go away",
   "approved": false,
   "when": {
    "prev": [
     "^",
     "#p",
     "to",
     "and",
     "just",
     "please",
     "can",
     "should",
     "gonna",
     "u",
     "you",
     "so",
     "then",
     "now",
     "would",
     "will",
     "lets",
     "him",
     "her",
     "them"
    ],
    "question": false
   },
   "sense": "LEAVE",
   "rationale": "Runs only when the word before is: (start of sentence), (punctuation), to, and, just, please, can, should, gonna, u ...; the sentence is not a question. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-fuck-mess",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "fuck",
   "replacement": "mess",
   "approved": false,
   "when": {
    "next": [
     "up",
     "with",
     "wit",
     "around"
    ]
   },
   "sense": "MESS",
   "rationale": "\"fuck up / fuck with\" becomes \"mess up / mess with\". Runs only when the word after is: up, with, wit, around. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "Please do not fuck up the wiring.",
     "candidate": "Please do not mess up the wiring."
    },
    {
     "text": "she could seriously fuck up that guy 's life , and for what ?",
     "candidate": "she could seriously mess up that guy 's life , and for what ?"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-fuck-heck-3",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fuck",
   "replacement": "heck",
   "approved": false,
   "when": {
    "prev": [
     "@INTJ"
    ],
    "next": [
     "yeah",
     "yes",
     "yea",
     "ya",
     "no",
     "nah",
     "$",
     "#p",
     "man",
     "dude",
     "bro",
     "lol",
     "i",
     "im",
     "we"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Used as an exclamation. Runs only when the word before is: the start of the sentence or an exclamation word; the word after is: yeah, yes, yea, ya, no, nah, (end of sentence), (punctuation), man, dude .... Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [
    {
     "text": "He kept laughing like fuck.",
     "candidate": "He kept laughing like heck."
    },
    {
     "text": "man fuck ! celtics did a sry ass trade",
     "candidate": "man heck ! celtics did a sry ass trade"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "r4-x-retired-c-fuck-forget",
   "shape": "word",
   "abstain": true,
   "expression": "fuck",
   "when": {
    "prev": [
     "@STARTISH"
    ],
    "notNext": [
     "@VERBISH",
     "$",
     "#p",
     "me",
     "i",
     "we",
     "im",
     "with",
     "wit",
     "up",
     "off",
     "around",
     "yeah",
     "yes",
     "yea",
     "no",
     "nah",
     "out",
     "outta",
     "if",
     "knows",
     "sake",
     "sakes"
    ]
   },
   "why": "A curse, rejection, sexual use and an instruction to forget are not equivalent. This broad dismissal rule is withheld."
  },
  {
   "id": "e-fucks-hoots",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fucks",
   "replacement": "hoots",
   "approved": false,
   "when": {
    "prev": [
     "no",
     "two",
     "zero",
     "any",
     "many",
     "few",
     "enough",
     "more"
    ]
   },
   "sense": "CARE",
   "rationale": "Runs only when the word before is: no, two, zero, any, many, few, enough, more. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [
    {
     "text": "i doubt people in china , india , russia etc gave two fucks about him edit blimey , lol",
     "candidate": "i doubt people in china , india , russia etc gave two hoots about him edit blimey , lol"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-fucks-hoots-2",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fucks",
   "replacement": "hoots",
   "approved": false,
   "when": {
    "next": [
     "given"
    ]
   },
   "sense": "CARE",
   "rationale": "Runs only when the word after is: given. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-fucks-goodness",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fucks",
   "replacement": "goodness",
   "approved": false,
   "when": {
    "prev": [
     "for"
    ],
    "next": [
     "sake",
     "sakes"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only when the word before is: for; the word after is: sake, sakes. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-fucks-messes",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "fucks",
   "replacement": "messes",
   "approved": false,
   "when": {
    "next": [
     "up",
     "with",
     "around"
    ]
   },
   "sense": "MESS",
   "rationale": "Runs only when the word after is: up, with, around. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-fucked-messed",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "fucked",
   "replacement": "messed",
   "approved": false,
   "when": {
    "next": [
     "up",
     "upp",
     "with",
     "wit",
     "around"
    ]
   },
   "sense": "MESS",
   "rationale": "Runs only when the word after is: up, upp, with, wit, around. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "why do we hear so much stories about how the us police is fucked up ?",
     "candidate": "why do we hear so much stories about how the us police is messed up ?"
    },
    {
     "text": "seems that people are implying that because china is more fucked up then we aren 't",
     "candidate": "seems that people are implying that because china is more messed up then we aren 't"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-fucked-screwed",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "fucked",
   "replacement": "screwed",
   "approved": false,
   "when": {
    "next": [
     "over"
    ]
   },
   "sense": "MESS",
   "rationale": "Runs only when the word after is: over. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-fucked-screwed-2",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "fucked",
   "replacement": "screwed",
   "approved": false,
   "when": {
    "prev": [
     "@FUCKED_PREV"
    ],
    "notNext": [
     "@OBJ",
     "a",
     "an",
     "my",
     "your",
     "his",
     "their",
     "our",
     "the",
     "this",
     "that"
    ]
   },
   "sense": "MESS",
   "rationale": "\"we are fucked\" becomes \"we are screwed\". Runs only when the word before is: is / are / so / really / got ...; the word after is NOT: me / you / him / her / them / it, a, an, my, your, his, their, our, the, this .... Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "whoever did this is fucked .",
     "candidate": "whoever did this is screwed ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-fucking-messing",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "fucking",
   "replacement": "messing",
   "approved": false,
   "when": {
    "next": [
     "with",
     "wit",
     "up",
     "around"
    ]
   },
   "sense": "MESS",
   "rationale": "Runs only when the word after is: with, wit, up, around. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "They kept fucking around.",
     "candidate": "They kept messing around."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-fucking",
   "shape": "word",
   "abstain": true,
   "expression": "fucking",
   "when": {
    "notPrev": [
     "@DET",
     "so",
     "too",
     "how"
    ],
    "next": [
     "@PERSON_OBJ"
    ]
   },
   "why": "May be the literal verb, so it is left alone."
  },
  {
   "id": "x-fucking-2",
   "shape": "word",
   "abstain": true,
   "expression": "fucking",
   "when": {
    "prev": [
     "@BE"
    ],
    "nextCap": true
   },
   "why": "May be the literal verb before a name."
  },
  {
   "id": "e-fucking-freaking",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fucking",
   "replacement": "freaking",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "The clean twin of the emphasis word, with the same grammar. Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [
    {
     "text": "I am fucking furious.",
     "candidate": "I am freaking furious."
    },
    {
     "text": "They were fucking exhausted.",
     "candidate": "They were freaking exhausted."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-fuckin-messin",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "fuckin",
   "replacement": "messin",
   "approved": false,
   "when": {
    "next": [
     "with",
     "wit",
     "up",
     "around"
    ]
   },
   "sense": "MESS",
   "rationale": "Runs only when the word after is: with, wit, up, around. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-fuckin",
   "shape": "word",
   "abstain": true,
   "expression": "fuckin",
   "when": {
    "notPrev": [
     "@DET",
     "so",
     "too",
     "how"
    ],
    "next": [
     "@PERSON_OBJ"
    ]
   },
   "why": "May be the literal verb, so it is left alone."
  },
  {
   "id": "x-fuckin-2",
   "shape": "word",
   "abstain": true,
   "expression": "fuckin",
   "when": {
    "prev": [
     "@BE"
    ],
    "nextCap": true
   },
   "why": "May be the literal verb before a name."
  },
  {
   "id": "e-fuckin-freakin",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fuckin",
   "replacement": "freakin",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "The clean twin of the emphasis word, with the same grammar. Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [
    {
     "text": "if my mother takes another fuckin bath today ima snap",
     "candidate": "if my mother takes another freakin bath today ima snap"
    },
    {
     "text": "well , this video is pure fuckin' insanity .",
     "candidate": "well , this video is pure freakin' insanity ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-fucken-messing",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "fucken",
   "replacement": "messing",
   "approved": false,
   "when": {
    "next": [
     "with",
     "wit",
     "up",
     "around"
    ]
   },
   "sense": "MESS",
   "rationale": "Runs only when the word after is: with, wit, up, around. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-fucken",
   "shape": "word",
   "abstain": true,
   "expression": "fucken",
   "when": {
    "notPrev": [
     "@DET",
     "so",
     "too",
     "how"
    ],
    "next": [
     "@PERSON_OBJ"
    ]
   },
   "why": "May be the literal verb, so it is left alone."
  },
  {
   "id": "x-fucken-2",
   "shape": "word",
   "abstain": true,
   "expression": "fucken",
   "when": {
    "prev": [
     "@BE"
    ],
    "nextCap": true
   },
   "why": "May be the literal verb before a name."
  },
  {
   "id": "e-fucken-freaking",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fucken",
   "replacement": "freaking",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "The clean twin of the emphasis word, with the same grammar. Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-fuckn-messin",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "fuckn",
   "replacement": "messin",
   "approved": false,
   "when": {
    "next": [
     "with",
     "wit",
     "up",
     "around"
    ]
   },
   "sense": "MESS",
   "rationale": "Runs only when the word after is: with, wit, up, around. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-fuckn",
   "shape": "word",
   "abstain": true,
   "expression": "fuckn",
   "when": {
    "notPrev": [
     "@DET",
     "so",
     "too",
     "how"
    ],
    "next": [
     "@PERSON_OBJ"
    ]
   },
   "why": "May be the literal verb, so it is left alone."
  },
  {
   "id": "x-fuckn-2",
   "shape": "word",
   "abstain": true,
   "expression": "fuckn",
   "when": {
    "prev": [
     "@BE"
    ],
    "nextCap": true
   },
   "why": "May be the literal verb before a name."
  },
  {
   "id": "e-fuckn-freakin",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "fuckn",
   "replacement": "freakin",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "The clean twin of the emphasis word, with the same grammar. Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-motherfucking-freaking",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "motherfucking",
   "replacement": "freaking",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-mothafuckin-freaking",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "mothafuckin",
   "replacement": "freaking",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-muthafuckin-freaking",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "muthafuckin",
   "replacement": "freaking",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-motherfuckin-freaking",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "motherfuckin",
   "replacement": "freaking",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-motherfucker-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "motherfucker",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-motherfuckers-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "motherfuckers",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-mothafucka-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "mothafucka",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-mothafuckas-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "mothafuckas",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-muthafucka-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "muthafucka",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-muthafuckas-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "muthafuckas",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-mofo-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "mofo",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-mofos-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "mofos",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-fucker-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "fucker",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-fuckers-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "fuckers",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-fuckface-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "fuckface",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-fuckfaces-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "fuckfaces",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-fuckhead-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "fuckhead",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-fuckheads-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "fuckheads",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-fuckwit-fool",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "fuckwit",
   "replacement": "fool",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-fuckwits-fools",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "fuckwits",
   "replacement": "fools",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-dumbfuck-fool",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "dumbfuck",
   "replacement": "fool",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-dumbfucks-fools",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "dumbfucks",
   "replacement": "fools",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-fucktard-fool",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "fucktard",
   "replacement": "fool",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-fucktards-fools",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "fucktards",
   "replacement": "fools",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-wtf-what-the-heck",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "wtf",
   "replacement": "what the heck",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-stfu-be-quiet",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "stfu",
   "replacement": "be quiet",
   "approved": false,
   "when": {},
   "sense": "QUIET",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "All my timeline is full of this about 57 day and Im just like stfu.",
     "candidate": "All my timeline is full of this about 57 day and Im just like be quiet."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-lmfao-lmao",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "lmfao",
   "replacement": "lmao",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-omfg-omg",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "omfg",
   "replacement": "omg",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-gtfo-get-out",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "gtfo",
   "replacement": "get out",
   "approved": false,
   "when": {},
   "sense": "LEAVE",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-ffs-for-goodness-sake",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "ffs",
   "replacement": "for goodness sake",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-shit",
   "shape": "word",
   "abstain": true,
   "expression": "shit",
   "when": {
    "prev": [
     "a"
    ],
    "prev2": [
     "take",
     "takes",
     "took",
     "taking",
     "taken",
     "need",
     "needs"
    ]
   },
   "why": "Literal."
  },
  {
   "id": "x-shit-2",
   "shape": "word",
   "abstain": true,
   "expression": "shit",
   "when": {
    "prev": [
     "eat",
     "eats",
     "eating",
     "ate",
     "dog",
     "horse",
     "bat",
     "chicken",
     "ape",
     "cow",
     "rat",
     "pig",
     "bird",
     "jack",
     "tough",
     "hot"
    ]
   },
   "why": "Literal or a set phrase with no clean twin."
  },
  {
   "id": "x-shit-3",
   "shape": "word",
   "abstain": true,
   "expression": "shit",
   "when": {
    "prev2": [
     "lose",
     "loses",
     "losing",
     "lost",
     "losin"
    ],
    "prev": [
     "@POSS"
    ]
   },
   "why": "\"lose my shit\" is an idiom; \"stuff\" would change it."
  },
  {
   "id": "x-shit-4",
   "shape": "word",
   "abstain": true,
   "expression": "shit",
   "when": {
    "next": [
     "myself",
     "yourself",
     "himself",
     "herself",
     "themselves",
     "bricks"
    ]
   },
   "why": "Literal verb."
  },
  {
   "id": "x-shit-5",
   "shape": "word",
   "abstain": true,
   "expression": "shit",
   "when": {
    "notPrev": [
     "@DET",
     "of"
    ],
    "next": [
     "on",
     "my",
     "your",
     "his",
     "her",
     "their",
     "me",
     "him",
     "them"
    ]
   },
   "why": "May be the literal verb."
  },
  {
   "id": "c-shit-show-disaster",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit show",
   "replacement": "disaster",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "law enforcement is becoming a shit show isn 't it ?",
     "candidate": "law enforcement is becoming a disaster isn 't it ?"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shit-ton-huge-amount",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit ton",
   "replacement": "huge amount",
   "approved": false,
   "when": {},
   "sense": "THING",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shit-tons-huge-amounts",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit tons",
   "replacement": "huge amounts",
   "approved": false,
   "when": {},
   "sense": "THING",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shit-load-huge-amount",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit load",
   "replacement": "huge amount",
   "approved": false,
   "when": {},
   "sense": "THING",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shit-loads-huge-amounts",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit loads",
   "replacement": "huge amounts",
   "approved": false,
   "when": {},
   "sense": "THING",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shit-hole-dump",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit hole",
   "replacement": "dump",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shit-trash",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "trash",
   "approved": false,
   "when": {
    "next": [
     "talk",
     "talking",
     "talker",
     "talkers",
     "talkin"
    ]
   },
   "sense": "THING",
   "rationale": "Runs only when the word after is: talk, talking, talker, talkers, talkin. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-shit-6",
   "shape": "word",
   "abstain": true,
   "expression": "shit",
   "when": {
    "next": [
     "holes",
     "storm",
     "head",
     "heads",
     "face",
     "faced",
     "bag",
     "bags",
     "tier",
     "post",
     "posts",
     "posting",
     "list",
     "stain",
     "kicker",
     "kickers",
     "eating"
    ]
   },
   "why": "Compound word with no clean twin."
  },
  {
   "id": "e-shit-cow",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "cow",
   "approved": false,
   "when": {
    "prev": [
     "holy"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only when the word before is: holy. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [
    {
     "text": "Holy shit, it worked!",
     "candidate": "Holy cow, it worked!"
    },
    {
     "text": "holy shit ! ! jjust found dawn barbour on this ha l",
     "candidate": "holy cow ! ! jjust found dawn barbour on this ha l"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-shit-shoot",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "shoot",
   "approved": false,
   "when": {
    "prev": [
     "oh",
     "ohh",
     "aw",
     "ah",
     "well",
     "ooh",
     "oooh",
     "uh",
     "ugh"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only when the word before is: oh, ohh, aw, ah, well, ooh, oooh, uh, ugh. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [
    {
     "text": "well shit t , i don 't want to annoy them",
     "candidate": "well shoot t , i don 't want to annoy them"
    },
    {
     "text": "oh that is true omg that is ahahaha so fucking ture the orange ppl were giants oh shit omg",
     "candidate": "oh that is true omg that is ahahaha so freaking ture the orange ppl were giants oh shoot omg"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-shit-heck",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "heck",
   "approved": false,
   "when": {
    "prev": [
     "as"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only when the word before is: as. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-shit-heck-2",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "heck",
   "approved": false,
   "when": {
    "prev": [
     "the",
     "da",
     "tha"
    ],
    "next": [
     "out",
     "outta"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "\"scared the shit out of me\" becomes \"scared the heck out of me\". Runs only when the word before is: the, da, tha; the word after is: out, outta. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-shit-7",
   "shape": "word",
   "abstain": true,
   "expression": "shit",
   "when": {
    "prev": [
     "the",
     "da"
    ],
    "prev2": [
     "@BE"
    ],
    "next": [
     "$",
     "#p"
    ]
   },
   "why": "\"is the shit\" is praise; left alone."
  },
  {
   "id": "e-shit-hoot",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "hoot",
   "approved": false,
   "when": {
    "prev": [
     "a"
    ],
    "anyBefore": {
     "words": [
      "@GIVE"
     ],
     "window": 3
    }
   },
   "sense": "CARE",
   "rationale": "Runs only when the word before is: a; one of [give / gives / gave / giving] appears within 3 words before. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shit-lousy",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "lousy",
   "approved": false,
   "when": {
    "prev": [
     "a"
    ],
    "notNext": [
     "@FUNC"
    ]
   },
   "sense": "BAD",
   "rationale": "\"a shit job\" becomes \"a lousy job\". Runs only when the word before is: a; the word after is NOT: a small grammar word or the end of the clause. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-shit-8",
   "shape": "word",
   "abstain": true,
   "expression": "shit",
   "when": {
    "prev": [
     "a"
    ]
   },
   "why": "Other \"a shit\" uses are left alone."
  },
  {
   "id": "e-shit-kidding",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "kidding",
   "approved": false,
   "when": {
    "prev": [
     "no"
    ],
    "prev2": [
     "^",
     "#p",
     "lol",
     "yeah",
     "well",
     "oh",
     "like",
     "and"
    ],
    "next": [
     "$",
     "#p",
     "sherlock",
     "lol",
     "i",
     "he",
     "she",
     "they",
     "it",
     "you",
     "that",
     "we"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only when the word before is: no; two words before is: (start of sentence), (punctuation), lol, yeah, well, oh, like, and; the word after is: (end of sentence), (punctuation), sherlock, lol, i, he, she, they, it, you .... Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-shit-9",
   "shape": "word",
   "abstain": true,
   "expression": "shit",
   "when": {
    "prev": [
     "no"
    ]
   },
   "why": "Other \"no shit\" uses are left alone."
  },
  {
   "id": "c-shit-junk",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "junk",
   "approved": false,
   "when": {
    "prev": [
     "of"
    ],
    "prev2": [
     "piece",
     "pieces"
    ]
   },
   "sense": "BAD",
   "rationale": "Runs only when the word before is: of; two words before is: piece, pieces. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "this is mine , why the hell are you worried about mine you piece of shit !",
     "candidate": "this is mine , why the heck are you worried about mine you piece of junk !"
    },
    {
     "text": "shut the fuck up you socialist piece of shit .",
     "candidate": "shut the heck up you socialist piece of junk ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shit-it",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "it",
   "approved": false,
   "when": {
    "prev": [
     "of"
    ],
    "prev2": [
     "full"
    ]
   },
   "sense": "THING",
   "rationale": "Runs only when the word before is: of; two words before is: full. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "you 're full of shit , and should feel bad for lying .",
     "candidate": "you 're full of it , and should feel bad for lying ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shit-nonsense",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "nonsense",
   "approved": false,
   "when": {
    "prev": [
     "of"
    ],
    "prev2": [
     "load",
     "crock"
    ]
   },
   "sense": "BAD",
   "rationale": "Runs only when the word before is: of; two words before is: load, crock. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-shit-10",
   "shape": "word",
   "abstain": true,
   "expression": "shit",
   "when": {
    "prev": [
     "of"
    ],
    "prev2": [
     "sack",
     "sacks",
     "bag",
     "bags",
     "pile",
     "piles"
    ]
   },
   "why": "Insult phrase with no clean twin."
  },
  {
   "id": "c-shit-trash-2",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "trash",
   "approved": false,
   "when": {
    "prev": [
     "talk",
     "talks",
     "talking",
     "talked",
     "talkin"
    ]
   },
   "sense": "THING",
   "rationale": "Runs only when the word before is: talk, talks, talking, talked, talkin. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "cus they end up chyllin with the ppl they talked shit about before .",
     "candidate": "cus they end up chyllin with the ppl they talked trash about before ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shit-trouble",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "trouble",
   "approved": false,
   "when": {
    "prev": [
     "deep"
    ]
   },
   "sense": "BAD",
   "rationale": "Runs only when the word before is: deep. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shit-junk-2",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "junk",
   "approved": false,
   "when": {
    "prev": [
     "like"
    ],
    "prev2": [
     "feel",
     "feels",
     "felt",
     "feeling",
     "look",
     "looks",
     "looked",
     "looking",
     "treat",
     "treated",
     "treats",
     "treating",
     "smell",
     "smells",
     "taste",
     "tastes",
     "sound",
     "sounds",
     "run",
     "runs",
     "play",
     "played",
     "playing"
    ],
    "next": [
     "@CLAUSE_END"
    ]
   },
   "sense": "BAD",
   "rationale": "Runs only when the word before is: like; two words before is: feel, feels, felt, feeling, look, looks, looked, looking, treat, treated ...; the word after is: the end of the clause (punctuation, and, but, lol ...). Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "i understand that and it makes me angry ! it just looks like shit .",
     "candidate": "i understand that and it makes me angry ! it just looks like junk ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-shit-11",
   "shape": "word",
   "abstain": true,
   "expression": "shit",
   "when": {
    "prev": [
     "like",
     "for"
    ]
   },
   "why": "Other \"like shit / for shit\" uses are left alone."
  },
  {
   "id": "c-shit-anything",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "anything",
   "approved": false,
   "when": {
    "prev": [
     "t"
    ],
    "prev2": [
     "ain",
     "isn",
     "wasn",
     "aren"
    ]
   },
   "sense": "ANY",
   "rationale": "\"ain't shit\" becomes \"ain't anything\". Runs only when the word before is: t; two words before is: ain, isn, wasn, aren. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "let 's get some comments on this video show the haters they ain 't shit",
     "candidate": "let 's get some comments on this video show the haters they ain 't anything"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shit-anything-2",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "anything",
   "approved": false,
   "when": {
    "prev": [
     "aint",
     "isnt",
     "wasnt"
    ]
   },
   "sense": "ANY",
   "rationale": "Runs only when the word before is: aint, isnt, wasnt. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shit-anything-3",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "anything",
   "approved": false,
   "when": {
    "prev": [
     "@NPI_VERB"
    ],
    "negBefore": 4
   },
   "sense": "ANY",
   "rationale": "\"don't know shit\" becomes \"don't know anything\". Runs only when the word before is: do / know / mean / say / have ...; a \"not\"-type word appears within 4 words before. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "just do it , she cant do shit then l & & hey back .",
     "candidate": "just do it , she cant do anything then l & & hey back ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shit-terrible",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "terrible",
   "approved": false,
   "when": {
    "prev": [
     "is",
     "was",
     "are",
     "were",
     "be",
     "been",
     "being"
    ],
    "next": [
     "@CLAUSE_END",
     "at",
     "for",
     "in",
     "compared"
    ]
   },
   "sense": "BAD",
   "rationale": "\"the game is shit\" becomes \"the game is terrible\". Runs only when the word before is: is, was, are, were, be, been, being; the word after is: the end of the clause (punctuation, and, but, lol ...), at, for, in, compared. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "lmaooooo ! partyin here is shit .",
     "candidate": "lmaooooo ! partyin here is terrible ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shit-terrible-2",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "terrible",
   "approved": false,
   "when": {
    "prev": [
     "s"
    ],
    "prev2": [
     "that",
     "it",
     "he",
     "she",
     "this",
     "there",
     "what",
     "here",
     "who"
    ],
    "next": [
     "@CLAUSE_END",
     "at",
     "for",
     "in"
    ]
   },
   "sense": "BAD",
   "rationale": "Runs only when the word before is: s; two words before is: that, it, he, she, this, there, what, here, who; the word after is: the end of the clause (punctuation, and, but, lol ...), at, for, in. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-shit-shoot-2",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "shoot",
   "approved": false,
   "when": {
    "prev": [
     "^"
    ],
    "next": [
     "#p",
     "$",
     "man",
     "dude",
     "bro",
     "i",
     "we",
     "lol",
     "yeah",
     "no",
     "well",
     "sorry",
     "my",
     "that",
     "thats",
     "you",
     "u",
     "he",
     "she",
     "they",
     "it",
     "its",
     "im"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Used as an exclamation at the start. Runs only when the word before is: (start of sentence); the word after is: (punctuation), (end of sentence), man, dude, bro, i, we, lol, yeah, no .... Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [
    {
     "text": "shit i don 't remember on of the blondest ones tho",
     "candidate": "shoot i don 't remember on of the blondest ones tho"
    },
    {
     "text": "shit well i 'm bout to make my way back over there lol",
     "candidate": "shoot well i 'm bout to make my way back over there lol"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shit-stuff",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "stuff",
   "approved": false,
   "when": {
    "prev": [
     "^"
    ],
    "next": [
     "@VERBISH",
     "like",
     "happens"
    ]
   },
   "sense": "THING",
   "rationale": "Runs only when the word before is: (start of sentence); the word after is: a helper or common verb (is, was, got, never ...), like, happens. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "shit makes me happy , yo .",
     "candidate": "stuff makes me happy , yo ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shit-stuff-2",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "stuff",
   "approved": false,
   "when": {
    "notPrev": [
     "^"
    ],
    "next": [
     "@FUNC"
    ]
   },
   "sense": "THING",
   "rationale": "\"this shit is crazy\" becomes \"this stuff is crazy\". Runs only when the word after is: a small grammar word or the end of the clause; the word before is NOT: (start of sentence). Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "My new script handles this shit.",
     "candidate": "My new script handles this stuff."
    },
    {
     "text": "ronaldinho will appeal to most because of all the joga shit .",
     "candidate": "ronaldinho will appeal to most because of all the joga stuff ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shit-stuff-3",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shit",
   "replacement": "stuff",
   "approved": false,
   "when": {
    "prev": [
     "@DEMON"
    ]
   },
   "sense": "THING",
   "rationale": "Runs only when the word before is: this / that / these / those / same / all .... Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "go get a visa prepaid she can use that shit anywhere",
     "candidate": "go get a visa prepaid she can use that stuff anywhere"
    },
    {
     "text": "he 's gonna be announcing that shit forever .",
     "candidate": "he 's gonna be announcing that stuff forever ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-crap",
   "shape": "word",
   "abstain": true,
   "expression": "crap",
   "when": {
    "prev": [
     "a"
    ],
    "prev2": [
     "take",
     "takes",
     "took",
     "taking",
     "taken",
     "need",
     "needs"
    ]
   },
   "why": "Literal."
  },
  {
   "id": "x-crap-2",
   "shape": "word",
   "abstain": true,
   "expression": "crap",
   "when": {
    "prev": [
     "eat",
     "eats",
     "eating",
     "ate",
     "dog",
     "horse",
     "bat",
     "chicken",
     "ape",
     "cow",
     "rat",
     "pig",
     "bird",
     "jack",
     "tough",
     "hot"
    ]
   },
   "why": "Literal or a set phrase with no clean twin."
  },
  {
   "id": "x-crap-3",
   "shape": "word",
   "abstain": true,
   "expression": "crap",
   "when": {
    "prev2": [
     "lose",
     "loses",
     "losing",
     "lost",
     "losin"
    ],
    "prev": [
     "@POSS"
    ]
   },
   "why": "\"lose my shit\" is an idiom; \"stuff\" would change it."
  },
  {
   "id": "x-crap-4",
   "shape": "word",
   "abstain": true,
   "expression": "crap",
   "when": {
    "next": [
     "myself",
     "yourself",
     "himself",
     "herself",
     "themselves",
     "bricks"
    ]
   },
   "why": "Literal verb."
  },
  {
   "id": "x-crap-5",
   "shape": "word",
   "abstain": true,
   "expression": "crap",
   "when": {
    "notPrev": [
     "@DET",
     "of"
    ],
    "next": [
     "on",
     "my",
     "your",
     "his",
     "her",
     "their",
     "me",
     "him",
     "them"
    ]
   },
   "why": "May be the literal verb."
  },
  {
   "id": "c-crap-show-disaster",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap show",
   "replacement": "disaster",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-crap-ton-huge-amount",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap ton",
   "replacement": "huge amount",
   "approved": false,
   "when": {},
   "sense": "THING",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-crap-tons-huge-amounts",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap tons",
   "replacement": "huge amounts",
   "approved": false,
   "when": {},
   "sense": "THING",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-crap-load-huge-amount",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap load",
   "replacement": "huge amount",
   "approved": false,
   "when": {},
   "sense": "THING",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-crap-loads-huge-amounts",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap loads",
   "replacement": "huge amounts",
   "approved": false,
   "when": {},
   "sense": "THING",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-crap-hole-dump",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap hole",
   "replacement": "dump",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-crap-trash",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "trash",
   "approved": false,
   "when": {
    "next": [
     "talk",
     "talking",
     "talker",
     "talkers",
     "talkin"
    ]
   },
   "sense": "THING",
   "rationale": "Runs only when the word after is: talk, talking, talker, talkers, talkin. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-crap-6",
   "shape": "word",
   "abstain": true,
   "expression": "crap",
   "when": {
    "next": [
     "holes",
     "storm",
     "head",
     "heads",
     "face",
     "faced",
     "bag",
     "bags",
     "tier",
     "post",
     "posts",
     "posting",
     "list",
     "stain",
     "kicker",
     "kickers",
     "eating"
    ]
   },
   "why": "Compound word with no clean twin."
  },
  {
   "id": "e-crap-cow",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "cow",
   "approved": false,
   "when": {
    "prev": [
     "holy"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only when the word before is: holy. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-crap-shoot",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "shoot",
   "approved": false,
   "when": {
    "prev": [
     "oh",
     "ohh",
     "aw",
     "ah",
     "well",
     "ooh",
     "oooh",
     "uh",
     "ugh"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only when the word before is: oh, ohh, aw, ah, well, ooh, oooh, uh, ugh. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-crap-heck",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "heck",
   "approved": false,
   "when": {
    "prev": [
     "as"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only when the word before is: as. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-crap-heck-2",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "heck",
   "approved": false,
   "when": {
    "prev": [
     "the",
     "da",
     "tha"
    ],
    "next": [
     "out",
     "outta"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "\"scared the shit out of me\" becomes \"scared the heck out of me\". Runs only when the word before is: the, da, tha; the word after is: out, outta. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-crap-7",
   "shape": "word",
   "abstain": true,
   "expression": "crap",
   "when": {
    "prev": [
     "the",
     "da"
    ],
    "prev2": [
     "@BE"
    ],
    "next": [
     "$",
     "#p"
    ]
   },
   "why": "\"is the shit\" is praise; left alone."
  },
  {
   "id": "e-crap-hoot",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "hoot",
   "approved": false,
   "when": {
    "prev": [
     "a"
    ],
    "anyBefore": {
     "words": [
      "@GIVE"
     ],
     "window": 3
    }
   },
   "sense": "CARE",
   "rationale": "Runs only when the word before is: a; one of [give / gives / gave / giving] appears within 3 words before. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-crap-lousy",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "lousy",
   "approved": false,
   "when": {
    "prev": [
     "a"
    ],
    "notNext": [
     "@FUNC"
    ]
   },
   "sense": "BAD",
   "rationale": "\"a shit job\" becomes \"a lousy job\". Runs only when the word before is: a; the word after is NOT: a small grammar word or the end of the clause. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-crap-8",
   "shape": "word",
   "abstain": true,
   "expression": "crap",
   "when": {
    "prev": [
     "a"
    ]
   },
   "why": "Other \"a shit\" uses are left alone."
  },
  {
   "id": "e-crap-kidding",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "kidding",
   "approved": false,
   "when": {
    "prev": [
     "no"
    ],
    "prev2": [
     "^",
     "#p",
     "lol",
     "yeah",
     "well",
     "oh",
     "like",
     "and"
    ],
    "next": [
     "$",
     "#p",
     "sherlock",
     "lol",
     "i",
     "he",
     "she",
     "they",
     "it",
     "you",
     "that",
     "we"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only when the word before is: no; two words before is: (start of sentence), (punctuation), lol, yeah, well, oh, like, and; the word after is: (end of sentence), (punctuation), sherlock, lol, i, he, she, they, it, you .... Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-crap-9",
   "shape": "word",
   "abstain": true,
   "expression": "crap",
   "when": {
    "prev": [
     "no"
    ]
   },
   "why": "Other \"no shit\" uses are left alone."
  },
  {
   "id": "c-crap-junk",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "junk",
   "approved": false,
   "when": {
    "prev": [
     "of"
    ],
    "prev2": [
     "piece",
     "pieces"
    ]
   },
   "sense": "BAD",
   "rationale": "Runs only when the word before is: of; two words before is: piece, pieces. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-crap-it",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "it",
   "approved": false,
   "when": {
    "prev": [
     "of"
    ],
    "prev2": [
     "full"
    ]
   },
   "sense": "THING",
   "rationale": "Runs only when the word before is: of; two words before is: full. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-crap-nonsense",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "nonsense",
   "approved": false,
   "when": {
    "prev": [
     "of"
    ],
    "prev2": [
     "load",
     "crock"
    ]
   },
   "sense": "BAD",
   "rationale": "Runs only when the word before is: of; two words before is: load, crock. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-crap-10",
   "shape": "word",
   "abstain": true,
   "expression": "crap",
   "when": {
    "prev": [
     "of"
    ],
    "prev2": [
     "sack",
     "sacks",
     "bag",
     "bags",
     "pile",
     "piles"
    ]
   },
   "why": "Insult phrase with no clean twin."
  },
  {
   "id": "c-crap-trash-2",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "trash",
   "approved": false,
   "when": {
    "prev": [
     "talk",
     "talks",
     "talking",
     "talked",
     "talkin"
    ]
   },
   "sense": "THING",
   "rationale": "Runs only when the word before is: talk, talks, talking, talked, talkin. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-crap-trouble",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "trouble",
   "approved": false,
   "when": {
    "prev": [
     "deep"
    ]
   },
   "sense": "BAD",
   "rationale": "Runs only when the word before is: deep. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-crap-junk-2",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "junk",
   "approved": false,
   "when": {
    "prev": [
     "like"
    ],
    "prev2": [
     "feel",
     "feels",
     "felt",
     "feeling",
     "look",
     "looks",
     "looked",
     "looking",
     "treat",
     "treated",
     "treats",
     "treating",
     "smell",
     "smells",
     "taste",
     "tastes",
     "sound",
     "sounds",
     "run",
     "runs",
     "play",
     "played",
     "playing"
    ],
    "next": [
     "@CLAUSE_END"
    ]
   },
   "sense": "BAD",
   "rationale": "Runs only when the word before is: like; two words before is: feel, feels, felt, feeling, look, looks, looked, looking, treat, treated ...; the word after is: the end of the clause (punctuation, and, but, lol ...). Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-crap-11",
   "shape": "word",
   "abstain": true,
   "expression": "crap",
   "when": {
    "prev": [
     "like",
     "for"
    ]
   },
   "why": "Other \"like shit / for shit\" uses are left alone."
  },
  {
   "id": "c-crap-anything",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "anything",
   "approved": false,
   "when": {
    "prev": [
     "t"
    ],
    "prev2": [
     "ain",
     "isn",
     "wasn",
     "aren"
    ]
   },
   "sense": "ANY",
   "rationale": "\"ain't shit\" becomes \"ain't anything\". Runs only when the word before is: t; two words before is: ain, isn, wasn, aren. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-crap-anything-2",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "anything",
   "approved": false,
   "when": {
    "prev": [
     "aint",
     "isnt",
     "wasnt"
    ]
   },
   "sense": "ANY",
   "rationale": "Runs only when the word before is: aint, isnt, wasnt. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-crap-anything-3",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "anything",
   "approved": false,
   "when": {
    "prev": [
     "@NPI_VERB"
    ],
    "negBefore": 4
   },
   "sense": "ANY",
   "rationale": "\"don't know shit\" becomes \"don't know anything\". Runs only when the word before is: do / know / mean / say / have ...; a \"not\"-type word appears within 4 words before. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-crap-terrible",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "terrible",
   "approved": false,
   "when": {
    "prev": [
     "is",
     "was",
     "are",
     "were",
     "be",
     "been",
     "being"
    ],
    "next": [
     "@CLAUSE_END",
     "at",
     "for",
     "in",
     "compared"
    ]
   },
   "sense": "BAD",
   "rationale": "\"the game is shit\" becomes \"the game is terrible\". Runs only when the word before is: is, was, are, were, be, been, being; the word after is: the end of the clause (punctuation, and, but, lol ...), at, for, in, compared. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-crap-terrible-2",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "terrible",
   "approved": false,
   "when": {
    "prev": [
     "s"
    ],
    "prev2": [
     "that",
     "it",
     "he",
     "she",
     "this",
     "there",
     "what",
     "here",
     "who"
    ],
    "next": [
     "@CLAUSE_END",
     "at",
     "for",
     "in"
    ]
   },
   "sense": "BAD",
   "rationale": "Runs only when the word before is: s; two words before is: that, it, he, she, this, there, what, here, who; the word after is: the end of the clause (punctuation, and, but, lol ...), at, for, in. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-crap-shoot-2",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "shoot",
   "approved": false,
   "when": {
    "prev": [
     "^"
    ],
    "next": [
     "#p",
     "$",
     "man",
     "dude",
     "bro",
     "i",
     "we",
     "lol",
     "yeah",
     "no",
     "well",
     "sorry",
     "my",
     "that",
     "thats",
     "you",
     "u",
     "he",
     "she",
     "they",
     "it",
     "its",
     "im"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Used as an exclamation at the start. Runs only when the word before is: (start of sentence); the word after is: (punctuation), (end of sentence), man, dude, bro, i, we, lol, yeah, no .... Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-crap-stuff",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "stuff",
   "approved": false,
   "when": {
    "prev": [
     "^"
    ],
    "next": [
     "@VERBISH",
     "like",
     "happens"
    ]
   },
   "sense": "THING",
   "rationale": "Runs only when the word before is: (start of sentence); the word after is: a helper or common verb (is, was, got, never ...), like, happens. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-crap-stuff-2",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "stuff",
   "approved": false,
   "when": {
    "notPrev": [
     "^"
    ],
    "next": [
     "@FUNC"
    ]
   },
   "sense": "THING",
   "rationale": "\"this shit is crazy\" becomes \"this stuff is crazy\". Runs only when the word after is: a small grammar word or the end of the clause; the word before is NOT: (start of sentence). Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "the police dont have time for this crap .",
     "candidate": "the police dont have time for this stuff ."
    },
    {
     "text": "lets try being intelligent adults here and stop this juvenile crap .",
     "candidate": "lets try being intelligent adults here and stop this juvenile stuff ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-crap-stuff-3",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crap",
   "replacement": "stuff",
   "approved": false,
   "when": {
    "prev": [
     "@DEMON"
    ]
   },
   "sense": "THING",
   "rationale": "Runs only when the word before is: this / that / these / those / same / all .... Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-bull-shit-nonsense",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "bull shit",
   "replacement": "nonsense",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shitty-lousy",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shitty",
   "replacement": "lousy",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "they are so shitty + an extra level of shit because they make propaganda out of being shitty .",
     "candidate": "they are so lousy + an extra level of shit because they make propaganda out of being lousy ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shittier-lousier",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shittier",
   "replacement": "lousier",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shittiest-lousiest",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shittiest",
   "replacement": "lousiest",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-crappy-lousy",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "crappy",
   "replacement": "lousy",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-bullshit-nonsense",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "bullshit",
   "replacement": "nonsense",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-horseshit-nonsense",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "horseshit",
   "replacement": "nonsense",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-bullcrap-nonsense",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "bullcrap",
   "replacement": "nonsense",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shithole-dump",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shithole",
   "replacement": "dump",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shitholes-dumps",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shitholes",
   "replacement": "dumps",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shitshow-disaster",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shitshow",
   "replacement": "disaster",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-fuckery-nonsense",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "fuckery",
   "replacement": "nonsense",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-shits-hoots",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "shits",
   "replacement": "hoots",
   "approved": false,
   "when": {
    "prev": [
     "two",
     "no",
     "zero",
     "any"
    ]
   },
   "sense": "CARE",
   "rationale": "Runs only when the word before is: two, no, zero, any. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-shits-hoots-2",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "shits",
   "replacement": "hoots",
   "approved": false,
   "when": {
    "next": [
     "given"
    ]
   },
   "sense": "CARE",
   "rationale": "Runs only when the word after is: given. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-shithead-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "shithead",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-shitheads-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "shitheads",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-dipshit-fool",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "dipshit",
   "replacement": "fool",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-dipshits-fools",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "dipshits",
   "replacement": "fools",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-ass-hole-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "ass hole",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-ass-holes-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "ass holes",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-ass-butt",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "ass",
   "replacement": "butt",
   "approved": false,
   "when": {
    "prev": [
     "an"
    ],
    "next": [
     "kicking",
     "whooping",
     "whoopin",
     "whipping"
    ]
   },
   "sense": "BODY",
   "rationale": "Runs only when the word before is: an; the word after is: kicking, whooping, whoopin, whipping. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-ass-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "ass",
   "replacement": "jerk",
   "approved": false,
   "when": {
    "prev": [
     "an"
    ],
    "next": [
     "@CLAUSE_END"
    ]
   },
   "sense": "PERSON",
   "rationale": "\"being an ass\" becomes \"being a jerk\". Runs only when the word before is: an; the word after is: the end of the clause (punctuation, and, but, lol ...). Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-ass-butt-2",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "ass",
   "replacement": "butt",
   "approved": false,
   "when": {
    "prev": [
     "@POSS"
    ],
    "next": [
     "@FUNC"
    ]
   },
   "sense": "BODY",
   "rationale": "\"get your ass over here\" becomes \"get your butt over here\". Runs only when the word before is: an owning word (my, your, his ...); the word after is: a small grammar word or the end of the clause. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "where he go ? my ass would of bn goin crazy by nw lol",
     "candidate": "where he go ? my butt would of bn goin crazy by nw lol"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-ass-butt-3",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "ass",
   "replacement": "butt",
   "approved": false,
   "when": {
    "prev2": [
     "@POSS"
    ],
    "notPrev": [
     "bitch",
     "punk"
    ],
    "next": [
     "@FUNC"
    ]
   },
   "sense": "BODY",
   "rationale": "Runs only when two words before is: an owning word (my, your, his ...); the word after is: a small grammar word or the end of the clause; the word before is NOT: bitch, punk. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "lmao plz u dnt scare me one bit w yo sexxi ass",
     "candidate": "lmao plz u dnt scare me one bit w yo sexxi butt"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-ass-butt-4",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "ass",
   "replacement": "butt",
   "approved": false,
   "when": {
    "prev": [
     "kick",
     "kicks",
     "kicked",
     "kicking",
     "kickin",
     "whoop",
     "haul",
     "bust",
     "kiss",
     "kissing",
     "kisses",
     "the"
    ],
    "next": [
     "@FUNC"
    ]
   },
   "sense": "BODY",
   "rationale": "Runs only when the word before is: kick, kicks, kicked, kicking, kickin, whoop, haul, bust, kiss, kissing ...; the word after is: a small grammar word or the end of the clause. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "most people have to pay up the ass for tv &amp internet .",
     "candidate": "most people have to pay up the butt for tv &amp internet ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-asses-butts",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "asses",
   "replacement": "butts",
   "approved": false,
   "when": {
    "prev": [
     "@POSS"
    ],
    "next": [
     "@FUNC"
    ]
   },
   "sense": "BODY",
   "rationale": "Runs only when the word before is: an owning word (my, your, his ...); the word after is: a small grammar word or the end of the clause. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "get yer asses to bed ! ! !",
     "candidate": "get yer butts to bed ! ! !"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-asshole-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "asshole",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "well then fucking do it asshole .",
     "candidate": "well then freaking do it jerk ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-assholes-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "assholes",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-arsehole-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "arsehole",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-arseholes-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "arseholes",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-asshat-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "asshat",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-asshats-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "asshats",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-asswipe-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "asswipe",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-asswipes-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "asswipes",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-jackass-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "jackass",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-jackasses-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "jackasses",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-dumbass-fool",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "dumbass",
   "replacement": "fool",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-dumbasses-fools",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "dumbasses",
   "replacement": "fools",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-dumb-ass-fool",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "dumb ass",
   "replacement": "fool",
   "approved": false,
   "when": {
    "next": [
     "@FUNC"
    ]
   },
   "sense": "PERSON",
   "rationale": "Runs only when the word after is: a small grammar word or the end of the clause. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-bitch-gun",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "bitch",
   "replacement": "gun",
   "approved": false,
   "when": {
    "prev": [
     "a"
    ],
    "prev2": [
     "of"
    ],
    "prev3": [
     "son",
     "sons"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "\"son of a bitch\" becomes \"son of a gun\". Runs only when the word before is: a; two words before is: of; three words before is: son, sons. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-bitch",
   "shape": "word",
   "abstain": true,
   "expression": "bitch",
   "when": {
    "prev": [
     "my",
     "ya",
     "your",
     "his",
     "her",
     "bad",
     "boss",
     "baddest",
     "main",
     "side",
     "rich",
     "thick"
    ]
   },
   "why": "Possessive or praise slang; no faithful swap."
  },
  {
   "id": "x-bitch-2",
   "shape": "word",
   "abstain": true,
   "expression": "bitch",
   "when": {
    "next": [
     "ass",
     "slap",
     "slapped",
     "please",
     "tits"
    ]
   },
   "why": "Set phrase with no clean twin."
  },
  {
   "id": "c-bitch-pain",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "bitch",
   "replacement": "pain",
   "approved": false,
   "when": {
    "prev": [
     "a"
    ],
    "next": [
     "to",
     "of"
    ]
   },
   "sense": "BAD",
   "rationale": "\"a bitch to fix\" becomes \"a pain to fix\". Runs only when the word before is: a; the word after is: to, of. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-bitch-pain-2",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "bitch",
   "replacement": "pain",
   "approved": false,
   "when": {
    "prev": [
     "a"
    ],
    "prev3": [
     "payback",
     "karma",
     "life",
     "lifes"
    ]
   },
   "sense": "BAD",
   "rationale": "Runs only when the word before is: a; three words before is: payback, karma, life, lifes. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-bitch-whine",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "bitch",
   "replacement": "whine",
   "approved": false,
   "when": {
    "next": [
     "about"
    ],
    "notPrev": [
     "a",
     "the",
     "this",
     "that",
     "dat",
     "you",
     "little",
     "lil",
     "stupid",
     "dumb"
    ]
   },
   "sense": "COMPLAIN",
   "rationale": "Runs only when the word after is: about; the word before is NOT: a, the, this, that, dat, you, little, lil, stupid, dumb. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "r4-x-retired-i-bitch-jerk",
   "shape": "word",
   "abstain": true,
   "expression": "bitch",
   "when": {},
   "why": "Bitch can describe a difficult situation, a literal animal or familiar address. A blanket jerk substitution is withheld."
  },
  {
   "id": "i-bitches-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "bitches",
   "replacement": "jerks",
   "approved": false,
   "when": {
    "prev": [
     "you",
     "u",
     "yall",
     "stupid",
     "dumb",
     "little",
     "lil",
     "fucking",
     "fuckin",
     "crazy",
     "lying",
     "of",
     "are",
     "re",
     "like",
     "them",
     "these",
     "those"
    ]
   },
   "sense": "PERSON",
   "rationale": "Runs only when the word before is: you, u, yall, stupid, dumb, little, lil, fucking, fuckin, crazy .... Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-bitching-whining",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "bitching",
   "replacement": "whining",
   "approved": false,
   "when": {},
   "sense": "COMPLAIN",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-bitched-whined",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "bitched",
   "replacement": "whined",
   "approved": false,
   "when": {},
   "sense": "COMPLAIN",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-bitchy-cranky",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "bitchy",
   "replacement": "cranky",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-damn",
   "shape": "word",
   "abstain": true,
   "expression": "damn",
   "when": {
    "prev": [
     "will",
     "shall",
     "would"
    ]
   },
   "why": "May be the literal verb."
  },
  {
   "id": "e-god-damn-gosh-darn",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "god damn",
   "replacement": "gosh darn",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-damn-darn",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "damn",
   "replacement": "darn",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [
    {
     "text": "as if any sort of oath means a damn thing to him .",
     "candidate": "as if any sort of oath means a darn thing to him ."
    },
    {
     "text": "again with the ignoring damn girl .",
     "candidate": "again with the ignoring darn girl ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-damned-darned",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "damned",
   "replacement": "darned",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-goddamn-darn",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "goddamn",
   "replacement": "darn",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [
    {
     "text": "if liberals are so smart , how come they lose so goddamn always ?",
     "candidate": "if liberals are so smart , how come they lose so darn always ?"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-goddam-darn",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "goddam",
   "replacement": "darn",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-goddamned-darned",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "goddamned",
   "replacement": "darned",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-goddammit-darnit",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "goddammit",
   "replacement": "darnit",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-goddamnit-darnit",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "goddamnit",
   "replacement": "darnit",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-dammit-darnit",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "dammit",
   "replacement": "darnit",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-damnit-darnit",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "damnit",
   "replacement": "darnit",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-hell-heck",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "hell",
   "replacement": "heck",
   "approved": false,
   "when": {
    "prev": [
     "the",
     "da",
     "tha"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "\"what the hell\" becomes \"what the heck\". Runs only when the word before is: the, da, tha. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [
    {
     "text": "this is mine , why the hell are you worried about mine you piece of shit !",
     "candidate": "this is mine , why the heck are you worried about mine you piece of junk !"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-hell-heck-2",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "hell",
   "replacement": "heck",
   "approved": false,
   "when": {
    "prev": [
     "as",
     "like",
     "bloody",
     "fucking",
     "fuckin",
     "freaking",
     "holy"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only when the word before is: as, like, bloody, fucking, fuckin, freaking, holy. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-hell-heck-3",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "hell",
   "replacement": "heck",
   "approved": false,
   "when": {
    "next": [
     "of"
    ],
    "next2": [
     "a",
     "an"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only when the word after is: of; two words after is: a, an. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [
    {
     "text": "that is a fucking good guy , and a hell of an artist !",
     "candidate": "that is a freaking good guy , and a heck of an artist !"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-hell-heck-4",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "hell",
   "replacement": "heck",
   "approved": false,
   "when": {
    "prev": [
     "^",
     "#p",
     "oh",
     "well",
     "and",
     "but",
     "so"
    ],
    "next": [
     "yeah",
     "yes",
     "yea",
     "ya",
     "no",
     "naw",
     "nah",
     "nope",
     "#p",
     "$",
     "i",
     "we",
     "you",
     "even",
     "if",
     "they",
     "he",
     "she"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only when the word before is: (start of sentence), (punctuation), oh, well, and, but, so; the word after is: yeah, yes, yea, ya, no, naw, nah, nope, (punctuation), (end of sentence) .... Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [
    {
     "text": "hell yeah",
     "candidate": "heck yeah"
    },
    {
     "text": "hell yea i just left the mall rt herm u know dem griffeys only came out in kids",
     "candidate": "heck yea i just left the mall rt herm u know dem griffeys only came out in kids"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-hell-heck-5",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "hell",
   "replacement": "heck",
   "approved": false,
   "when": {
    "prev": [
     "to"
    ],
    "next": [
     "with"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only when the word before is: to; the word after is: with. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-hell-heck-6",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "hell",
   "replacement": "heck",
   "approved": false,
   "when": {
    "prev": [
     "in"
    ],
    "prev2": [
     "way"
    ]
   },
   "sense": "EXPLETIVE",
   "rationale": "Runs only when the word before is: in; two words before is: way. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "e-helluva-heck-of-a",
   "shape": "word",
   "tier": "expletive",
   "scope": "sentence",
   "expression": "helluva",
   "replacement": "heck of a",
   "approved": false,
   "when": {},
   "sense": "EXPLETIVE",
   "rationale": "Runs wherever the word appears. Kind: swear word used for emphasis.",
   "risk": "A pure emphasis word is swapped for its clean twin. The emphasis gets milder. Meaning can still shift in an unrecognized literal use. This also runs after \"not\".",
   "exclusions": [
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment (the whole comment is then left untouched)"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-dick-head-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "dick head",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-dickhead-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "dickhead",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-dickheads-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "dickheads",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-dickwad-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "dickwad",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-dickwads-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "dickwads",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-dick-jerk",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "dick",
   "replacement": "jerk",
   "approved": false,
   "when": {
    "next": [
     "move",
     "moves"
    ]
   },
   "sense": "PERSON",
   "rationale": "Runs only when the word after is: move, moves. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-dick-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "dick",
   "replacement": "jerk",
   "approved": false,
   "when": {
    "prev": [
     "a",
     "total",
     "complete",
     "such",
     "real",
     "absolute",
     "utter"
    ],
    "notNext": [
     "in",
     "out",
     "pic",
     "pics",
     "size",
     "joke",
     "jokes",
     "head",
     "measuring",
     "up",
     "rider",
     "riders",
     "cheney"
    ]
   },
   "sense": "PERSON",
   "rationale": "Runs only when the word before is: a, total, complete, such, real, absolute, utter; the word after is NOT: in, out, pic, pics, size, joke, jokes, head, measuring, up .... Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "then come talk to me about been a dick .",
     "candidate": "then come talk to me about been a jerk ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-dicks-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "dicks",
   "replacement": "jerks",
   "approved": false,
   "when": {
    "prev": [
     "are",
     "re",
     "of",
     "being",
     "such",
     "total",
     "you",
     "these",
     "those"
    ],
    "next": [
     "@FUNC"
    ]
   },
   "sense": "PERSON",
   "rationale": "Runs only when the word before is: are, re, of, being, such, total, you, these, those; the word after is: a small grammar word or the end of the clause. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-pussy-coward",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "pussy",
   "replacement": "coward",
   "approved": false,
   "when": {
    "prev": [
     "a",
     "such",
     "being",
     "total",
     "little",
     "lil",
     "you"
    ],
    "notNext": [
     "cat",
     "cats",
     "ass",
     "riot"
    ]
   },
   "sense": "PERSON",
   "rationale": "Runs only when the word before is: a, such, being, total, little, lil, you; the word after is NOT: cat, cats, ass, riot. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-pussies-cowards",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "pussies",
   "replacement": "cowards",
   "approved": false,
   "when": {
    "prev": [
     "a",
     "such",
     "being",
     "total",
     "you",
     "of",
     "are",
     "re",
     "these",
     "those",
     "bunch"
    ]
   },
   "sense": "PERSON",
   "rationale": "Runs only when the word before is: a, such, being, total, you, of, are, re, these, those .... Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-pissed-off-ticked-off",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "pissed off",
   "replacement": "ticked off",
   "approved": false,
   "when": {},
   "sense": "ANGRY",
   "rationale": "Runs wherever the word appears. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-pissed-mad",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "pissed",
   "replacement": "mad",
   "approved": false,
   "when": {
    "prev": [
     "@BE",
     "so",
     "really",
     "pretty",
     "super",
     "very",
     "get",
     "got",
     "getting",
     "gets",
     "still",
     "kinda",
     "just",
     "fucking",
     "fuckin",
     "freaking",
     "all"
    ],
    "notNext": [
     "on",
     "in",
     "himself",
     "herself",
     "myself",
     "themselves",
     "off"
    ]
   },
   "sense": "ANGRY",
   "rationale": "Assumes the \"angry\" meaning; in British use it can mean drunk. Runs only when the word before is: is / are / was / were ..., so, really, pretty, super, very, get, got, getting, gets ...; the word after is NOT: on, in, himself, herself, myself, themselves, off. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-piss-tick",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "piss",
   "replacement": "tick",
   "approved": false,
   "when": {
    "next": [
     "@OBJ"
    ],
    "next2": [
     "off"
    ]
   },
   "sense": "ANGRY",
   "rationale": "Runs only when the word after is: me / you / him / her / them / it; two words after is: off. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-pisses-ticks",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "pisses",
   "replacement": "ticks",
   "approved": false,
   "when": {
    "next": [
     "@OBJ"
    ],
    "next2": [
     "off"
    ]
   },
   "sense": "ANGRY",
   "rationale": "Runs only when the word after is: me / you / him / her / them / it; two words after is: off. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "This just pisses me off",
     "candidate": "This just ticks me off"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-pissing-ticking",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "pissing",
   "replacement": "ticking",
   "approved": false,
   "when": {
    "next": [
     "@OBJ"
    ],
    "next2": [
     "off"
    ]
   },
   "sense": "ANGRY",
   "rationale": "Runs only when the word after is: me / you / him / her / them / it; two words after is: off. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-piss-off-go-away",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "piss off",
   "replacement": "go away",
   "approved": false,
   "when": {
    "prev": [
     "^",
     "#p",
     "to",
     "just",
     "and"
    ],
    "question": false
   },
   "sense": "LEAVE",
   "rationale": "Runs only when the word before is: (start of sentence), (punctuation), to, just, and; the sentence is not a question. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-sucks-stinks",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "sucks",
   "replacement": "stinks",
   "approved": false,
   "when": {
    "next": [
     "@CLAUSE_END",
     "at",
     "so",
     "too",
     "as",
     "to",
     "for",
     "big",
     "that",
     "when"
    ]
   },
   "sense": "BAD",
   "rationale": "Runs only when the word after is: the end of the clause (punctuation, and, but, lol ...), at, so, too, as, to, for, big, that, when. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-suck-stink",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "suck",
   "replacement": "stink",
   "approved": false,
   "when": {
    "prev": [
     "you",
     "they",
     "we",
     "i",
     "u",
     "yall",
     "guys",
     "both",
     "all",
     "really",
     "still",
     "just"
    ],
    "next": [
     "@CLAUSE_END",
     "at",
     "so",
     "too",
     "as",
     "big"
    ]
   },
   "sense": "BAD",
   "rationale": "Runs only when the word before is: you, they, we, i, u, yall, guys, both, all, really ...; the word after is: the end of the clause (punctuation, and, but, lol ...), at, so, too, as, big. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-sucked-stunk",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "sucked",
   "replacement": "stunk",
   "approved": false,
   "when": {
    "next": [
     "@CLAUSE_END",
     "at",
     "so",
     "too",
     "as"
    ],
    "notPrev": [
     "got",
     "get",
     "been",
     "was"
    ]
   },
   "sense": "BAD",
   "rationale": "Runs only when the word after is: the end of the clause (punctuation, and, but, lol ...), at, so, too, as; the word before is NOT: got, get, been, was. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shut-up-be-quiet",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shut up",
   "replacement": "be quiet",
   "approved": false,
   "when": {
    "prev": [
     "to",
     "and",
     "just",
     "please",
     "should",
     "need",
     "needs",
     "gotta",
     "better",
     "would",
     "will",
     "can",
     "could",
     "u",
     "you",
     "so",
     "then",
     "now",
     "him",
     "her",
     "them"
    ]
   },
   "sense": "QUIET",
   "rationale": "Runs only when the word before is: to, and, just, please, should, need, needs, gotta, better, would .... Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "c-shut-up-be-quiet-2",
   "shape": "word",
   "tier": "crude",
   "scope": "sentence",
   "expression": "shut up",
   "replacement": "be quiet",
   "approved": false,
   "when": {
    "prev": [
     "^",
     "#p"
    ],
    "next": [
     "and",
     "about",
     "with",
     "you",
     "u",
     "already",
     "man",
     "dude",
     "bro",
     "before"
    ]
   },
   "sense": "QUIET",
   "rationale": "Runs only when the word before is: (start of sentence), (punctuation); the word after is: and, about, with, you, u, already, man, dude, bro, before. Kind: crude word with a clean twin.",
   "risk": "A crude word is swapped for a clean word doing the same job in the sentence. If the word was meant literally in a way the neighbouring-word check missed, the swap is wrong.",
   "exclusions": [
    "Literal or sexual uses recognised by the neighbouring words",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-dumb",
   "shape": "word",
   "abstain": true,
   "expression": "dumb",
   "when": {
    "next": [
     "down",
     "luck"
    ]
   },
   "why": "Different meaning."
  },
  {
   "id": "x-dumb-2",
   "shape": "word",
   "abstain": true,
   "expression": "dumb",
   "when": {
    "prev": [
     "play",
     "playing",
     "plays",
     "played"
    ]
   },
   "why": "Different meaning."
  },
  {
   "id": "x-stupid",
   "shape": "word",
   "abstain": true,
   "expression": "stupid",
   "when": {
    "prev": [
     "your",
     "ur"
    ],
    "next": [
     "$",
     "#p"
    ]
   },
   "why": "Often a misspelling of \"you're\"; left alone."
  },
  {
   "id": "i-stupid-foolish",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "stupid",
   "replacement": "foolish",
   "approved": false,
   "when": {
    "prev": [
     "@EVAL_PREV"
    ]
   },
   "sense": "BAD",
   "rationale": "Runs only when the word before is: is / are / so / too / how / really .... Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "the task forces recommendations are stupid .",
     "candidate": "the task forces recommendations are foolish ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-stupid-foolish-2",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "stupid",
   "replacement": "foolish",
   "approved": false,
   "when": {
    "next": [
     "@EVAL_NEXT"
    ]
   },
   "sense": "BAD",
   "rationale": "Runs only when the word after is: people / idea / comment / enough / the end of the clause .... Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "he will continue to do stupid , irritating things , because he just doesnt know any better .",
     "candidate": "he will continue to do foolish , irritating things , because he just doesnt know any better ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-dumb-3",
   "shape": "word",
   "abstain": true,
   "expression": "dumb",
   "when": {
    "prev": [
     "your",
     "ur"
    ],
    "next": [
     "$",
     "#p"
    ]
   },
   "why": "Often a misspelling of \"you're\"; left alone."
  },
  {
   "id": "i-dumb-foolish",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "dumb",
   "replacement": "foolish",
   "approved": false,
   "when": {
    "prev": [
     "@EVAL_PREV"
    ]
   },
   "sense": "BAD",
   "rationale": "Runs only when the word before is: is / are / so / too / how / really .... Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-dumb-foolish-2",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "dumb",
   "replacement": "foolish",
   "approved": false,
   "when": {
    "next": [
     "@EVAL_NEXT"
    ]
   },
   "sense": "BAD",
   "rationale": "Runs only when the word after is: people / idea / comment / enough / the end of the clause .... Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "x-retarded",
   "shape": "word",
   "abstain": true,
   "expression": "retarded",
   "when": {
    "prev": [
     "your",
     "ur"
    ],
    "next": [
     "$",
     "#p"
    ]
   },
   "why": "Often a misspelling of \"you're\"; left alone."
  },
  {
   "id": "r4-x-retired-i-retarded-foolish",
   "shape": "word",
   "abstain": true,
   "expression": "retarded",
   "when": {
    "prev": [
     "@EVAL_PREV"
    ]
   },
   "why": "Literal disability/development meaning and insulting usage are unresolved; foolish is not assumed equivalent."
  },
  {
   "id": "r4-x-retired-i-retarded-foolish-2",
   "shape": "word",
   "abstain": true,
   "expression": "retarded",
   "when": {
    "next": [
     "@EVAL_NEXT"
    ]
   },
   "why": "Literal disability/development meaning and insulting usage are unresolved; foolish is not assumed equivalent."
  },
  {
   "id": "i-idiotic-foolish",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "idiotic",
   "replacement": "foolish",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "then its an idiotic thing to want .",
     "candidate": "then its a foolish thing to want ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-moronic-foolish",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "moronic",
   "replacement": "foolish",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-stupidity-foolishness",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "stupidity",
   "replacement": "foolishness",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "what stupidity as a bc resident i support the pipeline .",
     "candidate": "what foolishness as a bc resident i support the pipeline ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-stupidly-foolishly",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "stupidly",
   "replacement": "foolishly",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-stupidest-most-foolish",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "stupidest",
   "replacement": "most foolish",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-dumbest-most-foolish",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "dumbest",
   "replacement": "most foolish",
   "approved": false,
   "when": {},
   "sense": "BAD",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-idiot-fool",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "idiot",
   "replacement": "fool",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "He is an idiot.",
     "candidate": "He is a fool."
    },
    {
     "text": "there were rumors back inabout this idiot and after watching the ignorant voters put him in office .",
     "candidate": "there were rumors back inabout this fool and after watching the ignorant voters put him in office ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-idiots-fools",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "idiots",
   "replacement": "fools",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "with all due respect the general is too honorable a man to be a part of idiots st sandwich .",
     "candidate": "with all due respect the general is too honorable a man to be a part of fools st sandwich ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-moron-fool",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "moron",
   "replacement": "fool",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "trump is a friggin moron .",
     "candidate": "trump is a friggin fool ."
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-morons-fools",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "morons",
   "replacement": "fools",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-imbecile-fool",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "imbecile",
   "replacement": "fool",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-imbeciles-fools",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "imbeciles",
   "replacement": "fools",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-cretin-fool",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "cretin",
   "replacement": "fool",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-cretins-fools",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "cretins",
   "replacement": "fools",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "r4-x-retired-i-retard-fool",
   "shape": "word",
   "abstain": true,
   "expression": "retard",
   "when": {},
   "why": "Literal disability/development meaning and insulting usage are unresolved; foolish is not assumed equivalent."
  },
  {
   "id": "r4-x-retired-i-retards-fools",
   "shape": "word",
   "abstain": true,
   "expression": "retards",
   "when": {},
   "why": "Literal disability/development meaning and insulting usage are unresolved; foolish is not assumed equivalent."
  },
  {
   "id": "i-bastard-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "bastard",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-bastards-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "bastards",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-douchebag-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "douchebag",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-douchebags-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "douchebags",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-douche-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "douche",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-douches-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "douches",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-scumbag-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "scumbag",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-scumbags-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "scumbags",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-wanker-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "wanker",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-wankers-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "wankers",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-twat-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "twat",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [
    {
     "text": "your a twat and im not checking back so you cant reply twat twat twat !",
     "candidate": "your a jerk and im not checking back so you cant reply twat twat twat !"
    }
   ],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-twats-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "twats",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-cunt-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "cunt",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-cunts-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "cunts",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-cocksucker-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "cocksucker",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-cocksuckers-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "cocksuckers",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-tosser-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "tosser",
   "replacement": "jerk",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-tossers-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "tossers",
   "replacement": "jerks",
   "approved": false,
   "when": {},
   "sense": "PERSON",
   "rationale": "Runs wherever the word appears. Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-prick-jerk",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "prick",
   "replacement": "jerk",
   "approved": false,
   "when": {
    "prev": [
     "a",
     "the",
     "that",
     "this",
     "you",
     "little",
     "lil",
     "stupid",
     "dumb",
     "fucking",
     "freaking",
     "such",
     "total",
     "complete"
    ]
   },
   "sense": "PERSON",
   "rationale": "Runs only when the word before is: a, the, that, this, you, little, lil, stupid, dumb, fucking .... Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "i-pricks-jerks",
   "shape": "word",
   "tier": "insult",
   "scope": "sentence",
   "expression": "pricks",
   "replacement": "jerks",
   "approved": false,
   "when": {
    "prev": [
     "a",
     "the",
     "that",
     "this",
     "you",
     "little",
     "lil",
     "stupid",
     "dumb",
     "fucking",
     "freaking",
     "such",
     "total",
     "complete"
    ]
   },
   "sense": "PERSON",
   "rationale": "Runs only when the word before is: a, the, that, this, you, little, lil, stupid, dumb, fucking .... Kind: insult to milder insult.",
   "risk": "The result is still an insult, just milder, and the two words are not exact synonyms. Do not assume equivalence.",
   "exclusions": [
    "Questions",
    "Sentences containing if, unless, whether or or",
    "A negation before the insult",
    "Comments that report what someone said or called someone",
    "Any quotation mark or talk about wording",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "command-shut-up",
   "shape": "command",
   "scope": "message",
   "expression": "shut up",
   "replacement": "stop talking",
   "approved": false,
   "rationale": "The whole comment must be exactly this command, with an optional period or exclamation mark.",
   "risk": "Can be an expression of delighted surprise rather than a command, so it only runs when it is the whole comment. The output remains a silencing command.",
   "exclusions": [
    "Question",
    "The command inside a longer sentence (handled by separate word rules where one exists)",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "command-shut-the-fuck-up",
   "shape": "command",
   "scope": "message",
   "expression": "shut the fuck up",
   "replacement": "stop talking",
   "approved": false,
   "rationale": "The whole comment must be exactly this command, with an optional period or exclamation mark.",
   "risk": "Loses intensity. The output remains a silencing command.",
   "exclusions": [
    "Question",
    "The command inside a longer sentence (handled by separate word rules where one exists)",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "command-fuck-off",
   "shape": "command",
   "scope": "sentence",
   "expression": "fuck off",
   "replacement": "go away",
   "approved": false,
   "rationale": "One complete sentence that is exactly this command, with an optional period or exclamation mark. Other sentences in the comment stay untouched.",
   "risk": "May convey disbelief or dismissal instead of a request to leave. The output can still be hostile.",
   "exclusions": [
    "Question",
    "The command inside a longer sentence (handled by separate word rules where one exists)",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "command-piss-off",
   "shape": "command",
   "scope": "sentence",
   "expression": "piss off",
   "replacement": "go away",
   "approved": false,
   "rationale": "One complete sentence that is exactly this command, with an optional period or exclamation mark. Other sentences in the comment stay untouched.",
   "risk": "May convey disbelief or dismissal instead of a request to leave. The output can still be hostile.",
   "exclusions": [
    "Question",
    "The command inside a longer sentence (handled by separate word rules where one exists)",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "command-bugger-off",
   "shape": "command",
   "scope": "sentence",
   "expression": "bugger off",
   "replacement": "go away",
   "approved": false,
   "rationale": "One complete sentence that is exactly this command, with an optional period or exclamation mark. Other sentences in the comment stay untouched.",
   "risk": "May convey disbelief or dismissal instead of a request to leave. The output can still be hostile.",
   "exclusions": [
    "Question",
    "The command inside a longer sentence (handled by separate word rules where one exists)",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "command-go-to-hell",
   "shape": "command",
   "scope": "sentence",
   "expression": "go to hell",
   "replacement": "go away",
   "approved": false,
   "rationale": "One complete sentence that is exactly this command, with an optional period or exclamation mark. Other sentences in the comment stay untouched.",
   "risk": "A curse becomes a dismissal; these are not the same act. The output can still be hostile.",
   "exclusions": [
    "Question",
    "The command inside a longer sentence (handled by separate word rules where one exists)",
    "Any quotation mark or talk about wording anywhere in the comment",
    "Any possible-harm word anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  },
  {
   "id": "emphasis-bloody",
   "shape": "emphasis",
   "scope": "sentence",
   "expression": "bloody",
   "replacement": "really",
   "approved": false,
   "adjectives": [
    "brilliant",
    "amazing",
    "beautiful",
    "awesome",
    "excellent",
    "good",
    "great",
    "incredible",
    "hilarious",
    "cool",
    "right",
    "awful",
    "terrible",
    "horrible",
    "annoying",
    "frustrating",
    "ridiculous",
    "useless",
    "stupid",
    "wrong",
    "rude"
   ],
   "rationale": "The word bloody directly between is/was/are/were and one of the listed adjectives, with one to three plain words before the verb.",
   "risk": "Emphasis can weaken. Dialect matters; literal blood is excluded only by the adjective list.",
   "exclusions": [
    "Negation before the verb",
    "Question",
    "Unlisted adjectives",
    "Any quotation mark or talk about wording anywhere in the comment"
   ],
   "examples": [],
   "developmentEvidence": "Examples, when present, come from reviewed or constructed development cases. No fresh benchmark qualification."
  }
 ]
};
