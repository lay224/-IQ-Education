const groupes = [
  { motif: /^(m|b|p)$/, viseme: 'FERME' },
  { motif: /^(f|v)$/, viseme: 'LABIODENTAL' },
  { motif: /^(an|am|en|em|on|om|in|im|un|um|ain|ein|oin)$/, viseme: 'NASAL' },
  { motif: /^(eau|au|o)$/, viseme: 'O' },
  { motif: /^(ou|w)$/, viseme: 'OU' },
  { motif: /^u$/, viseme: 'U' },
  { motif: /^a$/, viseme: 'A' },
  { motif: /^(i|y)$/, viseme: 'I' },
  { motif: /^(e|è|ê|ë|é|ai|ei)$/, viseme: 'E' }
]

export function analyserMotEnVisemes(mot = '') {
  const normalise = mot
    .toLocaleLowerCase('fr-FR')
    .normalize('NFC')

  const sons = normalise.match(
    /eau|ain|ein|oin|ou|au|ai|ei|an|am|en|em|on|om|in|im|un|um|[a-zà-ÿ]/gi
  ) || []

  return sons.map(son => {
    const groupe = groupes.find(item => item.motif.test(son))

    return {
      son,
      viseme: groupe?.viseme || 'NEUTRE'
    }
  })
}