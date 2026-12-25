---
title: Tree from traversals
serbian: Stablo iz obilazaka
summary: Od dva zapisa istog stabla, od kojih je jedan inorder, stablo se vraća jednoznačno. Jedan zapis daje korene, a inorder granice.
related: obilazak-stabla, binarno-stablo, binarno-stablo-pretrage, rekurzija, podeli-pa-vladaj, stek, hes-tabela, kanonski-oblik, serijalizacija
---
## Čemu služi

[Obilazak](pojam:obilazak-stabla) od stabla napravi niz vrednosti. Pitanje je može li i nazad: ako je dat samo niz, koje je stablo u pitanju? Od **jednog** običnog obilaska ne može. Od dva, ako se pametno izaberu, može, i to u linearnom vremenu.

Isto razmišljanje je korisno i kad se stablo negde upisuje: odmah se vidi šta u zapisu mora da postoji da bi se iz njega stablo moglo vratiti.

## Zašto jedan obilazak nije dovoljan

Preorder `1 2` imaju dva različita stabla: 2 kao levo dete i 2 kao desno dete. Čvorova je isto, vrednosti su iste, a oblik se ne vidi.

```niz
preorder, u oba slučaja   | [1] 2
inorder, 2 je levo dete   | 2 [1]
inorder, 2 je desno dete  | [1] 2
```

Inorder ih razlikuje, ali ni on sam ne bi bio dovoljan: iz `2 1` se ne zna da li je koren 1 ili 2.

## Ko daje koren, a ko granicu

Dva zapisa imaju različite uloge:

- **Preorder** (čvor, levo, desno) ima koren na **početku**.
- **Postorder** (levo, desno, čvor) ima koren na **kraju**.
- **Inorder** (levo, čvor, desno) ima levo podstablo ispred korena, a desno iza njega.

Znači, prvi ili drugi kaže *ko* je koren, a inorder kaže *šta je na kojoj strani*. Kad se oba niza preseku na tom mestu, ostanu dva manja para, i isto pravilo važi za njih.

```niz
preorder | [3]:koren (9):levo 20:desno 15:desno 7:desno
inorder  | (9):levo [3]:koren 15:desno 20:desno 7:desno
```

Usput je dokazano i da je stablo jedino: ni na jednom mestu nije bilo izbora.

## Koji parovi su dovoljni

| Šta je dato | Da li određuje stablo |
|---|---|
| preorder i inorder | da |
| postorder i inorder | da |
| zapis po nivoima i inorder | da, prvi broj je koren |
| preorder i postorder | ne uvek |
| samo jedan obilazak | ne |
| jedan obilazak sa oznakama za prazna mesta | da za preorder i postorder, ne za inorder |
| samo preorder, ali [stabla pretrage](pojam:binarno-stablo-pretrage) | da |

Preorder i postorder zajedno ne pomažu kad neki čvor ima samo jedno dete. Stabla od 1 i 2 iz prvog primera imaju isti preorder, `1 2`, i isti postorder, `2 1`, bez obzira na stranu. Ako svaki čvor ima ili dva deteta ili nijedno, ta dva zapisa jesu dovoljna.

Sve ovo važi samo kad su **vrednosti različite**. Kad se koren pojavi dvaput u inorderu, ne zna se gde se seče.

## Osnovni postupak

Najpreglednije je sečenje isečaka. Koren se u inorderu traži redom:

```rust
struct Node {
    val: i32,
    left: Option<Box<Node>>,
    right: Option<Box<Node>>,
}

fn build(preorder: &[i32], inorder: &[i32]) -> Option<Box<Node>> {
    let (&val, rest) = preorder.split_first()?;
    let left_len = inorder.iter().position(|&x| x == val)?;
    let (left_pre, right_pre) = rest.split_at(left_len);
    Some(Box::new(Node {
        val,
        left: build(left_pre, &inorder[..left_len]),
        right: build(right_pre, &inorder[left_len + 1..]),
    }))
}

let root = build(&[3, 9, 20, 15, 7], &[9, 3, 15, 20, 7]).unwrap();
let right = root.right.as_ref().unwrap();
assert_eq!((root.val, right.val), (3, 20));
assert_eq!(right.left.as_ref().unwrap().val, 15);
```

