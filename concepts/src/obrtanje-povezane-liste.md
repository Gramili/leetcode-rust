---
title: Reversing a linked list
serbian: Obrtanje povezane liste
summary: Skidaj čvor po čvor sa početka i stavljaj ga ispred već skinutih. Tako se sve strelice okrenu u jednom prolazu.
related: povezana-lista, izmena-u-mestu, stek, mut-option, take, spori-i-brzi-pokazivac
---
## Čemu služi

Povezana lista se čita samo u jednom smeru. Kad je potreban suprotan redosled, postoje dva izlaza: prepisati sve u niz, ili okrenuti same veze. Drugo ne traži nikakvu dodatnu memoriju i radi u jednom prolazu.

Obrtanje je retko [ceo zadatak](problem:0206#petlja), ali je često njegov deo: obrni grupu, [obrni jednu polovinu](problem:0234#polovina), [obrni deo između dva mesta](problem:0092). Zato vredi da se zna napamet.

## Postupak

Postoje dve liste: ono što još nije obrađeno i ono što je već obrnuto. U svakom koraku se prvi čvor skine sa prve i stavi **ispred** druge.

```niz
rest | [1] 2 3 4
reversed | _
```

```niz
rest | [2] 3 4
reversed | {1}
```

```niz
rest | [3] 4
reversed | {2} 1
```

```niz
rest | _
reversed | {4} 3 2 1
```

Ko prvi uđe, ispred njega stanu svi ostali, pa završi poslednji. To je isto ponašanje kao kod [steka](pojam:stek), samo što stek ovde nije poseban niz nego sama lista.

```rust
use leetcode_types::{ListNode, list_from, list_to_vec};

fn reverse(mut rest: Option<Box<ListNode>>) -> Option<Box<ListNode>> {
    let mut reversed = None;
    while let Some(mut node) = rest {
        rest = node.next.take(); // 1. sačuvaj ostatak
        node.next = reversed; // 2. okreni strelicu
        reversed = Some(node); // 3. čvor je novi početak
    }
    reversed
}

assert_eq!(list_to_vec(&reverse(list_from(&[1, 2, 3, 4]))), [4, 3, 2, 1]);
assert_eq!(reverse(None), None);
```

## Zašto baš tim redom

Sva tri reda u petlji su neophodna, i redosled je bitan. Čvor čuva jedinu vezu ka ostatku liste. Ako se `node.next` prepiše pre nego što se ostatak sačuva, sve iza čvora je izgubljeno.

U Rustu se ta greška obično otkrije ranije nego u drugim jezicima. Posle `while let Some(mut node) = rest` promenljiva `rest` je potrošena, pa se kod bez novog upisa u nju ne prevodi:

```rust,compile_fail
use leetcode_types::{ListNode, list_from};

let mut rest = list_from(&[1, 2, 3]);
let mut reversed: Option<Box<ListNode>> = None;
while let Some(mut node) = rest {
    node.next = reversed; // greška u mislima: ostatak nije sačuvan
    reversed = Some(node);
} // rest je prazna promenljiva, pa sledeći krug nije moguć
```

## Zašto je tačno

Posle svakog kruga važi: `reversed` sadrži sve dosad skinute čvorove obrnutim redom, a `rest` sve ostale, polaznim redom. Na početku to važi, jer ništa nije skinuto. Na kraju je `rest` prazna, pa je u `reversed` cela lista, obrnuta.

## Obrni samo deo liste

Kad se obrće deo, na kraju ga treba vratiti između ostalih čvorova. Zgodan potez je da se ne kreće od prazne liste, nego od onoga što treba da stoji **iza** obrnutog dela:

```rust
use leetcode_types::{ListNode, list_from, list_to_vec};

type List = Option<Box<ListNode>>;

/// Prebaci sve čvorove iz part ispred liste behind, obrnutim redom.
fn reverse_onto(mut part: List, behind: List) -> List {
    let mut done = behind;
    while let Some(mut node) = part {
        part = node.next.take();
        node.next = done;
        done = Some(node);
    }
    done
}

let got = reverse_onto(list_from(&[1, 2, 3]), list_from(&[8, 9]));
assert_eq!(list_to_vec(&got), [3, 2, 1, 8, 9]);
```

Obrnuti deo je time odmah spojen sa nastavkom. Tako radi [rekurzivno rešenje](problem:0025#rekurzija) zadatka Reverse Nodes in k-Group: prvo sredi sve iza grupe, pa grupu prebaci na to.

Kad nastavak još nije gotov, kreće se od praznog, a deo se posle vrati i spoji. To se vidi u [izabranom rešenju](problem:0025#u_mestu) istog zadatka.

## Kraj obrnutog dela

Prvi čvor posle obrtanja postaje poslednji, i na njega treba zakačiti ostatak. U mnogim jezicima se on zapamti unapred. U bezbednom Rustu to ne može, jer bi na isti čvor pokazivali i ta referenca i čvor ispred njega. Ostaju tri mogućnosti:

- kreni od gotovog nastavka, kao u primeru iznad, pa spajanje nije ni potrebno;
- posle obrtanja pređi preko obrnutog dela do njegovog kraja, kao u [izabranom rešenju](problem:0092#isecanje) zadatka Reverse Linked List II;
- dodaj čvorove na kraj rezultata jedan po jedan, sa [steka](problem:0025#stek).

## Rekurzivno obrtanje

Može i bez petlje, ali oblik iz mnogih udžbenika, koji prvo obrne ostatak pa traži njegov kraj, u Rustu je nezgodan. Prirodnije je da se obrnuti deo nosi kao drugi parametar:

```rust
use leetcode_types::{ListNode, list_from, list_to_vec};

type List = Option<Box<ListNode>>;

fn go(rest: List, reversed: List) -> List {
    let Some(mut node) = rest else {
        return reversed;
    };
    let rest = std::mem::replace(&mut node.next, reversed);
    go(rest, Some(node))
}

assert_eq!(list_to_vec(&go(list_from(&[1, 2, 3]), None)), [3, 2, 1]);
```

To je ista petlja zapisana kao poziv, ali za svaki čvor može da ostane poziv na steku. Za duge liste je petlja bezbednija.

I oblik koji prvo obrne ostatak može da se napiše bez traženja kraja: funkcija vrati [mesto](pojam:mut-option) iza poslednjeg čvora, pa se tu upiše sledeći. Tako radi [rekurzivno rešenje](problem:0206#rekurzija) zadatka Reverse Linked List.

## Složenost

Vreme je O(n), jer se svaki čvor jednom skine i jednom stavi. Dodatna memorija je O(1): nijedan čvor se ne pravi i ne kopira, menja se samo polje `next`.

## Kada ne pomaže

- **Lista posle treba u starom redosledu.** Tada se mora obrnuti još jednom, ili čitati na drugi način.
- **Lista je samo pozajmljena za čitanje.** Obrtanje je menja. Vrednosti se tada skupe u `Vec`, pa se čitaju sa kraja.
- **Podaci su u nizu.** Za `Vec` postoje `reverse()`, koji menja niz, i [rev](pojam:rev), koji samo čita unazad.

## Zamke

- **Vraća se novi početak.** Stari početak je sada poslednji čvor. Ko vrati njega, dobije listu od jednog elementa.
- **Nepotpuna grupa.** Ako se obrću samo potpune grupe, prvo prebroj, pa tek onda menjaj.
- **Dva čvora.** Najmanji slučaj na kom se vidi greška. Za njega postoji i poseban zadatak, [Swap Nodes in Pairs](problem:0024#u_mestu).
