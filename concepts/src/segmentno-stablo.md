---
title: Segment tree
serbian: Segmentno stablo
summary: Odgovori za polovine, četvrtine i sve manje delove niza, pa se odgovor za bilo koji deo sastavi od nekoliko gotovih, i posle izmene.
related: fenvikovo-stablo, podela-na-blokove, prefiksni-zbirovi, podeli-pa-vladaj, binarno-stablo, potpuno-binarno-stablo, kadaneov-algoritam, monotoni-red, impl-fn, min-max
---
## Kako se problem prepoznaje

Pita se za **bilo koji** deo niza, niz se između pitanja menja, a odgovor ne može da se dobije oduzimanjem. Najmanji broj slobodnih mesta između dve stanice, najveća temperatura u zadatom periodu, najduža serija pogodaka u delu utakmice.

Za sam zbir je dovoljno i brže [Fenvikovo stablo](pojam:fenvikovo-stablo). Kod prozora koji samo klizi udesno za najveći je dovoljan [monotoni red](pojam:monotoni-red). Segmentno stablo je izbor kad nijedno od toga ne odgovara.

## Jedino pitanje: da li se delovi spajaju

Pre pisanja koda treba odgovoriti samo na ovo: ako znam odgovor za levi deo i odgovor za desni, znam li odgovor za oba zajedno, **bez gledanja elemenata**?

| Traži se | Spajanje | Može |
|---|---|---|
| zbir, najmanji, najveći | jedna računska radnja | da |
| najveći zajednički delilac | delilac dva delioca | da |
| koliko puta se javlja najmanji | manji od dva; kod jednakih se brojevi saberu | da, uz dva broja |
| najveći zbir uzastopnih | vidi primer ispod | da, uz četiri broja |
| medijana, broj različitih | iz dve polovine se ne vidi celina | ne |

Kad ne može odmah, često može uz još neki podatak po delu. To je pravi posao u ovoj tehnici; samo stablo je uvek isto.

Radnja mora da bude i **asocijativna**: svejedno je da li se prvo spoje prva dva dela ili druga dva. Ne mora da bude komutativna, ali tada levi i desni deo ne smeju da zamene mesta.

## Stablo koje prima bilo koje spajanje

Oblik odozdo naviše, sa listovima u drugoj polovini niza. Levi i desni komadi se skupljaju odvojeno, pa redosled ostaje tačan:

```rust
struct SegmentTree<T, F> {
    tree: Vec<T>,
    empty: T, // vrednost koja pri spajanju ništa ne menja
    join: F,
}

impl<T: Copy, F: Fn(T, T) -> T> SegmentTree<T, F> {
    fn new(items: &[T], empty: T, join: F) -> Self {
        let n = items.len();
        let mut tree = vec![empty; n];
        tree.extend_from_slice(items);
        for k in (1..n).rev() {
            tree[k] = join(tree[2 * k], tree[2 * k + 1]);
        }
        SegmentTree { tree, empty, join }
    }
    fn set(&mut self, at: usize, value: T) {
        let mut k = at + self.tree.len() / 2;
        self.tree[k] = value;
        while k > 1 {
            k /= 2;
            self.tree[k] = (self.join)(self.tree[2 * k], self.tree[2 * k + 1]);
        }
    }
    /// Odgovor za mesta od `from` do `to`, bez `to`.
    fn ask(&self, from: usize, to: usize) -> T {
        let n = self.tree.len() / 2;
        let (mut lo, mut hi) = (from + n, to + n);
        let (mut left, mut right) = (self.empty, self.empty);
        while lo < hi {
            if lo % 2 == 1 {
                left = (self.join)(left, self.tree[lo]);
                lo += 1;
            }
            if hi % 2 == 1 {
                hi -= 1;
                right = (self.join)(self.tree[hi], right);
            }
            lo /= 2;
            hi /= 2;
        }
        (self.join)(left, right)
    }
}

let mut free = SegmentTree::new(&[5, 3, 6, 4, 7], i32::MAX, i32::min);
assert_eq!(free.ask(0, 5), 3);
assert_eq!(free.ask(2, 5), 4);
free.set(4, 1);
assert_eq!(free.ask(2, 5), 1);

// Najveći zbir uzastopnih, uz izmene. O delu se zna:
// (ceo zbir, najbolji od početka, najbolji do kraja, najbolji bilo gde).
type Part = (i32, i32, i32, i32);
let one = |x: i32| -> Part { (x, x.max(0), x.max(0), x.max(0)) };
let join = |a: Part, b: Part| -> Part {
    let across = a.2 + b.1; // kraj levog i početak desnog
    let start = a.1.max(a.0 + b.1);
    let end = b.2.max(b.0 + a.2);
    (a.0 + b.0, start, end, a.3.max(b.3).max(across))
};
let items = [-2, 1, -3, 4, -1, 2, 1, -5, 4].map(one);
let mut best = SegmentTree::new(&items, (0, 0, 0, 0), join);
assert_eq!(best.ask(0, 9).3, 6); // 4 − 1 + 2 + 1
best.set(4, one(-9));
assert_eq!(best.ask(0, 9).3, 4);
assert_eq!(best.ask(5, 8).3, 3); // samo mesta 5, 6 i 7
```

