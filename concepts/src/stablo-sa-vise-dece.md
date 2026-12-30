---
title: N-ary tree
serbian: Stablo sa proizvoljnim brojem dece
summary: Čvor drži spisak dece, dug koliko god. Oblik foldera, komentara i JSON-a, koji se može svesti i na binarno stablo.
related: binarno-stablo, obilazak-stabla, obilazak-po-nivoima, serijalizacija, prefiks-duzine, trie, rekurzija, rc-i-refcell, od-dece-ka-roditelju, vec, stek
---
## Šta je

U [binarnom stablu](pojam:binarno-stablo) čvor ima tačno dva mesta za decu, levo i desno, pa makar bila i prazna. Ovde čvor ima **spisak dece**. Spisak može da bude prazan, da ima jedno dete ili hiljadu.

Tako izgleda većina stabala iz stvarnih programa: folder sa podfolderima, komentar sa odgovorima, kategorija sa potkategorijama, element na veb strani, JSON.

Nazivi su isti kao kod svakog stabla: koren, list, podstablo, visina. Deca istog roditelja su **braća**. Slovo „n“ u engleskom nazivu (*n-ary tree*) znači „sa n dece“. Nekad se time misli na najviše n, a u zadacima na LeetCode-u granice nema.

## Kako izgleda u Rustu

```rust
struct Node {
    val: i32,
    children: Vec<Node>,
}

fn node(val: i32, children: Vec<Node>) -> Node {
    Node { val, children }
}

//       1
//     / | \
//    3  2  4
//   / \
//  5   6
let root = node(1, vec![
    node(3, vec![node(5, vec![]), node(6, vec![])]),
    node(2, vec![]),
    node(4, vec![]),
]);
assert_eq!(root.children.len(), 3);
assert_eq!(root.children[0].children[1].val, 6);
assert_eq!(size_of::<Vec<Node>>(), 24);
```

`Box` nije potreban, iako čvor sadrži čvorove: `Vec` svoje elemente već drži na heap-u, a u čvoru su samo adresa, dužina i kapacitet. Prazan `Vec` ne zauzima ništa na heap-u, pa je list jeftin.

Zadaci na LeetCode-u ovaj tip nemaju u Rustu. Ovde se koristi `NaryNode`, sa decom u `Vec<Rc<RefCell<NaryNode>>>`, po ugledu na `TreeNode`. Zašto takav omotač, piše na stranici [Rc i RefCell](pojam:rc-i-refcell).

## Šta se menja prema binarnom stablu

| | Binarno stablo | Proizvoljan broj dece |
|---|---|---|
| dete koje nedostaje | prazno mesto, levo ili desno | ne postoji; spisak je samo kraći |
| jedino dete | levo ili desno, dva različita stabla | samo jedan oblik |
| širina sledećeg nivoa | najviše dvostruka | bilo koja |
| obilazak u sredini (inorder) | levo, čvor, desno | nema smisla: gde je sredina petoro dece? |
| čvor pre dece, čvor posle dece | postoji | postoji |

Postupci se zato pišu gotovo isto, samo umesto dva poziva stoji petlja:

```rust
# struct Node { val: i32, children: Vec<Node> }
fn count(node: &Node) -> usize {
    1 + node.children.iter().map(count).sum::<usize>()
}

fn height(node: &Node) -> usize {
    1 + node.children.iter().map(height).max().unwrap_or(0)
}

let leaf = |val| Node { val, children: vec![] };
let root = Node { val: 1, children: vec![leaf(3), leaf(2), leaf(4)] };
assert_eq!(count(&root), 4);
assert_eq!(height(&root), 2);
```

Osnovni slučaj rekurzije se ne vidi, ali postoji: kod lista se petlja ne izvrši nijednom. `unwrap_or(0)` je tu baš zbog njega, jer najveći od nijednog broja ne postoji.

Ukupan posao je O(n), ma kako deca bila raspoređena. Jedan čvor može da ima mnogo dece, ali svako dete ima samo jednog roditelja, pa kroz sve petlje zajedno prođe n − 1 dete.

