---
title: Root-to-leaf path
serbian: Put od korena do lista
summary: Podatak se nosi niz stablo, a pitanje se postavlja tek na čvoru bez dece. Šta se nosi, kada se proverava i ko čisti za sobom.
related: pretraga-u-dubinu, vracanje-unazad, od-dece-ka-roditelju, obilazak-stabla, obilazak-po-nivoima, binarno-stablo, rekurzija, push-i-pop, odsecanje
---
## Šta je takav put

Put kreće od korena, u svakom koraku silazi u jedno dete i završava se na **listu**, dakle na čvoru koji nema nijedno dete. Ne sme da stane ranije i ne sme da ide naviše.

Svakom listu odgovara tačno jedan put, jer svaki čvor ima samo jednog roditelja. Zato je „prođi kroz sve puteve“ isto što i „obiđi sve listove, a usput znaj kako se do njih stiglo“.

Stablo za primere na ovoj stranici ima koren 5, decu 4 i 8, ispod 4 je levo 11, a ispod 11 su 7 i 2. Njegova tri puta su:

```niz
do lista 7 | 5 4 11 {7}
do lista 2 | 5 4 11 {2}
do lista 8 | 5 {8}
```

Prva dva puta imaju zajednički početak. Od toga koliko se puta taj početak obradi zavisi cena rešenja.

Isti oblik se sreće svuda gde postoji hijerarhija: putanja fajla od korenskog foldera, niz kategorija iznad proizvoda, niz uslova koji vodi do odluke, sve reči u rečniku složenom kao [trie](pojam:trie).

## Kada je čvor list

Ovo je mesto najčešće greške. List je čvor kome su **oba** deteta prazna. Čvor sa jednim detetom nije list, i kroz njegovo prazno mesto ne vodi nijedan put.

```rust
struct Node {
    val: i32,
    left: Option<Box<Node>>,
    right: Option<Box<Node>>,
}
type Spot = Option<Box<Node>>;

/// Pogrešno: pita tek na praznom mestu.
fn wrong(spot: &Spot, rest: i32) -> bool {
    match spot {
        None => rest == 0,
        Some(node) => {
            wrong(&node.left, rest - node.val) || wrong(&node.right, rest - node.val)
        }
    }
}

/// Ispravno: pita na čvoru bez dece.
fn right(spot: &Spot, rest: i32) -> bool {
    let Some(node) = spot else { return false };
    let rest = rest - node.val;
    if node.left.is_none() && node.right.is_none() {
        return rest == 0;
    }
    right(&node.left, rest) || right(&node.right, rest)
}

let leaf = |val| Some(Box::new(Node { val, left: None, right: None }));
// Koren 1 sa samo jednim detetom, 2. Jedini put je 1 -> 2, sa zbirom 3.
let tree = Some(Box::new(Node { val: 1, left: leaf(2), right: None }));
assert!(right(&tree, 3));
assert!(!right(&tree, 1));
assert!(wrong(&tree, 1)); // „put“ koji stane u korenu

// I prazno stablo: puta nema, pa nema ni zbira nula.
assert!(!right(&None, 0));
assert!(wrong(&None, 0));
```

Pogrešna verzija radi na svakom stablu u kom čvorovi imaju ili dva deteta ili nijedno, pa lako prođe prve probe. Zato među testove uvek stavi čvor sa jednim detetom i prazno stablo.

