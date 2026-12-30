---
title: Set intersection
serbian: Presek skupova
summary: Šta postoji na obe strane. Isti posao se radi oznakama, hešom, bitovima, dvama pokazivačima ili skokovima, a izbor zavisi od toga da li je ulaz uređen i koliko su strane nejednake.
related: hashset, dva-pokazivaca, eksponencijalna-pretraga, bitmaska, direktno-adresiranje, prebrojavanje, spajanje-sortiranih-nizova, invertovani-indeks, citanje-u-delovima, spajanje-tabela
---
## Čemu služi

Presek dva skupa su članovi koji postoje **u oba**. Pitanje se retko tako zove: „koji kupci su kupili oba proizvoda“, „koje šifre postoje i u staroj i u novoj bazi“, „koji dokumenti sadrže sve tražene reči“. Svaki put je to presek.

```niz
prvi | 9 {4} 17 {2}
drugi | {2} 8 {4} 11
presek | {2} {4}
```

Zajedničko za sve načine je sledeće: jedna strana se pripremi tako da se o njoj brzo odgovara, a druga postavlja pitanja. Razlikuju se samo po pripremi.

## Skup: jedna strana čeka, druga pita

Najopštiji oblik. Od jedne strane se napravi [HashSet](pojam:hashset), a kroz drugu se prođe jednom.

```rust
use std::collections::HashSet;

fn common(a: &[i32], b: &[i32]) -> Vec<i32> {
    let mut waiting: HashSet<i32> = a.iter().copied().collect();
    // remove je i provera i zaštita od ponavljanja
    b.iter().copied().filter(|x| waiting.remove(x)).collect()
}

assert_eq!(common(&[1, 2, 2, 1], &[2, 2]), [2]);
assert_eq!(common(&[4, 9, 5], &[9, 4, 9, 8, 4]), [9, 4]);
assert_eq!(common(&[1], &[]), []);
```

