---
title: Doubling
serbian: Udvostručavanje
summary: Korak se u svakom krugu udvostruči, pa se i do ogromnih vrednosti stiže za nekoliko desetina koraka.
related: binarna-pretraga, pomeranje-bitova, operacije-nad-bitovima, rekurzija, matematika, brzo-stepenovanje, stepenovanje-matrice, binarno-podizanje, podskupovi, grejov-kod, eksponencijalna-pretraga
---
## Ideja

Broj sabran sam sa sobom postaje dvostruko veći. Ako se to ponavlja, vrednosti rastu vrlo brzo:

```niz
posle k koraka | 1:0 2:1 4:2 8:3 16:4 32:5 64:6 128:7
```

Posle 10 koraka se stigne do hiljadu, posle 20 do milion, a posle 30 do milijarde. Kad god posao može da se podeli na komade veličine 1, 2, 4, 8, umesto n koraka ih je potrebno oko log n.

## Sastavljanje broja od stepena dvojke

Svaki pozitivan ceo broj je zbir različitih stepena dvojke: 13 = 8 + 4 + 1. To je isto što i njegov binarni zapis, `1101`. Zato se svaki umnožak može sastaviti od udvostručenih komada:

```rust
/// a * b bez množenja: sabiraju se udvostručeni komadi broja a.
fn multiply(a: u32, mut b: u32) -> u32 {
    let (mut chunk, mut sum) = (a, 0);
    while b > 0 {
        if b & 1 == 1 {
            sum += chunk; // ovaj stepen dvojke ulazi u zbir
        }
        chunk += chunk;
        b >>= 1;
    }
    sum
}

assert_eq!(multiply(7, 13), 91); // 7 * (8 + 4 + 1)
```

Za b = 13 su dovoljna četiri kruga umesto trinaest sabiranja.

## Obrnuto: deljenje

