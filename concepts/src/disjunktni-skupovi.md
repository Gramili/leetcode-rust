---
title: Union-Find
serbian: Disjunktni skupovi
summary: Elementi su podeljeni u grupe koje se samo spajaju. Dve operacije, „spoji dve grupe“ i „u kojoj je grupi“, rade za skoro stalno vreme.
related: popunjavanje-oblasti, hashmap, pretraga-u-dubinu, pretraga-u-sirinu, matrica, vec, skidanje-listova, union-find-sa-tezinama
---
## Čemu služi

Ima n elemenata, i postepeno se saznaje koji su „isti“: dva naloga imaju istu adresu, dva polja na tabli su susedna, dva broja se razlikuju za jedan. Svaka takva vest spaja dve grupe u jednu. Pitanje je uvek: **da li su ova dva elementa u istoj grupi**, ili koliko je velika najveća grupa.

Struktura se na engleskom zove *disjoint-set union* ili *union-find*, po dve operacije koje nudi:

- **find(x)**: ko predstavlja grupu u kojoj je x. Dva elementa su u istoj grupi tačno kad imaju istog predstavnika.
- **union(a, b)**: spoji grupe elemenata a i b.

Grupe se nikad ne dele. To je cena zbog koje je sve ovako brzo.

## Kako radi

Svaka grupa je jedno stablo, zapisano kao niz `parent`: za svaki element piše ko mu je roditelj. Koren je sam sebi roditelj, i on je predstavnik.

- **find** ide od elementa po roditeljima do korena.
- **union** nađe oba korena i jedan prikači ispod drugog.

```niz
na početku: svako sam svoj | [0] [1] [2] [3] [4]
union(1, 2), union(3, 4) | 0 {1} 1:roditelj {3} 3:roditelj
union(2, 4): koren 3 ispod 1 | 0 {1} 1 1 3
```

## Dva poboljšanja

Bez njih stablo može da postane dugačak lanac, pa je find O(n).

- **Manje ispod većeg** (*union by size*). Pamti se veličina svake grupe, i koren manje se kači ispod korena veće. Element tako može da padne niže samo kad mu se grupa bar udvostruči, pa dubina nikad ne pređe log₂ n.
- **Skraćivanje puta** (*path compression*). Kad find već prolazi putem do korena, usput se svaki čvor preveže bliže korenu. Ovde je to „preveži na dedu“ (*path halving*): jedna linija u petlji, bez rekurzije.

Sa oba poboljšanja je niz od m operacija nad n elemenata O(m · α(n)). α je inverzna Akermanova funkcija, koja za svaki n koji staje u memoriju ne prelazi 4. U praksi je to stalno vreme po operaciji.

```rust
struct Groups {
    parent: Vec<usize>,
    size: Vec<usize>,
}

impl Groups {
    fn new(n: usize) -> Self {
        Groups { parent: (0..n).collect(), size: vec![1; n] }
    }
    fn find(&mut self, mut x: usize) -> usize {
        while self.parent[x] != x {
            self.parent[x] = self.parent[self.parent[x]]; // na dedu
            x = self.parent[x];
        }
        x
    }
    /// Vraća false ako su već bili u istoj grupi.
    fn union(&mut self, a: usize, b: usize) -> bool {
        let (a, b) = (self.find(a), self.find(b));
        if a == b {
            return false;
        }
        let (big, small) =
            if self.size[a] >= self.size[b] { (a, b) } else { (b, a) };
        self.parent[small] = big;
        self.size[big] += self.size[small];
        true
    }
}

let mut g = Groups::new(6);
g.union(0, 1);
g.union(2, 3);
g.union(1, 3);
assert_eq!(g.find(0), g.find(2));
assert_ne!(g.find(0), g.find(4));
let root = g.find(3);
assert_eq!(g.size[root], 4);
assert!(!g.union(0, 2)); // već zajedno
```

## Kad elementi nisu brojevi od 0 do n − 1

