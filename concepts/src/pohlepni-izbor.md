---
title: Greedy
serbian: Pohlepni izbor
summary: U svakom koraku se uzme ono što trenutno izgleda najbolje, bez vraćanja. Brzo je, ali mora da se dokaže.
related: dinamicko-programiranje, gruba-sila, sortiranje, dva-pokazivaca, dzokeri-u-obrascu, pretraga-u-sirinu, intervali, prelamanje-teksta, rasporedjivanje-intervala
---
## Ideja

Mnogi zadaci traže niz odluka. Gruba sila isproba sve nizove. [Dinamičko programiranje](pojam:dinamicko-programiranje) pamti rezultate manjih delova, pa poredi mogućnosti. Pohlepni postupak ne radi ni jedno ni drugo: u svakom koraku po jednostavnom pravilu uzme jednu mogućnost, a ostale odbaci **zauvek**.

Zato je kratak i brz. Najčešće je to jedan prolaz, ponekad posle sortiranja. Cena je što pravilo mora da bude baš pravo. Ako nije, postupak završi uredno, bez ijedne greške pri radu, ali sa pogrešnim odgovorom.

## Primer koji radi

Broj treba napisati rimskim ciframa. Pravilo glasi: uzmi najveću vrednost koja još staje.

```rust
fn parts(mut rest: i32, values: &[i32]) -> Vec<i32> {
    let mut taken = Vec::new();
    for &value in values {
        // Dok god ova vrednost staje, uzimaj je.
        while rest >= value {
            taken.push(value);
            rest -= value;
        }
    }
    taken
}

let roman = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
assert_eq!(parts(58, &roman), [50, 5, 1, 1, 1]); // LVIII
assert_eq!(parts(94, &roman), [90, 4]); // XCIV
```

