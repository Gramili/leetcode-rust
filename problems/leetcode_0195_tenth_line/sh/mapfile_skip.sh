# Preskoči devet redova, pa u niz rows učitaj najviše jedan, bez novog reda.
mapfile -t -s 9 -n 1 rows < file.txt
# Prazan niz znači da desetog reda nema. Prazan red je niz od jednog člana.
if (( ${#rows[@]} > 0 )); then
  printf '%s\n' "${rows[0]}"
fi