Zašto `remove`, a ne `contains`: sa `contains` bi drugi primerak istog broja prošao ponovo. Kad se pogođen član odmah ukloni, sledeći isti ga više ne nalazi. Korak po korak: [Intersection of Two Arrays](problem:0349#hes_skup).

Skup pravi od **kraće** strane. Rezultat je isti, a tabela je manja.

Kad dva skupa već postoje, biblioteka ima gotovu operaciju. Ona sama prolazi kroz manji, a traži u većem:

```rust
use std::collections::HashSet;

let a = HashSet::from([1, 2, 3, 4]);
let b = HashSet::from([3, 4, 5]);
let mut both: Vec<i32> = (&a & &b).into_iter().collect();
both.sort_unstable();
assert_eq!(both, [3, 4]);
assert!(!a.is_disjoint(&b)); // samo pitanje „ima li ičega zajedničkog“
```

`is_disjoint` stane na prvom zajedničkom članu, pa za to pitanje ne treba praviti ceo presek.

## Mali celi brojevi: oznake ili bitovi

Kad su vrednosti mali celi brojevi iz poznatog opsega, heš nije potreban. Broj je sam svoje mesto u nizu ([direktno adresiranje](pojam:direktno-adresiranje)), a skup je niz oznaka: [tabela oznaka](problem:0349#oznake).

Oznake mogu da se spakuju i u [bitove](pojam:bitmaska). Tada je presek jedna operacija AND, i to za 64 vrednosti odjednom:

```rust
fn to_bits(nums: &[usize]) -> [u64; 2] {
    let mut set = [0; 2];
    for &x in nums {
        set[x / 64] |= 1 << (x % 64);
    }
    set
}

let (a, b) = (to_bits(&[3, 64, 100]), to_bits(&[64, 100, 127]));
let both = [a[0] & b[0], a[1] & b[1]];
assert_eq!(both, to_bits(&[64, 100]));
assert_eq!(both[0].count_ones() + both[1].count_ones(), 2);
```

Bitovi se isplate kad se **isti** skupovi seku mnogo puta. Za jedan jedini presek skuplje je napraviti ih nego sam presek obaviti: [skup bitova](problem:0349#bitovi).

## Obe strane uređene: dva pokazivača

Kad su obe strane uređene, ne treba nikakva priprema. Porede se dva trenutna člana. Manji sigurno nema para, jer je na drugoj strani odavde sve veće, pa se preskače.

```niz
2 < 4, preskoči 2 | [2] 4 9 17
drugi | (4) 8 9 17
4 = 4, par | ~2 {4} 9 17
drugi | {4} 8 9 17
```

To je hod iz [spajanja uređenih nizova](pojam:spajanje-sortiranih-nizova), samo što se upisuje jedino kad su dva početka jednaka: [scena](problem:0349#dva_pokazivaca). Memorija je O(1), a rezultat izlazi uređen, pa odmah može da se seče sa trećim spiskom.

## Jedna strana mnogo kraća: skokovi

Dva pokazivača pročitaju obe strane do kraja. Ako jedna ima 10 članova, a druga milion, skoro sve to čitanje je uzaludno. [Eksponencijalna pretraga](pojam:eksponencijalna-pretraga) za svaki član kraće strane skače kroz dužu, od mesta na kom je stala: O(m log(1 + n/m)) umesto O(m + n). Prikaz: [Intersection of Two Arrays II](problem:0350#skokovi).

Uslov je da duža strana **već jeste** uređena. Urediti je samo zbog jednog preseka košta više nego pročitati je.

## Ponavljanja su važna: presek sa brojanjem

Skup zna samo „ima“ i „nema“. Ako su poručena tri komada, a isporučen jedan, presek skupova kaže da se sve slaže. Tada treba **multiskup**: član ulazi onoliko puta koliko ga ima na strani gde ga je manje.

```niz
levo | {2} {2} 2 5
desno | {2} {2} 8
presek | {2} {2}
```

Oznaka postane [brojač](pojam:prebrojavanje), a ostatak koda se ne menja:

```rust
use std::collections::HashMap;

fn paired(a: &[i32], b: &[i32]) -> Vec<i32> {
    let mut left: HashMap<i32, u32> = HashMap::new();
    for &x in a {
        *left.entry(x).or_default() += 1;
    }
    let mut out = Vec::new();
    for &x in b {
        if let Some(times @ 1..) = left.get_mut(&x) {
            *times -= 1;
            out.push(x);
        }
    }
    out
}

assert_eq!(paired(&[2, 2, 2, 5], &[2, 2, 8]), [2, 2]);
assert_eq!(paired(&[7], &[7, 7, 7]), [7]);
```

Kod dva pokazivača nema šta ni da se doda: pomeri se po jedan sa svake strane, i višak sam ostane bez para. Oba oblika su u zadatku [Intersection of Two Arrays II](problem:0350#mapa).

## Jedna strana ne staje u memoriju

U prvom i u poslednjem obliku se druga strana čita **jednom i redom**, i ništa iz nje se ne pamti. Zato ne mora ni da bude u memoriji. Može da stiže u [delovima](pojam:citanje-u-delovima), iz datoteke ili sa mreže:

```rust
use std::collections::HashSet;
use std::io::{BufRead, BufReader};

// Umesto datoteke: svaki izvor koji ume da čita radi isto.
let file = "8\n4\n9\n4\n17\n".as_bytes();
let mut waiting = HashSet::from([4, 17, 30]);
let mut both = Vec::new();
for line in BufReader::new(file).lines() {
    let x: i32 = line.unwrap().parse().unwrap();
    if waiting.remove(&x) {
        both.push(x);
    }
}
assert_eq!(both, [4, 17]);
```

Kad ne staje **nijedna** strana, dva su puta. Prvi: obe se urede na disku, pa se čitaju istovremeno sa dva pokazivača. Drugi: obe se podele u fajlove po hešu vrednosti. Isti član tada uvek završi u fajlu sa istim rednim brojem, pa se fajlovi seku par po par. Baze podataka pri [spajanju tabela](pojam:spajanje-tabela) koriste oba.

## Više od dva skupa

Presek je asocijativan, pa se seče redom: prvo dva, pa rezultat sa trećim. Kreni od **najmanjeg**. Rezultat nikad ne može da bude veći od najmanjeg skupa, i posle svakog koraka je samo kraći, pa su i ostali koraci jeftiniji. Ako negde ostane prazan, dalje se ne ide.

```rust
fn all_common(mut lists: Vec<Vec<u32>>) -> Vec<u32> {
    lists.sort_unstable_by_key(Vec::len);
    let mut lists = lists.into_iter();
    let mut out = lists.next().unwrap_or_default();
    for list in lists {
        // svaki spisak je uređen, pa se u njemu polovi
        out.retain(|x| list.binary_search(x).is_ok());
    }
    out
}

let lists = vec![vec![1, 2, 3, 5, 8, 13], vec![2, 5, 13], vec![1, 2, 5, 9]];
assert_eq!(all_common(lists), [2, 5]);
```

Tako pretraživač odgovara na upit od više reči: za svaku reč ima uređen spisak dokumenata ([invertovani indeks](pojam:invertovani-indeks)), a rezultat je njihov presek.

## Šta izabrati

| Podaci | Način | Vreme | Memorija |
|---|---|---|---|
| Proizvoljni ključevi, bez reda | heš skup od kraće strane | O(m + n) | O(m) |
| Mali celi brojevi | oznake ili brojači | O(m + n) | opseg |
| Isti skupovi, mnogo preseka | bitovi | opseg / 64 po preseku | opseg / 64 |
| Obe strane uređene | dva pokazivača | O(m + n) | O(1) |
| Uređene, jedna mnogo kraća | skokovi | O(m log(1 + n/m)) | O(1) |
| Samo nekoliko članova | petlja u petlji | O(m · n) | O(1) |

U tabeli je m dužina kraće strane. Poslednji red nije šala: za desetak članova je obično poređenje svakog sa svakim brže od pravljenja heš tabele, i to je [izmereno](problem:0349#poredjenje).

## Na šta paziti

- **Ponavljanja.** Pre pisanja odluči da li treba „da li postoji“ ili „koliko puta“. To su dva različita zadatka, a na primeru bez ponavljanja daju isti rezultat, pa greška lako prođe.
- **Isti ključ na dva načina.** `"A-1"` i `"a-1 "` nisu jednaki. Obe strane prvo svedi na isti oblik.
- **Redosled rezultata.** Kod heš skupa zavisi od toga kroz koju stranu se prolazi, a `HashSet::intersection` ga uopšte ne garantuje. Ako je važan, uredi rezultat.
- **Neuređen ulaz kod dva pokazivača.** Ništa ne prijavi grešku, samo parovi nedostaju.
- **Preskakanje svih jednakih** posle pogotka je ispravno za skup, a pogrešno za multiskup.
- **`null` u bazi.** Dva nepoznata podatka se ne smatraju jednakim, pa se u SQL-u takvi redovi ne uparuju.