Obilazak po nivoima, na tri načina, prikazan je u zadatku [N-ary Tree Level Order Traversal](problem:0429#dva-niza).

## Zapis u jednom redu

Same vrednosti nisu dovoljne: treba zapisati i gde se spisak dece završava. Za stablo iz primera, redom „čvor, pa cela podstabla njegove dece“:

```niz
oznaka kraja        | 1 3 5 [#] 6 [#] [#] 2 [#] 4 [#] [#]
broj dece uz čvor   | 1:3 3:2 5:0 6:0 2:0 4:0
ima li dece i brata | 1:D 3:DB 5:B 6 2:B 4
```

- **Oznaka kraja** je isto što i zatvorena zagrada u JSON-u. Najlakše se čita, a košta po jednu oznaku za svaki čvor.
- **Broj dece** je [dužina ispred podatka](pojam:prefiks-duzine). Oznaka nema, ali pisac mora da zna broj pre prvog deteta.
- **Dva bita** kažu ima li čvor dece (D) i ima li posle njega još braće (B). To je najkraće, i dolazi iz oblika opisanog u sledećem odeljku.

Sva tri su, sa merenjem brzine i dužine, u zadatku [Serialize and Deserialize N-ary Tree](problem:0428#dete-i-brat).

LeetCode ova stabla piše po nivoima, sa `null` posle korena i između grupa dece: `[1,null,3,2,4,null,5,6]`. Pažnja: kod binarnog stabla `null` znači „ovde nema deteta“, a ovde „kraj grupe“.

## Levo dete, desni brat

Svako ovakvo stablo može da se zapiše sa **najviše dve veze po čvoru**, dakle kao binarno:

- **leva** veza vodi ka prvom detetu,
- **desna** veza vodi ka sledećem bratu.

Za stablo iz primera, prva strelica u svakom redu je leva veza, a sve ostale su desne:

```niz
deca od 1 | (1) -> 3 -> 2 -> 4
deca od 3 | (3) -> 5 -> 6
```

Do svih petoro dece se stiže tako što se jednom siđe levo, pa se ide desno od brata do brata. Engleski naziv je *left-child right-sibling*.

```rust
#[derive(Debug, PartialEq)]
struct Node {
    val: i32,
    children: Vec<Node>,
}

struct Binary {
    val: i32,
    child: Option<Box<Binary>>, // levo: prvo dete
    next: Option<Box<Binary>>,  // desno: sledeći brat
}

/// Cela grupa braće postaje lanac desnih veza.
fn to_binary(siblings: &[Node]) -> Option<Box<Binary>> {
    let (first, rest) = siblings.split_first()?;
    Some(Box::new(Binary {
        val: first.val,
        child: to_binary(&first.children),
        next: to_binary(rest),
    }))
}

/// Obrnuto: lanac desnih veza postaje spisak dece.
fn to_nary(mut at: Option<Box<Binary>>) -> Vec<Node> {
    let mut siblings = Vec::new();
    while let Some(node) = at {
        let children = to_nary(node.child);
        siblings.push(Node { val: node.val, children });
        at = node.next;
    }
    siblings
}

let leaf = |val| Node { val, children: vec![] };
let three = Node { val: 3, children: vec![leaf(5), leaf(6)] };
let root = Node { val: 1, children: vec![three, leaf(2), leaf(4)] };

let forest = [root];
let binary = to_binary(&forest).unwrap();
assert!(binary.next.is_none()); // koren nema brata
let three = binary.child.as_ref().unwrap();
assert_eq!(three.val, 3);
assert_eq!(three.next.as_ref().unwrap().val, 2);
assert_eq!(to_nary(Some(binary)), forest);
```

**Zašto se ništa ne gubi.** Svaki čvor osim korena je ili prvo dete ili nečiji sledeći brat, i to tačno jedno od ta dva. Zato na njega pokazuje tačno jedna veza, i iz nje se vidi šta je bio. Obrnuto, binarno stablo čiji koren nema desnu vezu daje tačno jedno stablo sa proizvoljnim brojem dece. Kad koren ima desnu vezu, dobije se više stabala, odnosno šuma.

Oba smera, korak po korak i na tri načina, prikazana su u zadatku [Encode N-ary Tree to Binary Tree](problem:0431#od-kraja). Tamo je i oblik u kom se deca drže uravnoteženo, pa se do svakog stiže u oko log₂ k koraka.

**Redosled „čvor pa deca“ ostaje isti.** U binarnom obliku je to čvor, pa levo (deca), pa desno (dalja braća), a baš tako ide i početno stablo.

**Visina se menja.** Koren sa hiljadu dece ima visinu 2, a u binarnom obliku je to lanac od hiljadu desnih veza. Rekurzija koja je bila bezbedna više ne mora da bude, a do hiljaditog deteta treba hiljadu koraka.

Ovaj oblik se koristi kad čvor mora da bude stalne veličine: u nizu čvorova gde su veze indeksi, u jezgru operativnog sistema za stablo procesa, ili u nekim vrstama hipa. Dodavanje deteta na početak je O(1), bez ikakvog spiska koji raste.

## Stablo kao redovi

U bazi i u fajlovima deca se obično ne čuvaju uz roditelja, nego svaki red zna **svog roditelja** (`parent_id`). Spisak dece se tada napravi jednim prolazom:

```rust
// roditelj svakog čvora; koren ga nema
let parent = [None, Some(0), Some(0), Some(0), Some(1), Some(1)];
let mut children = vec![Vec::new(); parent.len()];
for (i, up) in parent.iter().enumerate() {
    if let Some(up) = *up {
        children[up].push(i);
    }
}
assert_eq!(children[0], [1, 2, 3]);
assert_eq!(children[1], [4, 5]);
assert!(children[5].is_empty());
```

Čvorovi su ovde redni brojevi u nizu, pa nema ni `Rc`-a ni opasnosti pri oslobađanju dubokog stabla.

## Na šta paziti

- **Dubina.** Rekurzivno je i oslobađanje: lanac od nekoliko stotina hiljada čvorova može da prepuni stack i kad ga niko ne obilazi. Sigurno je decu izneti u sopstveni spisak, pa čvorove oslobađati jedan po jedan.
- **Širina.** Ko na stek stavi svu decu odjednom, kod čvora sa milion dece drži milion veza. Ako to smeta, na steku drži iterator kroz decu, po jedan za svaki nivo, kao u zadatku [Flatten Nested List Iterator](problem:0341).
- **Redosled na steku.** Stek vraća poslednje ubačeno, pa deca idu na njega obrnuto da bi prvo izašlo prvo.
- **Redosled dece.** Nekad je bitan (odgovori po vremenu), a nekad nije (podfolderi). Dva stabla sa istom decom u drugom redosledu su različita samo u prvom slučaju.
- **Jedan roditelj.** Kad čvor sme da ima dva roditelja, to više nije stablo nego [graf](pojam:graf), i obilazak mora da pamti gde je već bio.

## Kad je potrebna drugačija struktura

Ako se dete traži **po imenu ili znaku**, a ne redom, spisak je spor. Tada deca idu u mapu ili u niz sa po jednim mestom za svaki mogući znak, i to je [trie](pojam:trie).
