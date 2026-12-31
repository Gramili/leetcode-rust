---
title: Finite automaton
serbian: Konačni automat
summary: Nekoliko stanja i pravila prelaska: šta znači sledeći znak zavisi od trenutnog stanja.
related: enum, tekst, simulacija, match-sa-uslovom, kmp, shift-and, rastavljanje-po-gramatici, xor
---
## Ideja

Isti znak može da ima različito značenje. Minus na početku broja je predznak, a posle cifre je greška. Da bi se znalo šta je dozvoljeno, mora se pamtiti šta je već pročitano. Ali ne sve, nego samo ono što utiče na nastavak.

Konačni automat to uredi ovako:

- postoji konačan broj **stanja**, i program je u osnovnom obliku uvek u tačno jednom;
- za svako stanje i svaki znak postoji pravilo: u koje stanje se **prelazi**;
- neka stanja su **završna**: ako se tekst u njima završi, ispravan je.

```niz
tekst -42 | [Start] -> znak: (-) -> [Signed] -> cifra: (4) -> {Number}
```

## Primer: da li je tekst ceo broj

Dozvoljen je jedan znak, pa bar jedna cifra. Prvo tabela prelaza:

| Stanje | `+` ili `-` | cifra | ostalo |
|---|---|---|---|
| `Start` | `Signed` | `Number` | neispravno |
| `Signed` | neispravno | `Number` | neispravno |
| `Number` | neispravno | `Number` | neispravno |

Kod je ista ta tabela:

```rust
fn is_integer(text: &str) -> bool {
    enum State {
        Start,
        Signed,
        Number,
    }
    let mut state = State::Start;
    for c in text.chars() {
        state = match (state, c) {
            (State::Start, '+' | '-') => State::Signed,
            (_, '0'..='9') => State::Number,
            _ => return false, // za ovaj par nema prelaza
        };
    }
    // Samo Number je završno stanje: sam znak nije broj.
    matches!(state, State::Number)
}

assert!(is_integer("-42"));
assert!(is_integer("007"));
assert!(!is_integer("-"));
assert!(!is_integer("+-1"));
assert!(!is_integer("4-2"));
```

Nijedan od neispravnih slučajeva nije morao posebno da se navede. Dovoljno je napisati šta **jeste** dozvoljeno.

## Zašto ne nekoliko bool promenljivih

Druga mogućnost su promenljive `seen_sign`, `seen_digit` i slične. Sa dve takve postoje četiri kombinacije, sa pet ih je 32, a većina nema smisla. Za svaku bi trebalo proveriti da li može da nastupi. Stanja nabrajaju samo ono što je moguće, i svakom daju ime.

## Automat koji nešto i računa

Uz prelaz može da ide i posao, na primer sabiranje cifre ili dodavanje slova. Ovde se uklanjaju komentari u uglastim zagradama:

```rust
fn without_notes(text: &str) -> String {
    let mut inside = false; // dva stanja, pa je dovoljan i bool
    let mut result = String::new();
    for c in text.chars() {
        match (inside, c) {
            (false, '[') => inside = true,
            (false, _) => result.push(c),
            (true, ']') => inside = false,
            (true, _) => {} // unutar zagrada se sve preskače
        }
    }
    result
}

assert_eq!(without_notes("ab[xy]c[z]"), "abc");
```

U zadatku [String to Integer (atoi)](problem:0008#automat) se na isti način usput gradi broj. U zadatku [Valid Number](problem:0065#tabela) prelazi su zapisani kao prava tabela, niz od osam redova i pet kolona. Najmanji koristan primer je [provera zapisa UTF-8](problem:0393#stanja): stanje je broj bajtova koji nedostaju, a peto stanje je greška iz koje nema izlaza.

## Više stanja odjednom

Nekad sledeće stanje nije jednoznačno. Kod obrasca `a*ab` i slova `a` ne zna se da li ono pripada zvezdici ili slovu iza nje. Umesto da se pogađa pa vraća, može da se pamti **skup svih mogućih stanja**. To je nedeterministički automat, skraćeno NFA. Svako slovo pomeri ceo skup:

```rust
/// Obrazac `a*ab`: stanje je mesto u obrascu, a 2 je kraj.
fn step(states: &[usize], c: char) -> Vec<usize> {
    let mut next = Vec::new();
    for &state in states {
        match (state, c) {
            (0, 'a') => next.extend([0, 1]), // ostani, ili pređi dalje
            (1, 'b') => next.push(2),
            _ => {} // ta mogućnost se gasi
        }
    }
    next
}

let accepts = |text: &str| {
    let end = text.chars().fold(vec![0], |now, c| step(&now, c));
    end.contains(&2)
};
assert!(accepts("ab"));
assert!(accepts("aaab"));
assert!(!accepts("b"));
assert!(!accepts("aba"));
```

Koliko god načina bilo, stanja nema više nego mesta u obrascu. Zato vreme ne raste eksponencijalno, kao kod isprobavanja jednog po jednog. Pravi primer je [izabrano rešenje](problem:0010#automat) za Regular Expression Matching.

## Kako se pravi

1. Napiši nekoliko ispravnih i neispravnih ulaza.
2. Za svako mesto u tekstu zapitaj se: šta odavde sme da usledi? Mesta sa istim odgovorom su isto stanje.
3. Nacrtaj stanja i strelice, ili tabelu.
4. Odredi početno stanje i završna stanja.
5. Prepiši tabelu u `match` po paru (stanje, znak).

## Složenost

Svaki znak se pročita jednom, i za njega se izabere jedan prelaz. Vreme je O(n), a memorija O(1), jer broj stanja ne zavisi od dužine teksta.

## Granica

Automat pamti samo stanje, pa ne ume da broji bez ograničenja. Ne može, recimo, da proveri da li svaka otvorena zagrada ima zatvorenu, jer bi za svaku dubinu trebalo novo stanje. Za to je potreban i [stek](pojam:vec).

## Na šta paziti

- **Zaboravljen kraj teksta.** Kad se znakovi potroše, proveri da li je stanje završno.
- **Opšta grana `_`** hvata i ono na šta se nije mislilo. Stavi je poslednju i neka znači „nije dozvoljeno“.
- **Previše stanja za mali zadatak.** Kad delovi idu strogo jedan za drugim, jednostavniji je [jedan prolaz](problem:0008#jedan_prolaz) sa nekoliko uzastopnih petlji.

Pretraga teksta može da se posmatra kao automat čije je stanje broj poklopljenih slova: [Knut-Moris-Pratov algoritam](pojam:kmp). Isto za mnogo reči odjednom, sa svim prelazima u gotovoj tabeli: [Aho-Corasick](celina:algorithms/aho_corasick).
