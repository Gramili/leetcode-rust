---
title: Catalan numbers
serbian: Katalanovi brojevi
summary: Niz 1, 1, 2, 5, 14, 42… broji ispravne rasporede zagrada, binarna stabla i mnoge druge strukture koje se dele na dva dela.
related: rekurzija, dinamicko-programiranje, vracanje-unazad, matematika, stek
---
## Šta broje

Katalanovi brojevi počinju ovako:

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| Cₙ | 1 | 1 | 2 | 5 | 14 | 42 | 132 | 429 | 1430 |

Isti broj je odgovor na niz naizgled različitih pitanja:

- na koliko načina n parova zagrada može ispravno da se rasporedi ([Generate Parentheses](problem:0022));
- koliko ima različitih binarnih stabala pretrage sa n čvorova ([Unique Binary Search Trees](problem:0096));
- na koliko načina mogu da se postave zagrade u izraz od n + 1 brojeva ([Different Ways to Add Parentheses](problem:0241));
- na koliko načina se mnogougao sa n + 2 temena deli na trouglove;
- na koliko načina n elemenata može da se stavi na stek i skine sa njega.

Ime su dobili po belgijskom matematičaru Eženu Katalanu iz 19. veka.

## Zašto uvek isti broj

Svaka od ovih struktura se raspada na **dva manja dela iste vrste**. Kod zagrada se to vidi ovako: prva zagrada ima svoj par, a on deli zapis na ono unutra i ono iza.

| Zapis | A, unutar prvog para | B, iza njega |
|---|---|---|
| `(())()(())` | `()` | `()(())` |
| `()()()` | prazno | `()()` |
| `((()))` | `(())` | prazno |

Ako je unutra i parova, iza ih je n − 1 − i. Svaki sadržaj ide sa svakim nastavkom, pa se brojevi množe, a po svim podelama se sabiraju:

`C(n) = C(0)·C(n−1) + C(1)·C(n−2) + … + C(n−1)·C(0)`, a na početku je `C(0) = 1`.

Kod binarnog stabla je koren ono što deli: levo podstablo ima i čvorova, a desno n − 1 − i. Formula je ista, pa je i niz isti.

## Računanje po formuli

Svaki broj zavisi samo od manjih, pa se računaju redom, kao u [dinamičkom programiranju](pojam:dinamicko-programiranje):

```rust
/// Katalanovi brojevi od C(0) do C(n).
fn catalan(n: usize) -> Vec<u64> {
    let mut c = vec![1];
    for k in 1..=n {
        // Svaka podela na i unutra i k - 1 - i iza.
        c.push((0..k).map(|i| c[i] * c[k - 1 - i]).sum());
    }
    c
}

assert_eq!(catalan(8), [1, 1, 2, 5, 14, 42, 132, 429, 1430]);
```

To je [tabela](problem:0096#tabela) iz zadatka Unique Binary Search Trees. Za sam broj postoji i [kraći put](problem:0096#formula), gde se svaki dobija iz prethodnog:

```rust
let mut c: u64 = 1;
for n in 1..=8 {
    // Prvo množenje, pa deljenje: tako je deljenje uvek bez ostatka.
    c = c * 2 * (2 * n - 1) / (n + 1);
}
assert_eq!(c, 1430);
```

## Veza sa dubinom

Zapis od zagrada može da se nacrta kao put: `(` je korak gore, a `)` korak dole. Ispravan je ako put nikad ne siđe ispod osnove i na kraju se na nju vrati. Svih puteva sa n koraka gore i n dole ima „2n nad n“, a Katalanov broj kaže koliki deo njih je ispravan:

`C(n) = (2n nad n) / (n + 1)`

Isti put se dobija i od binarnog stabla, kad se redom obilaska beleži ima li na nekom mestu čvora ili nema. Prevod je prikazan [na sceni](problem:0096#putevi), zajedno sa brojanjem takvih puteva bez množenja.

Za n = 3 je takvih puteva 20, a ispravnih 20 / 4 = 5. Što je n veće, to je manja verovatnoća da je nasumičan raspored ispravan, čak i kad je broj zagrada dobar.

```rust
/// Broj rasporeda n otvorenih i n zatvorenih, bez obzira na ispravnost.
fn all_paths(n: u64) -> u64 {
    (1..=n).fold(1, |acc, i| acc * (n + i) / i)
}

assert_eq!(all_paths(3), 20);
assert_eq!(all_paths(3) / 4, 5);
assert_eq!(all_paths(8) / 9, 1430);
```

## Koliko brzo rastu

Svaki sledeći je skoro četiri puta veći od prethodnog: 1430 / 429 je oko 3,3, a kasnije se odnos sve više približava broju 4. Rast je dakle eksponencijalan, nešto sporiji od 4ⁿ, tačnije oko 4ⁿ / (n · √n).

U tabeli složenosti se zato piše Cₙ umesto 4ⁿ kad algoritam radi samo onoliko koliko ima rešenja. Za n = 8 je razlika 1430 prema 65.536. Vidi se u zadatku [Generate Parentheses](problem:0022): [gruba sila](problem:0022#gruba_sila) pravi sve tekstove, a [vraćanje unazad](problem:0022#vracanje) samo ispravne.

## Kako ih prepoznati

Kad ručno prebrojiš male slučajeve i dobiješ 1, 2, 5, 14, gotovo sigurno je u pitanju ovaj niz. Sledeći korak je da nađeš šta strukturu deli na dva nezavisna dela: prvi par zagrada, koren stabla, poslednje množenje. Kad se to nađe, formula i program slede sami.

Isto rastavljanje može i da **nabroji** strukture, a ne samo da ih prebroji. Umesto da se množe brojevi, spaja se svaki levi deo sa svakim desnim, kao u rešenju [Rastavljanje po prvom paru](problem:0022#prvi_par), kod nabrajanja svih stabala u zadatku [Unique Binary Search Trees II](problem:0095), ili svih vrednosti izraza u zadatku [Different Ways to Add Parentheses](problem:0241#tabela). U poslednjem Katalanovi brojevi služe i samom rešenju: unapred kažu koliko mesta u nizu treba kom delu.

## Na šta paziti

- **C(0) je 1, a ne 0.** Prazan raspored je takođe raspored. Sa nulom na početku bi svi ostali bili nula.
- **Brzo prekoračenje.** U `i32` staje sve do C(19), a u `u64` do C(36). U zadacima se zato često traži ostatak pri deljenju nekim brojem.
- **Traži se broj ili spisak?** Za broj je dovoljno O(n²) ili O(n) računanja. Spisak ne može brže od broja rešenja, ma kako se pravio.
