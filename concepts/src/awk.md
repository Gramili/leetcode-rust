---
title: awk
summary: Mali jezik čiji se program izvrši jednom za svaki red. Red je već isečen na polja, a nizovi su mape.
related: cevovod, shell-skripte, hashmap, prebrojavanje, regularni-izrazi, tekst
---
## Ideja

Većina programa nad tekstom ima isti okvir: otvori fajl, čitaj red, iseci ga na delove, uradi nešto, ponovi. `awk` taj okvir već ima u sebi. Piše se samo ono „uradi nešto“.

Program je spisak pravila oblika `uslov { radnja }`. Za svaki red awk redom proveri sva pravila i izvrši radnje onih čiji je uslov tačan.

```sh
# Iz fajla sa redovima "ana 12", "bob 7", "eva 12": imena sa brojem većim od 9.
awk '$2 > 9 { print $1 }' tab.txt      # ana, eva
awk 'NR == 2' tab.txt                  # bob 7       bez radnje se ispiše ceo red
awk '{ s += $2 } END { print s }' tab.txt   # 31     bez uslova važi za svaki red
```

## Šta je već pripremljeno

| Ime | Šta je |
|---|---|
| `$0` | ceo red |
| `$1`, `$2`, ... | polja, od jedan |
| `NF` | broj polja u ovom redu, pa je `$NF` poslednje polje |
| `NR` | redni broj ovog reda; u `END` je to broj svih redova |
| `BEGIN { }` | izvrši se pre prvog reda |
| `END { }` | izvrši se posle poslednjeg reda |

`$` nije oznaka promenljive nego znači „polje broj“. Zato je `$i` polje čiji je broj u `i`, a samo `i` je taj broj.

## Kako se red seče

Bez posebnog zahteva razdvajač je **niz** razmaka i tabova, a oni na krajevima reda se preskaču. Red `"  the   day "` ima tačno dva polja. Prazno polje tako ne može da nastane.

```niz
red (· je razmak) | · · t h e · · · d a y ·
polja | [the]:$1 [day]:$2
```

Sa `-F,` razdvajač je jedan zarez, i dva zareza zaredom prave prazno polje: `a,b,,d` ima četiri polja. To je za kolone i potrebno, jer prazno mesto tada nešto znači. Razmaci se na isti način broje jedan po jedan ako se napiše `-F'[ ]'`.

## Niz je mapa

`count["the"]` je ispravan element niza: ključ je bilo koji tekst. awk niz je dakle [heš mapa](pojam:hashmap), a ne niz u smislu Rusta. Element se ne priprema; onaj koji ne postoji se čita kao 0 ili kao prazan tekst, zavisno od toga gde se koristi. Odatle najpoznatiji awk redovi:

```sh
awk '{ count[$1]++ } END { for (k in count) print k, count[k] }' tab.txt
awk '!seen[$2]++' tab.txt     # samo prvi red za svaku vrednost druge kolone
```

Drugi red radi ovako: dok vrednost nije viđena, `seen[$2]` je 0, a `!0` je tačno, pa se red ispiše. `++` je usput zabeleži, i sledeći put uslov nije ispunjen.

Korak po korak se punjenje niza vidi u zadatku [Word Frequency](problem:0192#awk). Kad su ključevi uzastopni brojevi, isti niz može da glumi i običan, što koristi [Transpose File](problem:0194#niz).

## Redosled ključeva nije obećan

`for (k in niz)` obiđe svaki ključ jednom, ali redom koji zavisi od verzije. Niz sa ključevima od 1 do 12 mawk je ovde obišao redom 3, 10, 8, 6..., a BusyBox 10, 11, 12, 1... Dva su izlaza iz toga:

- ključevi su brojevi 1 do n: `for (i = 1; i <= n; i++)`;
- ključevi su tekst: izlaz pošalji u `sort`.

Dobar redosled na malom primeru ne dokazuje ništa.

## Broj ili tekst

Vrednost nema tip koji se zapisuje. Polje koje liči na broj poredi se kao broj, pa je `$2 > 9` za 12 tačno. Ali dva teksta se porede znak po znak, i `"10" < "9"` je tačno. Kad nije jasno šta je vrednost, dodaj `+ 0` za broj, ili `""` za tekst.

Pri ispisivanju se decimalan broj skrati na šest značajnih cifara: zbir 1234567.89 se sa `print` ispiše kao `1.23457e+06`. Za iznose zato uvek ide `printf "%.2f\n", s`. mawk 1.3.4 tako ispiše i ceo broj 100000000000, kao `1e+11`.

## Ispisivanje

- `print a, b` stavi razmak između, a `print a b` ih spoji bez ičega.
- `print` dodaje novi red, `printf` ne. Kad se red izlaza gradi polje po polje, koristi se `printf`, a razmak ide između polja, nikad ispred prvog.
- Promena polja, na primer `$2 = "x"`, ponovo sastavi ceo red, i svi razmaci u njemu postanu po jedan.

## Dva fajla u jednom programu

```sh
# Prvi fajl daje spisak dozvoljenih, a iz drugog prolaze samo njegovi redovi.
awk 'NR == FNR { ok[$1]; next } $1 in ok' spisak.txt tab.txt
```

`FNR` u svakom fajlu kreće od 1, a `NR` ne. Jednaki su zato samo dok se čita prvi. `next` preskače ostala pravila. Ako je prvi fajl prazan, uslov važi za drugi, i izlaz je prazan; to je poznata slabost ovog zapisa.

## Složenost

Program obiđe svako polje jednom, pa je vreme srazmerno veličini ulaza, uz stalnu cenu po redu. Memorija je samo ono što se upiše u nizove. Program bez nizova radi i nad fajlom koji je veći od memorije, a onaj koji pamti sve redove ne radi.

Pažnja kod dopisivanja: `s = s " " $1` pravi nov tekst svaki put. Za dugačak rezultat to može da bude kvadratno. Brojke iz jedne probe su na stranici zadatka [Transpose File](problem:0194#poredjenje), među izostavljenim rešenjima.

## Zamke

- **Dvostruki navodnici oko programa.** Tada `$1` zameni shell pre nego što awk išta vidi. Program ide u jednostruke, a vrednost spolja preko `-v`: `awk -v n=12 '$2 == n' tab.txt`.
- **Sam pristup pravi element.** Posle `if (c["x"] == "")` ključ `x` postoji. Za pitanje da li ga ima služi `"x" in c`.
- **`s / NR` u `END`** za prazan ulaz deli nulom.
- **Razlike među verzijama.** mawk 1.3.4 iz Debian-a 12 ne razume `{2}` u [regularnom izrazu](pojam:regularni-izrazi): `/^a{2}$/` ne nađe `aa`, i to bez ikakve poruke. BusyBox ga razume. Funkcije kao `asort` ima samo gawk.

## Kada ne pomaže

Za jedno jedino pitanje tipa „koji redovi sadrže ovo“ `grep` je kraći. Za CSV sa navodnicima, gde polje sme da sadrži zarez, `-F,` nije ispravno sečenje. A kad program dobije funkcije i više nizova koji zavise jedni od drugih, čitljiviji je u pravom jeziku.
