---
title: Eulerian path
serbian: Ojlerov put
summary: Put kroz graf koji svaku vezu prelazi tačno jednom. Da li postoji vidi se iz broja veza po čvoru, a Hirholcerov postupak ga nađe u linearnom vremenu.
related: graf, pretraga-u-dubinu, vracanje-unazad, stek, kanov-algoritam, pohlepni-izbor
---
## Šta je Ojlerov put

Put kroz [graf](pojam:graf) koji svaku **vezu** prelazi tačno jednom. Kroz isti čvor sme da prođe više puta. Ako se završi tamo gde je počeo, zove se Ojlerov krug.

Ime je po Leonardu Ojleru, koji je 1736. rešio pitanje sedam mostova Kenigsberga: može li se prošetati preko svakog mosta tačno jednom? Odgovor je bio „ne“, i nije tražio isprobavanje šetnji, nego samo brojanje mostova.

Slično pitanje, put koji svaki **čvor** obilazi tačno jednom, zove se Hamiltonov put. Zvuči kao isti zadatak, a za njega se ne zna nijedan brz postupak. Zato je prvo pitanje uvek: šta mora da se obiđe jednom, veze ili čvorovi?

## Kada postoji

Kroz čvor kroz koji se samo prolazi uđe se i izađe isti broj puta. Višak može da bude samo na početku i na kraju.

Za veze sa smerom:

- **krug** postoji kad svaki čvor ima jednako ulaza i izlaza;
- **put** postoji i kad tačno jedan čvor ima jedan izlaz više (početak), a tačno jedan jedan ulaz više (kraj);
- u oba slučaja se od početka mora moći stići do svake veze.

Za veze bez smera broji se koliko ih svaki čvor dodiruje. Krug postoji kad su svi ti brojevi parni, a put kad su neparna tačno dva: to su početak i kraj. U Kenigsbergu su neparna bila sva četiri dela grada.

Za veze 0 → 1, 1 → 2, 2 → 0, 0 → 3:

```niz
čvor            | 0 1 2 3
izlaza          | (2) 1 1 0
ulaza           | 1 1 1 {1}
```

Čvor 0 ima izlaz viška, pa je početak. Čvor 3 ima ulaz viška, pa je kraj. Drugačiji put ne postoji, kojim god redom da se ide.

```rust
/// Početak Ojlerovog puta, ili None ako se brojevi ulaza i izlaza ne slažu.
/// Da li je sve povezano ovde se ne proverava.
fn start(n: usize, edges: &[(usize, usize)]) -> Option<usize> {
    let mut balance = vec![0_i32; n]; // izlazi minus ulazi
    for &(from, to) in edges {
        balance[from] += 1;
        balance[to] -= 1;
    }
    if balance.iter().any(|b| b.abs() > 1) {
        return None;
    }
    let extra: Vec<usize> = (0..n).filter(|&v| balance[v] == 1).collect();
    match extra[..] {
        // krug: može od bilo kog čvora koji ima vezu
        [] => edges.first().map(|e| e.0),
        [v] => Some(v),
        _ => None,
    }
}

assert_eq!(start(4, &[(0, 1), (1, 2), (2, 0), (0, 3)]), Some(0));
assert_eq!(start(3, &[(0, 1), (1, 2), (2, 0)]), Some(0)); // krug
assert_eq!(start(3, &[(0, 1), (0, 2)]), None);
```

Zbir svih razlika je uvek nula. Zato, kad nijedna nije veća od jedan, čvorova sa viškom izlaza ima koliko i onih sa viškom ulaza, i dovoljno je prebrojati prve.

## Zašto pohlepno kretanje nije dovoljno

Kad se ide bilo kojom slobodnom vezom, put se pre ili kasnije zaglavi. Može se zaglaviti **samo na kraju**: u svakom drugom čvoru je posle ulaska ostao bar jedan izlaz. Ali veze koje su preskočene ostaju iza.

U primeru gore, ako se iz 0 odmah ode u 3, put je gotov, a tri veze su neiskorišćene.

## Hirholcerov postupak

Preskočene veze uvek čine krugove koji se vraćaju u neki čvor na već nađenom putu. Dovoljno je da se umetnu na to mesto. Postupak (Carl Hierholzer, 1873) to radi bez umetanja, jer put zapisuje od kraja:

1. idi bilo kojom neiskorišćenom vezom dok može, i čuvaj putanju na [steku](pojam:stek);
2. kad iz čvora na vrhu nema više veza, skini ga i upiši u rezultat;
3. ako iz novog vrha ima još veza, nastavi odatle prvim korakom;
4. kad se stek isprazni, okreni rezultat.

```niz
0 pa 3, zaglavljeno   | 0 [3]
upisan 3              | [0] -> {3}
novi krug iz 0        | 0 1 2 [0] -> 3
upisani 0, 2, 1, 0    | {0} {1} {2} {0} 3
```

Poslednji red je već okrenut. Kod dopisuje na kraj niza, pa mu je rezultat 3, 0, 2, 1, 0, i tek okrenut je put.

