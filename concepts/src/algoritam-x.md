---
title: Algorithm X
serbian: Algoritam X
summary: Postupak za tačno pokrivanje: izaberi redove tabele tako da svaka kolona dobije tačno jednu jedinicu.
related: vracanje-unazad, najmanje-mogucnosti-prvo, sirenje-ogranicenja, matrica, n-dama
---
## Čemu služi

Mnoge zagonetke se svode na isto pitanje. Dat je spisak **uslova** i spisak **poteza**, a svaki potez ispunjava neke uslove. Treba izabrati poteze tako da svaki uslov bude ispunjen **tačno jednom**. To se zove tačno pokrivanje (exact cover).

Primeri:

- **Sudoku:** potez je „cifra 5 na polje (2, 3)“, a uslovi su „polje je popunjeno“, „red ima peticu“ i tako dalje.
- **Slaganje pločica:** potez je pločica na određenom mestu, a uslovi su „polje je pokriveno“ i „pločica je upotrebljena“.

Algoritam X je postupak koji to rešava. Opisao ga je Donald Knut, i ime je namerno skromno: to je prosto najočigledniji način.

## Kao tabela

Uslovi su kolone, potezi su redovi. Jedinica znači da potez ispunjava uslov:

```niz
A | 1 _ _ 1 _ _ 1
B | 1 _ _ 1 _ _ _
C | _ _ _ 1 1 _ 1
D | _ _ 1 _ 1 1 _
E | _ 1 1 _ _ 1 1
F | _ 1 _ _ _ _ 1
```

Traže se redovi koji zajedno u svakoj koloni imaju tačno jednu jedinicu. Ovde su to B, D i F:

```niz
B | {1} _ _ {1} _ _ _
D | _ _ {1} _ {1} {1} _
F | _ {1} _ _ _ _ {1}
```

## Kako radi

1. Ako neispunjenih uslova nema, izabrani potezi su rešenje.
2. Izaberi uslov koji može da se ispuni na **najmanje načina**.
3. Za svaki potez koji ga ispunjava: izaberi ga. Svi uslovi koje on ispunjava su gotovi, a svi drugi potezi koji ispunjavaju neki od njih otpadaju.
4. Reši ostatak na isti način. Ako ne uspe, povuci potez i probaj sledeći.

Korak 2 je pravilo [najmanje mogućnosti prvo](pojam:najmanje-mogucnosti-prvo). Ako neki uslov ne može da se ispuni nikako, ima nula načina, pa se bira odmah i grana otpada.

```rust
/// `moves[i]` je maska uslova koje potez i ispunjava.
fn exact_cover(moves: &[u32], open: u32, chosen: &mut Vec<usize>) -> bool {
    if open == 0 {
        return true; // svi uslovi su ispunjeni
    }
    // Potez sme samo ako ne dira nijedan već ispunjen uslov.
    let allowed = |i: &usize| moves[*i] & !open == 0;
    let ways = |c: &u32| {
        (0..moves.len())
            .filter(allowed)
            .filter(|&i| moves[i] & (1 << c) != 0)
            .count()
    };
    let tightest = (0..32).filter(|c| open & (1 << c) != 0).min_by_key(ways);
    let c = tightest.expect("bar jedan uslov je otvoren");

    for i in (0..moves.len()).filter(allowed) {
        if moves[i] & (1 << c) != 0 {
            chosen.push(i);
            if exact_cover(moves, open & !moves[i], chosen) {
                return true;
            }
            chosen.pop();
        }
    }
    false
}

// Tabela odozgo; krajnja leva kolona je najviši bit.
let moves = [
    0b1001001, // A
    0b1001000, // B
    0b0001101, // C
    0b0010110, // D
    0b0110011, // E
    0b0100001, // F
];
let mut chosen = Vec::new();
assert!(exact_cover(&moves, 0b111_1111, &mut chosen));
chosen.sort();
assert_eq!(chosen, [1, 3, 5]); // B, D, F
```

Ovaj oblik je dovoljan za male tabele. Broj načina se svaki put računa iznova, što je za veće presporo.

## Zašto je tačno

Izabrani uslov mora da bude ispunjen, a to može samo neki od poteza iz koraka 3. Pošto se probaju svi, nijedno rešenje ne može da se propusti.

Potezi koji otpadaju ispunjavaju neki već ispunjen uslov. Njihov izbor bi ga ispunio po drugi put, što pravilo „tačno jednom“ zabranjuje. Zato se i oni odbacuju bez gubitka.

## Plešući linkovi

Skup deo posla je izbacivanje i vraćanje redova i kolona. Knut je predložio da se jedinice tabele povežu u dvostruko povezane liste, vodoravno i uspravno. Čvor se iz takve liste izbaci promenom dva pokazivača, a vrati promenom ista dva, jer izbačeni čvor i dalje zna svoje susede. Ta izvedba se zove [Dancing links](pojam:plesuci-linkovi), skraćeno DLX.

U Rustu bi se umesto pokazivača koristili indeksi u nizovima, jer lista sa vezama u oba smera ne ide uz pravilo o jednom vlasniku.

Kad je tabela mala i pravilna, dovoljni su **brojači**: za svaki uslov koliko poteza ga još može ispuniti, a za svaki potez koliko mu uslova smeta. Tako radi rešenje u zadatku [Sudoku Solver](problem:0037#tacno_pokrivanje).

## Uslovi koji ne moraju da budu ispunjeni

Nekad uslov glasi „najviše jednom“, a ne „tačno jednom“. Kod [rasporeda dama](pojam:n-dama) na šahovskoj tabli svaki red mora da ima damu, ali dijagonala sme da ostane prazna. Takav uslov se vodi u tabeli, ali se **nikad ne bira** u koraku 2. Potezi koji bi ga ispunili po drugi put i dalje otpadaju.

## Kada ne pomaže

- **Uslov nije „tačno jednom“.** Ako je dovoljno „bar jednom“, to je drugi zadatak, pokrivanje skupa.
- **Postoji poseban, brži postupak.** Opštost ima cenu. U zadatku [Sudoku Solver](problem:0037#poredjenje) rešenje pisano baš za sudoku je u merenjima brže, iako upisuje nešto više cifara.
- **Tabela je ogromna.** Pre pretrage mora da se napravi, a broj poteza ume da bude mnogo veći od broja uslova.

## Zamke

**Povlačenje mora da bude tačan obrt izbora.** Isti potez može da bude odbačen iz više razloga. Ako se vodi samo „odbačen ili nije“, povlačenje jednog razloga ga pogrešno oslobodi. Zato se razlozi broje.

**Zaboravljen uslov.** Ako se kod sudokua izostavi „na polju je neka cifra“, postupak može da upiše dve cifre na isto polje. Svako pravilo zagonetke mora da ima svoju kolonu.

## Složenost

Tačno pokrivanje je NP-potpun zadatak: ne zna se postupak koji bi za svaku tabelu bio brz. Algoritam X je u najgorem slučaju eksponencijalan. Na zagonetkama radi dobro, jer pravilo najmanje mogućnosti rano odseca pogrešne grane.

## Gde se vidi na delu

U zadatku [Sudoku Solver](problem:0037#tacno_pokrivanje) svaki korak prikazuje pravilo koje se rešava i sva polja na kojima može da se ispuni. Vidi se i da jedan upis uvek ispuni tačno četiri pravila.
