# Svaki razmak postaje novi red, a niz novih redova se sažme u jedan.
tr -s ' ' '\n' < words.txt |
  # Ako fajl počinje razmakom, prvi red je prazan. On nije reč.
  grep . |
  # Iste reči dolaze jedna do druge.
  sort |
  # Svaki niz istih susednih redova postaje jedan red: broj, pa reč.
  uniq -c |
  # Najveći broj prvi. Poredi se vrednost broja, a ne tekst.
  sort -k1,1nr -k2,2 |
  # Traži se reč pa broj, a ovde je obrnuto.
  awk '{ print $2, $1 }'
