// Classroom mass/radius inputs transcribed from Choose Your World.
// Calculated g is not a measured surface value. Atmosphere labels are qualitative, not drag parameters.
export const SOURCE = "https://docs.google.com/presentation/d/1u7OtbralQYeA0qI9qFVE3JDFsKcayDcIDdmGxDZMA74/edit";
export const WORLDS = [
  {
    "name": "Pluto",
    "massEarth": 0.0022,
    "radiusEarth": 0.187,
    "surface": "solid",
    "atmosphere": "vacuum approximation",
    "g": 0.6171752123309218,
    "priority": false
  },
  {
    "name": "Moon",
    "massEarth": 0.0123,
    "radiusEarth": 0.2727,
    "surface": "solid",
    "atmosphere": "vacuum",
    "g": 1.6225714980738999,
    "priority": true
  },
  {
    "name": "Mercury",
    "massEarth": 0.0553,
    "radiusEarth": 0.383,
    "surface": "solid",
    "atmosphere": "vacuum",
    "g": 3.6982527660560773,
    "priority": false
  },
  {
    "name": "Mars",
    "massEarth": 0.107,
    "radiusEarth": 0.532,
    "surface": "solid",
    "atmosphere": "thin atmosphere",
    "g": 3.708766747696308,
    "priority": true
  },
  {
    "name": "Venus",
    "massEarth": 0.815,
    "radiusEarth": 0.949,
    "surface": "solid",
    "atmosphere": "dense atmosphere",
    "g": 8.877571754861476,
    "priority": false
  },
  {
    "name": "Titan",
    "massEarth": 0.0225,
    "radiusEarth": 0.404,
    "surface": "solid",
    "atmosphere": "dense atmosphere",
    "g": 1.352349034408391,
    "priority": true
  },
  {
    "name": "Io",
    "massEarth": 0.015,
    "radiusEarth": 0.286,
    "surface": "solid",
    "atmosphere": "vacuum approximation",
    "g": 1.7989877255611526,
    "priority": false
  },
  {
    "name": "Europa",
    "massEarth": 0.00804,
    "radiusEarth": 0.245,
    "surface": "solid",
    "atmosphere": "vacuum approximation",
    "g": 1.3139925031236988,
    "priority": true
  },
  {
    "name": "Ganymede",
    "massEarth": 0.0248,
    "radiusEarth": 0.413,
    "surface": "solid",
    "atmosphere": "vacuum approximation",
    "g": 1.4263318656965804,
    "priority": false
  },
  {
    "name": "Jupiter",
    "massEarth": 317.8,
    "radiusEarth": 11.21,
    "surface": "none",
    "atmosphere": "atmospheric reference",
    "g": 24.80913801157212,
    "priority": false
  },
  {
    "name": "Neptune",
    "massEarth": 17.1,
    "radiusEarth": 3.88,
    "surface": "none",
    "atmosphere": "atmospheric reference",
    "g": 11.14298809650335,
    "priority": false
  },
  {
    "name": "TRAPPIST-1 h",
    "massEarth": 0.326,
    "radiusEarth": 0.755,
    "surface": "hypothetical",
    "atmosphere": "unknown",
    "g": 5.610385509407482,
    "priority": false
  },
  {
    "name": "TRAPPIST-1 d",
    "massEarth": 0.388,
    "radiusEarth": 0.788,
    "surface": "hypothetical",
    "atmosphere": "unknown",
    "g": 6.129828132649643,
    "priority": true
  },
  {
    "name": "TRAPPIST-1 e",
    "massEarth": 0.692,
    "radiusEarth": 0.92,
    "surface": "hypothetical",
    "atmosphere": "unknown",
    "g": 8.020463137996218,
    "priority": false
  },
  {
    "name": "TRAPPIST-1 f",
    "massEarth": 1.039,
    "radiusEarth": 1.045,
    "surface": "hypothetical",
    "atmosphere": "unknown",
    "g": 9.333659943682608,
    "priority": false
  },
  {
    "name": "TRAPPIST-1 g",
    "massEarth": 1.321,
    "radiusEarth": 1.129,
    "surface": "hypothetical",
    "atmosphere": "unknown",
    "g": 10.16679206145103,
    "priority": false
  },
  {
    "name": "TRAPPIST-1 c",
    "massEarth": 1.308,
    "radiusEarth": 1.097,
    "surface": "hypothetical",
    "atmosphere": "unknown",
    "g": 10.662609304068694,
    "priority": false
  },
  {
    "name": "TRAPPIST-1 b",
    "massEarth": 1.374,
    "radiusEarth": 1.116,
    "surface": "hypothetical",
    "atmosphere": "unknown",
    "g": 10.822493929934094,
    "priority": false
  },
  {
    "name": "Kepler-10 b",
    "massEarth": 3.24,
    "radiusEarth": 1.47,
    "surface": "hypothetical",
    "atmosphere": "unknown",
    "g": 14.708871303623495,
    "priority": false
  },
  {
    "name": "LHS 1140 b",
    "massEarth": 5.6,
    "radiusEarth": 1.73,
    "surface": "hypothetical",
    "atmosphere": "unknown",
    "g": 18.355441210865713,
    "priority": false
  },
  {
    "name": "55 Cancri e",
    "massEarth": 7.99,
    "radiusEarth": 1.875,
    "surface": "hypothetical",
    "atmosphere": "unknown",
    "g": 22.295296,
    "priority": false
  },
  {
    "name": "GJ 1214 b",
    "massEarth": 8.41,
    "radiusEarth": 2.73,
    "surface": "unconfirmed",
    "atmosphere": "atmosphere-bearing",
    "g": 11.069798333534598,
    "priority": false
  },
  {
    "name": "K2-18 b",
    "massEarth": 8.92,
    "radiusEarth": 2.37,
    "surface": "unconfirmed",
    "atmosphere": "atmosphere-bearing",
    "g": 15.578913635635315,
    "priority": false
  }
];
export const EARTH = {name:"Earth",massEarth:1,radiusEarth:1,g:9.81,surface:"solid",atmosphere:"atmosphere-bearing"};