```rust
fn euler_path(n: usize, edges: &[(usize, usize)], start: usize) -> Option<Vec<usize>> {
    let mut out = vec![Vec::new(); n];
    for &(from, to) in edges.iter().rev() {
        out[from].push(to);
    }
    let mut path = vec![start];
    let mut route = Vec::with_capacity(edges.len() + 1);
    while let Some(&at) = path.last() {
        match out[at].pop() {
            Some(to) => path.push(to),
            None => {
                path.pop();
                route.push(at);
            }
        }
    }
    route.reverse();
    // koraci puta moraju da budu baš zadate veze, svaka jednom
    let mut steps: Vec<_> = route.windows(2).map(|w| (w[0], w[1])).collect();
    let mut given = edges.to_vec();
    steps.sort_unstable();
    given.sort_unstable();
    (steps == given).then_some(route)
}

let edges = [(0, 3), (0, 1), (1, 2), (2, 0)];
assert_eq!(euler_path(4, &edges, 0), Some(vec![0, 1, 2, 0, 3]));
// dva odvojena kruga: do drugog se ne stiže
assert_eq!(euler_path(4, &[(0, 1), (1, 0), (2, 3), (3, 2)], 0), None);
// dva izlaza iz 0, a nema povratka
assert_eq!(euler_path(3, &[(0, 1), (0, 2)], 0), None);
// svi koraci bi postojali, ali 2 -> 1 dvaput, a 0 -> 1 nijednom
assert_eq!(euler_path(3, &[(0, 1), (0, 2), (2, 1), (1, 2)], 0), None);
```

## Zašto je tačno

Čvor se upiše tek kad iz njega nema više nijedne veze. Zato je sve što u konačnom putu dolazi posle njega već upisano.

Dva uzastopna člana rezultata su uvek spojena vezom. Kad se čvor v upiše, na vrhu steka je čvor iz kog se u v došlo. Ako iz njega nema više veza, upisuje se on, i veza je tu. Ako ima, od njega kreće krug. Taj krug može da se zaglavi samo tamo gde je počeo, pa se pre v opet upiše isti čvor.

Svaka veza se stavi na stek jednom i skine jednom, pa rezultat ima jedan član više nego što ima veza.

Treći primer iz koda pokazuje šta se desi kad uslovi ne važe. Upišu se 1, pa 2, pa 0. Dužina je ispravna, ali veza 2 → 1 ne postoji. Zato **sama dužina nije dovoljna provera**: ili unapred proveri ulaze i izlaze, ili na kraju uporedi korake puta sa zadatim vezama, kao u kodu. Nije dovoljno ni da svaki korak bude neka postojeća veza, jer jedna može da se javi dvaput, a druga nijednom.

## Najmanji put po abecedi

Kad puteva ima više, često se traži prvi po [leksikografskom poretku](pojam:leksikografski-poredak). Dovoljno je da se iz svakog čvora veze uzimaju od najmanje ka najvećoj. Veza koja se ne vraća u isti čvor vodi ka kraju. Ona će u rezultatu sama doći posle svih drugih iz tog čvora, jer je upisana prva.

Ceo postupak, sa kartama umesto brojeva: [Reconstruct Itinerary](problem:0332#hirholcer).

## Flerijev postupak

Drugi način je da se nijedna pogrešna veza ne uzme. Pre svakog koraka se proveri da li se posle njega može stići do svih preostalih veza. Ako ne može, uzima se druga. Put nastaje od početka i nikad se ne ispravlja, ali svaki korak traži nov obilazak grafa. Vidi [drugo rešenje istog zadatka](problem:0332#pogled_unapred).

## Složenost

| Postupak | Vreme | Memorija |
|---|---|---|
| da li postoji | O(n + e) | O(n) |
| Hirholcer | O(n + e), uz uređivanje O(n + e log e) | O(n + e) |
| Fleri | O(e · (n + e)) | O(n + e) |
| [vraćanje unazad](pojam:vracanje-unazad) | eksponencijalno | O(e) |

Ovde je n broj čvorova, a e broj veza.

## Gde se sreće

- **Crtanje bez dizanja olovke:** ploter, laser i mašina za sečenje gube vreme na prazan hod. Ako put ne postoji, traži se najmanje dodatnih veza koje ga omogućavaju.
- **Obilazak ulica:** čišćenje snega, pošta, snimanje mapa. Tu se mora proći svaka ulica, a ne svaka raskrsnica.
- **Spajanje delova u niz:** deonice bez rednih brojeva, ili kratki delovi DNK koji se preklapaju.
- **De Brojnov niz:** najkraći kružni niz cifara u kom se svaka kombinacija od k cifara javlja tačno jednom. Kombinacije su veze, a njihovi zajednički delovi čvorovi.

## Zamke

- **Veze i čvorovi.** Ako svaki čvor treba obići jednom, ovo ne pomaže.
- **Zaboravljena povezanost.** Brojevi ulaza i izlaza mogu da se slažu i kad se graf sastoji iz dva odvojena kruga.
- **Višestruke veze.** Dve iste veze su dve. Skup umesto spiska bi jednu izgubio.
- **Veze bez smera.** Svaka stoji u spisku oba čvora, pa pri korišćenju mora da se označi, da se ne bi prešla dvaput.
- **Upis pri ulasku.** Ako se čvor upiše čim se u njega dođe, rezultat je samo prvi pokušaj, bez umetnutih krugova.
