---
title: Three-color DFS
serbian: DFS sa tri boje
summary: Obilazak u dubinu u kom je svaki čvor nov, na putu ili gotov. Strelica ka čvoru koji je još na putu zatvara krug.
related: topolosko-sortiranje, kanov-algoritam, pretraga-u-dubinu, graf, rekurzija, stek, spori-i-brzi-pokazivac
---
## Problem koji rešava

Obična [pretraga u dubinu](pojam:pretraga-u-dubinu) pamti samo jedno: da li je čvor već viđen. To je dovoljno da se obilazak ne vrti zauvek, ali nije dovoljno da se prepozna **krug u usmerenom grafu**. Na već viđen čvor se naiđe iz dva sasvim različita razloga:

- vodi do njega još jedan put (0 → 1 → 3 i 0 → 2 → 3), i tu nema ničeg lošeg;
- vratili smo se na mesto od kog smo krenuli (4 → 5 → 4), i to je krug.

Zato „viđen“ treba podeliti na dva: **na putu** i **gotov**.

| Boja | Znači | Strelica ka njemu |
|---|---|---|
| bela, nov | obilazak još nije ušao | uđi |
| siva, na putu | ušao je, i još nije izašao | krug |
| crna, gotov | sve iza njega je pregledano | preskoči |

```niz
put 0, 1, 3                  | [0] [1] 2 [3]
3 i 1 su gotovi              | [0] ~1 2 ~3
put 0, 2; strelica ka 3      | [0] ~1 [2] (3)
```

U poslednjem redu je 3 viđen, ali je gotov, a ne na putu. Sa samo dve boje bi ovde bio prijavljen krug kog nema. Isti slučaj je u [zadatku 207](problem:0207#tri-boje).

## Kod

Uz odgovor se ovde dobija i sam krug, što je u praksi obično ono što treba.

```rust
#[derive(Clone, Copy, PartialEq)]
enum Color { New, OnPath, Done }

/// Vraća krug, svaki član otključava sledećeg, a poslednji prvog.
fn find_cycle(graph: &[Vec<usize>]) -> Option<Vec<usize>> {
    fn visit(
        v: usize, graph: &[Vec<usize>], color: &mut [Color], path: &mut Vec<usize>,
    ) -> Option<Vec<usize>> {
        color[v] = Color::OnPath;
        path.push(v);
        for &w in &graph[v] {
            match color[w] {
                Color::Done => {}
                Color::New => {
                    if let Some(cycle) = visit(w, graph, color, path) {
                        return Some(cycle);
                    }
                }
                Color::OnPath => {
                    // Krug je deo puta od w do kraja.
                    let from = path.iter().position(|&x| x == w)?;
                    return Some(path[from..].to_vec());
                }
            }
        }
        path.pop();
        color[v] = Color::Done;
        None
    }
    let mut color = vec![Color::New; graph.len()];
    let mut path = Vec::new();
    (0..graph.len()).find_map(|v| match color[v] {
        Color::New => visit(v, graph, &mut color, &mut path),
        _ => None,
    })
}

// Dijamant: do 3 vode dva puta, a kruga nema.
assert_eq!(find_cycle(&[vec![1, 2], vec![3], vec![3], vec![]]), None);
// 0 samo vodi do kruga, i nije u njemu.
assert_eq!(find_cycle(&[vec![1], vec![2], vec![1]]), Some(vec![1, 2]));
```

## Zašto je tačno

**Prijavljen krug postoji.** Čvorovi na putu su redom povezani strelicama. Strelica sa kraja puta na neki raniji čvor zatvara krug od njega do kraja.

**Krug ne promakne.** Neka je v prvi član kruga u koji obilazak uđe. Ostali članovi su tada novi, pa će do svih stići pre nego što v bude gotov. Među njima je i onaj iz kog strelica vodi u v. Kad se ona pogleda, v je još na putu.

**Gotov je gotov zauvek.** Kad obilazak izađe iz čvora bez kruga, od tog čvora se ni do kakvog kruga ne stiže. Zato sme da se preskoči, i zato je ukupan posao linearan.

## Završni red je redosled, okrenut

Zapisuj čvorove u trenutku kad postaju gotovi. Za svaku strelicu b → a, čvor a je završen pre b: ili je bio gotov kad je b naišao na njega, ili je b ušao u njega i čekao ga. Okrenut zapis zato ima b ispred a za svaku strelicu, a to je [topološki redosled](pojam:topolosko-sortiranje).

Zapis pri **ulasku** ne valja. Do čvora se može stići preko jednog prethodnika dok drugi još nije ni viđen. Oba zapisa, i mesto gde drugi pogreši, su u [zadatku 210](problem:0210#zavrsni-red).

## Dubina

Dubina poziva je dužina najdužeg puta kojim se ide. U lancu od n čvorova je to n. Za 2.000 je to na ovom računaru, u rešenju zadatka 207, tražilo 160 KB steka sa optimizacijom i 768 KB bez nje. Sa stotinama hiljada čvorova nit od 2 MB ne bi izdržala.

Tada se uzme sopstveni [stek](pojam:stek). Nije dovoljno na njega staviti čvorove, kao kod obične pretrage: mora da se zna i dokle se stiglo u susedima svakog, jer se čvor oboji u gotov tek kad su svi pregledani. Takav oblik je takođe u zadatku 210.

## Složenost

Vreme je O(n + e): u svaki čvor se uđe jednom, i svaka strelica se pogleda jednom. Memorija je O(n + e) za graf, jedan bajt po čvoru za boju, i put.

## Zamke

- **Kreni od svakog čvora.** Graf ne mora da bude u jednom komadu, a krug može da bude u delu do kog se od prvog čvora ne stiže.
- **Boja „gotov“ se postavlja na izlasku**, posle petlje kroz susede, nikad na ulasku.
- **Samo put, bez gotovih**, daje tačan odgovor, ali se deo grafa iza svakog dijamanta obilazi ponovo. Posao tako može da raste eksponencijalno.
- **Neusmeren graf** je drugi problem. Tamo svaka grana vodi i nazad, pa bi svaka izgledala kao krug od dva čvora. Za njega su pogodniji [disjunktni skupovi](pojam:disjunktni-skupovi).
- **Kad iz svakog čvora izlazi najviše jedna strelica**, kao kod preusmeravanja, ne treba ni graf ni boje: za jedan početak je dovoljan [spori i brzi pokazivač](pojam:spori-i-brzi-pokazivac). Kad se proverava ceo spisak, boje se vraćaju u prostijem obliku: svaki obilazak upisuje svoj broj, pa je sopstveni broj „na putu“, a tuđ „gotov“, bez rekurzije i bez farbanja na izlasku ([Circular Array Loop](problem:0457#oznaka_obilaska)).
