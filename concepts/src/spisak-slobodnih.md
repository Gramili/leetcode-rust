---
title: Free list
serbian: Spisak slobodnih mesta
summary: Slobodna mesta u nizu su povezana u lanac, a broj sledećeg stoji baš na slobodnom mestu, pa lanac ne troši dodatnu memoriju.
related: povezana-lista, vec, direktno-adresiranje, stek, mem-replace, swap-remove, bitmaska
---
## Problem

Program deli ograničen broj mesta: redove u tabeli, veze, portove, blokove memorije. Mesto se zauzme, posle nekog vremena vrati, i treba da se koristi ponovo. Pitanje je kako se nalazi neko slobodno.

Pregled svih mesta je O(n), i najsporiji je baš kad je skoro sve zauzeto. Poseban spisak slobodnih brojeva je brz, ali traži još jedan niz iste veličine.

Zapažanje koje štedi taj niz: **slobodno mesto je prazno**. U njemu nema podatka, pa može da nosi broj sledećeg slobodnog mesta.

## Kako radi

Jedna promenljiva, obično `head`, pamti prvo slobodno mesto. Na svakom slobodnom piše koje je sledeće, a na poslednjem piše oznaka za kraj.

```niz
na početku, head = 0       | [1] 2 3 4 kraj
izdati su 0 i 1, head = 2  | x x [3] 4 kraj
vraćen je 0, head = 0      | [2] x 3 4 kraj
```

- **Uzimanje** skida prvo mesto sa lanca: `head` postaje broj koji je na njemu pisao.
- **Vraćanje** stavlja mesto na početak lanca: na njega se upiše dosadašnji `head`, a `head` postane to mesto.

Oba su O(1) u najgorem slučaju. To je [stek](pojam:stek) napravljen kao [povezana lista](pojam:povezana-lista), samo što su umesto pokazivača brojevi mesta u nizu.

```rust
const END: usize = usize::MAX;

enum Slot {
    Taken(&'static str),
    Free(usize), // sledeće slobodno mesto
}

struct Table {
    slots: Vec<Slot>,
    head: usize,
}

impl Table {
    fn put(&mut self, value: &'static str) -> usize {
        let at = self.head;
        if at == END {
            // slobodnih nema: niz raste za jedno mesto
            self.slots.push(Slot::Taken(value));
            return self.slots.len() - 1;
        }
        if let Slot::Free(next) = self.slots[at] {
            self.head = next;
        }
        self.slots[at] = Slot::Taken(value);
        at
    }

    fn remove(&mut self, at: usize) {
        // samo zauzeto mesto sme u lanac
        if let Slot::Taken(_) = self.slots[at] {
            self.slots[at] = Slot::Free(self.head);
            self.head = at;
        }
    }
}

let mut table = Table { slots: Vec::new(), head: END };
assert_eq!([table.put("a"), table.put("b"), table.put("c")], [0, 1, 2]);
table.remove(0);
table.remove(2);
table.remove(2); // drugi put ne radi ništa

// Poslednje vraćeno mesto se izdaje prvo, a tek kad nestane slobodnih niz raste.
assert_eq!([table.put("d"), table.put("e"), table.put("f")], [2, 0, 3]);
```

## Zašto je tačno

Posle svake operacije važi jedno pravilo: lanac od `head` prolazi kroz svako slobodno mesto **tačno jednom**, a kroz zauzeta nijednom. Uzimanje skida prvu kariku, i ona postaje zauzeta. Vraćanje dodaje mesto kog u lancu nije bilo. Ni jedno ni drugo ne dira ostale karike.

## Zamka: dvaput vraćeno mesto

Pravilo se kvari ako se vrati mesto koje je već slobodno. Na njega se upiše dosadašnji početak, od kog se lancem opet stiže do njega. Lanac se zatvori u krug, ostala slobodna mesta se izgube, a ista se izdaju iznova i iznova:

```rust
let end = usize::MAX;
let mut next = vec![1, 2, end]; // sva tri mesta su slobodna: 0, 1, 2
let mut head = 0;

// Pogrešno: mesto 1 se vraća bez provere, a već je u lancu.
next[1] = head;
head = 1;

let mut given = Vec::new();
for _ in 0..5 {
    given.push(head);
    head = next[head]; // bez oznake „zauzeto“, da se vidi krug
}
assert_eq!(given, [1, 0, 1, 0, 1]);
```

Zato na zauzetom mestu mora da stoji nešto po čemu se ono prepoznaje: posebna vrednost, varijanta u [enum](pojam:enum)-u ili poseban bit. Oznaka za kraj lanca i oznaka za zauzeto moraju da budu **različite**, inače poslednje slobodno mesto izgleda kao zauzeto.

Provera ne hvata jedan slučaj: mesto je vraćeno, izdato drugom, pa ga prvi vrati još jednom. Tada mesto jeste zauzeto, samo ne od njega. Lek je brojač na svakom mestu, i to je [slab sa generacijama](celina:data_structures/slab_generations).

## Kojim redom se mesta izdaju

Poslednje vraćeno se izdaje prvo. Njegova memorija je najverovatnije još u procesorskom kešu, pa je to brzo. Dve stvari zato nisu ispunjene:

- **Ne dobija se najmanje slobodno mesto.** Kad je to važno, služe bitovi u spratovima, gde svaki viši bit kaže ima li ispod slobodnih.
- **Vraćeno mesto ne miruje.** Kad stari korisnik još može da ga pomene, bolji je red, u kom vraćeno mesto čeka najduže.

Sve tri mogućnosti su uporedo u zadatku [379. Design Phone Directory](problem:0379#spisak).

## Gde se sreće

- **Dodela memorije.** Oslobođeni blokovi iste veličine stoje u lancu, a pokazivač na sledeći je upisan u sam blok. Greška sa krugom se tamo zove „double free“.
- **Baze podataka.** Oslobođene stranice fajla se povežu u lanac, pa se koriste pre nego što fajl poraste.
- **Igre i simulacije.** Predmeti stalno nastaju i nestaju, a mesta u nizu ostaju ista.

## Kada ne treba

- Kad se mesta nikad ne vraćaju pojedinačno, dovoljan je brojač.
- Kad niko ne pamti broj mesta, [swap_remove](pojam:swap-remove) drži niz bez rupa, pa slobodnih mesta u sredini i nema. Obilazak je tada brži, jer se ne preskaču prazna.