U zadatku [Minimum Depth](problem:0111#rekurzija) ista greška izgleda drugačije: prazno dete prijavi dubinu nula, i ta nula pobedi u poređenju.

## Šta se nosi naniže

Čvor zna samo za svoju decu. Sve što je potrebno o precima mora da dobije od roditelja. Pitanje je koliko je to veliko:

| Pitanje na listu | Nosi se | Kopija pri silasku |
|---|---|---|
| koliko je list dubok | broj | jeftina |
| koliki je zbir na putu | zbir, ili koliko još nedostaje | jeftina |
| da li se neka vrednost ponovila | skup viđenih | skupa |
| koje su vrednosti na putu | ceo put | skupa |

**Kad je podatak broj**, svako dete dobije svoju kopiju kao parametar. Roditeljeva se ne menja, pa drugo dete kreće od istog broja i nema šta da se poništava. Tako rade [Path Sum](problem:0112#rekurzija) i dubina u zadatku [Maximum Depth](problem:0104#stek).

**Kad je podatak niz**, kopija za svako dete je dužine celog puta. Za stablo od n čvorova i visine h to je do n · h prepisanih brojeva, i kad nijedan put na kraju nije tražen. Tada se koristi jedan niz koji svi dele.

## Dodaj, siđi, skini

Zajednički niz se menja u tri koraka, i oni uvek idu zajedno:

1. na ulasku u čvor dodaj njegovu vrednost;
2. obradi decu;
3. pre povratka skini ono što je dodato.

```rust
# struct Node { val: i32, left: Option<Box<Node>>, right: Option<Box<Node>> }
# type Spot = Option<Box<Node>>;
fn paths(spot: &Spot, path: &mut Vec<i32>, found: &mut Vec<Vec<i32>>) {
    let Some(node) = spot else { return };
    path.push(node.val);
    if node.left.is_none() && node.right.is_none() {
        found.push(path.clone()); // kopija tek na listu
    }
    paths(&node.left, path, found);
    paths(&node.right, path, found);
    path.pop(); // i za list i za unutrašnji čvor
}

let node = |val, left, right| Some(Box::new(Node { val, left, right }));
let tree = node(
    5,
    node(4, node(11, node(7, None, None), node(2, None, None)), None),
    node(8, None, None),
);
let (mut path, mut found) = (Vec::new(), Vec::new());
paths(&tree, &mut path, &mut found);
assert_eq!(found, [vec![5, 4, 11, 7], vec![5, 4, 11, 2], vec![5, 8]]);
assert!(path.is_empty()); // sve što je dodato je i skinuto
```

To je [vraćanje unazad](pojam:vracanje-unazad), samo što izbori nisu izmišljeni nego su deca čvora. Tačno je zbog jedne tvrdnje: **kad se poziv završi, niz je isti kao pre njega**. Pošto to važi za levo dete, desno zatiče baš put do svog roditelja.

Kako se niz menja dok se obilazi stablo iz primera:

```niz
ulazak u 7     | 5 4 11 [7]
povratak u 11  | 5 4 11
ulazak u 2     | 5 4 11 [2]
povratak u 5   | 5
ulazak u 8     | 5 [8]
```

## Bez rekurzije: skrati na dubinu

Sa sopstvenim stekom nema trenutka „pre povratka“, jer se povratak ne vidi: sa steka se prosto skine sledeći čvor, možda i nekoliko nivoa više. Zato se uz čvor čuva broj njegovih predaka, i niz se skrati na tu dužinu. Tako se odjednom skine sve što pripada završenim granama.

```rust
// Folderi sa dubinom, roditelj uvek pre dece.
let rows = [(0, "src"), (1, "shared"), (2, "lc.js"), (1, "main.rs")];

let mut path = Vec::new();
let mut full = Vec::new();
for (depth, name) in rows {
    path.truncate(depth); // ostaju samo preci
    path.push(name);
    full.push(path.join("/"));
}
assert_eq!(full, ["src", "src/shared", "src/shared/lc.js", "src/main.rs"]);
```

Ovo radi nad svakim spiskom u kom je roditelj pre dece i u kom su potomci odmah iza svog čvora, dakle i bez ikakvog stabla u memoriji. Na delu je u zadatku [Path Sum II](problem:0113#dubina). Kad je put tekst, a ne niz, umesto dubine se pamti dužina teksta, kao u zadatku [Binary Tree Paths](problem:0257#zajednicki). Dužina do koje se put skrati je korisna i sama: najmanja takva dužina između dva čvora kaže koliko predaka im je zajedničko. Na tome počiva [traženje najnižeg zajedničkog pretka](problem:0236#jedan_put).

## Treći način: veze ka roditelju

Umesto da se put nosi, može da se **sastavi na kraju**. Svaki posećen čvor se upiše u niz zajedno sa mestom roditelja. Kad se nađe dobar list, penje se od njega do korena, i dobijeni spisak se obrne.

```rust
// (vrednost, mesto roditelja); koren nema roditelja.
let visited = [(5, None), (4, Some(0)), (11, Some(1)), (7, Some(2)), (2, Some(2))];
let mut path: Vec<i32> = std::iter::successors(Some(4), |&at: &usize| visited[at].1)
    .map(|at| visited[at].0)
    .collect();
assert_eq!(path, [2, 11, 4, 5]); // od lista ka korenu
path.reverse();
assert_eq!(path, [5, 4, 11, 2]);
```

Ovo je jedini način koji radi i kad se stablo obilazi [po nivoima](pojam:obilazak-po-nivoima), gde susedni čvorovi u redu nemaju skoro ništa zajedničko. Cena je memorija za sve posećene čvorove, a ne samo za put. Vidi [scenu u zadatku 113](problem:0113#veze).

## Naviše umesto naniže

Isto pitanje može da se okrene: neka svaki čvor vrati zbirove svih puteva ispod sebe. To je [od dece ka roditelju](pojam:od-dece-ka-roditelju), i ovde je obično loš izbor. Naniže putuje **jedan** broj, jer svaki čvor ima jednog roditelja. Naviše mora da putuje po jedan broj za **svaki list** ispod. Razlika se vidi u zadatku [Path Sum](problem:0112#zbirovi).

Naviše je dobro kad odgovori mogu da se spoje u jedan: najkraći put, najveći zbir, broj puteva. Tada roditelju ne trebaju svi, nego samo najbolji ili zbir.

| Traži se | Bolji smer |
|---|---|
| najkraći, najduži, najveći, broj puteva | naviše, dete vrati jedan broj |
| da li postoji put sa tačnom osobinom | naniže, pitanje na listu |
| svi takvi putevi | naniže, uz zajednički niz |
| najbliži list | [po nivoima](problem:0111#nivoi), i stani na prvom |

## Rano zaustavljanje

Da li grana može da se napusti pre lista zavisi od toga **šta se sa podatkom dešava usput**.

- **Dubina samo raste.** Ako je već nađen list na dubini 4, ispod čvora na dubini 4 nema ničeg boljeg. To je ispravno [odsecanje](pojam:odsecanje), i koristi se u zadatku [Minimum Depth](problem:0111#granica).
- **Zbir ne mora da raste.** Kad ima negativnih vrednosti, put sa prevelikim zbirom dalje niže može da se vrati na traženi. Odsecanje po zbiru bi tada izgubilo ispravne odgovore. Sme se samo ako su sve vrednosti iznad nule.
- **Prvi pogodak.** Ako je pitanje samo „postoji li“, ceo obilazak staje čim jedan list odgovori potvrdno. Ako se traže svi, to ne važi.

## Koliko košta

Neka je n broj čvorova, h visina, a K broj puteva koji ulaze u rezultat.

| Način | Vreme | Dodatna memorija |
|---|---|---|
| broj kao parametar | O(n) | O(h) |
| kopija puta za svaki čvor | O(n · h) | O(h²) |
| jedan niz, dodaj i skini | O(n + h · K) | O(h) |
| veze ka roditelju | O(n + h · K) | O(n) |

Rezultat nije uračunat u memoriju, a ume da bude mnogo veći od ulaza. Lanac od n / 2 čvorova, pa ispod njega puno stablo sa n / 4 listova, daje n / 4 puteva dugih preko n / 2. To je oko n² / 8 brojeva: za 5000 čvorova preko tri miliona. Nijedan način to ne može da izbegne, jer se toliko traži.

## Na šta paziti

- **Skidanje samo na jednoj grani.** Ako se iz funkcije izađe odmah posle upisa lista, pre `pop`, vrednost lista ostaje u nizu i kvari sve sledeće puteve.
- **Upis bez kopije.** U rezultat ide kopija niza. U jezicima gde se prosleđuje referenca, svi upisani putevi bi na kraju bili isti, prazan niz. Rust to ne dozvoljava: bez `clone` se program ne prevodi.
- **Pitanje pre oduzimanja.** Odluči da li ostatak uključuje tekući čvor ili ne, i drži se toga. Mešanje daje grešku za vrednost jednog čvora, najčešće lista.
- **Put koji ne počinje u korenu.** Ako sme da počne bilo gde, ovo više nije isti problem. Tada se na putu traže dva mesta sa zadatom razlikom zbirova, pomoću [prefiksnih zbirova](pojam:prefiksni-zbirovi).
- **Dubina.** Rekurzija otvori onoliko poziva koliko je put dugačak.
