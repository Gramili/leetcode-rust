---
title: Swapping to the block edge
serbian: Zamena sa ivicom bloka
summary: Uređen niz u kom se vrednosti menjaju samo za jedan ostaje uređen uz jednu zamenu i jednu pomerenu granicu, bez pomeranja ostalih.
related: holandska-zastava, prebrojavanje, swap-remove, grupisanje-uzastopnih, dvostruko-povezana-lista, btreeset, hashmap
---
## Čemu služi

Uređen niz je zgodan: najveći je na jednom kraju, najmanji na drugom, prvih k su prvih k mesta. Skup je kad se vrednost promeni, jer element treba premestiti, a to pomera sve između starog i novog mesta.

Kad se vrednost menja **samo za jedan**, naviše ili naniže, pomeranja nema. Dovoljna je jedna zamena. Takvi su brojači: broj poseta, broj otvorenih zahteva, broj suseda čvora u grafu.

## Kako radi

Jednake vrednosti u uređenom nizu stoje jedna do druge i čine **blok**. Za svaki blok se zna gde počinje i gde se završava. Niz je ovde od najveće vrednosti ka najmanjoj.

```niz
pre, d raste | a:3 b:2 c:2 (d):2 e:2 f:1
zamena sa prvim u bloku | a:3 [d]:2 c:2 b:2 e:2 f:1
granica za jedan udesno | a:3 {d}:3 c:2 b:2 e:2 f:1
```

1. Element se zameni sa **prvim u svom bloku**. Oba imaju istu vrednost, pa niz vrednosti izgleda isto kao pre.
2. Početak bloka se pomeri za jedno mesto udesno. Element je sada izvan njega.
3. Ako levi blok ima baš traženu vrednost, produži se preko tog mesta. Ako nema, tu nastaje nov blok od jednog elementa.

Za smanjenje je sve isto, samo sa **poslednjim** u bloku i desnom granicom.

## Zašto je tačno

Neka je vrednost bila c. Levo od bloka su vrednosti veće od c. To su celi brojevi, dakle bar c + 1. Element na početku bloka sme zato da postane c + 1, a da niz ostane uređen.

Isto objašnjava zašto se ciljni blok ne traži. Između c i c + 1 nema drugog celog broja, pa blok c + 1, ako postoji, stoji odmah levo. Ako tamo stoji veća vrednost, bloka c + 1 nema nigde.

## Kod

Najkraći oblik je kad su elementi brojevi od 0 do n − 1, a vrednosti samo rastu. Dovoljno je da se za svaku vrednost zna gde njen blok počinje:

```rust
struct Ranking {
    order: Vec<usize>,  // elementi, od najveće vrednosti
    place: Vec<usize>,  // element -> mesto u order
    count: Vec<usize>,  // element -> vrednost
    start: Vec<usize>,  // vrednost -> početak njenog bloka
}

impl Ranking {
    fn new(n: usize) -> Self {
        let order: Vec<usize> = (0..n).collect();
        // Svi imaju vrednost 0, a njihov blok počinje od mesta 0.
        Ranking { place: order.clone(), order, count: vec![0; n], start: vec![0] }
    }

    fn increment(&mut self, item: usize) {
        let (value, from) = (self.count[item], self.place[item]);
        let to = self.start[value];
        let other = self.order[to];
        self.order.swap(from, to);
        self.place[other] = from; // i drugi menja mesto
        self.place[item] = to;
        self.start[value] += 1;
        self.count[item] += 1;
        // Prvi put dostignuta vrednost: njen blok počinje baš ovde.
        if self.start.len() == value + 1 {
            self.start.push(to);
        }
    }
}

let mut ranking = Ranking::new(4);
for item in [2, 3, 2, 1, 2, 3] {
    ranking.increment(item);
    // Posle svakog koraka niz je uređen, a mesta se slažu.
    assert!(ranking.order.is_sorted_by_key(|&i| std::cmp::Reverse(ranking.count[i])));
    assert!((0..4).all(|i| ranking.order[ranking.place[i]] == i));
}
assert_eq!(ranking.order, [2, 3, 1, 0]);
assert_eq!(ranking.count, [0, 1, 3, 2]);
```

Kad vrednosti i padaju, a elementi nastaju i nestaju, blok pamti i početak i kraj, a element zna svoj blok. Tako radi rešenje [Niz sa blokovima](problem:0432#blokovi), u kom su elementi tekstovi, pa do njih vodi [heš mapa](pojam:hashmap).

## Složenost

O(1) po promeni: jedna zamena i nekoliko upisanih brojeva. Najveći, najmanji i k-ti se čitaju u O(1), a prvih k u O(k). Memorija je O(n).

## Kada ne pomaže

- **Vrednost skače.** Povećanje za 100 može da preskoči mnogo blokova. Jedan skok preko svakog bloka je jedna zamena, pa cena raste sa brojem preskočenih blokova. Tada je bolji [BTreeSet](pojam:btreeset) parova (vrednost, element).
- **Vrednosti nisu celi brojevi.** Dokaz počiva na tome da između dve susedne vrednosti nema treće.
- **Redosled među jednakima je važan**, na primer ko je prvi stigao do tog broja. Zamena ga kvari. Tada su bolje grupe u [dvostruko povezanoj listi](pojam:dvostruko-povezana-lista).
- **Retko se pita.** Ako se najveći traži jednom u hiljadu promena, jedan prolaz kroz sve brojače je prostiji, a ume da bude i brži.

## Zamke

- **Zaboravljeno mesto drugog elementa.** Zamena premešta dvojicu, a u pozivu se pominje samo jedan.
- **Element je već na ivici.** Tada se menja sam sa sobom. Kod iznad to podnosi samo zato što se njegovo mesto upisuje poslednje.
- **Prazan blok.** Kad iz bloka ode poslednji element, blok mora da nestane, ili bar da se nikad ne pita za njegov prvi element.

## Srodno

[Holandska zastava](pojam:holandska-zastava) koristi isti potez, zamenu sa granicom dela, da niz tek podeli na tri dela. Ovde su delovi već tu, ima ih proizvoljno mnogo, i održavaju se dok se vrednosti menjaju. Isti niz sa blokovima se koristi i za skidanje čvorova grafa po broju suseda (k-jezgra), gde susedima skinutog čvora broj pada za jedan.
