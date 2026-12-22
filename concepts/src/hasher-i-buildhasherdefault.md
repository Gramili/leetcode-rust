---
title: Hasher and BuildHasherDefault
summary: Sopstvena heš funkcija za HashMap i HashSet. Brža od podrazumevane za kratke ključeve, ali bez zaštite od napada.
related: hashset, hashmap, hes-tabela, pomeranje-bitova, dvosmerna-pretraga-u-sirinu
docs: std::hash::Hasher | https://doc.rust-lang.org/std/hash/trait.Hasher.html
docs: std::hash::BuildHasherDefault | https://doc.rust-lang.org/std/hash/struct.BuildHasherDefault.html
docs: HashSet::with_hasher | https://doc.rust-lang.org/std/collections/struct.HashSet.html#method.with_hasher
---
## Čemu služi

[HashMap](pojam:hashmap) i [HashSet](pojam:hashset) svaki ključ pretvaraju u broj, heš, i po njemu biraju mesto u tabeli. Podrazumevana funkcija je SipHash sa slučajnim ključem. Izabrana je zbog bezbednosti: ko šalje podatke spolja ne može da pogodi ključeve koji padaju na isto mesto i tako uspori program.

Ta zaštita ima cenu. Za kratak ključ, kao broj ili reč od pet slova, heširanje traje duže od svega ostalog. Kad podaci ne dolaze od napadača, nego ih program sam pravi, može se uzeti jednostavnija funkcija.

## Kako se zadaje

Heš funkcija je tip koji ostvaruje `Hasher`: prima delove ključa kroz `write…` metode, a `finish` vraća rezultat. Tabela pravi novi `Hasher` za svaki ključ, i za to joj treba „graditelj“. `BuildHasherDefault<H>` je gotov graditelj koji samo pozove `H::default()`.

```rust
use std::collections::HashSet;
use std::hash::{BuildHasherDefault, Hasher};

/// Za ključeve koji su samo u64: množenje neparnim brojem.
#[derive(Default)]
struct Mix(u64);

impl Hasher for Mix {
    fn finish(&self) -> u64 {
        self.0
    }
    fn write(&mut self, _: &[u8]) {
        unreachable!("ključevi su samo u64")
    }
    fn write_u64(&mut self, x: u64) {
        let h = x.wrapping_mul(0x9E37_79B9_7F4A_7C15);
        self.0 = h ^ (h >> 29); // gornji bitovi siđu u indeks tabele
    }
}

type Set = HashSet<u64, BuildHasherDefault<Mix>>;

let mut seen = Set::default();
assert!(seen.insert(42));
assert!(!seen.insert(42));
assert!(seen.contains(&42));
assert_eq!(seen.len(), 1);
```

Tip `Set` se pravi sa `Set::default()`, a ne sa `HashSet::new()`: `new` postoji samo za podrazumevani heš.

## Zašto `h ^ (h >> 29)`

Tabela bira mesto po **donjim** bitovima heša. Množenje meša bitove samo naviše: donjih k bitova proizvoda zavisi samo od donjih k bitova ključa. Kad bi se uzeo goli proizvod, ključevi koji se razlikuju samo u gornjim bitovima (na primer reči koje se razlikuju u poslednjem slovu, ako je ono gore) padali bi na isto mesto. Pomeranje udesno spusti izmešane gornje bitove dole. Vidi [Pomeranje bitova](pojam:pomeranje-bitova).

## Kada se isplati

U zadatku [Word Ladder](problem:0127#dvosmerna) je reč spakovana u jedan `u64`, pet bitova po slovu, pa se svaki kandidat hešira jednim množenjem. Ostala rešenja istog zadatka heširaju niz slova SipHash-om.

Najčistije poređenje je u zadatku [Contains Duplicate](problem:0217#mnozenje): isti skup i ista petlja, jednom sa podrazumevanim hešom, jednom sa množenjem i tabelom napravljenom unapred. Na nizu bez duplikata prvi gubi i od sortiranja, a drugi je za hiljadu brojeva i više brži i od njega. Brojke su u [poređenju](problem:0217#poredjenje).

## Kada ne

- **Ključevi dolaze spolja**: zahtevi preko mreže, fajlovi korisnika. Tada je slaba heš funkcija otvorena vrata za napad koji tabelu pretvori u spisak.
- **Ključ nije broj.** Za nizove i strukture treba pravilno obraditi svaki `write`, a to je posao za proverene pakete (na primer `rustc-hash` ili `ahash`, nisu mereni ovde), ne za ručno pisanje.
- **Tabela nije usko grlo.** Bez merenja je ovo samo dodatni kod.

## Na šta paziti

- `write` mora nešto da radi ako ključ može da bude bilo šta drugo osim `u64`. Ovde `unreachable!` odmah kaže ako se to desi, umesto da svi ključevi tiho dobiju isti heš.
- Isti ključ mora uvek dati isti heš. Zato `Mix` ne sme da ima slučajno početno stanje između dva poziva `default()`.
