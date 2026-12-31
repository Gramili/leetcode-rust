---
title: Graph
serbian: Graf
summary: Čvorovi i veze među njima. Mnogi zadaci postaju laki tek kad se prepozna da su u stvari graf.
related: pretraga-u-sirinu, dvosmerna-pretraga-u-sirinu, pretraga-u-dubinu, dajkstrin-algoritam, binarno-stablo, kretanje-po-mrezi, hashmap, vracanje-unazad, topolosko-sortiranje, skidanje-listova, eliminacija-kandidata, usmeren-graf-bez-krugova, ojlerov-put, disjunktni-skupovi, union-find-sa-tezinama
---
## Šta je graf

Graf čine **čvorovi** i **grane**. Grana spaja dva čvora i kaže da se iz jednog može preći u drugi. Ništa više: nema korena, nema levo i desno, nema redosleda. Stablo je poseban graf, u kom do svakog čvora vodi tačno jedan put od korena. Mreža polja je graf u kom je svako polje vezano sa četiri suseda.

Grane mogu da budu:

- **neusmerene** (prijateljstvo, „razlikuju se u jednom slovu“) ili **usmerene** (link na stranici, zavisnost paketa);
- **jednake** (svaki korak vredi isto) ili **sa cenom** (kilometri, minuti, novac).

Od toga zavisi koji postupak traži najkraći put: za jednake grane [pretraga u širinu](pojam:pretraga-u-sirinu), a za grane sa cenom [Dajkstrin algoritam](pojam:dajkstrin-algoritam).

## Graf koji nije zapisan

U zadacima graf retko stoji kao spisak grana. Obično je skriven u pravilu. U zadatku [Word Ladder](problem:0127#zadatak) su čvorovi reči, a grana postoji kad se dve reči razlikuju u jednom slovu:

```niz
sloj 0 | [hit]
sloj 1 | hot hat
sloj 2 | dot lot mat
sloj 3 | dog log
sloj 4 | {cog}
```

Niko ne daje grane. Treba ih otkriti, a način otkrivanja je često ono po čemu se rešenja razlikuju: poređenje svakog para, nabrajanje svih mogućih suseda ili unapred napravljene [kante po obrascu](pojam:kante-po-obrascu).

## Kako se graf čuva

Kad su čvorovi redni brojevi 0, 1, …, n − 1, najčešći zapis je **spisak suseda**: za svaki čvor niz brojeva u koje vodi.

```rust
/// Neusmeren graf od parova; susedi[i] su čvorovi vezani sa i.
fn neighbours(n: usize, edges: &[(usize, usize)]) -> Vec<Vec<usize>> {
    let mut out = vec![Vec::new(); n];
    for &(a, b) in edges {
        out[a].push(b);
        out[b].push(a); // neusmerena grana važi u oba smera
    }
    out
}

let g = neighbours(4, &[(0, 1), (1, 2), (0, 2), (2, 3)]);
assert_eq!(g[2], vec![1, 0, 3]);
assert_eq!(g[3], vec![2]);
```

Zauzima memoriju srazmernu broju grana. Kad se graf ne menja, svi susedi mogu da stoje i u jednom nizu, uz niz koji kaže gde čiji deo počinje. Tako se memorija zauzima dvaput, a ne po jednom za svaki čvor; primer je [Course Schedule II](problem:0210#kan).

Druga mogućnost je **tabela n × n** sa jedinicom gde grana postoji: provera jedne grane je trenutna, ali tabela za 5.000 čvorova ima 25 miliona polja, i to bez obzira na to koliko grana zaista ima.

Kad čvorovi nisu brojevi, nego reči ili stanja igre, prvo im se dodele brojevi preko [HashMap](pojam:hashmap), ili se susedi računaju na licu mesta, bez ikakvog zapisa.

## Najčešća pitanja nad grafom

| Pitanje | Postupak |
|---|---|
| Da li se iz A stiže u B? | bilo koji obilazak |
| Najmanje koraka od A do B | pretraga u širinu |
| Najmanje koraka, a graf je velik | dvosmerna pretraga u širinu |
| Svi najkraći putevi | pretraga u širinu, pa [vraćanje unazad](pojam:vracanje-unazad) |
| Najjeftiniji put, grane sa cenom | Dajkstrin algoritam |
| Redosled koji poštuje zavisnosti, ili krug u njima | [topološko sortiranje](pojam:topolosko-sortiranje) |
| Najduži put, kad kruga nema | redom po slojevima; vidi [Directed acyclic graph](pojam:usmeren-graf-bez-krugova) |
| Koliko odvojenih delova ima | Union-Find ili obilazak; vidi [zadatak 323](problem:0323#skupovi) |
| Da li je neusmeren graf stablo, ili ima krug | [skidanje listova](pojam:skidanje-listova) ili [Union-Find](pojam:disjunktni-skupovi) |
| Svi putevi, ili put sa posebnim uslovom | [pretraga u dubinu](pojam:pretraga-u-dubinu) |

## Zašto se pamti šta je viđeno

Stablo nema krugova, pa obilazak sam staje. Graf ih ima: reč `hot` vodi u `dot`, a `dot` nazad u `hot`. Bez spiska viđenih čvorova obilazak se vrti u krug. Zato svaki obilazak grafa ima neki oblik oznake „viđeno“: niz logičkih vrednosti, skup, ili izbacivanje iz spiska neposećenih, kao u rešenju [svaka sa svakom](problem:0127#poredjenje-parova).

## Broj puteva raste brzo

Najkraćih puteva između dva čvora može da bude mnogo više nego čvorova. Ako reč od četiri slova treba promeniti u reč sa sva četiri slova drugačija, a sve međureči postoje, slova se mogu menjati bilo kojim redom: 4! = 24 najkraća puta kroz samo 16 reči. Zadatak [Word Ladder II](problem:0126#zadatak) zato ograničava veličinu odgovora, a dobro rešenje ne pamti puteve, nego grane, i puteve sastavlja tek na kraju.

Kad veza ima granicu koliko kroz nju može da prođe, pitanje je koliko najviše stigne od jednog čvora do drugog, i šta to ograničava. Time se bavi [Max flow](celina:algorithms/max_flow), a isti račun raspoređuje i ljude na poslove.

## Na šta paziti

- **Graf nije stablo.** Postupci za stabla (rekurzija bez spiska viđenih) na grafu se vrte u krug ili obilaze isto mnogo puta.
- **Gust i redak graf.** Tabela n × n se isplati samo kad je grana mnogo; inače spisak suseda.
- **Usmerenost.** Neusmerenu granu treba upisati dvaput, a usmerenu samo jednom. Greška ne pada na malim primerima ako su slučajno simetrični.