Drugi primer je [Kadaneov problem](pojam:kadaneov-algoritam) koji ume da odgovori za svaki deo i posle svake izmene. Isto spajanje je i u zadatku [Maximum Subarray](problem:0053), samo se tamo rezultati za polovine ne čuvaju. Prazan deo ovde ima zbir nula.

Korak po korak, sa stablom i nizom u kom stoji, isti kod za zbir prikazuje [zadatak 307](problem:0307#stablo).

## Kad se menja ceo deo

„Dodaj 10 svima od mesta 200 do mesta 900“ bi sa kodom iznad bilo 700 izmena. Tada čvor zapamti koliko duguje deci, a dug preda tek kad neko mora da siđe ispod njega. Potreban je oblik odozgo naniže. Napravljen je i izmeren na stranici [Segment tree](celina:data_structures/segment_tree), zajedno sa razlogom zašto predaja duga ne kvari složenost.

Uslov je još jedan: iz onoga što piše u čvoru i dužine dela mora da se vidi kako izmena celog dela menja odgovor.

## Kad se uvek pita za ceo niz

Tada je odgovor stalno u korenu, a ostaje samo popravka puta od promenjenog lista naviše. Taj oblik se zove **drvo pobednika**: list je učesnik, a čvor pobednik svog meča. Koristi se kad se spaja mnogo uređenih izvora, jer posle svakog uzetog broja nov dolazi samo iz jednog izvora. U zadatku [Super Ugly Number](problem:0313#drvo_pobednika) je u merenju na većim ulazima brže od hipa sa istim kandidatima.

## Kako izabrati

| Podaci i pitanje | Uzmi |
|---|---|
| zbir, niz se ne menja | [prefiksne zbirove](pojam:prefiksni-zbirovi) |
| zbir, menja se po jedan element | [Fenvikovo stablo](pojam:fenvikovo-stablo) |
| najmanji ili nešto što se spaja, menja se po jedan element | segmentno stablo, oblik odozdo |
| bilo šta od toga, menja se ceo deo | segmentno stablo sa odlaganjem |
| ne spaja se, ili je pravilo neobično | [podelu na blokove](pojam:podela-na-blokove) |
| niz je kratak | petlju kroz deo |

## Na šta paziti

- **Prazna vrednost.** Za zbir je nula, za najmanji najveći mogući broj, za delilac nula. Pogrešna prazna vrednost se vidi tek kad deo dodirne ivicu.
- **Koren nije uvek upotrebljiv.** Kad dužina nije stepen dvojke, u obliku odozdo neki gornji čvor spoji kraj niza sa početkom. Za najmanji je to svejedno, a za spajanje kome je redosled važan `tree[1]` je pogrešan. Pitaj uvek kroz `ask(0, n)`.
- **Nema umetanja.** Mesta su nepromenljiva. Novi element u sredini traži novo stablo.
- **Memorija.** Bar dva puta više vrednosti nego u nizu, a kad se o delu pamti više brojeva, i toliko puta više.
