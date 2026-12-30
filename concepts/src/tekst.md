---
title: Strings
serbian: Tekst
summary: Zadaci nad nizom znakova: traženje, poređenje, preuređivanje i čitanje.
related: podniz, string, as-bytes, niz, palindrom, trie, str-find, kmp, dzokeri-u-obrascu, prelamanje-teksta, rastojanje-izmene, prefiks-duzine, escaping
---
## Šta spada ovde

Tekst je niz znakova, pa većina tehnika za nizove važi i za njega: dva pokazivača, prozor koji klizi, tabela međurezultata. Posebno je samo to što su elementi znakovi, a njih ima ograničen broj. Ta osobina često vodi do bržeg rešenja.

```niz
"abcab" | a:0 b:1 c:2 a:3 b:4
```

## Nekoliko pojmova

Razlika između ova dva pojma stalno se pojavljuje u opisima zadataka:

| Pojam | Značenje | Primeri za `abcab` |
|---|---|---|
| **Podniska** (*substring*) | Neprekidan deo | `bca`, `ab` |
| **Podniz** (*subsequence*) | Redosled ostaje, ali sme da se preskače | `acb`, `bb` |

Tekst dužine n ima n · (n + 1) / 2 podniski, a čak 2ⁿ [podnizova](pojam:podniz). Zato se podniske mogu i nabrojati, a podnizovi po pravilu ne.

## Tekst u Rustu

Rust tekst čuva u zapisu [UTF-8](pojam:utf-8). U njemu englesko slovo zauzima jedan bajt, a druga slova više njih:

```rust
assert_eq!("cas".len(), 3);
assert_eq!("čas".len(), 4);            // len broji bajtove
assert_eq!("čas".chars().count(), 3);  // chars ide po znakovima
```

Posledica je da `tekst[3]` ne postoji. Kompajler ne zna da li se misli na treći bajt ili na treći znak, a do trećeg znaka se ne može stići bez čitanja prethodnih. Postoje dva uobičajena izlaza:

```rust
let s = "abcab";

// Kad zadatak garantuje ASCII: bajtovi, sa pristupom u jednom koraku.
let bytes = s.as_bytes();
assert_eq!(bytes[3], b'a');

// Kad znak može da bude bilo koji: niz znakova.
let chars: Vec<char> = s.chars().collect();
assert_eq!(chars[3], 'a');
```

Prvi način ne kopira ništa. Opisan je na stranici [as_bytes](pojam:as-bytes), a tipovi `String` i `&str` na stranici [String](pojam:string).

## Česti obrasci

- **Broj pojavljivanja slova.** Za mala engleska slova je dovoljan niz od 26 brojeva, pa heš tabela nije potrebna.
- **Neprekidan deo sa nekom osobinom.** Umesto svih podniski, pamti se samo levi i desni kraj trenutne.
- **Čitanje s kraja na kraj.** Tekst koji nešto opisuje, kao broj ili izraz, čita se znak po znak, i pamti se dokle se stiglo.
- **Poređenje dva teksta.** Rezultat za duže početke računa se iz rezultata za kraće.

```rust
// Da li su dve reči sastavljene od istih slova?
fn same_letters(a: &str, b: &str) -> bool {
    let mut count = [0_i32; 26];
    for byte in a.bytes() {
        count[usize::from(byte - b'a')] += 1;
    }
    for byte in b.bytes() {
        count[usize::from(byte - b'a')] -= 1;
    }
    count.iter().all(|&c| c == 0)
}

assert!(same_letters("klima", "malik"));
assert!(!same_letters("klima", "klime"));
```

## Na šta paziti

- **Prazan tekst.** Mnoga rešenja pretpostave da bar jedan znak postoji.
- **Koji znakovi su dozvoljeni.** To piše u ograničenjima zadatka i odlučuje da li je dovoljno raditi sa bajtovima.
- **Lepljenje u petlji.** Dodavanje na **početak** teksta svaki put pomera ceo ostatak. Bolje je dodavati na kraj, pa na kraju obrnuti.
