---
title: Bit packing
serbian: Pakovanje u bite
summary: Nekoliko malih vrednosti zapisanih jedna do druge u jednom celom broju, pa se porede, čuvaju i pomeraju odjednom.
related: pomeranje-bitova, bitmaska, direktno-adresiranje, klizni-prozor, kotrljajuci-hes, cifra-po-cifra, sabiranje-po-blokovima, operacije-nad-bitovima
---
## Čemu služi

Ceo broj od 32 ili 64 bita je često mnogo veći od podatka koji nosi. Slovo iz azbuke od četiri znaka ima samo dva bita sadržaja, dan u mesecu pet, sat pet, minut šest. Pakovanje takve vrednosti ređa jednu do druge u isti broj.

Dobitak nije samo u memoriji. Spakovana grupa je **jedan broj**, pa se poredi jednom operacijom, može da bude ključ u heš tabeli, sortira se kao broj, a ako je dovoljno mala, može da bude i indeks u nizu.

## Koliko bitova treba

Za k različitih vrednosti treba najmanji b za koji je 2ᵇ bar k:

| Šta se čuva | Različitih | Bitova |
|---|---|---|
| slovo DNK | 4 | 2 |
| dekadna cifra | 10 | 4 |
| malo slovo engleske abecede | 26 | 5 |
| minut | 60 | 6 |

```rust
fn bits_for(values: u32) -> u32 {
    (values - 1).checked_ilog2().map_or(0, |top| top + 1)
}

assert_eq!(bits_for(4), 2);
assert_eq!(bits_for(10), 4);
assert_eq!(bits_for(26), 5);
assert_eq!(bits_for(60), 6);
```

## Upis i čitanje

Upis je pomeranje i „ili“: napravi mesto desno, pa stavi vrednost na njega. Čitanje je pomeranje i [maska](pojam:bitmaska): spusti traženu grupu na dno, pa odseci sve iznad nje.

```niz
ACTG, po dva bita | 00 01 10 11
pomeri za 2 udesno | ~00 00 01 [10]
zadrži dva bita | ~0 ~0 ~0 [10]
```

```rust
fn pair(letter: u8) -> u32 {
    match letter {
        b'A' => 0,
        b'C' => 1,
        b'T' => 2,
        b'G' => 3,
        _ => panic!("nije slovo DNK"),
    }
}

/// Najviše 16 slova: toliko parova staje u u32.
fn pack(text: &str) -> u32 {
    text.bytes().fold(0, |code, letter| (code << 2) | pair(letter))
}

let code = pack("ACTG");
assert_eq!(code, 0b00_01_10_11);
// mesto 0 je krajnje desno, dakle poslednje slovo
assert_eq!(code & 3, pair(b'G'));
assert_eq!((code >> 2) & 3, pair(b'T'));
```

To je isti postupak kao [cifra po cifra](pojam:cifra-po-cifra), sa osnovom 4 umesto 10. Pomeranje za dva bita je množenje sa 4.

## Zašto je poređenje tačno

Svaka grupa ima svoje, unapred poznato mesto i dovoljno bitova za svaku vrednost. Zato se iz broja sve može pročitati nazad, pa **dve različite grupe nikad ne daju isti broj**. To je razlika prema [hešu](pojam:hes-tabela): kod heša isti broj znači „verovatno isto“, a ovde „sigurno isto“.

Uslov je da su dužine jednake. Ako se pakuju tekstovi različitih dužina, vodeće nule prave zabunu:

```rust
fn pack(text: &str) -> u32 {
    text.bytes().fold(0, |code, b| (code << 2) | u32::from(b >> 1) & 3)
}

// A je 00, pa se na početku ne vidi
assert_eq!(pack("AC"), pack("C"));
```

Lek je da se dužina čuva uz broj, ili da se kodovi broje od 1.

## Prozor koji klizi

Pakovanje je posebno korisno uz [klizni prozor](pojam:klizni-prozor) stalne širine. Kad prozor pređe na sledeće slovo, broj se ne pravi ispočetka:

1. pomeri ulevo, da se desno otvori mesto;
2. upiši novu vrednost;
3. maskom odseci vrednost koja je izašla levo.

