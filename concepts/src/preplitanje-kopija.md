---
title: Interleaved copies
serbian: Preplitanje kopija
summary: Kopija svakog čvora stane odmah iza originala u istoj listi, pa „kopija od X“ postaje X.next; na kraju se dve liste razdvoje, bez dodatne memorije.
related: mapa-starih-na-nove, povezana-lista, izmena-u-mestu, weak, rc-i-refcell
---
## Čemu služi

Kopija liste u kojoj svaki čvor ima i dodatnu vezu (`random`, ka bilo kom čvoru iste liste) traži odgovor na pitanje „koja je kopija ovog čvora?“. Uobičajen odgovor je [mapa starih na nove](pojam:mapa-starih-na-nove), koja troši memoriju srazmernu dužini liste.

Preplitanje odgovara bez mape: kopija se privremeno **ubaci u samu listu**, odmah iza svog originala. Tada je kopija čvora X uvek `X.next`, a sama lista je mapa.

## Kako radi

Tri prolaza:

```niz
polazna lista | 7 13 11
1. umetni kopije | 7 [7′] 13 [13′] 11 [11′]
2. random kopije | 7 {7′} 13 {13′} 11 {11′}
3. razdvoji | 7 13 11 _ [7′] [13′] [11′]
```

1. **Umetni.** Iza svakog čvora X stane nova kopija X′, a X′.next postane stari X.next.
2. **Random.** Ako X.random pokazuje na Y, onda X′.random treba da pokazuje na Y′, a Y′ je `Y.next`. Dakle `X.next.random = X.random.next`.
3. **Razdvoji.** Svaki original preskoči svoju kopiju, a svaka kopija preskoči sledeći original. Polazna lista je opet kakva je bila.

Isto na običnom nizu, gde je „lista“ niz parova, a veza indeks:

```rust
// (vrednost, random kao indeks). Kopija čvora i staje na mesto 2i + 1.
let list = [(7, None), (13, Some(0)), (11, Some(2))];
let mut woven = Vec::new();
for &(val, random) in &list {
    woven.push((val, random.map(|r: usize| 2 * r))); // original
    woven.push((val, None)); // kopija, random još prazan
}
// Random kopije je „sledeći“ iza random-a originala.
for i in (0..woven.len()).step_by(2) {
    woven[i + 1].1 = woven[i].1.map(|r| r + 1);
}
// Razdvajanje: kopije su na neparnim mestima.
let copy: Vec<_> = woven.iter().skip(1).step_by(2)
    .map(|&(val, r)| (val, r.map(|r| r / 2))).collect();
assert_eq!(copy, list);
```

## Zašto je tačno

Posle prvog prolaza važi: za svaki original X je `X.next` njegova kopija, i ništa drugo. Drugi prolaz menja samo `random` kopija, pa to i dalje važi kad se čita `Y.next` za bilo koje Y. Treći prolaz vraća originalima njihov stari `next` (to je `X′.next` posle umetanja), a kopijama daje `next` kopije sledećeg originala.

Bitno je da se drugi i treći prolaz **ne spoje**: random može da pokazuje unazad, na čvor koji bi već bio razdvojen, pa njegov `next` više ne bi bio kopija.

## Kada pomaže

- Kada dodatna memorija zaista mora da bude O(1), na primer kao uslov na razgovoru za posao.
- Kada su čvorovi već u keš memoriji jedan za drugim: kopija tik do originala se čita uz njega. U zadatku [Copy List with Random Pointer](problem:0138#preplitanje) je ovo bilo i najbrže rešenje.

## Kada ne pomaže

- **Graf**, ne lista. Čvor sa više suseda nema jedno „sledeće“ mesto za kopiju. Tu ostaje mapa.
- **Lista koju drugi čitaju istovremeno.** Za vreme rada lista je privremeno pokvarena: ko je čita između prvog i trećeg prolaza, vidi duplirane čvorove.
- **Lista koja se ne sme menjati**, na primer jer je pozajmljena samo za čitanje. Preplitanje menja original, makar privremeno.

## Na šta paziti

- **Original mora da se vrati.** Zaboravljen treći prolaz ili pogrešno razdvajanje kvari polaznu listu, a provera to obično traži.
- **Kraj liste.** Poslednja kopija dobija `next = None`; razdvajanje ne sme da traži original posle poslednjeg.
- **Random na samog sebe** radi sam od sebe: X.random = X, pa X′.random = X.next = X′.
- **U Rustu** se uz `Rc<RefCell<..>>` pazi da se isti čvor ne pozajmi istovremeno za čitanje i pisanje. U drugom prolazu se original čita, a kopija piše, pa se to ne dešava ni kad je random sam čvor. Ako je `random` slaba veza ([Weak](pojam:weak)), lista je i dalje jedini vlasnik, pa ubacivanje ne pravi krug jakih veza.
