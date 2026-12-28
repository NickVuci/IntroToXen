// Names for the octave and every interval of the 15-odd-limit. The lessons, the Reference Library
// and the ear trainer all read this table, so an interval has one name everywhere.
//
// A conventional name comes first. Where there is none, use one from the Xenharmonic Wiki:
// https://en.xen.wiki/w/Gallery_of_just_intervals
export const INTERVAL_NAMES = Object.freeze({
  "1/1": "unison", "2/1": "octave",
  // 3
  "3/2": "perfect fifth", "4/3": "perfect fourth",
  // 5
  "5/4": "major third", "8/5": "minor sixth", "6/5": "minor third", "5/3": "major sixth",
  // 7
  "7/4": "harmonic seventh", "8/7": "septimal whole tone",
  "7/6": "septimal minor third", "12/7": "septimal major sixth",
  "7/5": "septimal tritone", "10/7": "greater septimal tritone",
  // 9
  "9/8": "major whole tone", "16/9": "Pythagorean minor seventh",
  "10/9": "minor whole tone", "9/5": "just minor seventh",
  "9/7": "septimal major third", "14/9": "septimal minor sixth",
  // 11
  "11/8": "undecimal superfourth", "16/11": "undecimal subfifth",
  "11/9": "undecimal neutral third", "18/11": "undecimal neutral sixth",
  "12/11": "undecimal neutral second", "11/6": "undecimal neutral seventh",
  "11/10": "undecimal submajor second", "20/11": "undecimal supraminor seventh",
  "14/11": "undecimal major third", "11/7": "undecimal subminor sixth",
  // 13
  "13/8": "tridecimal neutral sixth", "16/13": "tridecimal neutral third",
  "13/12": "tridecimal 2/3-tone", "24/13": "tridecimal neutral seventh",
  "14/13": "tridecimal supraminor second", "13/7": "tridecimal submajor seventh",
  "13/11": "tridecimal minor third", "22/13": "tridecimal major sixth",
  "13/10": "tridecimal semisixth", "20/13": "tridecimal semitenth",
  "18/13": "tridecimal augmented fourth", "13/9": "tridecimal diminished fifth",
  // 15
  "15/8": "just major seventh", "16/15": "diatonic semitone",
  "15/14": "septimal semitone", "28/15": "septimal grave major seventh",
  "15/13": "tridecimal semifourth", "26/15": "tridecimal semitwelfth",
  "15/11": "undecimal augmented fourth", "22/15": "undecimal diminished fifth",
});

/** The same name with a capital, for a heading or a readout. */
export const intervalTitle = key => INTERVAL_NAMES[key].replace(/^./, letter => letter.toUpperCase());
