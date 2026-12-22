---
title: Prefix maxima
serbian: Prefiksni maksimumi
summary: Za svako mesto se unapred izračuna najveća vrednost od početka do njega, pa se kasnije samo pročita.
related: scan, dinamicko-programiranje, niz, monotoni-stek, dva-pokazivaca, gruba-sila, prefiksni-zbirovi, monotoni-red, klizni-prozor
---
## Ideja

Često je za svako mesto potrebno znati najveći broj levo od njega. Ako se svaki put traži iz početka, to je O(n²). A susedna mesta imaju skoro isti odgovor: najveći do mesta i je veći od najvećeg do mesta i − 1 i samog broja na mestu i.

```niz
niz           | 2 5 1 4 7 3
najveći dovde | {2} {5} 5 5 {7} 7
```

Zato je dovoljan jedan prolaz, sa jednim poređenjem po mestu. Posle njega se svaki odgovor samo čita.

```rust
fn prefix_max(numbers: &[i32]) -> Vec<i32> {
    let mut top = i32::MIN;
    let mut result = Vec::with_capacity(numbers.len());
    for &x in numbers {
        top = top.max(x);
        result.push(top);
    }
    result
}

assert_eq!(prefix_max(&[2, 5, 1, 4, 7, 3]), [2, 5, 5, 5, 7, 7]);
assert_eq!(prefix_max(&[]), []);
```

Kraći zapis istog koristi [scan](pojam:scan).

## Osobine

- Niz maksimuma **nikad ne opada**. Svaki sledeći je isti ili veći.
- Vrednost se menja samo na mestima gde je broj veći od svih pre sebe. Takvo mesto se zove rekord.
- Poslednji element je najveći u celom nizu.

Pošto ne opada, kroz njega sme da se traži i [binarnom pretragom](pojam:binarna-pretraga), na primer: gde se prvi put pojavljuje broj veći od 4?

## Sufiksni maksimumi

Isto to od kraja ka početku daje najveći broj desno od svakog mesta. Dva niza zajedno odgovaraju na pitanja u kojima su važne obe strane.

```niz
niz             | 0 3 1 0 2 4 1
najveći levo    | 0 3 3 3 3 4 4
najveći desno   | 4 4 4 4 4 4 1
niža ivica      | 0 {3} {3} {3} {3} {4} {1}
```

U zadatku [Trapping Rain Water](problem:0042#maksimumi) voda iznad stuba stoji do niže od dve ivice. Kad su obe poznate unapred, ostaje samo oduzimanje:

```rust
fn trapped(height: &[i32]) -> i32 {
    let n = height.len();
    let (mut left, mut right) = (height.to_vec(), height.to_vec());
    for i in 1..n {
        left[i] = left[i].max(left[i - 1]);
        // Isti prolaz popunjava i desne, brojeći od kraja.
        right[n - 1 - i] = right[n - 1 - i].max(right[n - i]);
    }
    (0..n).map(|i| left[i].min(right[i]) - height[i]).sum()
}

assert_eq!(trapped(&[0, 3, 1, 0, 2, 4, 1]), 6);
```

## Da li je niz uopšte potreban

Niz služi da bi se odgovor znao i **kasnije**. Ako se maksimum koristi u istom prolazu u kom nastaje, dovoljan je jedan broj. Najveća razlika između kasnijeg i ranijeg broja, na primer kupovna i prodajna cena, traži samo najmanji do sada:

```rust
fn best_profit(prices: &[i32]) -> i32 {
    let (mut lowest, mut best) = (i32::MAX, 0);
    for &price in prices {
        lowest = lowest.min(price);
        best = best.max(price - lowest);
    }
    best
}

assert_eq!(best_profit(&[7, 1, 5, 3, 6, 4]), 5);
assert_eq!(best_profit(&[7, 6, 4]), 0);
```

Pre nego što napraviš niz, proveri da li drugi prolaz može da ide istim smerom, ili da li se može krenuti od mesta za koje je odgovor poznat. U zadatku sa vodom poslednja [dva rešenja](problem:0042#ka_najvisem) baš tako izbegnu oba niza.

## Nije samo za maksimum

Isti postupak radi za svaku operaciju kod koje se rezultat za duži deo dobija iz rezultata za kraći: zbir, najmanji, najveći zajednički delilac, poslednje mesto na kom je nešto viđeno.

Između zbira i maksimuma postoji važna razlika. Zbir dela od a do b se dobija oduzimanjem dva prefiksna zbira. Maksimum se ne može „oduzeti“: iz najvećeg do mesta b i najvećeg do mesta a ne sledi koji je najveći između njih. Prefiksni maksimumi zato odgovaraju samo na pitanja koja počinju od ivice niza.

## Ivica ne mora da bude početak niza

Kad su sva pitanja iste dužine k, ivice se mogu postaviti na svakih k mesta. Deo dužine k tada pređe najviše jednu od njih. Levo od ivice odgovara sufiksni maksimum jednog bloka, desno prefiksni maksimum sledećeg, i ostaje da se uzme veći:

```niz
niz, blokovi po 3      | 1 3 -1 (-3) (5) (3) 6 7
najveći do kraja bloka | 3 3 -1 {5} 5 3 7 7
najveći od početka     | 1 3 3 -3 5 {5} 6 7
```

```niz
prozor preko ivice     | 1 (3) (-1) (-3) 5 3 6 7
najveći do kraja bloka | 3 {3} -1 5 5 3 7 7
najveći od početka     | 1 3 3 {-3} 5 5 6 7
```

Tako zadatak [Sliding Window Maximum](problem:0239#blokovi) stiže do O(n) bez ikakvog reda ili gomile.

## Složenost

Priprema je O(n) vremena i O(n) memorije. Svako pitanje posle toga je O(1).

## Na šta paziti

- **Da li je sam element uključen.** Ponekad treba najveći **strogo** levo. Tada se prvo pročita maksimum, pa se tek onda dopuni.
- **Početna vrednost.** Ako ima negativnih brojeva, početak od nule daje pogrešan rezultat. Bezbedno je `i32::MIN`, ili prvi element.
- **Izmene niza.** Kad se promeni jedan broj, svi maksimumi posle njega mogu da budu pogrešni.
