---
title: Serialization
serbian: Serijalizacija
summary: Struktura iz memorije se pretvara u niz bajtova ili tekst, iz kog se kasnije vraća ista takva struktura.
related: stablo-iz-obilazaka, stablo-sa-vise-dece, kanonski-oblik, obilazak-stabla, prefiks-duzine, escaping, pakovanje-u-bite, bijekcija, rastavljanje-po-gramatici, from-be-bytes-i-to-be-bytes
---
## Čemu služi

U memoriji su podaci povezani adresama: čvor stabla zna gde mu je dete, a `Vec` gde počinju elementi. Adresa važi samo unutar jednog programa, i samo dok on radi. Čim podaci treba da odu u fajl, u bazu, preko mreže ili u drugi proces, veze moraju da se zapišu drugačije.

**Serijalizacija** je pretvaranje strukture u jedan niz znakova ili bajtova. Obrnut korak, **deserijalizacija**, od tog niza pravi novu strukturu, jednaku početnoj. Reč dolazi od „serija“: sve što je bilo rasuto po memoriji staje u jedan red.

## Jedino pravilo

Poruka mora da bude jednoznačna: **različite strukture daju različite poruke**. Ako dve daju istu, čitač ne može da zna koja je bila, ma koliko pametan bio.

Zato greška skoro uvek nastaje pri pisanju, a primeti se tek pri čitanju. Tipični primeri:

- spojeni brojevi bez razdvajača: `1`, `23` i `12`, `3` daju `123`;
- razdvajač koji se javlja i u sadržaju, o čemu govore [Escaping](pojam:escaping) i [Length prefix](pojam:prefiks-duzine);
- vrednosti bez oblika: kod stabla se vidi šta u čvorovima piše, ali ne i ko je čije dete.

## Oblik stabla

Preorder je redosled čvor, levo, desno. Sam nije dovoljan, jer 2 kao levo i 2 kao desno dete daju isti niz. Dva su načina da se oblik doda:

```niz
vrednosti, za oba stabla | (1) (2)
prazna mesta, 2 je levo  | 1 2 [#] [#] [#]
prazna mesta, 2 je desno | 1 [#] 2 [#] [#]
```

**Zapiši prazna mesta.** Svaki čvor tada ima tačno dva nastavka, pa makar bili i prazni. Stablo sa n čvorova ima n + 1 prazno mesto, dakle poruka ima 2n + 1 deo.

**Zapiši koliko dece ima.** Uz vrednost stoje dva bita, za levo i desno dete, a prazna mesta se ne pišu. Poruka ima n delova.

