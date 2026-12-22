---
title: Reverse Polish notation
serbian: Obrnuta poljska notacija
summary: Zapis izraza u kom operator stoji iza svojih operanada, pa nisu potrebne ni zagrade ni pravila prednosti.
related: stek, rastavljanje-po-gramatici, rekurzija, od-dece-ka-roditelju, obilazak-stabla, parse, match
---
## Šta je to

U uobičajenom zapisu operator stoji **između** operanada: `3 + 4`. U obrnutoj poljskoj notaciji (engleski: *reverse Polish notation*, skraćeno RPN, ili *postfix*) stoji **iza** njih: `3 4 +`. Ime dolazi od poljskog logičara Jana Lukašijeviča, koji je smislio zapis sa operatorom ispred (`+ 3 4`); ovde je obrnuto.

Isti izraz u oba zapisa:

| Običan zapis | Obrnuta poljska notacija |
|---|---|
| `3 + 4` | `3 4 +` |
| `(2 + 1) * 3` | `2 1 + 3 *` |
| `2 + 1 * 3` | `2 1 3 * +` |
| `4 + 13 / 5` | `4 13 5 / +` |
| `(5 - 2) - 1` | `5 2 - 1 -` |
| `5 - (2 - 1)` | `5 2 1 - -` |

Druga i treća vrsta pokazuju glavnu prednost: u običnom zapisu razliku prave zagrade i pravilo da množenje ide pre sabiranja. U obrnutoj poljskoj notaciji redosled računanja je zapisan **samim redosledom znakova**, pa zagrade i pravila prednosti ne postoje.

## Kako se računa

Čita se sleva nadesno, uz jedan [stek](pojam:stek) brojeva:

- broj ide na stek;
- operator skida dva broja sa vrha, primeni se na njih, i rezultat vrati na stek.

Na kraju ispravnog izraza na steku je tačno jedan broj, i to je vrednost. Za `2 1 + 3 *`:

```niz
pročitano 2 | [2]
pročitano 1 | 2 [1]
pročitano + | [3]
pročitano 3 | 3 [3]
pročitano * | {9}
```

Svaki znak se obradi jednom, pa je vreme O(n), a stek je najviše oko n/2 brojeva.

```rust
fn eval(text: &str) -> i32 {
    let mut stack: Vec<i32> = Vec::new();
    for token in text.split_whitespace() {
        let value = match token {
            "+" | "-" | "*" | "/" => {
                // Gornji broj je napisan kasnije, pa je desni operand.
                let right = stack.pop().unwrap();
                let left = stack.pop().unwrap();
                match token {
                    "+" => left + right,
                    "-" => left - right,
                    "*" => left * right,
                    _ => left / right,
                }
            }
            number => number.parse().unwrap(),
        };
        stack.push(value);
    }
    stack[0]
}

assert_eq!(eval("2 1 + 3 *"), 9);
assert_eq!(eval("4 13 5 / +"), 6);
assert_eq!(eval("5 2 1 - -"), 4);
// Broj sa minusom nije operator.
assert_eq!(eval("-3 4 *"), -12);
```

## Zašto stek radi

Operator uvek deluje na **dva poslednja završena** podizraza ispred sebe. Kad se pročita `*` u `2 1 + 3 *`, ispred njega su završeni podizrazi `2 1 +` i `3`, a njihove vrednosti su baš dva broja na vrhu steka. To važi zato što svaki završen podizraz na steku ostavi tačno jedan broj: broj ostavi sebe, a operator od dva napravi jedan.

Ista misao daje i proveru ispravnosti. Neka brojač raste za jedan kod broja, a pada za jedan kod operatora. Izraz je ispravan ako brojač pre svakog operatora iznosi bar 2, a na kraju tačno 1.

## Izraz kao stablo

Svaki izraz je [binarno stablo](pojam:binarno-stablo): operator je čvor, a operandi su njegova deca. Obrnuta poljska notacija je zapis tog stabla redom **levo, desno, čvor**, dakle [obilazak](pojam:obilazak-stabla) postorder. Računanje je zato tehnika [od dece ka roditelju](pojam:od-dece-ka-roditelju): čvor dobija vrednost tek kad su obe dece gotova.

Odatle i drugi način računanja: poslednji znak je koren. Ako je broj, to je ceo izraz. Ako je operator, ispred njega je zapisan desni operand, a ispred desnog levi. [Rekurzija](pojam:rekurzija) koja čita od kraja izračuna desni, pa levi, pa primeni operator. To je [rastavljanje po gramatici](pojam:rastavljanje-po-gramatici) sa jednim pravilom: izraz je broj, ili izraz, izraz, operator.

```rust
fn eval(tokens: &[&str], end: &mut usize) -> i64 {
    *end -= 1;
    let token = tokens[*end];
    let Ok(number) = token.parse() else {
        let right = eval(tokens, end);
        let left = eval(tokens, end);
        return if token == "+" { left + right } else { left * right };
    };
    number
}

let tokens = ["2", "1", "3", "*", "+"];
assert_eq!(eval(&tokens, &mut tokens.len()), 5);
```

Ovo je kraće za opis, ali dubina rekurzije je dubina stabla. Kod `1 1 + 1 + 1 + ...` sa 10.000 znakova to je 5.000 poziva, dok stek brojeva sve vreme ima dva.

## Gde se sreće

- **Kalkulatori.** HP kalkulatori decenijama rade u ovom zapisu: nema tastera za zagrade, a međurezultat se vidi odmah.
- **Programski jezici.** Forth i PostScript se pišu ovako. Bajtkod Jave, Pythona i WebAssembly-ja je u suštini isto: instrukcije skidaju operande sa steka i vraćaju rezultat.
- **Formule u programima.** Kad korisnik upiše `(a + b) * c`, program ga obično prvo prevede u obrnutu poljsku notaciju (Dijkstrin algoritam ranžirne stanice, *shunting yard*), pa tek onda računa. Prevođenje se uradi jednom, a računanje mnogo puta, za različite vrednosti promenljivih.

## Zamke

- **Redosled operanada.** Sa steka prvo izlazi **desni** operand. `5 2 -` je 3, a ne −3. Kod sabiranja i množenja greška se ne vidi, pa je testovi sa samo tim operatorima ne otkriju.
- **Negativni brojevi.** `-11` je broj, a `-` operator. Provera prvog znaka (`starts_with('-')`) ih meša; porede se celi znakovi.
- **Deljenje.** Rust `/` nad celim brojevima odseca ka nuli: `-7 / 2` je −3. Ako zapis traži zaokruživanje naniže, treba `div_euclid` ili ručna ispravka.
- **Prekoračenje.** `i32::MIN / -1` i veliki proizvodi prekidaju program u probnom prevođenju. Kad ulaz dolazi od korisnika, koristi se `checked_*` i vraća greška.
- **Neispravan izraz.** Operator bez dva broja, ili više brojeva na kraju. Program koji čita tuđ unos to proverava, umesto da pozove `unwrap`.

Na delu: [zadatak 150, rešenje sa stekom](problem:0150#stek). Kako dva steka iz običnog zapisa dobiju redosled računanja, uz prednost množenja, pokazuje [zadatak 227](problem:0227#dva_steka).
