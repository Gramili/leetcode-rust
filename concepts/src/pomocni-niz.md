---
title: Auxiliary array
serbian: Pomoćni niz
summary: Rezultat ili deo ulaza se prepiše u drugi niz, da se ništa ne pregazi i da svaki element može da se nađe po mestu.
related: izmena-u-mestu, copy-from-slice, vec, ciklicna-zamena, citanje-i-pisanje, with-capacity, obrtanje-povezane-liste
---
## Čemu služi

Pomoćni niz je dodatni `Vec` koji živi samo dok traje postupak. Uvodi se iz dva razloga, i korisno ih je razlikovati:

1. **Da se ništa ne pregazi.** Ulaz se preuređuje, a mesto na koje element treba da dođe je zauzeto.
2. **Da se podaci vide drugačije.** Ulaz je lista, tok ili stablo, a treba pristup po mestu: „treći od kraja“, „prvi i poslednji“.

U oba slučaja se plaća isto: O(n) memorije i bar jedno kopiranje. Zauzvrat kod bude kratak i lako se proverava. Zato je to dobro prvo rešenje, i dobar uzor za testove složenijeg.

## Zašto ulaz ne sme da se prepisuje odmah

Svaki broj treba pomeriti za dva mesta udesno, ukrug. Pogledaj šta se desi kad se piše pravo u isti niz:

```niz
pre                          | [1] 2 (3) 4 5
1 upisan na mesto 2          | 1 2 [1] 4 5
sa mesta 2 se čita 1, a ne 3 | 1 2 (1) 4 [1]
```

Trojka je nestala pre nego što je stigla na red. Sa drugim nizom problema nema, jer se iz ulaza samo čita:

```rust
fn rotate(numbers: &mut [i32], k: usize) {
    let n = numbers.len();
    let mut result = vec![0; n];
    for (i, &x) in numbers.iter().enumerate() {
        // Mesto se računa iz mesta, a ulaz ostaje netaknut.
        result[(i + k) % n] = x;
    }
    numbers.copy_from_slice(&result);
}

let mut numbers = [1, 2, 3, 4, 5];
rotate(&mut numbers, 2);
assert_eq!(numbers, [4, 5, 1, 2, 3]);
```

## Zašto je tačno

Dovoljno je proveriti dve stvari, i nijedna ne zavisi od redosleda upisa:

- svako mesto rezultata dobije vrednost **tačno jednom**, pa nema ni rupa ni dvostrukih upisa;
- vrednost se uvek čita iz **prvobitnog** ulaza.

Kod [izmene u mestu](pojam:izmena-u-mestu) drugi uslov ne važi sam od sebe. Tamo mora da se dokaže da je svaki element pročitan pre nego što je pregažen, i odatle dolazi većina grešaka.

## Sačuvaj samo ono što smeta

Ceo drugi niz često nije potreban. Pitanje glasi: **koje vrednosti bi bile pregažene pre čitanja?** Kod pomeranja za k to je samo poslednjih k:

```rust
fn rotate(numbers: &mut [i32], k: usize) {
    let n = numbers.len();
    let tail = numbers[n - k..].to_vec(); // jedino što bi se izgubilo
    numbers.copy_within(..n - k, k);
    numbers[..k].copy_from_slice(&tail);
}

let mut numbers = [1, 2, 3, 4, 5];
rotate(&mut numbers, 2);
assert_eq!(numbers, [4, 5, 1, 2, 3]);
```

```niz
ulaz                 | 1 2 3 [4] [5]
rep sačuvan          | [4] [5]
ostali pomereni za 2 | ~1 ~2 (1) (2) (3)
rep vraćen           | [4] [5] 1 2 3
```

