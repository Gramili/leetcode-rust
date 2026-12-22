---
title: Stack
serbian: Stek
summary: Zbirka iz koje uvek prvo izlazi ono što je poslednje ušlo. Pamti šta je započeto, a nije završeno.
related: vec, rekurzija, izmena-u-mestu, tekst, obrtanje-povezane-liste, monotoni-stek, vecdeque, pretraga-u-dubinu, najblizi-manji, histogram
---
## Šta je stek

Stek (engleski: *stack*) je zbirka sa samo jednim krajem za rad. Nov element se stavlja na **vrh**, i sa vrha se i skida. Sve ispod njega čeka. Najbliža slika je gomila tanjira: donji se ne može izvući dok se ne sklone oni iznad.

```niz
početak | 3 [8]:vrh
push 5 | 3 8 [5]:vrh
pop vraća 5 | 3 [8]:vrh
```

Takav redosled se zove „poslednji unutra, prvi napolje“, skraćeno **LIFO** (*last in, first out*). Suprotan je red, gde izlazi onaj ko je prvi došao.

Stek ima samo tri osnovne radnje, i svaka je O(1):

| Radnja | U Rustu | Vraća |
|---|---|---|
| Stavi na vrh | `stack.push(x)` | ništa |
| Skini sa vrha | `stack.pop()` | `Option<T>`, jer stek može biti prazan |
| Pogledaj vrh | `stack.last()` | `Option<&T>` |

Ograničenje deluje kao mana, ali baš ono daje korist. Kad se sme dirati samo vrh, nema dileme koji je element na redu, i ne može se greškom poremetiti ono ispod.

## U Rustu je to Vec

Posebna struktura ne postoji. [Vec](pojam:vec) dodaje i skida sa kraja u O(1), pa se kraj niza koristi kao vrh steka:

```rust
let mut stack = Vec::new();
stack.push('a');
stack.push('b');
assert_eq!(stack.last(), Some(&'b')); // samo pogled, ništa se ne skida
assert_eq!(stack.pop(), Some('b'));
assert_eq!(stack.pop(), Some('a'));
assert_eq!(stack.pop(), None); // prazan stek nije greška
```

Vrh mora da bude na **kraju**. Skidanje sa početka, `remove(0)`, pomera sve ostale elemente i košta O(n).

## Kako prepoznati zadatak za stek

Stek pomaže kad se u toku rada nešto započne, pa odloži dok se ne završi nešto novije. Uobičajeni znaci:

- **Otvaranje i zatvaranje**: zagrade, oznake u HTML-u, blokovi u programu.
- **Vraćanje na prethodno**: dugme za poništavanje, povratak u folder iznad, putanja sa `..`.
- **Računanje izraza**: međurezultat čeka dok se ne izračuna deo u zagradi.
- **Prvi sledeći veći ili manji element**: na steku čekaju oni koji ga još nisu dočekali.

Rečenica koju treba tražiti u zadatku je: „ovo se odnosi na **poslednje** koje još nije rešeno“.

## Primer: zagrade

Najpoznatiji primer je LeetCode 20. Za svaku otvorenu zagradu se na stek stavi njen par. Zatvorena mora da bude jednaka vrhu.

```niz
čita ( | [)]:vrh
čita [ | ) []]:vrh
čita ] | {)}:vrh
čita ) | _
```

```rust
fn balanced(text: &str) -> bool {
    let mut expected = Vec::new();
    for c in text.chars() {
        match c {
            '(' => expected.push(')'),
            '[' => expected.push(']'),
            _ => {
                if expected.pop() != Some(c) {
                    return false;
                }
            }
        }
    }
    expected.is_empty()
}

assert!(balanced("([])"));
assert!(!balanced("([)]")); // isti broj, pogrešan red
assert!(!balanced("())")); // skidanje sa praznog steka daje None
assert!(!balanced("((")); // ostalo je nešto na steku
```