Ceo postupak, korak po korak, je u zadatku [Integer to Roman](problem:0012#pohlepno). Obrnut smer, od zapisa ka broju, je u zadatku [Roman to Integer](problem:0013#pocetak).

## Isti kod koji ne radi

Promeni samo spisak vrednosti. Recimo da postoje kovanice od 1, 3 i 4, a treba platiti 6 sa što manje komada.

```niz
pohlepno: 3 kovanice | [4] 1 1
najbolje: 2 kovanice | {3} {3}
```

```rust
fn greedy_count(mut rest: usize, coins: &[usize]) -> usize {
    let mut count = 0;
    for &coin in coins {
        count += rest / coin;
        rest %= coin;
    }
    count
}

/// Pouzdano rešenje: najmanji broj kovanica za svaki iznos do traženog.
fn best_count(amount: usize, coins: &[usize]) -> usize {
    let mut best = vec![0; amount + 1];
    for sum in 1..=amount {
        best[sum] = coins
            .iter()
            .filter(|&&coin| coin <= sum)
            .map(|&coin| best[sum - coin] + 1)
            .min()
            .unwrap();
    }
    best[amount]
}

assert_eq!(greedy_count(6, &[4, 3, 1]), 3);
assert_eq!(best_count(6, &[4, 3, 1]), 2);

// Za uobičajene kovanice se oba slažu, i zato greška lako promakne.
assert_eq!(greedy_count(68, &[50, 20, 10, 5, 2, 1]), 5);
assert_eq!(best_count(68, &[50, 20, 10, 5, 2, 1]), 5);
```

Uzeta četvorka izgleda kao najbolji početak, a upravo ona kvari nastavak. Pohlepni postupak to ne može da popravi, jer se ne vraća.

## Kako se dokazuje

Nije dovoljno da primeri prolaze. Treba pokazati da odbačene mogućnosti nisu mogle da daju više. Dva načina se najčešće koriste.

**Odbačeno ne može da bude bolje.** Pokaže se da je ono što se odbacuje već dalo najviše što može. Tako radi rešenje zadatka [Container With Most Water](problem:0011#dva_pokazivaca). Niža od dve krajnje linije ograničava vodu. Sa svakom drugom linijom činila bi uži par, a nivo ne bi porastao. Zato sme da se odbaci.

**Zamena.** Uzmi bilo koje najbolje rešenje koje se od pohlepnog razlikuje. Pokaži da njegov prvi drugačiji korak može da se zameni pohlepnim, a da rezultat ne postane gori. Ponavljanjem se od najboljeg stiže do pohlepnog, pa je i ono najbolje.

Zamenom se rešava i zadatak [Integer Break](problem:0343#trojke), gde se broj deli na sabirke sa što većim proizvodom. Svaki sabirak od 5 naviše može da se zameni sa 3 i ostatkom, a tri dvojke sa dve trojke, i proizvod svaki put poraste. Ostaju samo trojke, uz jednu ili dve dvojke kad treba.

## Drugi poznat primer

Dati su sastanci sa početkom i krajem. Koliko najviše može da se održi u jednoj sali? Pravilo: uvek uzmi onaj koji se **najranije završava**.

```rust
fn most_meetings(mut meetings: Vec<(u32, u32)>) -> usize {
    meetings.sort_unstable_by_key(|&(_, end)| end);
    let (mut count, mut free_from) = (0, 0);
    for (start, end) in meetings {
        if start >= free_from {
            count += 1;
            free_from = end;
        }
    }
    count
}

// Najkraći (4, 6) preseca oba ostala, pa „najkraći prvo“ daje samo 1.
assert_eq!(most_meetings(vec![(1, 5), (4, 6), (5, 9)]), 2);
// Prvi po početku traje ceo dan, pa ni „najraniji prvo“ nije dobro.
assert_eq!(most_meetings(vec![(0, 9), (1, 3), (4, 6)]), 2);
```

Dokaz zamenom: koji god sastanak da je prvi u najboljem rasporedu, onaj koji se najranije završava oslobađa salu ne kasnije od njega. Zamena zato ne smeta nijednom sledećem.

Primer pokazuje i da pohlepnih pravila može da bude više, a da je samo jedno ispravno. Ceo problem, sa varijantama, je na stranici [Interval scheduling](pojam:rasporedjivanje-intervala), a korak po korak u zadatku [Non-overlapping Intervals](problem:0435#najraniji_kraj).

## Najmanji koji je dovoljan

Čest oblik pohlepnog izbora je dodela: zahtevi traže bar neku veličinu, a svaka stvar sme da se da samo jednom. Pravilo glasi: daj **najmanju koja je dovoljna**. Veća bi takođe odgovarala, ali će možda trebati nekome ko traži više.

```rust
/// Koliko zahteva može da se ispuni; svaka stvar ide najviše jednom.
fn served(mut needs: Vec<u32>, mut sizes: Vec<u32>) -> usize {
    needs.sort_unstable();
    sizes.sort_unstable();
    let mut done = 0;
    for size in sizes {
        // Premala za najskromniji zahtev koji čeka nije ni za koga.
        if needs.get(done).is_some_and(|&need| need <= size) {
            done += 1;
        }
    }
    done
}

assert_eq!(served(vec![5, 2, 7, 3, 9, 4], vec![8, 5, 1, 4, 3]), 4);
```

Dokaz je opet zamena: ako u nekoj najboljoj raspodeli zahtev ima veću stvar, a najmanju dovoljnu ima neko drugi, njih dvoje mogu da se zamene, i oba ostaju ispunjena. Sve ukupno, sa slučajem kad zahtevi stižu jedan po jedan, je u zadatku [Assign Cookies](problem:0455#zadatak).

## Kako proveriti pre dokaza

Napiši i [grubu silu](pojam:gruba-sila), pa oba rešenja pusti na hiljade malih slučajnih ulaza. Pogrešno pohlepno pravilo obično padne već na nizu od četiri ili pet elemenata. To nije dokaz da je pravilo dobro, ali je najbrži način da se otkrije da nije.

## Kada ne pomaže

- **Izbor menja šta je kasnije moguće**, kao kod kovanica u zadatku [Coin Change](problem:0322#zadatak). Tada ide dinamičko programiranje.
- **Traže se sva rešenja**, a ne jedno najbolje. Pohlepni postupak ih po prirodi preskače.
- **Pravilo zavisi od budućih podataka.** Ako se ne može odlučiti samo iz onoga što je do sada pročitano, pravilo nije pohlepno.

U zadatku [Wildcard Matching](problem:0044#poslednja_zvezdica) je dovoljno popravljati samo poslednju zvezdicu. U zadatku [Jump Game II](problem:0045#slojevi) se ne bira skok, nego se prati dokle se može stići sa celog sloja.

Pravilo može da bude razumno, a da ipak nije tačno. U zadatku [Optimal Account Balancing](problem:0465#zadatak) najveći dužnik plaća najvećem poveriocu. Nikad ne pređe n − 1 plaćanja, ali ume da potroši jedno više od najmanjeg. Najmanji kontraprimer ima petoro ljudi, i nađen je baš ovako, prolazom kroz sve male ulaze.

Najkraći primer dokaza zamenom je [Is Subsequence](problem:0392#zadatak): svako slovo se uzima na najranijem mestu, a svaki drugi raspored može slovo po slovo da se premesti u taj.

U zadatku [Patching Array](problem:0330#domet) se pamti samo dokle su svi zbirovi pokriveni, a dodaje se baš prvi koji nedostaje. Izbor je bezbedan jer veći domet nikad ne smeta: sve što može sa manjim, može i sa većim.

U zadatku [Strong Password Checker](problem:0420#gomila) uštede imaju cenu, a kupuje se od najjeftinije. To je tačno zato što u svakom nizu istih znakova skuplja ušteda dolazi tek posle jeftinije, pa najjeftinije uvek mogu da se uzmu prve.

Na stranici [Huffman coding](celina:algorithms/huffman) se u svakom koraku spajaju dva najređa slova. I tu je dokaz zamena: ako je često slovo dublje u stablu od retkog, zamena mesta skrati ceo tekst.
