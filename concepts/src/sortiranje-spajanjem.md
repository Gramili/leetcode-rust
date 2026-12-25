---
title: Merge sort
serbian: Sortiranje spajanjem
summary: Podeli podatke na delove od po jednog elementa, pa spajaj uređene delove u sve duže, dok ne ostane jedan.
related: sortiranje, spajanje-sortiranih-nizova, podeli-pa-vladaj, sortiranje-umetanjem, povezana-lista, rekurzija, binarni-zapis, inverzije
---
## Ideja

Dve uređene gomile karata se lako spoje u jednu: uvek se uzme manja od dve gornje. To je [spajanje sortiranih nizova](pojam:spajanje-sortiranih-nizova), i košta onoliko koraka koliko ima karata. Sortiranje spajanjem koristi samo to:

1. Gomila od jedne karte je uređena.
2. Dve uređene gomile se spoje u jednu, duplo veću.
3. Ponavlja se dok ne ostane jedna gomila.

```niz
delovi od 1 | (6) (2) [9] [1] (7) (3)
delovi od 2 | (2) (6) [1] [9] (3) (7)
delovi od 4 | (1) (2) (6) (9) [3] [7]
jedan deo | {1} {2} {3} {6} {7} {9}
```

## Zašto O(n log n)

Na svakom nivou spajanja svaki element prođe kroz tačno jedno spajanje, pa nivo košta n koraka. Delovi se svaki put dupliraju, pa nivoa ima log₂ n. Za 50.000 elemenata to je 16 nivoa, oko 800.000 koraka, umesto stotina miliona koliko bi tražilo [sortiranje umetanjem](pojam:sortiranje-umetanjem).

Cena je ista za svaki ulaz: i uređen i obrnut prolaze kroz sve nivoe. Zato nema loših slučajeva, za razliku od brzog sortiranja (quicksort), koje na lošem ulazu postaje O(n²).

Spajanje uzima levi element kad su jednaki, pa je sortiranje **stabilno**.

## Odozgo: rekurzija

Prirodan zapis je [podeli pa vladaj](pojam:podeli-pa-vladaj): uredi levu polovinu, uredi desnu, spoji ih.

```rust
fn merge(a: &[i32], b: &[i32]) -> Vec<i32> {
    let (mut i, mut j) = (0, 0);
    let mut out = Vec::with_capacity(a.len() + b.len());
    while i < a.len() && j < b.len() {
        // Kod jednakih ide levi: tako ostaje stabilno.
        if a[i] <= b[j] {
            out.push(a[i]);
            i += 1;
        } else {
            out.push(b[j]);
            j += 1;
        }
    }
    out.extend_from_slice(&a[i..]);
    out.extend_from_slice(&b[j..]);
    out
}

fn merge_sort(v: &[i32]) -> Vec<i32> {
    if v.len() <= 1 {
        return v.to_vec();
    }
    let (left, right) = v.split_at(v.len() / 2);
    merge(&merge_sort(left), &merge_sort(right))
}

assert_eq!(merge_sort(&[6, 2, 9, 1, 7, 3]), [1, 2, 3, 6, 7, 9]);
```

[Rekurzija](pojam:rekurzija) drži log n otvorenih poziva. To je malo, ali nije O(1).

## Odozdo: petlja

Isti posao bez rekurzije: prvo se spoje susedni delovi dužine 1, pa 2, pa 4, dok širina ne obuhvati sve.

