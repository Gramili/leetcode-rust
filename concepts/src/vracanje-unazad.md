---
title: Backtracking
serbian: Vraćanje unazad
summary: Izaberi, reši ostatak, povuci izbor. Tako se nabroje sve mogućnosti uz samo jednu radnu kopiju.
related: rekurzija, gruba-sila, push-i-pop, memoizacija, katalanovi-brojevi, permutacije, kombinacije, odsecanje, najmanje-mogucnosti-prvo, sirenje-ogranicenja, hipov-algoritam, n-dama, pretraga-u-dubinu, podskupovi, susret-na-sredini
---
## Čemu služi

Neki zadaci traže **sve** načine da se nešto složi: sve reči, sve podskupove, sve rasporede. Drugi traže jedan koji ispunjava pravila, a do njega se ne zna put, kao kod [sudokua](problem:0037). U oba slučaja se rešenje gradi korak po korak, a u svakom koraku ima više izbora.

Vraćanje unazad (engleski: *backtracking*) obilazi sve te izbore redom, uz samo jedno delimično rešenje u memoriji.

## Kostur

Jedna funkcija dobija delimično rešenje i treba da ga dopuni na sve načine:

1. Ako je rešenje potpuno, zapiši njegovu kopiju i vrati se.
2. Inače uzmi prvi izbor koji dolazi u obzir i dodaj ga.
3. Pozovi istu funkciju za ostatak.
4. Povuci izbor, pa ponovi korake 2 i 3 sa sledećim.

Poslednji korak je suština. Posle njega je delimično rešenje tačno onakvo kakvo je bilo pre izbora, pa sledeći izbor kreće od istog mesta.

## Primer: svi podskupovi

Za svaki element postoje dva izbora: uzmi ga ili ga preskoči.

```rust
fn extend(rest: &[i32], chosen: &mut Vec<i32>, found: &mut Vec<Vec<i32>>) {
    let [first, rest @ ..] = rest else {
        found.push(chosen.clone()); // elemenata više nema
        return;
    };
    extend(rest, chosen, found); // preskoči

    chosen.push(*first); // uzmi
    extend(rest, chosen, found);
    chosen.pop(); // povuci izbor
}

let mut found = Vec::new();
extend(&[1, 2, 3], &mut Vec::new(), &mut found);

assert_eq!(found.len(), 8); // 2 · 2 · 2
assert_eq!(found[0], []);
assert_eq!(found[7], [1, 2, 3]);
```

Ovako izgleda `chosen` kroz vreme, kad se dođe do grane u kojoj je 1 uzeto:

```niz
uzmi 1 | [1]
preskoči 2, uzmi 3 | 1 [3]
povuci 3 | 1 _
uzmi 2 | 1 [2]
uzmi 3 | 1 2 [3]
```

## Stablo izbora

Svi izbori zajedno čine stablo. Koren je prazno rešenje, svaka grana je jedan izbor, a listovi su potpuna rešenja. Program silazi jednom granom do lista, vrati se do poslednjeg raskršća i krene sledećom. Na steku su u svakom trenutku samo pozivi sa trenutnog puta, pa je memorija srazmerna **dubini**, a ne broju rešenja.

## Odsecanje

Dok se ispisuju sve kombinacije, vraćanje unazad je samo uredna [gruba sila](pojam:gruba-sila). Prava snaga se vidi kad postoje pravila. Ako je već jasno da delimično rešenje ne može da uspe, cela grana ispod njega se preskače.

Ovde se traže načini da se zbir sastavi od datih brojeva, sortiranih rastuće. Čim je neki broj veći od ostatka, veći su i svi posle njega:

