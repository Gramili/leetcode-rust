LC_ALL=C                         # da [0-9] budu samo cifre od 0 do 9
d='[0-9]'
d3=$d$d$d
# Uslov posle || hvata poslednji red kad iza njega nema znaka za novi red.
while IFS= read -r line || [[ -n $line ]]; do
  # Šablon u case uvek mora da pokrije ceo tekst, pa sidra ne postoje.
  case $line in
    $d3-$d3-$d3$d | "("$d3") "$d3-$d3$d)
      printf '%s\n' "$line" ;;
  esac
done < file.txt