```rust
fn merge_sort_bottom_up(v: &mut Vec<i32>) {
    let n = v.len();
    let mut width = 1;
    while width < n {
        let mut out = Vec::with_capacity(n);
        for start in (0..n).step_by(2 * width) {
            let mid = (start + width).min(n);
            let end = (start + 2 * width).min(n);
            // Dva susedna uređena dela u jedan.
            let (mut i, mut j) = (start, mid);
            while i < mid && j < end {
                if v[i] <= v[j] {
                    out.push(v[i]);
                    i += 1;
                } else {
                    out.push(v[j]);
                    j += 1;
                }
            }
            out.extend_from_slice(&v[i..mid]);
            out.extend_from_slice(&v[j..end]);
        }
        *v = out;
        width *= 2;
    }
}

let mut v = vec![6, 2, 9, 1, 7, 3, 5];
merge_sort_bottom_up(&mut v);
assert_eq!(v, [1, 2, 3, 5, 6, 7, 9]);
```

Kod niza spajanje ipak traži pomoćni niz od n mesta. Kod povezane liste ne traži: čvorovi se samo prevezuju.

## Povezana lista

Za [povezanu listu](pojam:povezana-lista) je ovo prirodno sortiranje. Spajanje dve liste ne pomera podatke i ne zauzima memoriju, a do sredine liste ne treba skakati, jer se oba dela čitaju samo unapred. Zato zadatak [Sort List](problem:0148#zadatak) traži O(n log n) vremena i, kao dodatak, O(1) memorije.

Tri oblika, sva viđena u tom zadatku:

- **Odozgo, sa brojem čvorova.** Funkcija `sort(rest, count)` skine prvih `count` čvorova kao dve polovine i spoji ih. Seći listu ne treba, jer se troši redom sa početka. Memorija O(log n) za pozive. Scena [Odozgo](problem:0148#odozgo).
- **Odozdo, prolaz po prolaz.** Iseku se parovi delova širine 1, 2, 4... i spoje na kraj nove liste. O(1) memorije, ali svaki prolaz ide kroz celu listu, pa memorija procesora pomaže manje. Scena [Odozdo](problem:0148#odozdo).
- **Binarni brojač.** Čvorovi ulaze jedan po jedan, a na mestu i stoji uređena lista od 2ⁱ čvorova. Dve iste dužine se spajaju kao prenos pri sabiranju jedinice u [binarnom zapisu](pojam:binarni-zapis). Mesta ima 64 za bilo koje n, pa je memorija O(1), a spaja se dok su čvorovi još u kešu. Scena [Binarni brojač](problem:0148#brojac).

## Šta usput može da se izbroji

Kad desni element ode u spoj pre preostalih levih, manji je od svih njih. Zato spajanje uz sortiranje može da prebroji i [inverzije](pojam:inverzije), parove koji stoje pogrešnim redom, bez pregledanja svakog para. Zadatak [Count of Smaller Numbers After Self](problem:0315#spajanje) na isti način dobija broj za svako mesto posebno. Kad se broje parovi čija je razlika u zadatom opsegu, kao u zadatku [Count of Range Sum](problem:0327#spajanje), brojanje dobija svoj prolaz, neposredno pre spajanja.

## Kada ne pomaže

- **Mali ulaz.** Za desetak elemenata priprema i rekurzija koštaju više od samog posla. Zato se kratki delovi u praksi sortiraju umetanjem.
- **Niz u memoriji.** Za niz brojeva je gotov `sort_unstable` brži i ne traži pomoćni niz. U zadatku 148 je prepisivanje vrednosti u niz, sortiranje i upis nazad bilo i nekoliko puta brže od svakog spajanja čvorova.
- **Podaci koji ne staju u memoriju.** Tada se sortiraju delovi koji staju, pa se delovi spajaju sa diska. To je spajanje više izvora, kao u zadatku [Merge k Sorted Lists](problem:0023#poredjenje).

## Zamke

- **Polovina od dva.** Kod deljenja na `n / 2` i `n - n / 2` deo od dva mora da se podeli na 1 i 1. Ako se ide do dužine 0, rekurzija se ne završava.
- **Ostatak posle spajanja.** Kad se jedan deo isprazni, ostatak drugog se doda ceo. Zaboraviti ga znači izgubiti elemente.
- **`<` umesto `<=`.** Sortiranje i dalje radi, ali više nije stabilno.
