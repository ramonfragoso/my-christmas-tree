const LOOKALIKES: Record<string, string> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "8": "b",
  "!": "i",
}

const RUDE_ANYWHERE = [
  "fuck",
  "shit",
  "bitch",
  "cunt",
  "nigg",
  "faggot",
  "whore",
  "slut",
  "penis",
  "vagina",
  "pussy",
  "dildo",
  "porn",
  "rapist",
  "hitler",
  "asshole",
  "jizz",
  "wank",
  "retard",
  "caralho",
  "porra",
  "buceta",
  "viado",
  "piroca",
  "arrombad",
  "foder",
  "fodase",
  "cuzao",
  "punheta",
  "merda",
  "mierda",
  "pendejo",
  "cabron",
  "maricon",
  "joder",
  "putain",
  "salope",
  "encule",
  "scheisse",
  "fotze",
  "hurensohn",
]

const RUDE_ALONE = [
  "ass",
  "cock",
  "dick",
  "cum",
  "sex",
  "tit",
  "tits",
  "fag",
  "rape",
  "kkk",
  "puta",
  "puto",
  "cu",
  "rola",
  "xota",
  "corno",
  "fuk",
  "nazi",
  "pute",
]

const MARKS = /\p{M}/gu

const NOT_LETTERS = /[^a-z]+/g

const REPEATED = /(.)\1+/g

const SHORTEST_SQUEEZED = 4

const RUDE_SQUEEZED = RUDE_ANYWHERE.map((rude) => rude.replace(REPEATED, "$1")).filter(
  (rude) => rude.length >= SHORTEST_SQUEEZED,
)

export function isRude(name: string) {
  const plain = name
    .normalize("NFD")
    .replace(MARKS, "")
    .toLowerCase()
    .replace(/[0134578!]/g, (letter) => LOOKALIKES[letter] ?? letter)
  const joined = plain.replace(NOT_LETTERS, "")
  const squeezed = joined.replace(REPEATED, "$1")
  const words = plain.split(NOT_LETTERS)
  return (
    RUDE_ANYWHERE.some((rude) => joined.includes(rude)) ||
    RUDE_SQUEEZED.some((rude) => squeezed.includes(rude)) ||
    RUDE_ALONE.some((rude) => words.includes(rude) || joined === rude)
  )
}