```rust
fn sums(numbers: &[u32], left: u32, chosen: &mut Vec<u32>, found: &mut Vec<Vec<u32>>) {
    if left == 0 {
        found.push(chosen.clone());
        return;
    }
    for (i, &x) in numbers.iter().enumerate() {
        if x > left {
            break; // odsecanje: ni sledeći ne mogu da stanu
        }
        chosen.push(x);
        sums(&numbers[i..], left - x, chosen, found); // isti broj sme opet
        chosen.pop();
    }
}

let mut found = Vec::new();
sums(&[2, 3, 6, 7], 7, &mut Vec::new(), &mut found);
assert_eq!(found, [vec![2, 2, 3], vec![7]]);
```

Predaja isečka `&numbers[i..]` ima još jednu ulogu. Brojevi se biraju samo unapred, pa se isti zbir ne pojavi i kao `2 2 3` i kao `3 2 2`.

Primer gde odsecanje zavisi samo od dužine ostatka je [Restore IP Addresses](problem:0093#vracanje): četiri dela adrese ne mogu da prime više od 12 cifara.

## Zašto kopija na kraju

U rezultat se stavlja `chosen.clone()`. Sam `chosen` ne može, jer će se i dalje menjati. U jezicima u kojima bi se tu sačuvala referenca, na kraju bi svi rezultati pokazivali na isti, prazan spisak. To je česta greška, a u Rustu se takav kod ni ne prevodi.

## Menjati istu vrednost ili praviti novu

Može i bez povlačenja, tako što svaki poziv dobije svoju, produženu kopiju. Tada nema šta da se vrati u prethodno stanje, ali se kopira na svakom koraku, a ne samo na kraju. Za kratke vrednosti razlika nije bitna, a za duže jeste.

## Složenost

Broj listova je broj mogućnosti, i on obično raste eksponencijalno: 2ⁿ za podskupove, n! za redoslede. Odsecanje ne menja najgori slučaj, ali u praksi ume da skrati posao hiljadama puta. Zato vredi potrošiti vreme na pitanje: **koliko rano mogu da prepoznam lošu granu?** U zadatku [Generate Parentheses](problem:0022#vracanje) se to vidi odmah, iz samo dva uslova, pa nijedna grana ne propadne.

Koja još pitanja mogu da se postave pre ulaska u granu, i koliko koštaju, piše na stranici [Odsecanje](pojam:odsecanje).

## Kada ne pomaže

- **Traži se samo broj načina ili najbolja vrednost.** Ako se isti ostatak pojavljuje u više grana, dovoljno je rešiti ga jednom: [memoizacija](pojam:memoizacija) ili [dinamičko programiranje](pojam:dinamicko-programiranje).
- **Svaki korak ima samo jedan razuman izbor.** Tada nema šta da se vraća, i dovoljna je obična petlja.

- **Završetak ne zavisi od početka.** Tada isti završeci ne moraju da se obilaze za svaki početak ponovo: [susret na sredini](pojam:susret-na-sredini).

## Na šta paziti

- **Svako `push` ima svoje `pop`**, i kad se iz petlje izlazi ranije. Najbezbednije je da stoje jedno ispod drugog, sa samo jednim pozivom između.
- **Povuci sve što je izabrano.** Ako se uz element vodi i zbir ili skup iskorišćenih, i to mora da se vrati.
- **Duplikati u ulazu** prave ista rešenja više puta. Sortiraj ulaz i preskoči izbor jednak prethodnom na istom nivou.

Korak po korak: [slova na tasterima telefona](problem:0017#vracanje).

Put po tabli slova, gde se polje pri povratku oslobađa: [Word Search](problem:0079#tabela).

Obilazak stabla u kom se vraća i brojač u heš tabeli, sa primerom šta se dobije kad se to zaboravi: [Path Sum III](problem:0437#tabela-zbirova).

Izraz koji se gradi uz svoju vrednost, gde množenje popravlja poslednji sabirak: [Expression Add Operators](problem:0282#vracanje).

Najpoznatiji primer je [raspored dama](problem:0051#pregled_table): postavi damu, reši red ispod, pa je skloni.