```rust
/// Brojevi svih prozora od `width` slova, za width od 1 do 15.
fn windows(text: &str, width: usize) -> Vec<u32> {
    let mask = (1_u32 << (2 * width)) - 1;
    let mut code = 0;
    let mut all = Vec::new();
    for (at, letter) in text.bytes().enumerate() {
        code = ((code << 2) | u32::from(letter >> 1) & 3) & mask;
        if at + 1 >= width {
            all.push(code);
        }
    }
    all
}

let all = windows("ACTACT", 3);
assert_eq!(all.len(), 4);
assert_eq!(all[0], all[3]); // ACT na početku i na kraju
assert_ne!(all[0], all[1]);
```

Posao po slovu je stalan, ma koliko prozor bio širok. U zadatku [Repeated DNA Sequences](problem:0187#sortiranje) prozor od deset slova postaje broj od 20 bitova, i jednaki se nađu sortiranjem brojeva.

Prevod slova u bitove ovde je `letter >> 1 & 3`. To radi samo zato što se ASCII kodovi za A, C, G i T slučajno razlikuju baš u ta dva bita. Za drugu azbuku treba `match` ili tabela.

## Kad broj postane indeks

Ako spakovana vrednost ima malo bitova, svi mogući sadržaji staju u niz. Dvadeset bitova je 1.048.576 mesta, pa može i [direktno adresiranje](pojam:direktno-adresiranje), bez heša. Tako radi [izabrano rešenje istog zadatka](problem:0187#tabela).

Pakovanje pomaže i kad je odgovor po mestu samo da ili ne. U zadatku [Maximal Square](problem:0221#bitovi) je bit „ovde počinje pun kvadrat strane s“, pa se jednom operacijom odgovara za 64 kolone.

Isto radi i kad je indeks sam skup bitova. U zadatku [Can I Win](problem:0464#tabela_u_bitovima) najnižih šest bitova indeksa bira mesto u reči, a ostali reč, pa jedan potez menja 64 stanja odjednom.

U zadatku sa DNK pakovanje se pojavljuje i drugi put, u samoj tabeli: za svaki prozor su dovoljna dva bita, pa u jedan `u64` staju stanja 32 prozora.

```rust
/// Stanje od 0 do 3 za svaki ključ, po 32 stanja u jednom broju.
struct Pairs(Vec<u64>);

impl Pairs {
    fn get(&self, key: usize) -> u64 {
        self.0[key / 32] >> (2 * (key % 32)) & 3
    }

    fn set(&mut self, key: usize, state: u64) {
        let shift = 2 * (key % 32);
        let word = &mut self.0[key / 32];
        // prvo obriši stari par, pa upiši novi
        *word = *word & !(3 << shift) | state << shift;
    }
}

let mut pairs = Pairs(vec![0; 4]);
pairs.set(70, 3);
pairs.set(71, 2);
pairs.set(70, 1);
assert_eq!((pairs.get(70), pairs.get(71), pairs.get(72)), (1, 2, 0));
```

## Redosled brojeva

Ako je najvažnije polje najviše levo, brojevi se porede isto kao i polja redom. Datum spakovan kao godina, mesec, dan zato može da se sortira kao običan broj:

```rust
let date = |year: u32, month: u32, day: u32| year << 9 | month << 5 | day;

assert!(date(2025, 12, 31) < date(2026, 1, 1));
assert!(date(2026, 3, 9) < date(2026, 3, 10));
```

Meseca ima 12, pa staje u 4 bita, a dan u 5. Godina ide iznad njih, od bita 9.

## Kada ne pomaže

- **Vrednosti nemaju gornju granicu**, ili skup znakova nije poznat unapred. Tada nema ni broja bitova.
- **Grupa je duža od tipa.** U `u64` staje 32 slova po dva bita, ili 12 slova po pet. Za duže prozore ostaje [kotrljajući heš](pojam:kotrljajuci-hes), koji dopušta sudare, pa traži proveru.
- **Podaci se retko porede.** Struktura sa imenovanim poljima je čitljivija, a pakovanje se isplati tek na mnogo zapisa.

## Zamke

- **Izostavljena maska.** Bez nje u broju ostaju i vrednosti koje su izašle iz prozora. Isti prozori tada imaju različite brojeve, i ponavljanje se ne primeti.
- **Nepotpun prozor.** Dok nije pročitano dovoljno vrednosti, broj postoji, ali nule na početku izgledaju kao prava vrednost.
- **Vrednost veća od svog polja** prelije se u susedno. Prevodilac to ne vidi, pa je treba proveriti pri upisu.
- **Maska cele širine.** `(1_u32 << 32) - 1` nije dozvoljeno, jer pomeraj mora da bude manji od broja bitova. Za pun tip maska ne treba.