Traženje korena je skriveni trošak. Za lanac ulevo je koren uvek na kraju isečka, pa je posao O(n²). Vidi se na delu u zadatku [105](problem:0105#secenje).

Uobičajen lek je [heš tabela](pojam:hes-tabela) koja za svaku vrednost pamti mesto u inorderu. Vreme je tada O(n), a cena je O(n) memorije.

## Bez traženja: granica

Zapravo nije potrebno znati *gde* je koren, nego samo *kada je podstablo gotovo*. Levo podstablo čvora x se u inorderu završava tik pre broja x. Zato se gradi dok na red ne dođe x:

```rust
use std::iter::Peekable;

# #[derive(Debug, PartialEq)]
struct Node {
    val: i32,
    left: Option<Box<Node>>,
    right: Option<Box<Node>>,
}

fn build(
    roots: &mut impl Iterator<Item = i32>,
    order: &mut Peekable<impl Iterator<Item = i32>>,
    stop: Option<i32>,
) -> Option<Box<Node>> {
    if order.peek().copied() == stop {
        return None; // na redu je granica: podstablo je prazno
    }
    let val = roots.next()?;
    let left = build(roots, order, Some(val)); // do samog korena
    order.next(); // preskoči koren
    let right = build(roots, order, stop); // do granice celog podstabla
    Some(Box::new(Node { val, left, right }))
}

let preorder = [3, 9, 20, 15, 7].into_iter();
let inorder = [9, 3, 15, 20, 7].into_iter();
let root = build(&mut { preorder }, &mut inorder.peekable(), None).unwrap();
assert_eq!(root.left.as_ref().unwrap().val, 9);
assert_eq!(root.right.as_ref().unwrap().val, 20);
```

Na kraju niza [`peek`](pojam:peekable) daje `None`, a to je i početna granica, pa kraj nije poseban slučaj. Oba niza se pročitaju jednom, a od memorije se troše samo otvoreni pozivi. Korak po korak: [105](problem:0105#granica).

## Postorder: sve isto, samo otpozadi

Postorder je levo, desno, čvor. Pročitan **od kraja** je čvor, desno, levo. To je preorder u kom su strane zamenile mesta:

```niz
postorder, sleva nadesno | 9 15 7 20 {3}:koren
isti niz, otpozadi       | {3}:koren [20]:desno 7 15 9:levo
```

Zato važi isti postupak sa dve izmene: oba niza se čitaju od kraja, i prvo se gradi **desno** podstablo. Ko ostavi levo na prvom mestu, dobije stablo u kom su sve strane zamenjene. Ceo primer je u zadatku [106](problem:0106#granica).

Postorder ima i svoju prednost. Čitan od početka, daje decu pre roditelja, pa stablo može da se sastavlja **odozdo**: gotova podstabla čekaju na steku dok ne stigne njihov roditelj. To je drugačiji postupak, bez rekurzije, i vidi se u istom zadatku, u sceni [gotova podstabla](problem:0106#gotova).

## Kad je inorder poznat unapred

Kod stabla pretrage inorder ne mora ni da se pošalje, jer je to uređen niz istih vrednosti. Dovoljan je preorder, a granica je najveća dozvoljena vrednost:

```rust
# use std::iter::Peekable;
fn inorder_from_preorder(
    roots: &mut Peekable<impl Iterator<Item = i32>>,
    limit: i32,
    out: &mut Vec<i32>,
) {
    let Some(val) = roots.next_if(|&val| val < limit) else { return };
    inorder_from_preorder(roots, val, out); // levo: sve manje od korena
    out.push(val);
    inorder_from_preorder(roots, limit, out); // desno: do stare granice
}

let mut out = Vec::new();
let preorder = [5, 2, 1, 4, 8, 6];
inorder_from_preorder(&mut preorder.into_iter().peekable(), i32::MAX, &mut out);
assert_eq!(out, [1, 2, 4, 5, 6, 8]);
```

## Poređenje

| Način | Vreme | Memorija |
|---|---|---|
| sečenje i traženje redom | O(n²) u najgorem slučaju | O(h) |
| heš tabela sa mestima | O(n) | O(n) |
| granica, rekurzivno | O(n) | O(h) |
| sopstveni stek | O(n) | O(h) |

Sopstveni stek je postupak sa granicom napisan kao petlja. Vredi kad je stablo toliko duboko da rekurzija nije bezbedna.

## Na šta paziti

- **Redosled poziva.** Deca se grade onim redom kojim zapis daje korene: kod preordera prvo levo, a kod postordera otpozadi prvo desno.
- **Prazno podstablo ne troši koren.** Provera mora da bude pre čitanja sledećeg broja.
- **Koren u inorderu ne pripada nijednoj strani.** Mora da se preskoči tačno jednom.
- **Ponovljene vrednosti.** Tada nijedan od ovih postupaka ne važi.
- **Neispravan ulaz.** Dva niza sa istim brojevima ne moraju da pripadaju istom stablu. Za podatke spolja to treba proveriti, na primer tako što se od dobijenog stabla ponovo naprave oba zapisa.

## Kada ga ne koristiti

Kad sam pravi zapis, dva obilaska nisu dobar izbor: svaka vrednost se piše dvaput, a ponovljene vrednosti nisu dozvoljene. Jedan preorder sa oznakom za prazno mesto je kraći, dozvoljava ponavljanje i čita se jednim prolazom; kako, piše na stranici [Serialization](pojam:serijalizacija). Takav zapis je [kanonski oblik](pojam:kanonski-oblik) iz zadatka [100](problem:0100#zapis).
