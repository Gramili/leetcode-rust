---
title: Information-theoretic lower bound
serbian: Donja granica po broju ishoda
summary: Ako mogućih odgovora ima n, a ispitivanje može da se završi na najviše m načina, mora da važi m ≥ n. Iz toga se dobija najmanji broj provera, poređenja ili merenja, pre nego što postoji ijedan postupak.
related: golubiji-princip, binarna-pretraga, cifra-po-cifra, sortiranje, minimaks, binarni-zapis, matematika
---
## Šta kaže

Traži se jedan od n mogućih odgovora, a do njega se dolazi samo preko provera. Kad se sve provere završe, ostane zapis onoga što su pokazale: **ishod**. Postupak iz ishoda mora da kaže odgovor.

Ako dva različita odgovora daju isti ishod, postupak ne može da ih razlikuje, i bar za jedan od njih pogreši. Zato **svaki odgovor mora da ima svoj ishod**, pa ishoda mora da bude bar koliko i odgovora. To je [golubiji princip](pojam:golubiji-princip), primenjen na znanje umesto na predmete.

Kad svaka od k provera ima b mogućih rezultata, ishoda ima najviše bᵏ:

**bᵏ ≥ n**, dakle **k ≥ log n za osnovu b**, zaokruženo naviše.

```rust
/// Najmanji k za koji je b na k bar n. Samo celi brojevi.
fn least_checks(answers: u64, results: u64) -> u32 {
    let (mut told_apart, mut checks) = (1, 0);
    while told_apart < answers {
        told_apart *= results;
        checks += 1;
    }
    checks
}

assert_eq!(least_checks(1000, 2), 10); // da ili ne
assert_eq!(least_checks(1000, 3), 7);  // manje, jednako, više
assert_eq!(least_checks(1, 2), 0);     // odgovor je već poznat
```

Zašto se ovde ne koristi logaritam iz biblioteke, pokazuje zadatak [Poor Pigs](problem:0458#logaritam): na tačnim stepenima zaokruživanje ume da doda celu proveru viška.

## Važi i kad se plan menja usput

Čest prigovor je da pametan postupak ne bira provere unapred, nego prema prethodnim rezultatima. Granica važi i tada. Sledeća provera zavisi samo od dosadašnjih rezultata, a oni su deo ishoda. Zato isti niz rezultata uvek znači isti tok ispitivanja, i isti odgovor na kraju.

Slika je stablo: u svakom čvoru je provera, iz njega izlazi po jedna grana za svaki rezultat, a u listovima su odgovori. Stablo dubine k sa b grana ima najviše bᵏ listova.

## Poznate granice iz istog računa

| Pitanje | Odgovora | Rezultata po proveri | Najmanje provera |
|---|---|---|---|
| Mesto vrednosti među n uređenih | n | 2 | log₂ n |
| Redosled n različitih brojeva | n! | 2 | log₂ n!, a to je reda n log n |
| Jedan teži novčić od n, na terazijama | n | 3 | log₃ n |
| Otrovna kofa, p životinja i R krugova | n | R + 1 po životinji | log n za osnovu R + 1 |

Prvi red kaže da se [binarna pretraga](pojam:binarna-pretraga) ne može nadmašiti, dok se gleda samo „manje ili ne“. Drugi je razlog što [sortiranje](pojam:sortiranje) poređenjem ne može ispod n log n.

```rust
fn factorial(n: u128) -> u128 {
    (1..=n).product()
}

fn bits_needed(answers: u128) -> u32 {
    (answers - 1).ilog2() + 1
}

assert_eq!(bits_needed(factorial(5)), 7);   // 120 redosleda
assert_eq!(bits_needed(factorial(12)), 29); // skoro pola milijarde
```

## Granica nije isto što i postupak

Račun kaže da manje **ne može**. Ne kaže da toliko **može**. To mora posebno da se pokaže, najčešće tako što se postupak napravi.

Kod kofa se dostiže uvek. Broj kofe se zapiše [cifru po cifru](pojam:cifra-po-cifra) u osnovi R + 1, a svaka životinja ispita jednu cifru. Ishod je tada sam zapis kofe. Plan i njegovo izvođenje su u sceni [Zadatak](problem:0458#zadatak).

Kod novčića ume da se ne dostigne. Među 13 novčića jedan je lažan, ali se ne zna da li je lakši ili teži. Mogućnosti je 26, a tri merenja daju 3³ = 27 ishoda, pa granica ne zabranjuje. Ipak nije moguće naći i novčić i njegovu manu:

- na početku se na svaki tas stavi po k novčića. Kad terazije prevagnu, ostaje 2k mogućnosti, a dva merenja razlikuju 9, pa k sme da bude najviše 4;
- kad su u ravnoteži, ostaje 13 − 2k novčića, svaki sa dve mogućnosti. Za k = 4 je to 10, opet više od 9.

```rust
let possible = (0..=6).any(|k| 2 * k <= 9 && 2 * (13 - 2 * k) <= 9);
assert!(!possible);
// Sa 12 novčića prvo merenje ne smeta: po 4 na tasu, 4 sa strane.
assert!(2 * 4 <= 9 && 2 * (12 - 2 * 4) <= 9);
```

Razlog je što nijedno merenje ne deli mogućnosti na tri jednaka dela. Granica se dostiže samo ako svaka provera može da ih podeli ravnomerno.

## Kako se koristi

- **Kad stati sa traženjem boljeg.** Ako rešenje ima baš onoliko provera koliko granica traži, bolje ne postoji.
- **Koja je provera dobra.** Ona čiji su rezultati približno jednako mogući. Provera čiji se rezultat skoro sigurno zna unapred ne donosi skoro ništa.
- **Više provera odjednom.** Deset proba koje idu uporedo daju 2¹⁰ ishoda. Jedna neispravna stavka od hiljadu može da se nađe u jednom krugu, ako svaka proba sme da sadrži bilo koji skup stavki.

```rust
/// Proba `i` sadrži stavke čiji broj ima jedinicu na bitu `i`.
fn find_broken(broken: usize, probes: u32) -> usize {
    let fails = |i: u32| broken >> i & 1 == 1; // šta bi proba pokazala
    (0..probes).filter(|&i| fails(i)).map(|i| 1 << i).sum()
}

assert!((0..1000).all(|broken| find_broken(broken, 10) == broken));
```

## Na šta paziti

- **Granica važi samo za tu vrstu provere.** Sortiranje brojanjem i heš tabela idu ispod n log n i log n, jer ne porede, nego vrednost koriste kao adresu. Jedan takav korak ima mnogo više od dva rezultata.
- **To je najgori slučaj.** Pojedini odgovori mogu da se nađu i ranije.
- **Broje se odgovori, a ne podaci.** „Da li je x u nizu“ ima samo dva odgovora, pa ovaj račun daje jednu proveru. Prava granica je veća, ali se dokazuje drugačije.
- **Pretpostavke su deo računa.** Raspored po bitovima traži da je neispravna tačno jedna stavka. Čim ih može biti više, mogućnosti je više, pa treba i više provera.
