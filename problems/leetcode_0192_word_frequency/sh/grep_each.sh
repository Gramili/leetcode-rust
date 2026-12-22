# Prvo spisak različitih reči, svaka jednom.
tr -s ' ' '\n' < words.txt | grep . | sort -u |
  # Zatim se za svaku od njih ceo fajl čita iznova.
  while read -r word; do
    # Jedna reč po redu, pa broj redova jeste broj reči. Opcija x traži
    # da ceo red bude ta reč, a ne da je samo sadrži.
    hits=$(tr -s ' ' '\n' < words.txt | grep -cx "$word")
    echo "$word $hits"
  done |
  sort -k2,2nr -k1,1
