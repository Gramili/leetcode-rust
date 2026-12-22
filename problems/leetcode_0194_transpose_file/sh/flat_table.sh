awk '
  # Sva polja redom u jedan dugačak niz: prvi red, pa drugi, pa treći...
  { for (c = 1; c <= NF; c++) cell[++n] = $c }
  END {
    # U tom nizu su polja iste kolone razmaknuta tačno za dužinu reda.
    for (c = 1; c <= NF; c++)
      for (i = c; i <= n; i += NF)
        # Razmak ide između polja, a iza poslednjeg novi red.
        printf "%s%s", cell[i], (i + NF <= n ? " " : "\n")
  }
' file.txt