Kad se količnik ne zna, kreće se od najvećeg komada koji staje. U zadatku [Divide Two Integers](problem:0029#udvostrucavanje) se delilac udvostručuje dok staje u ostatak, oduzme se, i postupak se ponovi. Najveći komad je uvek veći od polovine ostatka, pa se ostatak u svakom krugu bar prepolovi.

```rust
fn divide(mut rest: u32, step: u32) -> u32 {
    let mut quotient = 0;
    while rest >= step {
        let (mut chunk, mut times) = (step, 1);
        while rest - chunk >= chunk {
            chunk += chunk;
            times += times;
        }
        rest -= chunk;
        quotient += times;
    }
    quotient
}

assert_eq!(divide(100, 7), 14); // 8 + 4 + 2
```

## Stepenovanje

Isti trik radi i sa množenjem. Umesto sabiranja broja sa sobom, množi se sam sa sobom, i izložilac se prepolovi:

```rust
/// base na exponent, u oko log(exponent) množenja.
fn power(mut base: u64, mut exponent: u32) -> u64 {
    let mut result = 1;
    while exponent > 0 {
        if exponent & 1 == 1 {
            result *= base;
        }
        exponent >>= 1;
        if exponent > 0 {
            base *= base;
        }
    }
    result
}

assert_eq!(power(3, 13), 3_u64.pow(13));
```

Više o tome je na stranici [Brzo stepenovanje](pojam:brzo-stepenovanje), a na delu je u zadatku [Pow(x, n)](problem:0050#kvadriranje).

## Skok koji se udvostručuje

Kad svako mesto vodi na tačno jedno sledeće, udvostručiti može i sam korak: iz tabele za jedan korak nastane tabela za dva, pa za četiri. Tako milijardu koraka zameni tridesetak skokova. To ima svoje ime i svoju stranicu, [Binary lifting](pojam:binarno-podizanje).

## Spisak koji se udvostručuje

Ponekad se ne udvostručuje broj, nego ceo spisak. U zadatku [Subsets](problem:0078#udvostrucavanje) svaki novi element napravi kopiju svih dosadašnjih [podskupova](pojam:podskupovi). Posle n elemenata ih je 2ⁿ. Isti rast koji je gore bio prednost ovde je upozorenje: toliki je i sam rezultat. Kad se element ponavlja, kopira se samo poslednji dodat deo spiska, pa rast prestaje da bude dvostruk: vidi [Subsets II](problem:0090#udvostrucavanje).

Kopija ne mora da bude ista. U zadatku [Counting Bits](problem:0338#udvostrucavanje) se gotov početak niza prepiše iza sebe, a svaki broj uveća za jedan, jer brojevi od 2ᵏ do 2ᵏ⁺¹ − 1 imaju tačno jednu jedinicu više od onih ispod 2ᵏ. Pošto se čita samo gotov deo, prevodilac sabira više mesta jednom naredbom.

## Skokovi kroz sortiran niz

Udvostručavanje pomaže i kad se traži granica, a ne zna se koliko je daleko. Skače se 1, 2, 4, 8 mesta dok uslov važi. Kad prestane, granica je između poslednja dva skoka, i nađe se [binarnom pretragom](pojam:binarna-pretraga).

```niz
skokovi od mesta 0 | [5] (5) (5) 5 (5) 5 5 8 {8}
```

Prvi skok koji promaši je na mesto 8, a poslednji uspešan je bio na mesto 4. Pretražuje se samo deo između njih.

```rust
/// Koliko uzastopnih jednakih ima na početku sortiranog niza.
fn run_length(nums: &[i32]) -> usize {
    let mut step = 1;
    while step < nums.len() && nums[step] == nums[0] {
        step *= 2;
    }
    let from = step / 2;
    let to = step.min(nums.len());
    from + nums[from..to].partition_point(|&x| x == nums[0])
}

assert_eq!(run_length(&[5, 5, 5, 5, 5, 5, 5, 8, 8]), 7);
assert_eq!(run_length(&[1, 2, 3]), 1);
```

Cena zavisi od udaljenosti granice, a ne od dužine niza. Ako je granica blizu, posao je gotov u dva ili tri koraka. Postupak se naziva i [eksponencijalna pretraga](pojam:eksponencijalna-pretraga), a koristi ga jedno od rešenja za [Remove Duplicates](problem:0026#skokovi).

## Rast niza

`Vec` koristi istu ideju. Kad se popuni, zauzme dvostruko veću memoriju i preseli elemente. Selidba je skupa, ali je sve ređa: za milion dodavanja ih ima dvadesetak. Zato je dodavanje u proseku O(1). Više o tome: [Vec](pojam:vec).

## Prekoračenje

Vrednost koja se udvostručuje brzo stigne do granice tipa. Uslov napisan na najprirodniji način tada pukne baš u proveri:

```rust
let rest = 4_000_000_000_u32;
let chunk = 3_000_000_000_u32;

assert_eq!(chunk.checked_add(chunk), None); // chunk + chunk ne staje u u32
assert!(rest - chunk < chunk);              // isto pitanje, bez prekoračenja
```

Uslovi `chunk + chunk <= rest` i `chunk <= rest - chunk` znače isto, ali drugi ne pravi broj veći od onih koji već postoje.

## Samo sa označenim 32-bitnim brojevima

Zadatak [29](problem:0029#zadatak) pretpostavlja okruženje koje čuva samo vrednosti iz opsega `i32`. Rešenja na toj stranici koriste `u32`, koji je takođe 32-bitni, ali sadrži i brojeve van tog opsega.

Najstroža varijanta radi sa **negativnim** brojevima. Njih u `i32` ima jedan više, pa svaki pozitivan broj ima negativan par, a obrnuto ne važi. Sve je isto, samo je ogledalo: komad staje kad je **veći ili jednak** ostatku.

```rust
fn divide(dividend: i32, divisor: i32) -> i32 {
    let negative = (dividend < 0) != (divisor < 0);

    // Oba broja postaju negativna; to uvek staje u i32.
    let mut rest = if dividend > 0 { -dividend } else { dividend };
    let step = if divisor > 0 { -divisor } else { divisor };

    // I količnik se skuplja kao negativan.
    let mut quotient = 0;
    while rest <= step {
        let (mut chunk, mut times) = (step, -1);
        while rest - chunk <= chunk {
            chunk += chunk;
            times += times;
        }
        rest -= chunk;
        quotient += times;
    }

    if negative {
        quotient
    } else {
        // Jedino -2147483648 nema pozitivan par.
        quotient.checked_neg().unwrap_or(i32::MAX)
    }
}

assert_eq!(divide(10, 3), 3);
assert_eq!(divide(7, -3), -2);
assert_eq!(divide(i32::MIN, -1), i32::MAX);
assert_eq!(divide(i32::MIN, 1), i32::MIN);
assert_eq!(divide(i32::MIN, i32::MIN), 1);
assert_eq!(divide(i32::MAX, i32::MIN), 0);
```

## Domet koji se udvostručuje

U zadatku [Patching Array](problem:0330#domet) se traži da svaki broj od 1 do n bude zbir nekih elemenata. Ako su pokriveni svi do r, dodavanje broja r + 1 pokrije sve do 2r + 1. Zato je i za granicu preko dve milijarde dovoljan 31 dodatak.

## Kada ne pomaže

- **Kad komadi ne mogu da se spoje.** Iz odgovora za 8 mora da se dobije odgovor za 16. Ako svaki korak zavisi od svih prethodnih, nema šta da se udvostruči.
- **Kad je n malo.** Za deset koraka je obična petlja kraća i često brža.
- **Kad vrednost mora da pogodi tačno.** Udvostručavanje preskače vrednosti između stepena dvojke, pa uvek ide u paru sa drugim korakom koji popravlja: oduzimanjem, polovljenjem ili dodavanjem jedinice.

Skokovi koji se udvostručuju nalaze i kraj grupe u zadatku [Find First and Last Position](problem:0034#skokovi), i kraj opsega uzastopnih brojeva u zadatku [Summary Ranges](problem:0228#skokovi). Cena tada zavisi od dužine grupe, a ne od dužine celog niza.

U zadatku [Decode String](problem:0394#izlaz) se udvostručuje tekst koji treba ponoviti: dodaje se sve što već postoji, pa je za 300 primeraka dovoljno devet dodavanja. Poslednje dodavanje uzme samo ostatak.

U zadatku [Maximal Square](problem:0221#bitovi) se udvostručuje strana kvadrata: četiri puna kvadrata strane s pokrivaju jedan strane 2s. Posle prvog neuspeha korak se polovi.