Niz `parent` traži redne brojeve. Kad su elementi nešto drugo (tekst, veliki brojevi, polja tabele), svaki dobije redni broj pri prvom pojavljivanju, preko [HashMap](pojam:hashmap) ili računom, kao `r · cols + c` za polje tabele. Tako radi zadatak [Longest Consecutive Sequence](problem:0128#skupovi): svaki broj se spoji sa brojem za jedan većim, ako postoji, a odgovor je veličina najveće grupe.

## Koliko je grupa ostalo

Grupe ne moraju da se prebrojavaju na kraju. Brojač se poveća za jedan kad stigne nov element, a smanji kad `union` vrati `true`, dakle samo kad su spojene dve različite grupe. Veza unutar iste grupe zatvara krug i ne menja ništa. Tako je broj tačan posle svakog koraka, a ne samo na kraju. Korak po korak: [Number of Islands](problem:0200#skupovi). U nastavku tog zadatka se odgovor traži baš posle svakog novog polja, i tamo je [Union-Find izabrano rešenje](problem:0305#skupovi). Kad se kreće od n čvorova i spiska veza, brojač je na početku n: [Number of Connected Components](problem:0323#skupovi).

Kad elementi stižu redom, a novi mogu da se vežu samo za poslednjih nekoliko, starije ne treba ni čuvati. [Rešenje „Red po red“ istog zadatka](problem:0200#dva-reda) pamti grupe samo jednog reda mreže i posle svakog reda im deli nova imena.

## Zamišljen čvor

Kad je pitanje „da li je element povezan sa *bilo čim* iz neke cele kategorije“ (ivica table, izlaz, izvor), dodaje se jedan čvor više koji predstavlja celu kategoriju. Svi elementi te kategorije se spoje sa njim. Posle je odgovor jedno poređenje predstavnika. U zadatku [Surrounded Regions](problem:0130#skupovi) je to čvor „ivica“: polje je opkoljeno ako nije u njegovoj grupi.

## Kad veza nosi i broj

Vest nekad kaže i **koliko**: „a je dvaput veće od b“, „b je 3 sekunde posle a“. Tada uz roditelja stoji i odnos prema njemu, pa struktura zna i odnos bilo koja dva člana grupe. To je [Weighted Union-Find](pojam:union-find-sa-tezinama), a na delu je u zadatku [Evaluate Division](problem:0399#tezine).

## Kada je bolja pretraga

Kad su sve veze poznate unapred i treba samo jednom podeliti elemente u grupe, [pretraga u dubinu](pojam:pretraga-u-dubinu) ili [popunjavanje oblasti](pojam:popunjavanje-oblasti) daju isto, uz manje pisanja i obično brže: svaki element se obiđe jednom, bez traženja korena. To važi kad se susedi znaju bez pripreme, kao u mreži polja. Kad je dat samo spisak veza, obilazak prvo mora da napravi spisak suseda, i tada je [Union-Find brži](problem:0323#skupovi). Disjunktni skupovi su na svom terenu kad veze **stižu jedna po jedna**, a pitanja se postavljaju između njih: da li nova ivica pravi krug (Kruskalov algoritam, zadatak [Graph Valid Tree](problem:0261#skupovi)), koliko je grupa ostalo posle svake vesti, kada su se dva elementa prvi put spojila.

## Zamke

- **Poređenje elemenata umesto korena.** `parent[a] == parent[b]` nije isto što i ista grupa. Uvek se porede `find(a)` i `find(b)`.
- **Veličina se čita samo u korenu.** Ostali elementi čuvaju staru veličinu iz vremena kad su sami bili koreni. Najveća vrednost u celom nizu je ipak tačna, jer koren ima najveću u svojoj grupi.
- **Rekurzivni find** sa punim skraćivanjem je kraći za pisanje, ali u lancu od sto hiljada elemenata, pre prvog skraćivanja, prepuni stack. Petlja sa prevezivanjem na dedu nema taj problem.
- **Grupe se ne dele.** Ako veza može i da nestane, ova struktura ne pomaže.

## Složenost

Memorija O(n): dva niza. Vreme O(α(n)) po operaciji, uz oba poboljšanja. Samo sa jednim od njih je O(log n), a bez ijednog O(n) u najgorem slučaju.
