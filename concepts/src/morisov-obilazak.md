---
title: Morris traversal
serbian: Morisov obilazak
summary: Obilazak stabla bez rekurzije i bez steka. Put nazad se privremeno upiše u prazne desne veze.
related: obilazak-stabla, binarno-stablo, binarno-stablo-pretrage, stek, izmena-u-mestu, rc-i-refcell, drop
---
## Problem

Kad se iz čvora siđe u levo podstablo, mora da postoji način da se kasnije vrati. Veze u stablu vode samo naniže, pa put nazad pamti ili stack programa ili naš [stek](pojam:stek). Oba troše memoriju O(h).

Džozef Moris je 1979. primetio da stablo već ima neiskorišćenog mesta: svaki list ima dve prazne veze. U njih može da se upiše put nazad, pod uslovom da se posle obriše.

## Gde ide put nazad

Pri obilasku levo, čvor, desno, čvor dolazi na red odmah iza **poslednjeg** čvora svog levog podstabla. Taj poslednji je najdesniji: od levog deteta se ide udesno dok god može. Njegova desna veza je sigurno prazna, inače ne bi bio najdesniji.

Baš u nju se upiše veza ka čvoru. Zove se **nit** (engleski: *thread*).

```niz
po redu obilaska           | 1 2 {3}:prethodnik (4):čvor 5 6
desna veza prethodnika     | 3 -> 4
```

## Pravila

Prethodnik se traži samo kad levo podstablo postoji. Za tekući čvor:

1. **Levo nema ničega:** zapiši čvor i idi desno. Desna veza je ili obično dete ili nit.
2. **Levo ima nešto, a desna veza prethodnika je prazna:** ovo je prvi dolazak. Ostavi nit i idi levo.
3. **Levo ima nešto, a desna veza prethodnika vodi u tekući čvor:** levo podstablo je završeno. Obriši nit, zapiši čvor i idi desno.

Kroz čvor sa levim detetom se, dakle, prođe dvaput, a prazna ili popunjena veza kaže koji je put po redu. Ništa drugo se ne pamti.

## Kod

Primer drži čvorove u nizu, a veze su indeksi, da bi se videla samo ideja:

```rust
struct Node {
    val: i32,
    left: Option<usize>,
    right: Option<usize>,
}

fn inorder(nodes: &mut [Node], root: usize) -> Vec<i32> {
    let mut out = Vec::new();
    let mut current = Some(root);
    while let Some(i) = current {
        if let Some(left) = nodes[i].left {
            let mut last = left;
            while let Some(next) = nodes[last].right.filter(|&next| next != i) {
                last = next;
            }
            if nodes[last].right.is_none() {
                nodes[last].right = Some(i); // nit
                current = Some(left);
                continue;
            }
            nodes[last].right = None; // nit je odradila svoje
        }
        out.push(nodes[i].val);
        current = nodes[i].right;
    }
    out
}

//     2
//    / \
//   1   3
let node = |val, left, right| Node { val, left, right };
let mut nodes = [node(2, Some(1), Some(2)), node(1, None, None), node(3, None, None)];
assert_eq!(inorder(&mut nodes, 0), [1, 2, 3]);
assert_eq!(nodes[1].right, None); // stablo je opet kakvo je bilo
```

Verzija sa `Rc` i `RefCell`, korak po korak, je u zadatku [94](problem:0094#moris).

## Zašto je i dalje O(n)

Traženje prethodnika ima petlju u petlji, pa liči na O(n · h). Ipak, svaka desna veza se pri tom traženju pređe najviše dvaput: jednom kad se nit pravi i jednom kad se briše. Razlog je što svaki čvor pripada tačno jednom takvom desnom nizu. Veza ima n − 1, pa je ukupno najviše oko 2n dodatnih koraka.

## Zamke

- **Bez prevremenog izlaza.** Ako se petlja prekine čim se nađe odgovor, u stablu ostanu niti. Tada ono ima krug, i sledeći ko ga obilazi nikad ne stane. Zato se u zadatku [99](problem:0099#moris) nastavlja do kraja i kad je odgovor već poznat. Ako obilazak mora da staje, kao iterator u zadatku [173](problem:0173#moris), zaostale niti briše njegov [Drop](pojam:drop).
- **Krug od Rc se ne oslobađa.** Zaostala nit znači da dva čvora drže jedan drugog, pa brojač nikad ne padne na nulu i memorija iscuri.
- **Poredi adrese, ne vrednosti.** Vrednosti mogu da se ponavljaju. Za `Rc` služi `Rc::ptr_eq`.
- **Stablo se tokom obilaska menja.** Niko drugi ne sme istovremeno da ga čita.

## Kada ga koristiti

Kad je memorija stvarno ograničena, ili kad stablo može da bude lanac od miliona čvorova. Kao opšti izbor nije dobar: svaki čvor sa levim detetom obrađuje dvaput i usput piše po stablu, pa je obično sporiji od rekurzije, a teže se čita.
