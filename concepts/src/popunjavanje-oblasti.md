---
title: Flood fill
serbian: Popunjavanje oblasti
summary: Od jednog polja se šire na sva susedna iste vrste, dok se ne obuhvati cela povezana oblast. Kao kofa sa bojom u programu za crtanje.
related: pretraga-u-dubinu, pretraga-u-sirinu, kretanje-po-mrezi, matrica, disjunktni-skupovi, stek, vecdeque, izmena-u-mestu
---
## Čemu služi

U programu za crtanje alat „kofa“ oboji polje na koje se klikne, i sva polja iste boje koja su sa njim povezana. Isto pitanje se javlja svuda gde postoji tabela: koja polja čine jedno ostrvo na mapi, koliko ima odvojenih mrlja na slici, do kojih soba u lavirintu se stiže sa ulaza, koje ćelije u tabeli su spojene u jednu oblast.

Postupak se na engleskom zove *flood fill*: voda se izlije na jedno mesto i razlije dokle može. Ne pita se ništa o udaljenosti ni o putu, samo **šta sve pripada oblasti**.

## Kako radi

1. Početno polje se označi i stavi na spisak polja koja čekaju.
2. Dok spisak nije prazan, skine se jedno polje i pogledaju njegovi susedi.
3. Svaki sused koji je iste vrste i još nije označen se označi i stavi na spisak.

Kad spisak ostane prazan, označena polja su tačno oblast. Ovo je [pretraga u dubinu](pojam:pretraga-u-dubinu) ili [pretraga u širinu](pojam:pretraga-u-sirinu), zavisno od toga da li se sa spiska uzima poslednje ili najstarije polje. Za samu oblast redosled ne znači ništa: i stek i red daju isti skup polja.

```niz
početak: ugao | [O] O X X
prvi sused | {O} [O] X X
dalje nema O | {O} {O} ~X ~X
```

```rust
/// Oboji oblast polja jednakih polju (r, c) novom vrednošću; vrati veličinu.
fn fill(grid: &mut [Vec<u8>], r: usize, c: usize, paint: u8) -> usize {
    let old = grid[r][c];
    if old == paint {
        return 0; // bez ovoga bi se ista polja bojila zauvek
    }
    let mut stack = vec![(r, c)];
    grid[r][c] = paint; // označava se pri ulasku na stek
    let mut size = 0;
    while let Some((r, c)) = stack.pop() {
        size += 1;
        let (up, left) = (r.wrapping_sub(1), c.wrapping_sub(1));
        let around = [(up, c), (r + 1, c), (r, left), (r, c + 1)];
        for (a, b) in around {
            if grid.get(a).and_then(|row| row.get(b)) == Some(&old) {
                grid[a][b] = paint;
                stack.push((a, b));
            }
        }
    }
    size
}

let mut grid = vec![b"..#.".to_vec(), b".##.".to_vec(), b"...#".to_vec()];
assert_eq!(fill(&mut grid, 0, 0, b'*'), 6);
assert_eq!(grid[2], b"***#".to_vec());
assert_eq!(grid[0][3], b'.'); // odvojeno zidom, ostaje
```

## Zašto je tačno

Svako polje koje uđe na spisak je povezano sa početkom, jer je ušlo kao sused nekog već povezanog. Obrnuto, ako je polje povezano sa početkom nekim putem kroz istu vrstu, svako polje na tom putu će u nekom trenutku biti skinuto sa spiska i pogledati sledeće. Zato se stigne do svih, i ni do jednog viška.

Oznaka sprečava beskonačnu petlju: polje se na spisak stavlja samo jednom, pa ukupan posao ne može biti veći od broja polja puta četiri suseda.

## Koliko ima oblasti

Mreža se čita redom. Svako neoznačeno polje na koje se naiđe je početak nove oblasti: broj se poveća za jedan, i popunjavanje odmah označi celu oblast. Ostala njena polja se kasnije preskoče, pa se nijedna oblast ne broji dvaput. Na delu je u zadatku [Number of Islands](problem:0200#poplava). Iako popunjavanja ima koliko i oblasti, ukupan posao je i dalje srazmeran broju polja.

## Okretanje pitanja: od ivice ka unutra

Često se ne traži jedna oblast, nego sve oblasti sa nekim svojstvom, na primer one koje **ne** dodiruju ivicu. Prirodno je za svaku oblast posebno ispitati da li negde dodiruje ivicu, ali tada se mora pamtiti cela oblast dok se odgovor ne zna.

Lakše je okrenuti pitanje: popunjavanje kreće **sa ivice**, od svih ivičnih polja odjednom, i označi sve što je sa ivicom povezano. Sve što ostane neoznačeno je opkoljeno. Tako radi zadatak [Surrounded Regions](problem:0130#dubina): jedno popunjavanje sa mnogo početaka umesto po jednog za svaku oblast.

Isti trik važi i za pitanja tipa „do čega se može stići sa bilo kog izlaza“: svi izlazi idu na spisak na početku.

## Kada ne pomaže

- **Traži se najkraći put**, a ne cela oblast. Tada je potrebna baš pretraga u širinu, i redosled postaje važan.
- **Polja se menjaju tokom rada**, pa se oblasti spajaju i dele. Popunjavanje bi se ponavljalo posle svake izmene. Kad se oblasti samo spajaju, bolji su [disjunktni skupovi](pojam:disjunktni-skupovi).
- **Veze nisu susedstvo u tabeli**, nego proizvoljne. Postupak je isti, samo se susedi čitaju iz spiska veza; to je obilazak grafa.

## Zamke

- **Dijagonala.** U većini zadataka susedi su samo gore, dole, levo i desno. Dva polja koja se dodiruju uglom nisu povezana.
- **Rekurzija.** Popunjavanje se lako piše rekurzivno, ali dubina poziva ume da bude jednaka broju polja. Kad je cela mreža 300 × 300 jedna oblast, rekurzija otvori 90.000 poziva jedan u drugom. U probi je to prepunilo stack niti i od 2 MB i od 4 MB. Sopstveni stek u [Vec](pojam:vec) nema to ograničenje.
- **Oznaka pri ulasku, ne pri izlasku.** Ako se polje označi tek kad se skine sa spiska, isto polje može da uđe na spisak i četiri puta.
- **Boja jednaka staroj.** Kad se oblast boji vrednošću koju već ima, nijedno polje ne izgleda označeno, i petlja se nikad ne završava.
- **Izlaz preko ivice.** U Rustu je mesto `usize`, pa `r - 1` za nulti red prekida program. `wrapping_sub(1)` daje ogroman broj, koji odbaci ista provera kao i red ispod poslednjeg.

## Složenost

Za tabelu m × n vreme je O(m · n): svako polje uđe na spisak najviše jednom i pogleda četiri suseda. Memorija za spisak je u najgorem slučaju O(m · n), kada je cela tabela jedna oblast. Oznaka često ne traži dodatnu memoriju, jer se upiše u samu tabelu, kao u zadatku 130, gde privremena oznaka `S` posle postaje ono što treba.