Sve korake pokazuje scena [Stek](problem:0020#stek).

## Primer: računanje izraza

U zapisu gde znak operacije dolazi **iza** brojeva, zagrade nisu potrebne (LeetCode 150). Broj ide na stek, a operacija skida dva poslednja i vraća rezultat:

```rust
fn evaluate(tokens: &[&str]) -> i32 {
    let mut stack = Vec::new();
    for &token in tokens {
        if let Ok(number) = token.parse::<i32>() {
            stack.push(number);
            continue;
        }
        // Prvi skinut je desni broj, jer je stavljen poslednji.
        let right = stack.pop().unwrap();
        let left = stack.pop().unwrap();
        stack.push(match token {
            "+" => left + right,
            "-" => left - right,
            _ => left * right,
        });
    }
    stack.pop().unwrap()
}

// (7 - 2) * 3
assert_eq!(evaluate(&["7", "2", "-", "3", "*"]), 15);
```

## Stack poziva

I sam program ima stek. Kad funkcija pozove drugu, njene lokalne promenljive ostaju da čekaju, a nova dobija mesto iznad njih. Kad se završi, skida se, i nastavlja se ona ispod. Zato [rekurzija](pojam:rekurzija) radi bez ikakve vidljive zbirke: podatke koje bi trebalo staviti na stek čuvaju pozivi koji čekaju.

Iz toga sledi da se svaka rekurzija može prepisati u petlju sa sopstvenim stekom. Razlog za to je najčešće dubina:

- stack poziva je ograničen, obično na nekoliko megabajta, i kad se prepuni, program se prekida;
- `Vec` živi na heap-u i može da poraste mnogo više.

Oba oblika istog postupka stoje jedan pored drugog u zadatku 20: [rekurzija](problem:0020#rekurzija) i [stek](problem:0020#stek).

## Stek u već potrošenom delu ulaza

Ako se na stek po pročitanom elementu stavi najviše jedan, on nikad nije duži od pročitanog dela. Tada može da stane baš tamo, na početak ulaza, pa dodatni niz nije potreban. Vrh je u tom slučaju običan broj. Posle prva tri znaka teksta `([]())` na steku je samo jedna zagrada:

```niz
pročitano 3 od 6 | [)]:vrh ~] ~] ( ) )
```

Skidanje je samo smanjenje tog broja: stara vrednost ostane zapisana, ali se više ne računa. Postupak je objašnjen u sceni [Stek u samom ulazu](problem:0020#u_mestu), a opšta ideja na stranici [Izmena u mestu](pojam:izmena-u-mestu).

## Zamke

- **Prazan stek.** `pop` vraća `None`, i taj slučaj mora nešto da znači. `unwrap` je u redu samo kad zadatak garantuje da je na steku nešto.
- **Ostatak na kraju.** Kad se ulaz pročita, stek ne mora da bude prazan. Ponekad je to greška, kao kod zagrada, a ponekad elementi koji nisu dočekali ono što traže.
- **Redosled pri skidanju.** Dva uzastopna `pop` daju elemente obrnuto. Kod oduzimanja i deljenja je to važno.
- **Stek kad treba red.** Ako se obrađuje redom dolaska, potreban je `VecDeque`, sa `push_back` i `pop_front`.

Stek obrće redosled, pa njime mogu da se obrnu i grupe čvorova: [zadatak 25](problem:0025#stek).

U zadatku [Longest Valid Parentheses](problem:0032#stek) se na steku čuvaju mesta zagrada, a ne same zagrade, pa se iz njih odmah dobija dužina.

Kad se na steku drže samo poređane vrednosti, dobija se [monotoni stek](pojam:monotoni-stek), koji za svaki element nalazi prvi veći sa strane.

U zadatku [Simplify Path](problem:0071#stek) su na steku folderi od korena do trenutnog mesta, a dve tačke skidaju poslednji.

U zadatku [Basic Calculator](problem:0224#znakovi) je na steku samo znak oko svake otvorene zagrade, jedan bajt, jer vrednost zagrade nikome ne treba.
