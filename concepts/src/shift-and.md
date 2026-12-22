---
title: Shift-And
summary: Traži reč u tekstu tako što svi započeti pokušaji napreduju odjednom, kao bitovi jednog broja.
related: bitmaska, pomeranje-bitova, operacije-nad-bitovima, kmp, konacni-automat, dzokeri-u-obrascu, str-find, majersov-postupak
---
## Ideja

Obična pretraga proba da složi reč od jednog mesta, pa od sledećeg, i tako redom. Ako pokušaji dugo uspevaju, ista slova se čitaju mnogo puta.

Umesto toga, pokušaji mogu da idu **uporedo**. Tekst se čita jednom, a posle svakog slova se zna za koje dužine važi: toliko prvih slova reči se završava baš ovde. Odgovor za svaku dužinu je „da“ ili „ne“, dakle jedan bit. Za reč do 64 slova svi staju u jedan `u64`.

```niz
reč          | a a b
posle „a“    | {1} 0 0
posle „aa“   | {1} {1} 0
posle „aaa“  | {1} {1} 0
posle „aaab“ | 0 0 {1}
```

Jedinica pod poslednjim slovom znači da je cela reč nađena.

## Jedan korak

Pre čitanja teksta se za svako slovo pripremi [maska](pojam:bitmaska): bit k je jedan ako je k-to slovo reči baš to. Zatim je za svako slovo teksta dovoljno ovo:

1. pomeri sve pokušaje za jedno mesto, jer svi napreduju;
2. ubaci jedinicu na početak, jer i odavde može da počne reč;
3. zadrži samo one kojima slovo odgovara.

```rust
/// Mesto prvog pojavljivanja; reč ima od 1 do 64 mala slova.
fn find(text: &[u8], word: &[u8]) -> Option<usize> {
    let mut accepts = [0_u64; 26];
    for (k, &x) in word.iter().enumerate() {
        accepts[usize::from(x - b'a')] |= 1 << k;
    }
    let mut tries = 0_u64;
    for (i, &c) in text.iter().enumerate() {
        tries = (tries << 1 | 1) & accepts[usize::from(c - b'a')];
        if tries >> (word.len() - 1) & 1 == 1 {
            return Some(i + 1 - word.len());
        }
    }
    None
}

assert_eq!(find(b"aaab", b"aab"), Some(1));
assert_eq!(find(b"abababc", b"ababc"), Some(2));
assert_eq!(find(b"aaaa", b"b"), None);
```

Ime dolazi od dve naredbe u sredini: pomeranje (*shift*) i bitovsko „i“ (*and*).

## Zašto je tačno

Tvrdnja: posle i slova, bit k je jedan tačno onda kad se prvih k + 1 slova reči poklapa sa poslednjih k + 1 pročitanih slova.

Poklapanje dužine k + 1 se sastoji iz dva dela: poklapanje dužine k jedno slovo ranije, i jednakost novog slova. Prvo daje pomeranje, drugo maska. Za k = 0 ranijeg dela nema, pa je uvek ispunjen, i zato se ubacuje jedinica.

## Obrazac umesto reči

Ovde je prava prednost. Maska ne pita „da li je slovo isto“, nego „da li ga ovo mesto **prima**“. Upitnik prima svako slovo, pa je jedinica u svim maskama. Isto tako mesto može da prima samo samoglasnike. Petlja se ne menja:

```rust
fn accepts(pattern: &[u8]) -> [u64; 26] {
    let mut rows = [0; 26];
    for (k, &x) in pattern.iter().enumerate() {
        for c in 0..26 {
            if x == b'?' || x == b'a' + c {
                rows[usize::from(c)] |= 1 << k;
            }
        }
    }
    rows
}

let rows = accepts(b"a?b");
assert_eq!(rows[0], 0b011); // slovo a primaju mesta 0 i 1
assert_eq!(rows[1], 0b110); // slovo b primaju mesta 1 i 2
assert_eq!(rows[2], 0b010); // slovo c prima samo upitnik
```

[Knut-Moris-Pratov algoritam](pojam:kmp) to ne može. On iz pročitanog zaključuje kako se reč preklapa sama sa sobom, a taj zaključak važi samo dok „odgovara“ znači „jednako je“.

## Reč duža od 64 slova

Tada treba više brojeva zaredom. Bit koji pomeranjem izađe sa vrha jednog ulazi na dno sledećeg, kao prenos kod sabiranja:

```rust
fn shift(words: &mut [u64]) {
    let mut carry = 1; // nov pokušaj ulazi u prvi broj
    for word in words {
        let top = *word >> 63;
        *word = *word << 1 | carry;
        carry = top;
    }
}

let mut words = [1 << 63, 0];
shift(&mut words);
assert_eq!(words, [1, 1]);
```

Tako radi rešenje [Komadi i bitovi](problem:0044#komadi) u zadatku Wildcard Matching.

## Složenost

Priprema je O(n) i tabela maski. Pretraga je O(m) za reč do 64 slova, a inače O(m · n / 64), gde je m dužina teksta, a n dužina reči. Vreme ne zavisi od sadržaja: nema loših tekstova.

## Kada ne pomaže

- **Običan tekst i obična reč.** Pokušaj najčešće propadne na prvom slovu, pa je i [gruba sila](pojam:gruba-sila) brza, a [`str::find`](pojam:str-find) još brži. Shift-And plaća pripremu i obrađuje svako slovo.
- **Velika azbuka.** Maska postoji za svako moguće slovo. Za bajtove ih je 256, a za sve znakove previše za običan niz.

## Zamke

- **Redosled bitova.** Prvo slovo reči je najniži bit, pa je u binarnom zapisu krajnje desno, obrnuto od toga kako se reč čita.
- **`1 << 64`** je prekoračenje. Za reč od tačno 64 slova poslednji bit je 63.
- **Stara vrednost.** Kod više brojeva se bit za prenos čita pre nego što se broj izmeni.

Isti postupak može i da se posmatra kao [automat](pojam:konacni-automat) koji je istovremeno u više stanja: svaki bit je jedno stanje. U zadatku [Interleaving String](problem:0097#bitovi) bit sme i da ostane na mestu, ako slovo preuzme druga reč.
