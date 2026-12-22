---
title: Shell scripting
serbian: Shell skripte
summary: Shell pokreće male programe i spaja im ulaze i izlaze. Podatak je tekst, a jedinica obrade je red.
related: cevovod, awk, regularni-izrazi, tekst, citanje-u-delovima
---
## Ideja

Shell je program koji čita komande i pokreće druge programe. Sam ume malo: da deli red na reči, čuva promenljive, ponavlja i bira. Stvarni posao rade alati kao `sort`, `grep` i `awk`, svaki kao zaseban proces.

Zato se o shell skripti razmišlja drugačije nego o funkciji u Rustu. Nema nizova koji se prosleđuju. Ono što putuje od alata do alata je **tekst**, a dogovor o obliku je samo jedan: jedan red je jedan zapis, a polja u redu su razdvojena razmakom ili nekim drugim znakom.

## Ulaz i izlaz

Svaki proces dobije tri otvorena toka: standardni ulaz, standardni izlaz i izlaz za greške. Shell pre pokretanja određuje kuda koji vodi.

| Zapis | Značenje |
|---|---|
| `komanda < fajl` | fajl ide na standardni ulaz |
| `komanda > fajl` | izlaz ide u fajl, a njegov stari sadržaj nestaje |
| `komanda >> fajl` | izlaz se dopisuje na kraj fajla |
| `komanda 2> fajl` | samo greške idu u fajl |
| `prva \| druga` | izlaz prve je ulaz druge, vidi [cevovod](pojam:cevovod) |

LeetCode shell zadaci imaju upravo taj oblik. Ulazni fajl je u tekućem folderu, pod imenom iz zadatka, a ocenjuje se ono što stigne na standardni izlaz. Poruka za greške se ne računa kao odgovor, ali ni ne pomaže.

## Koji alat za šta

| Pitanje | Alat |
|---|---|
| samo redovi koji odgovaraju obrascu | `grep` |
| samo neke kolone, razdvajač je jedan znak | `cut` |
| polja, računanje, pamćenje između redova | [awk](pojam:awk) |
| redosled | `sort` |
| isti susedni redovi u jedan, i koliko ih je | `uniq`, `uniq -c` |
| zamena ili brisanje pojedinačnih znakova | `tr` |
| početak ili kraj fajla | `head`, `tail` |
| izmena teksta u redu | `sed` |
| više redova u jedan, ili fajlovi jedan pored drugog | `paste` |

Kad za jedan posao treba tri ili četiri od njih, obično postoji i kratak `awk` program koji radi isto u jednom prolazu. Oba načina stoje jedan pored drugog u zadatku [Word Frequency](problem:0192#poredjenje).

## Navodnici odlučuju

Shell pre pokretanja komande menja tekst: ubaci vrednosti promenljivih, podeli na reči i razvije zvezdicu u imena fajlova. Navodnici to zaustavljaju.

```sh
t='a   b  *'
echo $t        # a b c.csv tab.txt     razmaci nestali, * je postala spisak fajlova
echo "$t"      # a   b  *              tekst je stigao ceo
```

- `'jednostruki'`: ništa se ne menja. Tako se pišu `awk` programi, jer `$1` u njima pripada awk-u, a ne shell-u.
- `"dvostruki"`: ubacuju se `$promenljiva` i `$(komanda)`, ali se rezultat ne deli.
- bez navodnika: i ubacivanje i deljenje. To skoro nikad nije ono što se hoće.

## Čitanje reda po red

```sh
while IFS= read -r line; do
  echo "[$line]"
done < file.txt
```

Svaki deo ima razlog. `-r` čuva obrnutu kosu crtu: bez njega se od `x\ty` dobije `xty`. `IFS=` čuva razmake na početku i kraju reda. A poslednji red bez znaka za novi red na kraju ova petlja **preskoči**: za fajl sa sadržajem `a`, novi red, `b` obradi samo `a`.

Kad god može, petlju zameni alatom. Petlja koja za svaki red pokreće po jedan proces plaća pokretanje procesa za svaki red. To je skupo i kad je posao sam po sebi sitan; cenu pokazuje rešenje [sa petljom](problem:0192#grep).

## Kod završetka

Svaki proces na kraju vrati broj: 0 je uspeh, sve drugo nije. `if`, `&&` i `||` gledaju samo taj broj.

`grep` vraća 1 kad nije našao ništa. To nije greška nego odgovor „nema“, ali skripta sa `set -e` zbog njega stane. Koji se kod računa kad je komandi više, piše kod [cevovoda](pojam:cevovod).

## Isti alat, više verzija

Ime komande ne kaže koji je to program. Na Debian-u je `awk` obično mawk, na malim Docker slikama su svi alati iz BusyBox-a, a na macOS-u su BSD verzije. Opcije iz POSIX-a rade svuda; ostale možda.

Stvaran primer odavde: `grep -ow a | wc -l` za redove „a ana na“ i „ana a“ sa GNU alatom daje 2, a sa BusyBox-om 1.35 daje 5. Skripta nije prijavila grešku, samo je pogrešno izbrojala. Zato rešenja zadataka [192](problem:0192#zadatak) i [194](problem:0194#zadatak) koriste samo uobičajene opcije, i puštena su sa obe vrste alata.

Na redosled utiče i jezik sistema. `sort` poredi po pravilima jezika iz promenljive `LC_ALL`. Sa `LC_ALL=C` poredi bajtove, što je svuda isto, i po pravilu brže.

## Zamke

- **`sort f > f` briše fajl.** Shell isprazni izlazni fajl pre nego što `sort` počne da čita. Ispravno je `sort -o f f`.
- **Razmaci oko `=`.** `n = 5` pokreće komandu `n`. Dodela je `n=5`.
- **`wc -l` broji znakove za novi red**, a ne redove. Za fajl bez novog reda na kraju ispadne jedan manje.
- **Prazan ulaz.** Proveri da skripta tada ne ispiše prazan red. Lako se previdi, jer se na ekranu jedva vidi.
- **`#!/bin/sh` nije bash.** Nizovi i `<(...)` u `dash`-u ne postoje.

## Kada je ovo pogrešan alat

Čim podatak ima strukturu koju red ne može da iskaže, kao CSV sa navodnicima ili JSON, tekstualni alati počinju da greše na neprimetan način. Isto važi kad skripta preraste stotinak redova ili kad treba pažljivo obraditi greške. Tada je mali program u pravom jeziku i kraći i sigurniji.
