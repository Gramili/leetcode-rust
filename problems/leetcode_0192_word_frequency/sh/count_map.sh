# Ceo fajl se pročita jednom. Za svaku različitu reč se pamti samo broj.
awk '
  # awk sam deli red na polja. Vodeći i dupli razmaci ne prave prazna.
  { for (i = 1; i <= NF; i++) count[$i]++ }
  # Posle poslednjeg reda: po jedan red izlaza za svaki ključ.
  END { for (word in count) print word, count[word] }
' words.txt |
  # Prolaz kroz niz nema redosled, pa se uređuje tek ovde: po broju
  # od najvećeg, a kad su brojevi jednaki, po abecedi.
  sort -k2,2nr -k1,1
