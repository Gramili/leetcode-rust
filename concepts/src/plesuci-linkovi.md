---
title: Dancing links
serbian: Plešući linkovi
summary: Čvor izbačen iz dvostruko povezane liste i dalje pamti svoje susede. Zato se izbacivanje poništava u O(1), bez traženja, ako se radi obrnutim redom.
related: dvostruko-povezana-lista, algoritam-x, vracanje-unazad, preskakanje-cvora, klizni-prozor, sortiranje, stek
---
## Zapažanje

Iz [dvostruko povezane liste](pojam:dvostruko-povezana-lista) se čvor izbaci u dve izmene: njegovi susedi se povežu međusobno. Sam čvor se pritom **ne dira**. U njemu i dalje piše ko je bio ispred, a ko iza.

```niz
pre | 2 <-> [5] <-> 8
posle izbacivanja | 2 <-> 8
petica još pamti | (2) ~5 (8)
```

To je sve što treba da se vrati na staro mesto. Opet dve izmene, i nikakvog traženja.

## Kod

Veze su indeksi u dva niza. Nula je početak liste, a poslednji indeks njen kraj, pa ivice nemaju poseban slučaj.

```rust
struct Links {
    prev: Vec<usize>,
    next: Vec<usize>,
}

impl Links {
    /// Čvorovi 1..=n, redom.
    fn new(n: usize) -> Self {
        Links {
            prev: (0..n + 2).map(|i: usize| i.saturating_sub(1)).collect(),
            next: (1..n + 3).collect(),
        }
    }
    fn remove(&mut self, i: usize) {
        let (p, n) = (self.prev[i], self.next[i]);
        self.next[p] = n;
        self.prev[n] = p;
    }
    fn restore(&mut self, i: usize) {
        let (p, n) = (self.prev[i], self.next[i]);
        self.next[p] = i;
        self.prev[n] = i;
    }
    fn list(&self) -> Vec<usize> {
        let end = self.next.len() - 1;
        let step = |&i: &usize| Some(self.next[i]);
        let all = std::iter::successors(Some(self.next[0]), step);
        all.take_while(|&i| i != end).collect()
    }
}

let mut links = Links::new(5);
links.remove(3);
links.remove(4); // sused trojke, izbačen posle nje
assert_eq!(links.list(), [1, 2, 5]);
links.restore(4);
links.restore(3);
assert_eq!(links.list(), [1, 2, 3, 4, 5]);
```

`remove` i `restore` čitaju ista dva broja. Razlika je samo u tome šta upišu susedima.

## Zašto obrnutim redom

U trenutku izbacivanja susedi su tačni. Posle toga se lista menja, i zapamćeni sused može i sam da bude izbačen. Ako se poništava **od poslednjeg ka prvom**, lista prolazi kroz ista stanja unazad. Kad dođe red na čvor, sve je tačno onako kako je bilo kad je izbačen.

Pogrešan red pokvari listu bez ikakve greške u izvršavanju:

```rust
let (mut prev, mut next) = (vec![0, 0, 1, 2, 3], vec![1, 2, 3, 4, 5]);
// Izbaci 2, pa 3.
for i in [2, 3] {
    let (p, n): (usize, usize) = (prev[i], next[i]);
    next[p] = n;
    prev[n] = p;
}
assert_eq!(next[1], 4); // ostao je samo čvor 1

// Vrati 2 pre trojke: dvojka pamti da je iza nje 3, a 3 nije u listi.
let (p, n) = (prev[2], next[2]);
next[p] = 2;
prev[n] = 2;
assert_eq!(next[2], 3); // lista vodi u izbačen čvor
assert_eq!(prev[4], 1); // a unazad se dvojka i ne vidi
```

To je isti red kao kod [steka](pojam:stek): poslednji izbačen se prvi vraća.

## Primena: pretraga sa povlačenjem

Knut je ideju proslavio uz [Algorithm X](pojam:algoritam-x). U svakom koraku pretrage se iz tabele izbaci mnogo redova i kolona, a kad se zaključi da izbor ne valja, sve se vrati. [Povlačenje](pojam:vracanje-unazad) ionako ide obrnutim redom, pa uslov ispunjava samo od sebe. Kopiranje tabele nije potrebno.

## Primena: vreme okrenuto unazad

Uređena lista iz koje brojevi **izlaze** je laka. Ona u koju **ulaze** nije, jer svakom treba naći mesto. Ali ako se svi brojevi znaju unapred:

1. napravi punu uređenu listu;
2. izbaci ih od poslednjeg ka prvom;
3. vraćaj ih od prvog ka poslednjem.

Svako vraćanje je jedan ulazak u uređenu listu, u O(1).

Tako radi izabrano rešenje zadatka [Sliding Window Median](problem:0480#liste_po_blokovima). Prozor je rep jednog bloka i početak sledećeg: iz prve liste brojevi izlaze, a u drugu ulaze baš ovako. Uređivanje je potrebno samo jednom po bloku.

## Kada ne pomaže

- **Vraća se drugim redom nego što se izbacivalo.** Tada zapamćeni susedi ne važe, i mesto mora da se traži.
- **Između dva koraka se umeće nešto novo.** Nov čvor između starih suseda se pri vraćanju preskoči i nestane iz liste.
- **Brojevi stižu uživo.** Puna lista ne može da se napravi unapred.
- **Izbacivanja je malo.** Niz sa oznakom „izbačen“ je jednostavniji, i brže se čita redom.

## Zamke

- **Čišćenje veza izbačenog čvora.** Navika da se `prev` i `next` pri brisanju isprazne ovde ruši celu ideju.
- **Oslobađanje čvora.** Izbačen čvor mora da ostane u memoriji. Sa indeksima u nizu to je samo po sebi ispunjeno, a sa pokazivačima u Rustu bi tražilo [Rc i Weak](pojam:weak) ili `unsafe`.
- **Dvostruko izbacivanje.** Isti čvor izbačen dvaput pokvari listu, a ništa ne prijavi.
