---
title: Candidate elimination
serbian: Eliminacija kandidata
summary: Umesto dokazivanja da je neko odgovor, svaki podatak zauvek isključi nekoga ko to ne može da bude; poslednji preostali se na kraju proveri.
related: bojer-murovo-glasanje, dva-pokazivaca, stepenicasta-pretraga, odsecanje, pohlepni-izbor, binarna-pretraga, gruba-sila, graf, impl-fn
---
## Ideja

Traži se jedan član koji je u nekom odnosu **sa svima ostalima**: koga znaju svi, ko pobeđuje sve, ko zauzima više od pola. Neposredan put je da se za svakog proveri da li ispunjava uslov. To je n provera, a svaka gleda svih n članova, dakle O(n²).

Eliminacija postavlja obrnuto pitanje. Ne „da li je ovo odgovor?“, nego **„ko posle ovog podatka sigurno nije odgovor?“** Ako svaki podatak isključi bar jednog kandidata, posle n − 1 podataka ostaje najviše jedan. Tek on se proverava, i to samo jednom.

```niz
početak | [0] 1 2 3 4
0 ne zna 1 | [0] ~1 2 3 4
0 zna 2 | ~0 ~1 [2] 3 4
2 ne zna 3 | ~0 ~1 [2] ~3 4
2 zna 4 | ~0 ~1 ~2 ~3 [4]
provera | ~0 ~1 ~2 ~3 {4}
```

