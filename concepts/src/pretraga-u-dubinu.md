---
title: Depth-first search
serbian: Pretraga u dubinu
summary: Idi jednim putem dok može, pa se vrati do poslednjeg raskršća i kreni drugim.
related: dfs-sa-tri-boje, popunjavanje-oblasti, pretraga-u-sirinu, vracanje-unazad, rekurzija, stek, odsecanje, kretanje-po-mrezi, matrica
---
## Čemu služi

Mnogi zadaci se svode na kretanje: iz jednog stanja se u jednom koraku stiže u nekoliko drugih. Stanje može da bude polje na tabli, čvor stabla (vidi [Obilazak stabla](pojam:obilazak-stabla)) ili raspored figura. Pitanje je šta se sve može dostići, ili da li postoji put do cilja.

Pretraga u dubinu (engleski: *depth-first search*, DFS) ima jedno pravilo: **uvek nastavi od poslednjeg stanja u koje si ušao**. Tek kad odatle nema kuda, vrati se jedan korak i probaj sledeću mogućnost. Tako se prolazi kroz lavirint sa rukom na zidu.

## Kostur

Rekurzija ovo radi sama od sebe, jer se po završetku poziva program vraća tačno tamo odakle je krenuo:

1. Ako je stanje neispravno ili već viđeno, vrati se.
2. Označi ga kao viđeno.
3. Za svako susedno stanje pozovi istu funkciju.

Primer: koliko polja ima ostrvo na kom stojimo, ako je `#` kopno?

```rust
fn island(map: &mut [Vec<char>], r: usize, c: usize) -> u32 {
    // Van mape ili nije kopno. Indeks „levo od nule“ je ogroman broj.
    if map.get(r).and_then(|row| row.get(c)) != Some(&'#') {
        return 0;
    }
    map[r][c] = '.'; // viđeno, ne broji se ponovo
    1 + island(map, r, c + 1)
        + island(map, r + 1, c)
        + island(map, r, c.wrapping_sub(1))
        + island(map, r.wrapping_sub(1), c)
}

let mut map: Vec<Vec<char>> =
    ["##.", ".#.", "..#"].iter().map(|row| row.chars().collect()).collect();
assert_eq!(island(&mut map, 0, 0), 3); // ukoso se ne ide
assert_eq!(island(&mut map, 0, 0), 0); // ostrvo je već prebrojano
```

Redosled posećivanja na mreži 3 × 3, kad se prvo ide desno, pa dole, levo i gore:

```niz
red 0 | [1] 2 3
red 1 | 6 5 4
red 2 | 7 8 {9}
```

Put ide do kraja jednog pravca, i tek onda skreće.

## Dve vrste oznaka

Ovo je mesto na kom se najčešće greši. Oznaka „viđeno“ može da znači dve različite stvari.

**Trajna oznaka.** Pitanje je *da li se do stanja uopšte stiže*. Čim je stanje jednom obrađeno, nema razloga da se u njega ulazi ponovo, bez obzira na to odakle se došlo. Oznaka se nikad ne briše, i svako stanje se obradi jednom. Tako radi primer sa ostrvom.

**Oznaka na putu.** Pitanje je *da li postoji put sa nekom osobinom*, na primer bez ponavljanja polja. Tada isto polje može da bude loše na jednom putu, a dobro na drugom. Oznaka važi samo dok je stanje na trenutnom putu, i briše se pri povratku. To je [vraćanje unazad](pojam:vracanje-unazad).

```rust
// Koliko puteva bez ponavljanja polja vodi iz gornjeg levog u donji desni ugao?
fn paths(seen: &mut [Vec<bool>], r: usize, c: usize) -> u32 {
    if seen.get(r).and_then(|row| row.get(c)) != Some(&false) {
        return 0;
    }
    if (r + 1, c + 1) == (seen.len(), seen[0].len()) {
        return 1;
    }
    seen[r][c] = true;
    let count = paths(seen, r, c + 1)
        + paths(seen, r + 1, c)
        + paths(seen, r, c.wrapping_sub(1))
        + paths(seen, r.wrapping_sub(1), c);
    seen[r][c] = false; // bez ovog reda bi rezultat bio premali
    count
}

assert_eq!(paths(&mut vec![vec![false; 3]; 3], 0, 0), 12);
```

Razlika u ceni je ogromna. Sa trajnom oznakom se obavi onoliko posla koliko ima stanja i veza među njima. Sa oznakom na putu se obilaze **svi putevi**, a njihov broj raste eksponencijalno.

Za krug u usmerenom grafu trebaju obe odjednom: „na putu“ da se krug prepozna, i „gotov“ da se ništa ne obilazi dvaput. To je [DFS sa tri boje](pojam:dfs-sa-tri-boje).

## Bez rekurzije

Rekurzija čuva put na stack-u poziva. Isto može i sa običnim [stekom](pojam:stek): stavi početak, pa dok stek nije prazan, skini vrh i stavi njegove susede.

```rust
let edges = [vec![1, 2], vec![3], vec![3], vec![], vec![0]];
let mut seen = [false; 5];
let mut stack = vec![0];
while let Some(node) = stack.pop() {
    if !std::mem::replace(&mut seen[node], true) {
        stack.extend(&edges[node]);
    }
}
// Iz čvora 0 se stiže svuda osim u čvor 4.
assert_eq!(seen, [true, true, true, true, false]);
```

Kad se stek zameni redom, isti kod postaje [pretraga u širinu](pojam:pretraga-u-sirinu).

## U dubinu ili u širinu

| Pitanje | Bolji izbor |
|---|---|
| Da li se stiže do cilja | svejedno, dubina je obično kraća za pisanje |
| Najmanji broj koraka | širina, jer ide po udaljenosti |
| Svi putevi, ili put sa pravilom | dubina, jer u memoriji drži samo jedan put |
| Vrlo duboko, a cilj je blizu | širina |

Memorija dubine je srazmerna **dužini puta**, a širine broju stanja na istoj udaljenosti.

## Kako se ubrzava

Pretraga koja obilazi sve puteve ne može da se spase brzim korakom. Pomaže samo da se neki putevi ni ne započnu, dakle [odsecanje](pojam:odsecanje). U zadatku [Word Search](problem:0079#dostizna) se vide tri takve provere: ima li dovoljno slova, koji kraj reči ima manje početaka, i sa kojih polja se do kraja uopšte stiže.

## Na šta paziti

- **Označi pre nego što odeš dalje.** Ako se stanje označi tek posle obilaska suseda, dva suseda mogu da se zovu u krug bez kraja.
- **Dubina rekurzije.** Na mreži od milion polja put može da bude dug milion, a glavna nit programa obično ima stack od 8 MB. Za takve veličine koristi sopstveni stek.
- **Redosled uslova.** Prvo proveri da li stanje postoji, pa tek onda čitaj oznaku za njega.
- **Prvi nađen put nije najkraći.** Dubina nalazi *neki* put.

Korak po korak, sa povratkom iz ćorsokaka: [tabela posećenih](problem:0079#tabela).