**Kad je stablo uređeno, ne treba ni jedno ni drugo.** Kod [stabla pretrage](pojam:binarno-stablo-pretrage) sama vrednost kaže da li ide levo ili desno, pa je dovoljan preorder. Dokaz i merenje su u zadatku [Serialize and Deserialize BST](problem:0449#dva_bajta).

Kad čvor sme da ima koliko god dece, praznih mesta nema, pa se zapisuje kraj spiska dece, broj dece, ili samo ima li dece i ima li sledećeg brata. Ta tri načina poredi zadatak [Serialize and Deserialize N-ary Tree](problem:0428#dete-i-brat).

## Čitanje bez rekurzije

U preorderu je roditelj uvek ispred svojih potomaka. Kad se poruka čita **od kraja**, svaki čvor dolazi tek pošto su njegova podstabla već sastavljena. Dovoljan je stek gotovih podstabala:

```rust
#[derive(Debug, PartialEq)]
struct Node {
    val: i32,
    left: Option<Box<Node>>,
    right: Option<Box<Node>>,
}

/// Vrednost, ima li levo dete, ima li desno.
type Part = (i32, bool, bool);

fn write(node: &Node, out: &mut Vec<Part>) {
    out.push((node.val, node.left.is_some(), node.right.is_some()));
    for child in [&node.left, &node.right].into_iter().flatten() {
        write(child, out);
    }
}

/// `None` za neispravnu poruku: dete nedostaje, ili je nešto ostalo.
fn read(parts: &[Part]) -> Option<Box<Node>> {
    let mut done: Vec<Box<Node>> = Vec::new();
    for &(val, has_left, has_right) in parts.iter().rev() {
        // desno je u poruci iza levog, pa je otpozadi stiglo ranije
        let left = if has_left { Some(done.pop()?) } else { None };
        let right = if has_right { Some(done.pop()?) } else { None };
        done.push(Box::new(Node { val, left, right }));
    }
    let root = done.pop()?;
    done.is_empty().then_some(root)
}

let leaf = |val| Some(Box::new(Node { val, left: None, right: None }));
let tree = Node { val: 5, left: leaf(3), right: leaf(3) };
let mut parts = Vec::new();
write(&tree, &mut parts);
assert_eq!(parts, [(5, true, true), (3, false, false), (3, false, false)]);
assert_eq!(read(&parts), Some(Box::new(tree)));

assert_eq!(read(&[(5, true, false)]), None); // obećano dete ne postoji
```

Obe varijante, i treća po nivoima, su korak po korak prikazane u zadatku [Serialize and Deserialize Binary Tree](problem:0297#jedan_znak).

## Provera bez pravljenja

Da li je poruka cela može da se sazna i bez ijednog čvora. Dovoljno je brojati **mesta koja čekaju**. Na početku je jedno, za koren. Čvor zauzme jedno mesto, a donese onoliko koliko dece ima:

```rust
/// Za svaki čvor koliko dece ima, redom čvor pa cela njegova podstabla.
/// Vraća koliko delova zauzima prvo stablo, ili None ako je prekinuto.
fn tree_length(kids: &[usize]) -> Option<usize> {
    let mut waiting = 1_usize;
    for (i, k) in kids.iter().enumerate() {
        waiting = (waiting - 1).checked_add(*k)?; // waiting je ovde bar 1
        if waiting == 0 {
            return Some(i + 1);
        }
    }
    None
}

assert_eq!(tree_length(&[2, 0, 1, 0]), Some(4));
assert_eq!(tree_length(&[2, 0, 1]), None);       // jedno mesto još čeka
assert_eq!(tree_length(&[1, 0, 2, 0, 0]), Some(2)); // iza prvog je drugo stablo
```

Poruka je ispravna kad je vraćena dužina jednaka celoj dužini. Kad nije, zna se i gde počinje višak. Zapis sa oznakama za prazna mesta je poseban slučaj: broj je čvor sa dvoje dece, a taraba čvor bez dece. Korak po korak je u zadatku [Verify Preorder Serialization of a Binary Tree](problem:0331#slobodna_mesta).

## Tekst ili bajtovi

| | Tekst | Bajtovi |
|---|---|---|
| primer | JSON, CSV, `5,3,#,` | broj u četiri bajta, spakovani bitovi |
| čitljivo čoveku | da | ne |
| veličina | veća | manja |
| brzina | brojevi se pretvaraju u cifre i nazad | brojevi se samo prepišu |
| granica podatka | razdvajač i izuzeci | stalna dužina, ili dužina ispred |

Tekst se bira kad poruku neko gleda, menja rukom ili čita drugi program. Bajtovi se biraju kad je poruka velika ili česta. Kod bajtova mora da se dogovori i njihov redosled, što rade [to_be_bytes i from_be_bytes](pojam:from-be-bytes-i-to-be-bytes).

## Provera

Najjači test je krug: zapiši, pročitaj, uporedi sa početnim. Pusti ga na slučajnim strukturama, i obavezno na ovima:

- prazna struktura, i ona sa jednim elementom;
- ponovljene vrednosti, jer otkrivaju postupke koji se oslanjaju na to da su različite;
- najmanja i najveća dozvoljena vrednost;
- najdublji mogući oblik, zbog rekurzije.

Krug ne otkriva sve. Ako i pisanje i čitanje imaju istu grešku, ona se poništi. Zato vredi imati i bar jednu poruku upisanu u test znak po znak.

## Na šta paziti

- **Dubina.** Rekurzivno čitanje poruke iz tuđih ruku može da prepuni stack i obori program. Ili ograniči dubinu, ili čitaj sa sopstvenim stekom.
- **Poverenje.** Poruka spolja može da bude skraćena ili namerno pogrešna. Čitač tada treba da vrati grešku, kao `read` iznad, a ne da pukne ili tiho vrati nešto drugo.
- **Obećana dužina.** Ako poruka kaže da sledi milijardu elemenata, ne zauzimaj odmah memoriju za njih.
- **Verzija.** Fajl zapisan danas čitaće program od sledeće godine. Broj verzije na početku košta jedan bajt, a bez njega se stari i novi oblik ne razlikuju.
- **Deljeni delovi.** Kad dva mesta vode na isti čvor, običan obilazak ga zapiše dvaput, a krug obilazi beskonačno. Tada se čvorovi numerišu, pa se zapisuju brojevi; vidi [Old-to-new map](pojam:mapa-starih-na-nove).

## Veza sa kanonskim oblikom

Ako jednake strukture uvek daju istu poruku, ona je i [kanonski oblik](pojam:kanonski-oblik): može da bude ključ u heš tabeli, ili da se dve strukture uporede kao dva teksta. Serijalizacija to sama po sebi ne garantuje. Na primer, isti JSON objekat sme da ima polja u različitom redosledu.

## U svom programu

U Rustu se za ovo najčešće uzima paket `serde`, sa formatom po izboru. Struktura dobije `#[derive(Serialize, Deserialize)]`, a kod se ne piše. Sopstveni zapis ima smisla kad je veličina presudna, kad je struktura preduboka za rekurziju, ili kad oblik poruke određuje neko drugi.