U zadatku [Rotate Array](problem:0189#rep) to je prvo rešenje, i poredi se sa tri koja ne čuvaju ništa osim jednog broja.

Krajnji oblik iste ideje je jedna jedina sačuvana vrednost, „u ruci“. Tako nastaje [ciklična zamena](pojam:ciklicna-zamena): [krugovi](problem:0189#krugovi) rade isto pomeranje bez pomoćnog niza.

Isti princip koristi i spajanje dva uređena dela: u stranu ide samo jedan deo, jer se drugi ne gazi. Vidi [Sortiranje spajanjem](pojam:sortiranje-spajanjem).

## Delovi nejednake dužine

Kad se premeštaju reči, a ne pojedinačni elementi, mesta se ne računaju lako: svaka reč ima drugu dužinu. U drugi niz se tada prosto dopisuje, redom kojim treba da bude:

```rust
fn reverse_words(text: &[char]) -> Vec<char> {
    let mut result = Vec::with_capacity(text.len());
    for word in text.rsplit(|&c| c == ' ') {
        if !result.is_empty() {
            result.push(' ');
        }
        result.extend_from_slice(word);
    }
    result
}

let text: Vec<char> = "to nije kraj".chars().collect();
assert_eq!(String::from_iter(reverse_words(&text)), "kraj nije to");
```

Zadatak [Reverse Words in a String II](problem:0186#drugi_niz) to zabranjuje, i pokazuje kako se isto postiže [sa dva obrtanja](problem:0186#dva_obrtanja) u samom nizu.

## Lista prepisana u niz

Povezana lista nema pristup po mestu i ne može unazad. Niz ume oboje, pa se vrednosti prvo prepišu:

```rust
struct Node {
    value: i32,
    next: Option<Box<Node>>,
}

fn is_palindrome(mut list: Option<&Node>) -> bool {
    let mut values = Vec::new();
    while let Some(node) = list {
        values.push(node.value);
        list = node.next.as_deref();
    }
    // U nizu je poređenje sa oba kraja jedan red.
    values.iter().eq(values.iter().rev())
}

let tail = Node { value: 1, next: None };
let middle = Node { value: 2, next: Some(Box::new(tail)) };
let head = Node { value: 1, next: Some(Box::new(middle)) };
assert!(is_palindrome(Some(&head)));
assert!(!is_palindrome(head.next.as_deref()));
```

Tako radi po jedno rešenje u tri zadatka sa listama:

- [Remove Linked List Elements](problem:0203#sakupi): zadrže se vrednosti koje ostaju, pa se napravi nova lista;
- [Reverse Linked List](problem:0206#niz): vrednosti u niz, pa se u iste čvorove upišu obrnutim redom;
- [Palindrome Linked List](problem:0234#niz): poređenje sa oba kraja.

Kod takvih rešenja memoriju ne troši samo niz. Ako se na kraju pravi nova lista, i svaki njen čvor se zauzima posebno, a to je obično skuplje od samog niza.

## Složenost

Vreme ostaje O(n): jedan prolaz da se popuni, najviše još jedan da se vrati. Memorija je O(n), ili O(k) kad se čuva samo deo.

U praksi cena zavisi od veličine. Za kratak niz glavni trošak je samo traženje memorije, a ne kopiranje. Za veoma dugačak se plaća i to što sistem nove stranice memorije daje tek pri prvom upisu. Kopiranje celih delova, sa `copy_from_slice`, brže je od upisa element po element, jer ide kao jedan blok.

## Kada ga ne koristiti

- Kad zadatak ili okruženje traži O(1) dodatne memorije.
- Kad se isto radi u petlji mnogo puta. Tada niz zauzmi jednom, pre petlje, i svaki put ga samo isprazni sa `clear`, koji zadržava kapacitet.
- Kad redosled ne mora da se menja, nego samo da se čita drugačije. Za to su dovoljni `rev`, `chain` ili računanje mesta.

```rust
let numbers = [1, 2, 3, 4, 5];
let (front, back) = numbers.split_at(3);
// Ukrug od četvrtog, bez ijednog kopiranja.
let seen: Vec<i32> = back.iter().chain(front).copied().collect();
assert_eq!(seen, [4, 5, 1, 2, 3]);
```

## Zamke

- **Zaboravljeno prepisivanje nazad.** Rezultat ostane u pomoćnom nizu, a ulaz nepromenjen. Kad funkcija menja `&mut`, to je lako prevideti.
- **Različite dužine.** `copy_from_slice` prekida program ako isečci nisu iste dužine. Kad rezultat sme da bude kraći, koristi `clear` i `extend_from_slice`.
- **Obrnuto preslikavanje.** `result[(i + k) % n] = x[i]` pomera udesno, a `result[i] = x[(i + k) % n]` ulevo. Oba popune sva mesta, pa greška ne prekida program, nego samo daje pogrešan redosled.
- **Kopija umesto pogleda.** Ako pomoćni niz samo treba da se pročita jednom, od početka do kraja, verovatno nije ni potreban: dovoljan je iterator.
