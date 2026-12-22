---
title: Manacher's algorithm
serbian: Manacherov algoritam
summary: Nalazi najduži palindrom oko svake sredine u linearnom vremenu, jer desnu stranu čita iz ogledala.
related: sirenje-iz-centra, palindrom, tekst, dinamicko-programiranje
---
## Čemu služi

Za svako mesto u tekstu nalazi koliko daleko seže najduži palindrom sa sredinom na tom mestu. Iz toga se odmah dobija najduži palindrom, ali i broj svih palindroma, ili odgovor na pitanje da li je neki određeni deo palindrom.

Isto radi i [širenje iz centra](pojam:sirenje-iz-centra), ali u najgorem slučaju u O(n²). Manacherov algoritam je uvek **O(n)**.

## Ideja: ogledalo

Palindrom je simetričan, pa je sve što se nalazi desno od sredine već viđeno levo. Recimo da je nađen palindrom `abacaba`, sa sredinom na `c`:

```niz
levo je poznato | a (b) a [c] a ~b ~a
desno je slika | a (b) a [c] a (b) a
```

Oko levog `b` postoji palindrom `aba`. Desno `b` je njegova slika, pa i oko njega postoji `aba`. Nijedno slovo nije moralo ponovo da se poredi.

Zato se stalno pamti palindrom koji seže **najdalje udesno**: njegova sredina `center` i desni kraj `right`. Za novo mesto `i` unutar njega slika je na `2 * center - i`.

## Razdvajači

Parni palindromi nemaju slovo u sredini. Da se ne bi vodila dva slučaja, između slova i na krajeve se umeće znak koji nije slovo:

```niz
abba | # a # b [#] b # a #
poluprečnik | 0 1 0 1 [4] 1 0 1 0
```

Sada je svaka sredina obično mesto. Poluprečnik u proširenom tekstu jednak je **dužini** palindroma u polaznom: oko srednjeg razdvajača je 4, a `abba` ima četiri slova.

## Koliko sme da se prepiše

Neka slika ima poluprečnik p, a do desnog kraja ogledala ima d mesta:

| Slučaj | Šta se zna | Da li se širi dalje |
|---|---|---|
| p < d | palindrom je ceo unutar ogledala, odgovor je p | ne |
| p > d | slika izlazi iz ogledala, odgovor je d | ne |
| p = d | bar d, a iza kraja niko još nije gledao | da |

U kodu se ta tri slučaja ne moraju razdvajati. Krene se od `min(p, d)` i pokuša širenje. U prva dva ono stane odmah.

## Kod

```rust
/// Za svako mesto u proširenom tekstu vraća poluprečnik palindroma.
fn radii(s: &str) -> Vec<usize> {
    let mut t = vec![b'#'];
    for byte in s.bytes() {
        t.extend([byte, b'#']);
    }
    let mut radius = vec![0; t.len()];
    let (mut center, mut right) = (0, 0);
    for i in 0..t.len() {
        let mut r = if i < right {
            radius[2 * center - i].min(right - i)
        } else {
            0
        };
        while r < i && i + r + 1 < t.len() && t[i - r - 1] == t[i + r + 1] {
            r += 1;
        }
        radius[i] = r;
        if i + r > right {
            (center, right) = (i, i + r);
        }
    }
    radius
}

assert_eq!(radii("abba"), [0, 1, 0, 1, 4, 1, 0, 1, 0]);
assert_eq!(radii("babad").iter().max(), Some(&3));

// Svaki poluprečnik r krije r / 2, zaokruženo naviše, palindroma.
let count: usize = radii("aaa").iter().map(|r| r.div_ceil(2)).sum();
assert_eq!(count, 6); // a, a, a, aa, aa, aaa
```

## Zašto je linearno

Petlja `while` je unutar petlje `for`, ali posao treba brojati ukupno, a ne po krugu:

- svako **uspešno** poređenje pomera desni kraj za jedno mesto, a on se nikad ne vraća, pa ih je najviše koliko i mesta;
- **neuspešno** je najviše jedno po sredini, jer se posle njega staje.

Isto obrazloženje važi i za [klizni prozor](pojam:klizni-prozor): kraj koji ide samo napred ne može da napravi više od n koraka.

## Kada se isplati

Korist zavisi od teksta. Kad su palindromi kratki, obično širenje i samo stane posle jednog ili dva poređenja, pa pomoćni nizovi koštaju više nego što uštede. U merenju uz [zadatak 5](problem:0005#poredjenje) širenje je na nasumičnom tekstu brže, a Manacher je mnogo brži kad su sva slova ista.

Biraj ga kad je tekst dugačak, kad ne znaš šta će stići na ulaz, ili kad ti trebaju poluprečnici za sva mesta.

## Na šta paziti

- **Zaboravljen `min`.** Ako se poluprečnik slike samo prepiše, dobije se palindrom koji izlazi iz poznatog dela i možda nije tačan.
- **Vraćanje u polazni tekst.** Početak je `(i - r) / 2`, a dužina `r`. Mesta u proširenom tekstu su dvostruko veća.
- **Uslov je jednakost.** Algoritam koristi to što je slika jednakih slova opet jednaka. Za neprecizno poklapanje, recimo sa jednom dozvoljenom greškom, ne važi.

Korak po korak: [rešenje u zadatku 5](problem:0005#manacher). Isti poluprečnici odgovaraju i na drugačije pitanje, koji palindromi počinju prvim slovom: [zadatak 214](problem:0214#manacher).
