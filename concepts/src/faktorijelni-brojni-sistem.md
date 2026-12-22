---
title: Factorial number system
serbian: Faktorijelni brojni sistem
summary: Zapis broja u kom mesta vrede 1!, 2!, 3!... Cifre tog zapisa direktno opisuju redosled elemenata.
related: faktorijel, permutacije, leksikografski-poredak, vec-remove, cifra-po-cifra, matematika
---
## Šta je

U običnom zapisu mesta vrede 1, 10, 100, 1000. U faktorijelnom vrede 0!, 1!, 2!, 3!, 4!... dakle 1, 1, 2, 6, 24. Broj 11 je tako:

```niz
vrednost mesta | 3!=6 2!=2 1!=1 0!=1
cifra          | [1] [2] [1] ~0
```

11 = 1 · 6 + 2 · 2 + 1 · 1 + 0 · 1.

Cifra na mestu i! sme da bude od 0 do i, a ne do 9. Na mestu 1! su dozvoljene 0 i 1, na mestu 2! su 0, 1 i 2. Poslednja cifra je uvek nula, i piše se samo zato što odgovara poslednjem mestu u redosledu.

## Zašto je zapis jedinstven

Ako je cifra na mestu i! najviše i, najveći broj sa mestima do (n − 1)! je

1 · 1! + 2 · 2! + ... + (n − 1) · (n − 1)! = n! − 1.

Dakle, kad su sva niža mesta puna, sledeći broj je tačno jedinica na višem mestu. Isto kao što iza 999 dolazi 1000. Zato svaki broj od 0 do n! − 1 ima tačno jedan zapis sa n cifara.

```rust
fn factorial(n: u64) -> u64 {
    (1..=n).product()
}

for n in 1..=15 {
    let largest: u64 = (1..n).map(|i| i * factorial(i)).sum();
    assert_eq!(largest, factorial(n) - 1);
}
```

## Kako se dobije

Kao i kod običnih cifara, deljenjem. Samo se ne deli stalno istim brojem, nego redom sa 1, 2, 3... Ostaci su cifre, od poslednje ka prvoj:

```rust
/// Cifre broja value, n njih, najvažnija prva.
fn digits(mut value: usize, n: usize) -> Vec<usize> {
    let mut out: Vec<usize> = (1..=n)
        .map(|base| {
            let digit = value % base;
            value /= base;
            digit
        })
        .collect();
    out.reverse();
    out
}

assert_eq!(digits(11, 4), [1, 2, 1, 0]);
assert_eq!(digits(0, 4), [0, 0, 0, 0]);
assert_eq!(digits(23, 4), [3, 2, 1, 0]); // najveći sa četiri mesta
```

Faktorijeli se pri tome nigde ne računaju. Može i s druge strane: deli se sa (n − 1)!, pa sa (n − 2)!, i količnici su cifre od prve ka poslednjoj.

## Veza sa redosledima

Redosleda n elemenata ima n!, a toliko ima i brojeva od 0 do n! − 1. Faktorijelni zapis ih spaja: **cifra na nekom mestu kaže koliko manjih elemenata stoji desno od njega**.

```niz
redosled        | 2 4 3 1
manjih desno    | [1] [2] [1] ~0
```

Iza dvojke je jedan manji (1), iza četvorke dva (3 i 1), iza trojke jedan. Zapis 1, 2, 1, 0 je broj 11, pa ispred redosleda 2431 ima tačno 11 drugih, i on je dvanaesti.

Ovo radi zato što su redosledi sa istom prvom cifrom jedan do drugog, i što ih u svakoj takvoj grupi ima (n − 1)!. Cifra na prvom mestu broji cele grupe koje su preskočene.

## Od broja do redosleda

Cifra kaže koju po veličini od **preostalih** stvari treba uzeti:

```rust
/// Redosled sa rednim brojem index, brojano od nule.
fn unrank(mut index: usize, n: usize) -> Vec<usize> {
    let mut rest: Vec<usize> = (1..=n).collect();
    let mut block: usize = (1..=n).product();
    (1..=n)
        .rev()
        .map(|count| {
            block /= count;
            let at = index / block;
            index %= block;
            rest.remove(at)
        })
        .collect()
}

assert_eq!(unrank(11, 4), [2, 4, 3, 1]);
assert_eq!(unrank(0, 4), [1, 2, 3, 4]);
assert_eq!(unrank(23, 4), [4, 3, 2, 1]);
```

To je zadatak [Permutation Sequence](problem:0060#blokovi). Tamo su prikazana još dva načina: sastavljanje [od kraja](problem:0060#zdesna), bez spiska preostalih, i [spisak u jednom broju](problem:0060#jedan_broj), sa kojim je ceo posao O(n).

## Od redosleda do broja

Obrnuto je još kraće. Prebroj manje desno i pomnoži sa vrednošću mesta:

```rust
fn rank(order: &[usize]) -> usize {
    let n = order.len();
    (0..n)
        .map(|i| {
            let right = order[i + 1..].iter();
            let smaller = right.filter(|&&x| x < order[i]).count();
            smaller * (1..n - i).product::<usize>()
        })
        .sum()
}

assert_eq!(rank(&[2, 4, 3, 1]), 11);
assert_eq!(rank(&[1, 2, 3, 4]), 0);
assert_eq!(rank(&[4, 3, 2, 1]), 23);
```

## Čemu služi

- **Tačno jedan traženi redosled**, bez pravljenja onih pre njega.
- **Nasumičan redosled iz jednog broja.** Izabere se broj od 0 do n! − 1, i svaki redosled je jednako verovatan.
- **Redosled kao mesto u tabeli.** Stanja slagalice se numerišu bez rupa, pa umesto heš mape služi običan niz.
- **Podela posla.** Ako treba proći kroz sve redoslede na četiri računara, svaki dobije svoju četvrtinu brojeva i krene pravo od svog početka.

## Kada ne pomaže

- **Trebaju svi redosledi.** Tada je jeftiniji prelaz sa jednog na sledeći, kao u zadatku [Permutations](problem:0046#sledeci). Računanje svakog iz početka bi bilo n puta skuplje.
- **Ima jednakih elemenata.** Grupe tada nisu jednako velike, pa deljenje ne važi. Za svaku cifru treba posebno izračunati koliko redosleda počinje njome.

## Zamke

- **Brojanje od jedan.** Zadaci često prvi redosled zovu prvim, a zapis kreće od nule. Prvi korak je oduzimanje jedinice.
- **Prekoračenje.** 13! ne staje u `i32`, a 21! ni u `u64`. Za duže nizove redni broj mora da se čuva kao sam spisak faktorijelnih cifara.
