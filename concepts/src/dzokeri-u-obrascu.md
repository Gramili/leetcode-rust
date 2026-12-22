---
title: Wildcard matching
serbian: Džokeri u obrascu
summary: Znakovi koji zamenjuju druge znakove, i zašto posle neuspeha treba popraviti samo poslednju zvezdicu.
related: tekst, pohlepni-izbor, vracanje-unazad, konacni-automat, dinamicko-programiranje, shift-and, str-find, split
---
## Šta je džoker

Džoker je znak u obrascu koji ne stoji za sebe, nego umesto drugih. U imenima fajlova se koriste dva:

| Znak | Zamenjuje |
|---|---|
| `?` | tačno jedno slovo, bilo koje |
| `*` | bilo koji niz slova, i prazan |

Obrazac `*.txt` opisuje sve što se završava sa `.txt`, a `slika?.png` opisuje `slika1.png`, ali ne i `slika10.png`. Traži se uvek da obrazac opiše **ceo** tekst, a ne samo neki njegov deo.

## Nije isto što i regularni izraz

U regularnim izrazima zvezdica menja znak ispred sebe, i sama ne znači ništa:

| Značenje | Džokeri | Regularni izraz |
|---|---|---|
| jedno bilo koje slovo | `?` | `.` |
| bilo koji niz slova | `*` | `.*` |
| nula ili više slova a | ne može | `a*` |

Regularni izrazi umeju više, ali su zato i teži za obradu. Razlika se vidi kad se uporede zadaci [10](problem:0010) i [44](problem:0044).

## Obrazac je niz komada

Zvezdice ne traže ništa od teksta. One samo razdvajaju delove koji traže:

```niz
obrazac | (a) ~* {a} {a} {b} ~* [c]
```

Čita se ovako: počni sa `a`, zatim negde dalje neka bude `aab`, i završi sa `c`. Prvi komad ima stalno mesto, na početku, a poslednji na kraju. Ostali se traže redom.

```rust
/// Komadi bez upitnika, pa je dovoljan obični `find`.
fn matches(text: &str, pattern: &str) -> bool {
    let Some((head, rest)) = pattern.split_once('*') else {
        return text == pattern;
    };
    let Some(mut text) = text.strip_prefix(head) else {
        return false;
    };
    let mut pieces: Vec<&str> = rest.split('*').collect();
    let tail = pieces.pop().unwrap_or("");
    let Some(front) = text.strip_suffix(tail) else {
        return false;
    };
    text = front;
    for piece in pieces {
        match text.find(piece) {
            Some(at) => text = &text[at + piece.len()..],
            None => return false,
        }
    }
    true
}

assert!(matches("abaabxc", "a*aab*c"));
assert!(matches("izvestaj.txt", "*.txt"));
assert!(!matches("a", "a*a")); // isto slovo ne sme da se potroši dvaput
assert!(matches("", "**"));
```

## Zašto je najranije mesto uvek dobro

Komad `aab` možda može da stane na više mesta. Uzima se prvo. Da je uzeto neko kasnije, komadima iza njega bi ostao **kraći** deo teksta. Sve što bi oni tada mogli da nađu, mogu da nađu i u dužem. Zato ranija odluka nikad ne mora da se menja. To je [pohlepni izbor](pojam:pohlepni-izbor) koji može da se dokaže.

## Poslednja zvezdica

Isto se može uraditi i bez deljenja na komade, sa dva indeksa. Na zvezdici se zapamti mesto. Kad se kasnije ne poklopi, vrati se na to mesto i daj zvezdici jedno slovo više:

```rust
fn matches(text: &[u8], pattern: &[u8]) -> bool {
    let (mut i, mut j) = (0, 0);
    let mut star: Option<(usize, usize)> = None;
    while i < text.len() {
        match (pattern.get(j), star) {
            (Some(b'*'), _) => {
                j += 1;
                star = Some((j, i));
            }
            (Some(&x), _) if x == b'?' || x == text[i] => {
                i += 1;
                j += 1;
            }
            (_, Some((after, taken))) => {
                j = after;
                i = taken + 1;
                star = Some((after, i));
            }
            _ => return false,
        }
    }
    pattern[j..].iter().all(|&x| x == b'*')
}

assert!(matches(b"abcabx", b"*ab?"));
assert!(!matches(b"acdcb", b"a*c?b"));
```

Pamti se samo **poslednja** zvezdica. Ranije ne treba dirati, iz istog razloga kao gore. Po tome se ovo razlikuje od običnog [vraćanja unazad](pojam:vracanje-unazad), koje bi posle neuspeha isprobavalo i njih, i radilo eksponencijalno mnogo posla.

Korak po korak: [Wildcard Matching](problem:0044#poslednja_zvezdica).

## Najgori slučaj

Tekst `aaaa…a` i obrazac `*aaa…ab*`: od svakog mesta se poklopi skoro ceo komad, pa propadne na poslednjem slovu. To je O(m · n). Postoje tri izlaza:

- **Bez upitnika** komad može da se traži [Knut-Moris-Pratovim algoritmom](pojam:kmp), u linearnom vremenu.
- **Sa upitnikom** to ne radi, ali 64 pokušaja mogu da napreduju odjednom kao bitovi jednog broja: [Shift-And](pojam:shift-and).
- **[Dinamičko programiranje](pojam:dinamicko-programiranje)** uvek radi O(m · n), ali bez eksponencijalnog rasta i bez ikakvog dokaza.

## Zamke

- **Samo početak teksta.** Posle petlje mora da se proveri i da je obrazac potrošen. Obrazac `ab` ne opisuje tekst `a`.
- **Dve zvezdice zaredom** znače isto što i jedna. Kod deljenja na komade između njih nastaje prazan komad, i on mora da bude dozvoljen.
- **Preklapanje krajeva.** Kod `a*a` i teksta `a` i početak i kraj odgovaraju, ali je to isto slovo. Zato prvo proveri dužinu.
- **Zvezdica koja ne sme sve.** U imenima fajlova `*` obično ne prelazi preko kose crte. Čim zvezdica ne sme da uzme bilo šta, dokaz o poslednjoj zvezdici više ne važi.

## Samo upitnik, a mnogo tekstova

Kad zvezdice nema, a jedan obrazac se traži u velikom spisku reči, pitanje je drugačije: kako odbaciti što više reči odjednom. Dužina mora da bude ista, pa se reči dele po dužini. Dalje se vidi u zadatku [Design Add and Search Words](problem:0211), gde tačka ima ulogu upitnika: stablo slova se na njoj [grana](problem:0211#grananje), a [skupovi po mestu i slovu](problem:0211#skupovi) je preskoče.
