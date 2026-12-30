---
title: Sweep line
serbian: Pokretna linija
summary: Zamišljena linija klizi preko ose i staje samo tamo gde se nešto menja. U svakom trenutku se zna šta je presečeno.
related: niz-razlika, sazimanje-koordinata, intervali, sortiranje, flat-map, ordering, prebrojavanje, binaryheap, prefiksni-maksimumi
---
## Ideja

Dato je mnogo intervala, i pitanje o celoj osi: gde je pokriveno, koliko ih se najviše preklapa, gde je rupa. Umesto da se intervali porede među sobom, zamisli uspravnu liniju koja klizi s leva nadesno i u svakom trenutku zna koliko ih seče.

Taj broj se menja samo na krajevima intervala. Između dva kraja je sve isto, pa linija može da preskoči s jednog na sledeći. Svaki kraj se zove **događaj**: početak povećava broj za jedan, a kraj ga smanjuje. Na engleskom se postupak zove *sweep line*.

```niz
mesto događaja    | 1 2 4 8 9 10
otvara ili zatvara | {+} {+} (−) {+} (−) (−)
otvoreno posle     | 1 2 1 2 1 [0]
```

Ovo je za intervale `[1, 9]`, `[2, 4]` i `[8, 10]`. Broj padne na nulu tek na 10, pa oni zajedno pokrivaju ceo deo od 1 do 10.

## Osnovni oblik

Događaji se naprave, sortiraju po mestu i obrade redom. Ovako se dobija najveći broj istovremenih, odnosno koliko je sala potrebno za sve sastanke:

```rust
fn most_at_once(meetings: &[(i32, i32)]) -> i32 {
    let mut events: Vec<(i32, i32)> = meetings
        .iter()
        .flat_map(|&(start, end)| [(start, 1), (end, -1)])
        .collect();
    events.sort_unstable();

    let (mut open, mut most) = (0, 0);
    for (_, change) in events {
        open += change;
        most = most.max(open);
    }
    most
}

assert_eq!(most_at_once(&[(1, 9), (2, 4), (8, 10)]), 2);
assert_eq!(most_at_once(&[(9, 10), (10, 11)]), 1); // ista sala
```

Koji početak pripada kom kraju više nije poznato, i nije ni potrebno. To je snaga postupka: zadatak sa parovima je postao zadatak sa nizom brojeva.

Isti račun može i bez spajanja u parove: počeci i krajevi se urede svaki za sebe, i prolaze sa dva pokazivača. To je izabrano rešenje zadatka [Meeting Rooms II](problem:0253#dva_niza).

## Šta kad se dva događaja poklope

U primeru gore se jedan sastanak završava u 10, a drugi tada počinje. Da li su istovremeni?

- **Nisu**, ako je sala slobodna u trenutku kraja. Tada kraj mora da se obradi **pre** početka.
- **Jesu**, ako se i poslednji trenutak računa. Tada početak ide **pre** kraja.

Parovi se u Rustu porede prvo po mestu, a kad je mesto isto, po drugom broju. Zato oznaka odlučuje. U prvom primeru je kraj `-1`, a početak `1`, pa kraj dolazi prvi. Zadatak [Merge Intervals](problem:0056#dogadjaji) traži suprotno, jer dodir spaja, pa su oznake zamenjene:

```rust
let touching = [(1, 4), (4, 5)];

// -1 je početak: na mestu 4 se prvo otvara, pa zatvara.
let mut events: Vec<(i32, i32)> = touching
    .iter()
    .flat_map(|&(start, end)| [(start, -1), (end, 1)])
    .collect();
events.sort_unstable();

let (mut open, mut start, mut merged) = (0, 0, Vec::new());
for (at, kind) in events {
    if open == 0 {
        start = at;
    }
    open -= kind;
    if open == 0 {
        merged.push((start, at));
    }
}
assert_eq!(merged, [(1, 5)]);
```

Sa obrnutim oznakama bi broj na mestu 4 pao na nulu, i dobila bi se dva intervala. Ovo je najčešća greška u postupku, i vidi se samo na ulazu gde se krajevi poklapaju.

## Kad je osa kratka

Ako su mesta mali celi brojevi, sortiranje nije potrebno. Promena se upiše direktno u niz, na mesto na kom se dešava, a zatim se niz sabira redom:

```rust
fn cover_counts(intervals: &[(usize, usize)], len: usize) -> Vec<i32> {
    let mut change = vec![0; len + 1];
    for &(start, end) in intervals {
        change[start] += 1;
        change[end + 1] -= 1; // kraj se još računa
    }
    let mut open = 0;
    change[..len]
        .iter()
        .map(|c| {
            open += c;
            open
        })
        .collect()
}

assert_eq!(cover_counts(&[(1, 3), (2, 5)], 7), [0, 1, 2, 2, 1, 1, 0]);
```

```niz
mesto     | 0 1 2 3 4 5 6
pokriveno | _ 1 [2] [2] 1 1 _
```

To je [niz razlika](pojam:niz-razlika), O(n + h), gde je h dužina ose. Za male brojeve je odlično, a za vreme u milisekundama neupotrebljivo.

## Kad nije dovoljan broj

Nekad treba znati i **koji** su intervali otvoreni, na primer koji od njih je najviši. Tada linija uz sebe nosi strukturu umesto brojača: [hip](pojam:binaryheap) kad treba samo najveći, ili uređeno stablo kad se iz sredine i briše. Takav je zadatak o obrisu zgrada, [The Skyline Problem](problem:0218#gomila). Tu linija sa heap-om i ne staje na svakom kraju, nego samo na kraju trenutno najviše zgrade, jer krajevi nižih ništa ne menjaju. Kad treba tačan spisak otvorenih, bolji je [uređen skup](problem:0218#skup).

Isti skup odgovara i na pitanje da li su odsečci **tačno** popunili visinu: nov ne sme da zahvati suseda, a zbir dužina mora da bude cela visina. Tako linija u zadatku [Perfect Rectangle](problem:0391#linija) nađe i preklapanje i rupu, i kaže na kom su mestu.

Ista zamisao radi i u ravni. Linija prelazi preko tačaka ili duži, a ono što je presečeno se održava uređeno po visini. Tako se nalaze preseci duži i najbliži par tačaka.

## Složenost

Događaja ima 2n, pa sortiranje traži O(n log n), a prolaz posle njega O(n). Memorija je O(n) za događaje. Ako linija nosi strukturu, svaki događaj dodaje i O(log n) za njeno održavanje.

## Kada ne pomaže

- **Treba samo spojiti intervale.** Dovoljno je sortirati ih po početku i porediti sa poslednjom celinom. Sortira se upola manje podataka. Vidi [Intervali](pojam:intervali).
- **Intervali stižu jedan po jedan**, a odgovor je potreban posle svakog. Linija mora da zna sve događaje unapred.

## Na šta paziti

- **Početna vrednost najvećeg.** Za prazan ulaz nema događaja, pa odgovor ostaje 0. Proveri da li je to ispravno.
- **Čitanje broja usred istog mesta.** Ako pitaš koliko ih je otvoreno **na** mestu x, prvo obradi sve događaje na x.
