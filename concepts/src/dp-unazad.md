---
title: Backward DP
serbian: DP unazad
summary: Tabela se puni od cilja ka početku. Svako stanje pamti koliko vredi, ili koliko traži, ostatak puta, pa prošlost ne mora da se pamti.
related: dinamicko-programiranje, dp-sa-stanjima, dp-nad-prefiksima, jedan-red-tabele, kretanje-po-mrezi, memoizacija, min-max, rev, pareto-front
---
## Ideja

[Dinamičko programiranje](pojam:dinamicko-programiranje) može da se puni u dva smera:

- **unapred:** „koliko najbolje mogu da stignem *dovde*“;
- **unazad:** „koliko najbolje mogu *odavde* do kraja“.

Često je svejedno. U zadatku sa najmanjim zbirom puta se broj isto tako lako sabira od starta kao i od cilja. Razlika se pojavi kad pravilo važi **usput**, a ne samo na kraju. Tada jedan smer traži da stanje pamti više podataka, a drugi se zadovolji jednim brojem.

## Primer na jednoj liniji

Na računu se redom dešavaju promene. Sa koliko najmanje novca treba početi da stanje nikad ne bude ispod 1? Za promene 4, −9, 8, −3 računa se od kraja:

```niz
promene                      | 4 -9 8 -3
posle −3 mora ostati 1: 1+3  | _ _ _ [4]
posle 8 treba 4: 4−8, pa 1   | _ _ [1] (4)
posle −9 treba 1: 1+9        | _ [10] (1) 4
posle 4 treba 10: 10−4       | {6} (10) 1 4
```

Svaki broj kaže koliko treba imati **pre** te promene. Početnih 6 daje redom 10, 1, 9, 6: nigde ispod 1, a sa 5 bi u drugom koraku bilo 0.

```rust
/// Najmanje početno stanje sa kojim ono nikad nije ispod 1.
fn needed(changes: &[i32]) -> i32 {
    changes.iter().rev().fold(1, |need, change| (need - change).max(1))
}

assert_eq!(needed(&[4, -9, 8, -3]), 6);
assert_eq!(needed(&[50, -10]), 1);
assert_eq!(needed(&[-10, 50]), 11); // dobitak posle gubitka ne pomaže
assert_eq!(needed(&[]), 1);
```

## Zašto tu stoji max

Treći korak u primeru računa 4 − 8 = −4. To bi značilo „može se ući i sa −4“, a stanje ispod 1 nije dozvoljeno. Zato se potreba podigne na najmanju dozvoljenu, 1.

Bez toga bi se višak iz kasnijeg dobitka preneo na **ranije** gubitke. Za promene −10, 50 bi ispalo −39 umesto 11, kao da se novac koji tek stiže može potrošiti unapred.

## Kad ima izbora: mreža

U zadatku [174](problem:0174#unazad) posle svakog polja se bira desno ili dole. Pravilo dobija još samo minimum, jer se bira smer koji traži manje:

`treba(polje) = max(1, min(treba(desno), treba(dole)) − vrednost(polje))`

Tabela se puni od donjeg desnog ugla, red po red, s desna ulevo. Tada su oba suseda uvek gotova, i dovoljan je [jedan red](pojam:jedan-red-tabele).

## Zašto je dovoljan jedan broj

Da bi rešenje po delovima bilo tačno, odluka u stanju ne sme da zavisi od toga kako se u njega stiglo. Ovde to važi. Ko uđe u polje sa bar toliko zdravlja koliko piše, može da završi, a ko uđe sa manje, ne može. Nikakav drugi podatak o putu dovde ne menja odgovor.

Unapred to ne važi. Dolazak sa većim zbirom je mogao usput da padne niže, a koji je bolji, određuje tek ostatak puta. Scena [„Zadatak“](problem:0174#zadatak) to pokazuje na jednom polju, a rešenje sa [parovima](problem:0174#parovi) šta se dešava kad se ide tim putem do kraja: polje mora da pamti ceo [Pareto front](pojam:pareto-front).

## Kada krenuti od kraja

- Uslov važi **u svakom trenutku**, a traži se najmanji početak: zdravlje, gorivo, gotovina, vreme.
- **Cilj je jedan, a polazaka mnogo.** Jedna tabela od cilja odgovara za sve polaske odjednom.
- Treba i **sam izbor**, a ne samo vrednost. Sa tabelom unazad se od početka samo prati bolji sused, pa se odluke dobijaju pravim redom.
- U stanju se odlučuje šta **dalje**, kao kod „uzmi ili preskoči“: najbolje od mesta i do kraja zavisi samo od i. Taj oblik je u zadatku [House Robber](problem:0198#memo).

## Kada ne pomaže

- **Pravilo gleda na prošlost.** „Najviše tri kugle ukupno“ ili „nijedno polje dvaput“ ne može da se oceni samo od ostatka puta. Tada broj iskorišćenih kugli postaje deo stanja ([DP sa stanjima](pojam:dp-sa-stanjima)).
- **Krajeva je mnogo, a početak jedan.** Tada je prirodniji smer unapred.
- **Podaci stižu redom, uživo.** Od kraja se ne može krenuti dok kraj ne stigne.

## Zamke

- **Redosled petlji.** Petlja mora da ide ka početku. U Rustu se isečak obilazi sa `iter().enumerate().rev()`. Obrnut zapis, `rev().enumerate()`, broji od nule, pa indeksi ne odgovaraju.
- **Ivica.** Nepostojeći sused mora da izgubi u poređenju. Kod minimuma je to najveći broj, a ne nula.
- **Prelivanje.** Od `i32::MAX` ne sme ništa da se oduzima ako oduzeto može da bude negativno. Dovoljno je proveriti da svako stanje ima bar jednog pravog suseda.
- **Šta tačno znači broj.** „Pre polja“ i „posle polja“ se razlikuju za vrednost tog polja. Zapiši jedno od ta dva u komentar i drži se toga.

## Složenost

Ista kao unapred: broj stanja puta broj izbora u svakom. Za mrežu m × n je to O(m · n) vremena i O(n) memorije sa jednim redom.
