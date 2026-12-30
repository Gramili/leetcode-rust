---
title: Round robin
serbian: Kružni raspored
summary: Učesnici dolaze na red ukrug, svaki po jedan korak, pa niko ne čeka da neko drugi završi sve svoje.
related: red, raspored-sa-razmakom, vecdeque, preplitanje, ciklus-i-korak, simulacija, spajanje-sortiranih-nizova, retain, impl-iterator
---
## Ideja

Više učesnika ima posla, a radi samo jedan radnik. Najprostije je završiti sve od prvog, pa sve od drugog. Tada onaj ko je stigao sa jednim sitnim poslom čeka da se završi hiljadu tuđih.

Kružni raspored to menja jednim pravilom: **svako dobija po jedan korak, pa red prelazi na sledećeg, a posle poslednjeg dolazi opet prvi.** Ko više nema posla, ispada iz kruga.

```niz
poslovi A | [a1] [a2] [a3]
poslovi B | (b1)
poslovi C | {c1} {c2}
redom, jedan po jedan | [a1] [a2] [a3] (b1) {c1} {c2}
kružno | [a1] (b1) {c1} [a2] {c2} [a3]
```

U poslednjem redu B je gotov posle drugog koraka, a ne posle četvrtog. Ukupan posao je isti, samo je drugačije poređan.

## Oblik sa redom

[Red](pojam:red) čuva i ko učestvuje i kojim redosledom. Skini prvog, uradi jedan korak, i ako mu je ostalo posla, vrati ga na kraj:

```rust
use std::collections::VecDeque;

fn round_robin<T>(sources: Vec<Vec<T>>) -> Vec<T> {
    let mut waiting: VecDeque<_> = sources.into_iter().map(Vec::into_iter).collect();
    let mut out = Vec::new();
    while let Some(mut source) = waiting.pop_front() {
        // Prazan izvor vrati None, i tada se ne vraća u red.
        if let Some(item) = source.next() {
            out.push(item);
            waiting.push_back(source);
        }
    }
    out
}

let jobs = vec![vec!["a1", "a2", "a3"], vec!["b1"], vec!["c1", "c2"]];
assert_eq!(round_robin(jobs), ["a1", "b1", "c1", "a2", "c2", "a3"]);
```

Svaki korak je O(1), bez obzira na to koliko je učesnika. Isto rešenje, kao iterator koji staje posle svakog elementa, je u zadatku [Zigzag Iterator](problem:0281#red).

## Zašto redosled ostaje isti

U jednom krugu svako jednom bude na čelu i jednom ode na kraj. Odlaze istim redom kojim su bili na čelu, pa je na početku sledećeg kruga redosled isti kao na početku prethodnog. Ko je ispao, samo nedostaje; ostali se ne ispremeštaju.

Iz toga sledi i koliko se najduže čeka: između dva svoja koraka učesnik sačeka najviše po jedan korak svakog drugog. Sa k učesnika to je najviše k − 1 korak, ma koliko posla drugi imali. To je ono što se zove **pravednost**.

## Oblik sa mestom

Kad su svi učesnici poznati unapred, ne moraju da se sele. Dovoljan je broj onog ko je na redu, a sledeći je `(turn + 1) % n`, kao u [ciklusu](pojam:ciklus-i-korak). Teškoća su oni koji ispadaju:

- ako ostanu na mestu, preskaču se u svakom krugu iznova, pa krug košta k i kad radi samo jedan;
- ako se izbace odmah, svi iza njih se pomeraju za jedno mesto;
- ako se izbace **na kraju kruga**, jednim [retain](pojam:retain), cena je najviše jedan pregled po koraku koji je krug upravo uradio.

Sva tri oblika su upoređena u zadatku [281](problem:0281#krugovi), sa merenjem.

```rust
let mut left = vec![("A", 3), ("B", 1), ("C", 2)];
let mut order = Vec::new();
while !left.is_empty() {
    // Jedan krug: svako po jedan korak.
    for (name, count) in &mut left {
        order.push(*name);
        *count -= 1;
    }
    // Tek sada ispadaju oni koji su završili.
    left.retain(|&(_, count)| count > 0);
}
assert_eq!(order, ["A", "B", "C", "A", "C", "A"]);
```

## Gde se sreće

- **Operativni sistem** deli procesor tako što svaki program dobije kratak odsečak vremena, pa dolazi sledeći.
- **Raspodela zahteva** na više servera: prvi zahtev prvom, drugi drugom, i ukrug. Ovde se kruži po radnicima, a ne po poslovima.
- **Poslovi više korisnika**: po jedan red za svakog korisnika, i jedan red korisnika koji nešto čekaju. Ko pošalje deset hiljada poslova ne zaustavlja ostale.
- **Preuzimanje sa više sajtova**: po jedna strana sa svakog, da se nijedan ne optereti.

## Kada ne pomaže

- **Koraci nisu jednako dugi.** Jedan korak od sekunde i jedan od milisekunde nisu jednako vredni, pa se deli vreme ili količina, a ne broj koraka.
- **Neki su važniji.** Tada treba težina (dva koraka za jednog, jedan za drugog) ili red sa prednošću, kao što je [BinaryHeap](pojam:binaryheap).
- **Traži se da prvi bude gotov što pre.** Kružni raspored sve završi kasno: A bi redom bio gotov posle trećeg koraka, a kružno tek posle šestog.
- **Isti posao mora da čeka zadat razmak.** Kružni raspored ga ne garantuje: kad ostane jedan učesnik, njegovi koraci idu jedan za drugim. Vidi [raspored sa razmakom](pojam:raspored-sa-razmakom).
- **Redosled određuju same vrednosti.** To je [spajanje sortiranih nizova](pojam:spajanje-sortiranih-nizova), gde se uzima najmanji, a ne sledeći po redu.

## Zamke

- **Vraćanje u red onog ko je završio.** Red nikad ne postane prazan, pa se petlja ne završi, ili se od njega traži posao koji nema.
- **Izbacivanje tekućeg, pa povećanje brojača.** Kad se učesnik izbaci iz niza, na njegovo mesto dođe sledeći. Ako se brojač ipak poveća, on je preskočen.
- **Prazni na početku.** Pravilo „u krugu nema praznih“ mora da važi i pre prvog koraka.

## Složenost

Sa redom: O(1) po koraku i O(k) memorije za k učesnika. Sa mestom i čišćenjem na kraju kruga: O(1) u proseku, a pojedinačan korak najviše O(k).
