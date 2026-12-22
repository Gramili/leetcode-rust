# Koliko ima kolona vidi se već iz prvog reda.
cols=$(head -n 1 file.txt | wc -w)
for i in $(seq "$cols"); do
  # Izdvoji i-tu kolonu, pa sve njene redove spoji u jedan.
  # Fajl se pri tome čita od početka, za svaku kolonu ponovo.
  cut -d ' ' -f "$i" file.txt | paste -s -d ' ' -
done
