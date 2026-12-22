# Svako polje postaje samostalan red: kolona, red, vrednost.
awk '{ for (c = 1; c <= NF; c++) print c, NR, $c }' file.txt |
  # Uređivanje po koloni, pa po redu, i jeste transponovanje.
  sort -k1,1n -k2,2n |
  # Ostaje da se vrednosti iste kolone spoje u jedan red.
  awk '
    # Nova kolona: završi prethodni red izlaza i počni novi.
    $1 != col { if (NR > 1) print ""; col = $1; sep = "" }
    { printf "%s%s", sep, $3; sep = " " }
    END { if (NR > 0) print "" }
  '
