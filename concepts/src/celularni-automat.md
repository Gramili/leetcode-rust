---
title: Cellular automaton
serbian: Celularni automat
summary: Mreža polja u kojoj sledeće stanje svakog polja zavisi samo od njega i suseda, a sva polja se menjaju u istom trenutku.
related: simulacija, matrica, konacni-automat, izmena-u-mestu, pakovanje-u-bite, brojanje-bitova-po-mestu, hashset, jedan-red-tabele
---
## Šta je

Celularni automat ima tri dela:

- **mrežu** polja, u redu, u ravni ili u prostoru;
- **stanje** svakog polja, iz malog skupa: živo ili mrtvo, prazno, drvo ili vatra;
- **pravilo**, isto za sva polja, koje iz stanja polja i njegovih suseda daje sledeće stanje.

U svakom koraku se pravilo primeni na sva polja **istovremeno**. Ništa drugo ne postoji: nema plana ni pregleda cele mreže. Ipak nastaju oblici koji izgledaju kao da ih neko vodi.

Koristi se za modele u kojima je sve lokalno: širenje požara, gužva na putu, rast kristala, a u igrama za pravljenje pećina i za vodu koja teče.

## Igra života

Najpoznatiji je onaj koji je 1970. smislio Džon Konvej. Polje je živo ili mrtvo i ima osam suseda. Sa tri živa suseda je u sledećem koraku živo, sa dva ostaje kakvo jeste, a inače je mrtvo. To je zadatak [Game of Life](problem:0289#zadatak).

```niz
sada: tri živa u redu | _ [1] [1] [1] _
živih suseda | 1 1 (2) 1 1
sledeći korak, isti red | _ _ {1} _ _
```

Srednje polje ostaje, krajnja umiru, a iznad i ispod sredine se rađa po jedno, jer tamo ima tri živa suseda. Od vodoravne crtice nastane uspravna, i posle dva koraka je sve kao na početku.

## Jedna dimenzija

Najprostija mreža je red, a susedi su levo i desno. Polje i dva suseda imaju 2³ = 8 mogućih stanja, pa je celo pravilo spisak od osam odgovora, dakle jedan broj od 0 do 255:

```rust
/// Bit k broja `rule` je odgovor za trojku (levo, polje, desno) = k.
fn step(cells: &[u8], rule: u8) -> Vec<u8> {
    let at = |i: usize| cells.get(i).copied().unwrap_or(0);
    (0..cells.len())
        .map(|i| {
            let left = at(i.wrapping_sub(1)); // levo od nule nema ničega
            let three = left << 2 | cells[i] << 1 | at(i + 1);
            rule >> three & 1
        })
        .collect()
}

let start = [0, 0, 0, 1, 0, 0, 0];
let one = step(&start, 90);
let two = step(&one, 90);
assert_eq!(one, [0, 0, 1, 0, 1, 0, 0]);
assert_eq!(two, [0, 1, 0, 0, 0, 1, 0]);
```

Pravilo 90 iz jednog polja crta trougao sastavljen od trouglova. Sva pravila sa malo stanja mogu ovako da se zapišu u tabelu, pa se umesto uslova čita odgovor.

## Istovremena promena

Program obrađuje polja jedno po jedno, a pravilo traži da se sva promene odjednom. Ako se novo stanje upiše odmah, sledeći sused ga pročita kao staro, i rezultat je pogrešan:

```rust
/// Isto pravilo 90, ali sa upisom u isti red.
fn careless(cells: &mut [u8]) {
    for i in 0..cells.len() {
        let left = if i > 0 { cells[i - 1] } else { 0 };
        let right = cells.get(i + 1).copied().unwrap_or(0);
        cells[i] = left ^ right;
    }
}

let mut cells = [0, 0, 0, 1, 0, 0, 0];
careless(&mut cells);
// umesto dva polja, talas se u istom koraku razlio do kraja
assert_eq!(cells, [0, 0, 1, 1, 1, 1, 1]);
```

Staro stanje zato mora negde da ostane dok ga susedi ne pročitaju. Četiri mesta za njega:

| Gde | Dodatna memorija | Primer |
|---|---|---|
| druga mreža | cela mreža | [kopija table](problem:0289#kopija) |
| slobodan bit u istom polju | ništa | [drugi bit](problem:0289#drugi_bit) |
| samo prethodni red | jedan red | [red u jednom broju](problem:0289#red_bitova) |
| skup živih polja | po živom polju | [samo živa polja](problem:0289#ziva_polja) |

Kad se radi mnogo koraka, uobičajene su dve mreže koje menjaju uloge posle svakog. Ništa se ne kopira:

```rust
let (mut now, mut next) = (vec![0, 1, 1, 0], vec![0; 4]);
for _ in 0..3 {
    for i in 0..now.len() {
        next[i] = now[(i + 1) % now.len()]; // pravilo: uzmi desnog suseda
    }
    std::mem::swap(&mut now, &mut next);
}
assert_eq!(now, [0, 0, 1, 1]);
```

## Šta je na ivici

Pravilo gleda susede, a polje na ivici ih nema sve. Mora da se odluči šta je van mreže:

- **mrtvo zauvek**, kao u zadatku; najjednostavnije je dodati okvir;
- **krug**: levo od prve kolone je poslednja. Indeks se računa po modulu;
- **nema ivice**: čuva se skup živih polja, sa koordinatama koje smeju da budu i negativne.

Izbor menja rezultat. Oblik koji putuje se na mrtvoj ivici razbije, u krugu se vrati sa druge strane, a bez ivice ode.

## Kako se ubrzava

- **Više polja u jednom broju.** Kad je stanje jedan bit, 32 ili 64 polja se obrade istom operacijom. Broj suseda se tada računa [po mestima](pojam:brojanje-bitova-po-mestu), a ne po poljima.
- **Samo ono što može da se promeni.** Polje čija se okolina u prošlom koraku nije promenila neće se promeniti ni u ovom.
- **Uporedo.** Nova mreža zavisi samo od stare, pa delove mogu da računaju različite niti, bez brave.

## Ponavljanje

Konačna mreža ima konačno mnogo stanja, a sledeće zavisi samo od sadašnjeg. Zato se niz stanja pre ili posle vrti u krug. Ako se traži stanje posle milijardu koraka, dovoljno je naći krug i uzeti ostatak pri deljenju sa njegovom dužinom. Broj mogućih stanja je ipak ogroman, pa krug može da bude predug da bi se dočekao.

## Na šta paziti

- **Broji li polje i sebe?** Kad se sabira ceo kvadrat 3 × 3, sopstveno stanje mora da se oduzme.
- **Četiri ili osam suseda.** Susedstvo je deo pravila, i nije svuda isto.
- **Obe mreže iste veličine i očišćene.** Kad mreže menjaju uloge, u novoj stoji pretprošlo stanje, pa svako polje mora da se upiše, i ono koje je mrtvo.
