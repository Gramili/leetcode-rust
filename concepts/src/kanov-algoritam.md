---
title: Kahn's algorithm
serbian: Kanov algoritam
summary: Za svaku stavku se broji koliko ih još čeka. Na red ide ko padne na nulu, i time smanjuje broj onima iza sebe.
related: topolosko-sortiranje, dfs-sa-tri-boje, ponavljanje-prolaza, graf, red, vecdeque, pretraga-u-sirinu, skidanje-listova
---
## Ideja

Kanov algoritam (Arthur Kahn, 1962) pravi [topološki redosled](pojam:topolosko-sortiranje) od početka ka kraju. Prva sme da bude svaka stavka koja nikoga ne čeka. Kad se ona obradi, nekima iza nje je to bio poslednji uslov, pa sad i one smeju.

Ključna ušteda je u tome šta se pamti. Nije potrebno znati **koga** stavka čeka, nego samo **koliko** ih još čeka.

Za strelice 0 → 1, 0 → 2, 1 → 3, 2 → 3:

```niz
čekaju na početku   | {0}:0 1:1 1:2 2:3
obrađena 0          | ~0:0 {0}:1 {0}:2 2:3
obrađena 1          | ~0:0 ~0:1 0:2 (1):3
obrađena 2          | ~0:0 ~0:1 ~0:2 {0}:3
```

Gore je broj onih koje stavka još čeka, a ispod njena oznaka. Stavka 3 posle prve strelice padne na jedan, i još ne sme na red.

## Kod

```rust
/// `pairs` su (kasnija, ranija). Vraća redosled, ili None ako postoji krug.
fn order(n: usize, pairs: &[(usize, usize)]) -> Option<Vec<usize>> {
    let mut unlocks = vec![Vec::new(); n];
    let mut waiting = vec![0; n];
    for &(after, before) in pairs {
        unlocks[before].push(after);
        waiting[after] += 1;
    }
    let mut order: Vec<usize> = (0..n).filter(|&v| waiting[v] == 0).collect();
    let mut head = 0;
    while head < order.len() {
        let done = order[head];
        head += 1;
        for &v in &unlocks[done] {
            waiting[v] -= 1;
            if waiting[v] == 0 {
                order.push(v);
            }
        }
    }
    (order.len() == n).then_some(order)
}

assert_eq!(order(4, &[(1, 0), (2, 0), (3, 1), (3, 2)]), Some(vec![0, 1, 2, 3]));
assert_eq!(order(3, &[(1, 0), (2, 1), (1, 2)]), None); // 1 i 2 čekaju jedno drugo
assert_eq!(order(2, &[]), Some(vec![0, 1]));
```

Posebnog reda nema. Stavka iz reda izlazi istim redom kojim je ušla, i odmah bi se prepisala u rezultat, pa je rezultat ujedno i [red](pojam:red): levo od `head` su obrađene, a desno one koje čekaju obradu.

## Zašto je tačno

**Redosled je ispravan.** Uzmi strelicu b → a. Zbog nje je broj uz a uvećan, a smanji se tek kad se b obradi. Stavka a uđe u redosled tek na nuli, dakle posle toga. A b je obrađena tek pošto je i sama bila u redosledu, pa stoji levo.

**Ko ostane, ostao je zbog kruga.** Stavka koja nikad ne padne na nulu čeka bar jednu koja takođe nije obrađena. Ta opet čeka neku takvu, i tako dalje. Stavki je konačno mnogo, pa se neka mora ponoviti, i to je krug.

## Preostale stavke nisu krug

Ovo je najčešća pogrešna upotreba. Ostanu članovi kruga, ali i **sve stavke koje na krug samo čekaju**. U [zadatku 207](problem:0207#skidanje) ostanu 3, 4, 5 i 6, a krug čine samo 4, 5 i 6. Poruka „krug: 3, 4, 5, 6“ korisnika šalje da popravlja pogrešnu stvar.

Krug se iz preostalih dobije lako: kreni od bilo koje i idi ka nekoj preostaloj koju ona čeka, dok se neka ne ponovi. Ili odmah upotrebi [DFS sa tri boje](pojam:dfs-sa-tri-boje).

## Šta može uporedo

Umesto jedne po jedne, obrađuj celu grupu: sve što je u redu na početku kruga. Članovi iste grupe ne čekaju jedni druge, pa mogu istovremeno. Broj grupa je dužina najdužeg lanca, i manje od toga ne može. To je isto ono što radi [obilazak po nivoima](pojam:obilazak-po-nivoima) kod stabla.

Ako trajanje koraka nije jednako, grupe nisu najbrži raspored: brz korak iz druge grupe čeka najsporiji iz prve bez razloga. Tada se svaka stavka pokreće čim joj broj padne na nulu.

## Složenost

Svaka stavka jednom uđe u red, a svaka strelica jednom smanji jedan broj. Vreme je O(n + e), a memorija O(n + e) zbog spiska suseda. Rekurzije nema, pa dužina lanca nije važna.

## Zamke

- **U red pri svakom smanjenju.** Stavka ide u red samo kad broj padne tačno na nulu. Inače uđe pre nego što je spremna, i to više puta.
- **Isti uslov dvaput u ulazu** ne smeta, ako se dvaput broji i dvaput stoji u spisku suseda. Ako se spisak suseda čuva kao skup, a brojevi ne, stavka nikad ne padne na nulu i prijavi se krug kog nema.
- **Nepotpun rezultat.** Ako se ne proveri dužina, deo redosleda izgleda kao sasvim uredan odgovor.

## Drugačiji izbor sledeće stavke

Kad ih je slobodno više, svejedno je koja ide prva. Red uzima najstariju, stek najnoviju, a [BinaryHeap](pojam:binaryheap) najmanju, pa se dobije leksikografski najmanji redosled, uz O(log n) po stavci. Za samo pitanje „ima li kruga“ dovoljno je brojati obrađene, kao u [zadatku 207](problem:0207#skidanje). Ceo redosled, korak po korak, je u [zadatku 210](problem:0210#kan).
