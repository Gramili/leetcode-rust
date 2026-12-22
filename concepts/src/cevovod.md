---
title: Pipeline
serbian: Cevovod
summary: Izlaz jedne komande ide pravo na ulaz sledeće. Delovi rade istovremeno, a međurezultat se nigde ne čuva ceo.
related: shell-skripte, awk, sortiranje, sortiranje-spajanjem, grupisanje-uzastopnih, citanje-u-delovima, tekst
---
## Ideja

Znak `|` spaja standardni izlaz jedne komande sa standardnim ulazom sledeće. Svaka radi jednu stvar i ne zna ko je pre nje ni ko je posle. Složen posao se tako rastavi na niz prostih, a jedino o čemu komande moraju da se slože je oblik teksta: jedan zapis po redu.

Primer sa brojanjem. Svaka kolona je ono što izađe iz jedne komande:

```niz
tr | the day the is the
sort | day is [the] [the] [the]
uniq -c | 1·day 1·is {3·the}
sort -rn | {3·the} 1·is 1·day
```

```sh
tr -s ' ' '\n' < words.txt | sort | uniq -c | sort -rn
```

Korak po korak, sa zamkama, ide u zadatku [Word Frequency](problem:0192#cevovod).

## Kako zaista radi

Komande se **ne** izvršavaju jedna posle druge. Shell ih pokrene sve odjednom, a između svake dve sistem drži mali međuprostor u memoriji. Ko piše u pun međuprostor, čeka. Ko čita iz praznog, čeka. `sleep 1 | sleep 1` zato traje jednu sekundu, a ne dve.

Iz toga slede tri stvari:

- Međurezultat nikad ne postoji ceo. Fajl može da bude mnogo veći od memorije.
- Na računaru sa više jezgara delovi zaista rade uporedo.
- Ukupno trajanje određuje najsporiji deo, a ne zbir svih.

## Komande koje propuštaju i komande koje čekaju

Ovo je najvažnija razlika kad se procenjuje cena.

| Vrsta | Primeri | Šta pamti | Kad daje prvi red |
|---|---|---|---|
| propušta | `grep`, `cut`, `tr`, `uniq` | najviše tekući i prethodni red | odmah |
| čeka kraj | `sort`, `tac`, `awk` sa celim poslom u `END` | sve, ili sažetak svega | kad ulaza više nema |

`sort` mora da čeka: najmanji red može da bude baš poslednji. GNU `sort` zato veliki ulaz uređuje u delovima, piše ih u privremene fajlove i na kraju [spaja](pojam:sortiranje-spajanjem). U cevovodu od pet komandi vreme obično odlazi na prvi `sort`.

Koristi se i obrnuto: `sort` preko diska zamenjuje memoriju koju program nema. Na tome počiva [treće rešenje zadatka Transpose File](problem:0194#trojke).

## Rano zaustavljanje

Kad `head` dobije dovoljno redova, završi se i zatvori svoj kraj cevi. Onaj ko pokuša da piše dalje dobije signal SIGPIPE i prekine se. Zato `yes | head -n 1` stane, iako `yes` sam ne bi stao nikad.

To štedi posao samo ispred komandi koje propuštaju. U `sort s | head -n 1` ceo fajl se ipak uredi pre nego što `head` dobije ijedan red.

## Zašto uniq traži sort

`uniq` poredi red samo sa prethodnim, i zato pamti jedan jedini red. To je [grupisanje uzastopnih](pojam:grupisanje-uzastopnih). Ako iste vrednosti nisu susedne, svaki niz dobije svoj red i svoj, premali broj. `sort` ispred toga nije ukras nego uslov da brojanje bude tačno.

## Kod završetka

Kod celog cevovoda je kod **poslednje** komande. Greška u sredini se zato lako izgubi:

```sh
cat nema.txt | sort; echo $?         # 0, iako fajl ne postoji
set -o pipefail                      # sada se računa i greška iz sredine
```

Bash čuva i kod svake komande, u `${PIPESTATUS[@]}`. `pipefail` ima svoju cenu: tada se i bezazlen SIGPIPE računa kao neuspeh (`yes | head -n 1` vrati 141), kao i `grep` koji nije našao ništa.

## Zamke

- **Promenljiva promenjena u petlji nestane.** Petlja posle `|` u bash-u radi u zasebnom procesu. Posle `... | while read -r x; do n=$((n+1)); done` je `n` i dalje 0. Rešenje je da petlja ostane u glavnom: `while ...; done < <(komanda)`, ili da i ispisivanje bude u istoj grupi kao petlja.
- **Upis u fajl koji se čita.** `sort f | uniq > f` ume da isprazni `f` pre čitanja, jer se sve pokreće odjednom. Piši u drugi fajl, pa ga preimenuj.
- **Prazan red je red.** Kroz cev prolazi kao i svaki drugi, i `uniq -c` ga broji. Uklanja ga `grep .`.
- **Suvišan `cat`.** `cat f | sort` radi isto što i `sort f`, uz jedan proces više. Uz to `sort f` zna veličinu fajla unapred.

## Kako se sastavlja i proverava

Cevovod se piše s leva na desno, i posle svake dodate komande se pogleda izlaz, obično uz `| head`. Kad nešto u sredini nije jasno, `tee` sačuva međurezultat, a tok ide dalje:

```sh
tr -s ' ' '\n' < words.txt | tee posle_tr.txt | sort | uniq -c
```

## Kada ne pomaže

Svaka komanda zna samo za red koji je pred njom. Kad odluka zavisi od dve udaljene stvari, ili kad jedan podatak treba upotrebiti na više mesta, cevovod postaje zapetljan, a jedan [awk](pojam:awk) program sa nizom je i kraći i brži. I svaki deo je proces: u petlji od deset hiljada koraka to je deset hiljada pokretanja, pa se pokretanje plaća više od samog posla.

Ista zamisao postoji i u Rustu: lanac iteratora (`lines().filter(...).map(...)`) takođe propušta po jedan element i ne čuva međurezultat, samo bez procesa i bez pretvaranja u tekst.
