---
title: Next pointers on a level
serbian: Veza ka susedu na nivou
summary: Svaki čvor stabla pamti desnog suseda na istom nivou, pa povezan nivo služi kao lista za rad na sledećem.
related: obilazak-po-nivoima, binarno-stablo, povezana-lista, cuvar-na-pocetku-liste, dodavanje-na-kraj-liste, izmena-u-mestu, rc-i-refcell, morisov-obilazak
---
## Šta je to

U običnom binarnom stablu čvor zna samo za svoju decu. Ko hoće da pročita ceo nivo, mora negde da ga skupi, jer dva suseda na nivou često nemaju istog roditelja. Ako se svakom čvoru doda još jedna veza, `next`, ka prvom čvoru desno od njega **na istom nivou**, svaki nivo postaje [povezana lista](pojam:povezana-lista):

```niz
nivo 0 | {1}
nivo 1 | 2 -> 3
nivo 2 | 4 -> 5 -> 7
```

Čvorovi 5 i 7 nisu braća: 5 je dete dvojke, a 7 dete trojke. U samom stablu između njih nema veze, a baš ta veza je korisna.

Poslednji čvor nivoa nema suseda, pa je kod njega `next` prazno. To je i znak da je nivo pročitan.

## Čemu služi

- **Nivo se čita bez dodatne memorije.** Dovoljno je znati prvi čvor nivoa, a dalje vodi `next`.
- **Sledeći posao na istom stablu je jeftiniji.** Veze se naprave jednom, a koriste se koliko puta treba.
- **Isti oblik imaju stvarne strukture na disku.** Listovi B+ stabla u bazama podataka su povezani baš ovako. Upit „sve od 100 do 200“ nađe prvi list silaskom od korena, a zatim ide samo udesno. Korak po korak: [B+ tree](celina:data_structures/b_plus_tree).

## Ključna ideja: gornji nivo je već lista

Veze se mogu napraviti i [običnim obilaskom po nivoima](pojam:obilazak-po-nivoima), ali on čuva ceo nivo u redu ili nizu. Bolje je iskoristiti ono što se upravo pravi:

1. Nivo 0 ima samo koren, pa je već povezan.
2. Ako je nivo d povezan, može da se prođe preko `next`. Usput se sreću sva deca, sleva nadesno, i ona se povezuju.
3. Time je povezan nivo d + 1, pa se ponavlja korak 2.

Ništa se ne pamti osim nekoliko čvorova, dakle dodatna memorija je O(1). Red nije nestao, nego je upisan u samo stablo. Istu zamisao ima i [Morisov obilazak](pojam:morisov-obilazak): mesto za pomoćne podatke već postoji u čvorovima.

## Savršeno stablo: sused se zna odmah

Stablo je savršeno kad svaki čvor ima oba deteta ili nijedno, a svi listovi su na istom nivou. Tada postoje samo dve vrste veza, i svaka je jedan korak:

- **braća:** levo dete pokazuje na desno dete istog roditelja;
- **rođaci:** desno dete pokazuje na **levo dete susednog roditelja**. Ono sigurno postoji.

```rust
// Savršeno stablo u nizu: deca čvora i su 2i + 1 i 2i + 2.
let n = 7;
let mut next = vec![None; n];
for i in 0..n / 2 {
    let (left, right) = (2 * i + 1, 2 * i + 2);
    next[left] = Some(right); // braća
    next[right] = next[i].map(|neighbour: usize| 2 * neighbour + 1); // rođaci
}
assert_eq!(next, [None, Some(2), None, Some(4), Some(5), Some(6), None]);
```

Roditelj je uvek obrađen pre deteta, pa je `next[i]` gotovo kad zatreba. Sa pravim čvorovima, korak po korak, to je zadatak [116](problem:0116#gornji-nivo).

## Bilo kakvo stablo: sused se traži

Čim neko dete sme da nedostaje, pravilo o rođacima više ne važi. Susedni roditelj možda nema levo dete, možda nema nijedno, pa je pravi sused tek kod trećeg ili četvrtog roditelja.

Umesto traženja od slučaja do slučaja, deca se [dodaju na kraj liste](pojam:dodavanje-na-kraj-liste) koja raste. Pamte se njen početak i njen kraj, a ko je čije dete postaje nevažno:

```rust
#[derive(Default)]
struct Node {
    left: Option<usize>,
    right: Option<usize>,
    next: Option<usize>,
}

fn connect(nodes: &mut [Node]) {
    let mut current = (!nodes.is_empty()).then_some(0);
    while current.is_some() {
        let (mut first, mut last) = (None, None::<usize>);
        while let Some(i) = current {
            for child in [nodes[i].left, nodes[i].right].into_iter().flatten() {
                match last.replace(child) {
                    Some(end) => nodes[end].next = Some(child),
                    None => first = Some(child), // početak nivoa ispod
                }
            }
            current = nodes[i].next;
        }
        current = first;
    }
}

//        0
//      /   \
//     1     2
//    / \     \
//   3   4     5
let node = |left, right| Node { left, right, next: None };
let leaf = Node::default;
let mut nodes = [
    node(Some(1), Some(2)),
    node(Some(3), Some(4)),
    node(None, Some(5)),
    leaf(),
    leaf(),
    leaf(),
];
connect(&mut nodes);
let next: Vec<_> = nodes.iter().map(|n| n.next).collect();
assert_eq!(next, [None, Some(2), None, Some(4), Some(5), None]);
```

Isti postupak radi i za stablo u kom čvor ima proizvoljno mnogo dece. Na delu je u zadatku [117](problem:0117#lista-dece), zajedno sa rešenjem koje suseda zaista traži.

## Zašto je vreme O(n)

Svaki čvor se pročita jednom, dok se prolazi njegov nivo, i jednom se zakači na listu. I traženje preko čvorova bez dece ostaje linearno ako ga radi samo **poslednje** dete svakog roditelja. Niz uzastopnih čvorova bez dece tada prelazi samo jedan roditelj, onaj neposredno levo od njega.

## Zamke

- **Redosled kod rekurzije.** Traženje suseda ide udesno po gornjem nivou, pa taj nivo mora da bude povezan do mesta dokle se traži. Ako se levo podstablo obradi pre desnog, u dubljim nivoima veze nedostaju. Mali primeri to često ne pokažu. Vidi zadatak [117](problem:0117#desno-prvo).
- **Gubljenje početka.** Dok se ide udesno po nivou, početak sledećeg mora da se zapamti čim se naiđe na prvo dete. Kasnije do njega više nema puta.
- **Veza preko granice nivoa.** Ako se sused uzima iz reda, poslednji čvor nivoa ne sme da pokaže na prvi čvor sledećeg.
- **Stare veze.** Posle dodavanja ili brisanja čvora `next` više nije tačno i mora da se ispravi. U stablu koje se često menja to može da košta više nego što donese.

## U Rustu

Na isti čvor sada pokazuju dvoje, roditelj i levi sused, pa `Box` nije dovoljan. Potreban je [Rc i RefCell](pojam:rc-i-refcell), ili čvorovi u jednom nizu sa rednim brojevima umesto veza, kao u primerima gore.

Krug ne može da nastane: `next` vodi samo udesno, a `left` i `right` samo naniže. Zato se sve oslobodi kad nestane koren. Veza ka **levom** susedu bi već napravila krug, i za nju bi trebao `Weak`.

Ko zadrži jedan čvor, kroz `next` drži i sve desno od njega na tom nivou, sa njihovim podstablima. I poređenje `==` nad takvim čvorovima bi isti deo stabla prolazilo iznova, jednom preko roditelja i jednom preko suseda.
