---
title: Hamming distance
serbian: Hamingovo rastojanje
summary: Na koliko mesta se razlikuju dva zapisa iste dužine. Za brojeve je to XOR, pa broj jedinica.
related: xor, operacije-nad-bitovima, trailing-zeros-i-count-ones, brisanje-najnizeg-bita, rastojanje-izmene, bitmaska, parnost, binarni-zapis
---
## Šta je

Dva zapisa iste dužine stave se jedan ispod drugog, i prebroje se mesta na kojima se razlikuju. Zapis može da bude tekst, niz cifara ili broj u binarnom obliku:

```niz
x | 1 (0) 1 1 (0) 1
y | 1 (1) 1 1 (1) 1
razlika | _ [1] _ _ [1] _
```

Rastojanje je ovde 2. To je najmanji broj mesta koja treba izmeniti da od jednog zapisa nastane drugi, kad se ništa ne ubacuje i ne briše.

```rust
fn distance(a: &str, b: &str) -> usize {
    assert_eq!(a.len(), b.len());
    a.bytes().zip(b.bytes()).filter(|(p, q)| p != q).count()
}

assert_eq!(distance("101101", "111111"), 2);
assert_eq!(distance("petak", "metal"), 2);
```

## Za brojeve: XOR

[XOR](pojam:xor) daje 1 tamo gde su bitovi različiti, i to za sva mesta odjednom. Ostaje da se [prebroje jedinice](pojam:trailing-zeros-i-count-ones):

```rust
fn distance(a: u32, b: u32) -> u32 {
    (a ^ b).count_ones()
}

assert_eq!(distance(1, 4), 2); // 001 i 100
assert_eq!(distance(7, 8), 4); // 0111 i 1000, a brojevi su susedni
assert_eq!(distance(0, 8), 1);
```

Korak po korak, i sa merenjem tri načina, to je zadatak [Hamming Distance](problem:0461#count_ones).

Za duži zapis se isto uradi za svaki deo, pa se sabere:

```rust
fn distance(a: &[u64], b: &[u64]) -> u32 {
    a.iter().zip(b).map(|(p, q)| (p ^ q).count_ones()).sum()
}

assert_eq!(distance(&[0, u64::MAX], &[1, 0]), 65);
```

## Ponaša se kao prava udaljenost

- Nula je samo između jednakih zapisa.
- Isto je u oba smera.
- Preko trećeg nije kraće: od a do c ima najviše koliko od a do b i od b do c zajedno. Svako mesto na kom se a i c razlikuju mora da se razlikuje bar u jednom od ta dva koraka.

Treće svojstvo je korisno u pretrazi. Ako je b daleko od traženog, a c blizu b, i c mora da bude daleko, pa ne mora ni da se poredi.

```rust
let d = |a: u32, b: u32| (a ^ b).count_ones();
for a in 0..64 {
    for b in 0..64 {
        for c in 0..64 {
            assert!(d(a, c) <= d(a, b) + d(b, c));
        }
    }
}
```

## Otkrivanje i ispravljanje grešaka

Odatle rastojanje i potiče. Neka su dozvoljene samo neke poruke, izabrane tako da se svake dve razlikuju na bar D mesta.

- Do **D − 1** pogrešnih bitova se sigurno primeti, jer pokvarena poruka ne može da stigne do druge dozvoljene.
- Do **(D − 1) / 2** pogrešnih bitova se može i ispraviti: najbliža dozvoljena poruka je prava.

Najprostiji primer je slanje svakog bita tri puta. Dozvoljene poruke su 000 i 111, rastojanje je 3, i jedna greška se ispravlja:

```rust
let repair = |got: u32| {
    let allowed = [0b000, 0b111];
    allowed.into_iter().min_by_key(|m| (m ^ got).count_ones()).unwrap()
};
assert_eq!(repair(0b010), 0b000); // jedna greška, ispravljeno
assert_eq!(repair(0b101), 0b111);
assert_eq!(repair(0b110), 0b111); // dve greške od 000: pogrešan zaključak
```

Bit [parnosti](pojam:parnost) daje rastojanje 2: jedna greška se primeti, ali se ne zna gde je.

## Gde se još sreće

- **Slične slike i dokumenti.** Od svake se napravi otisak od 64 bita, tako da slični ulazi daju slične otiske. Nekoliko različitih bitova znači skoro istu sliku. Običan heš za ovo ne služi: tamo jedna izmena promeni oko polovine bitova.
- **Skupovi kao [bitmaske](pojam:bitmaska).** Rastojanje je broj članova koji su samo u jednom od dva skupa.
- **[Grejov kod](pojam:grejov-kod).** Redosled brojeva u kom su susedi uvek na rastojanju 1.

## Kad ne pomaže

Ako znak može da se ubaci ili izbriše, sve iza njega se pomeri, i Hamingovo rastojanje postane ogromno zbog jedne izmene. Tada treba [rastojanje izmene](pojam:rastojanje-izmene):

```rust
let hamming = |a: &str, b: &str| {
    a.bytes().zip(b.bytes()).filter(|(p, q)| p != q).count()
};
// Drugi tekst je prvi bez početnog slova, i sa jednim dodatim na kraju.
assert_eq!(hamming("abcdefg", "bcdefgh"), 7);
```

Rastojanje izmene je tu samo 2: jedno brisanje i jedno ubacivanje.

## Zamke

- **Različite dužine.** Za tekst nije definisano. `zip` bi višak dužeg prećutno preskočio, pa dužinu proveri pre toga.
- **Dopunjavanje nulama.** Brojevi se poravnavaju zdesna. Tekst „1“ i „100“ sleva poravnat daje drugi odgovor.
- **Bajtovi i znakovi.** Kod teksta sa kvačicama jedan znak ima više bajtova, pa poređenje po bajtovima broji više razlika.
- **Zbir po svim parovima** od n brojeva ne mora da ide par po par. Za svako mesto je dovoljno znati koliko brojeva tu ima jedinicu, a koliko nulu; proizvod ta dva je broj različitih parova na tom mestu. To je [brojanje bitova po mestu](pojam:brojanje-bitova-po-mestu), prikazano u zadatku [Total Hamming Distance](problem:0477#po_mestu).