Na slici je zadatak [Find the Celebrity](problem:0277#izbacivanje). Traži se osoba koju znaju svi, a ona ne zna nikoga. Ako a zna b, ispada a. Ako a ne zna b, ispada b.

## Dva dela, i oba su potrebna

```rust
/// Koga svi znaju, a ne zna nikoga. `knows(a, b)`: da li a zna b.
fn celebrity(n: usize, knows: impl Fn(usize, usize) -> bool) -> Option<usize> {
    // 1. Izbacivanje: svako pitanje isključi tačno jednog.
    let mut candidate = 0;
    for other in 1..n {
        if knows(candidate, other) {
            candidate = other;
        }
    }
    // 2. Provera: preostali je jedini mogući, ali nije dokazan.
    let confirmed = (0..n)
        .filter(|&x| x != candidate)
        .all(|x| !knows(candidate, x) && knows(x, candidate));
    (n > 0 && confirmed).then_some(candidate)
}

// Svi znaju osobu 2, a ona nikoga.
assert_eq!(celebrity(4, |a, b| b == 2 && a != 2), Some(2));
// Niko nikoga ne zna: izbacivanje ostavi osobu 0, a provera je obori.
assert_eq!(celebrity(4, |_, _| false), None);
assert_eq!(celebrity(0, |_, _| false), None);
```

Prvi deo odgovara na pitanje **ko bi jedini mogao**, a drugi **da li zaista jeste**. Provera sme da se izostavi samo kad je postojanje odgovora zagarantovano.

## Zašto je tačno

Dovoljna je jedna rečenica koja važi posle svakog koraka: **ko je izbačen, sigurno nije odgovor.** Za svakog izbačenog postoji podatak koji ga obara, i taj podatak ostaje tačan zauvek. Zato nema vraćanja.

Iz toga sledi: ako odgovor postoji, on ne može da bude među izbačenima, pa je to preostali. Ako ne postoji, preostali je slučajan.

Svaki novi postupak ove vrste se proverava istim pitanjem: *koji podatak obara onoga koga upravo izbacujem?* Ako ga nema, izbacivanje je samo pretpostavka.

## Koliko košta

| deo | podataka |
|---|---|
| izbacivanje | n − 1 |
| provera jednog kandidata | srazmerno n |
| ukupno | O(n), umesto O(n²) |

Memorije ne treba, jer se pamti samo trenutni kandidat.

## Isti oblik na drugim mestima

- **Većinski element.** [Bojer-Murovo glasanje](pojam:bojer-murovo-glasanje) izbacuje **parove** različitih brojeva. Većina ne može tako da nestane, pa preživi. I tu je provera obavezna kad većina nije zagarantovana. Primer: [Majority Element](problem:0169#bojer_mur).
- **Izbacivanje cele grupe.** U zadatku [Gas Station](problem:0134#pohlepno) neuspela vožnja od početka a do mesta b isključi **sve** početke između njih, a ne samo a. Zato je jedan prolaz dovoljan.
- **Red ili kolona.** [Stepenasta pretraga](pojam:stepenicasta-pretraga) u uređenoj tabeli jednim poređenjem isključi ceo red ili celu kolonu: [Search a 2D Matrix II](problem:0240#stepenice).
- **Polovina.** [Binarna pretraga](pojam:binarna-pretraga) jednim pitanjem isključi polovinu preostalih. Za to podaci moraju da budu uređeni.

Što jedan podatak više isključuje, to je postupak brži. Bez ikakvog reda među podacima obično ispada po jedan, i to je O(n).

## Turnir: isto izbacivanje, drugi raspored

Ako se izbacuje u parovima, pa pobednici opet u parovima, poslednji preostali je prošao kroz najmanje ⌊log₂ n⌋ poređenja. Ti podaci mogu da se iskoriste ponovo. Tako radi [turnir](problem:0277#turnir), koji u proveri preskače ono što je već pitano.

Poznat srodan primer je traženje **dva** najveća broja. Drugi najveći je izgubio samo od najvećeg, pa ga treba tražiti među najviše ⌈log₂ n⌉ onih koje je najveći pobedio:

```rust
/// Najveći i drugi najveći, uz broj poređenja. Bar dva člana.
fn two_largest(nums: &[i32]) -> (i32, i32, usize) {
    let mut count = 0;
    // Uz svakog igrača i spisak onih koje je pobedio.
    let mut line: Vec<(i32, Vec<i32>)> =
        nums.iter().map(|&x| (x, vec![])).collect();
    while line.len() > 1 {
        let mut next = Vec::new();
        let mut players = line.into_iter();
        while let Some(mut a) = players.next() {
            if let Some(mut b) = players.next() {
                count += 1;
                if a.0 < b.0 {
                    std::mem::swap(&mut a, &mut b);
                }
                a.1.push(b.0);
            }
            next.push(a);
        }
        line = next;
    }
    let (first, beaten) = line.remove(0);
    count += beaten.len() - 1;
    (first, beaten.into_iter().max().unwrap(), count)
}

// Osam brojeva: 7 poređenja za najveći, i još 2 za drugi.
let nums = [3, 9, 4, 1, 7, 8, 2, 6];
assert_eq!(two_largest(&nums), (9, 8, 9));
```

## Kada ne pomaže

- **Podatak ne isključuje nikoga.** Za „ko ima **najviše** poznanika“ jedno pitanje ne obara ni jednu ni drugu osobu. Tada se mora [prebrojati](pojam:prebrojavanje).
- **Odgovora ima više.** Jedan preostali kandidat nije dovoljan. Ponekad se čuva nekoliko mesta, kao kod [Majority Element II](problem:0229#glasanje).
- **Svi podaci su već tu.** Kad veze stižu kao spisak, on se ionako mora pročitati ceo, pa je prebrojavanje jednostavnije.

## Zamke

- **Izostavljena provera.** Najčešća greška. Postupak uvek vrati nekoga, i na primerima gde odgovor postoji sve izgleda ispravno.
- **Izbacivanje pogrešne strane.** Za svaki od dva ishoda posebno treba reći ko ispada i zašto. U zadatku sa slavnom osobom „da“ i „ne“ izbacuju različite osobe.
- **Provera samo onoga što je posle kandidata.** Sa onima pre njega kandidat nije ni upoređen. Baš tu se kriju primeri na kojima padne.
