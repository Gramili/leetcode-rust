---
title: Knuth-Morris-Pratt
serbian: Knut-Moris-Pratov algoritam
summary: Traži reč u tekstu bez vraćanja unazad, jer unapred zna kako se reč preklapa sama sa sobom.
related: gruba-sila, kotrljajuci-hes, konacni-automat, tekst, palindrom, str-find, shift-and
---
## Čemu služi

Nalazi reč dužine m u tekstu dužine n za O(m + n), i u najgorem slučaju. [Gruba sila](pojam:gruba-sila) za isto može da potroši m · n koraka. Skraćeno se zove **KMP**.

Njegova pomoćna tabela je korisna i sama za sebe. Odgovara na pitanja o ponavljanju u tekstu: koliki mu je period, da li je sastavljen od istih delova, koliko se početak poklapa sa krajem.

## Šta se zna posle neuspeha

Reč `aabaaf` je postavljena ispod teksta. Pet slova se poklopilo, šesto nije:

```niz
tekst | {a} {a} {b} {a} {a} (b) a a f
reč | {a} {a} {b} {a} {a} (f)
```

Pročitanih pet slova nije nepoznat tekst. To je `aabaa`, početak same reči. Zato se bez gledanja u tekst zna gde reč sme da se pomeri: tamo gde se njen početak poklapa sa krajem pročitanog.

```niz
tekst | a a b {a} {a} [b] a a f
reč | _ _ _ {a} {a} [b] a a f
```

Dva slova su već potvrđena, i nastavlja se od istog mesta u tekstu.

## Granica

**Granica** teksta je deo koji je istovremeno i njegov početak i njegov kraj, a nije ceo tekst. Tekst `aabaa` ima dve: `aa` i `a`. Tabela za svaki početak reči čuva dužinu **najduže**:

```niz
reč | a a b a a f
border | 0 1 0 1 [2] 0
```

Najduža granica znači najmanje pomeranje. Ako bi se uzela kraća, reč bi se pomerila dalje i mogla bi da preskoči pogodak.

## Pravljenje tabele

Ako je poznata najduža granica dela pre slova `i`, dužine `len`, za deo sa tim slovom postoje dve mogućnosti:

- sledeće slovo produžava granicu, pa je nova dužina `len + 1`;
- ne produžava je, pa se proba sledeća kraća granica.

Sledeća kraća je **granica granice**, a ona je već upisana: `border[len - 1]`.

```rust
/// border[i] je dužina najduže granice dela word[..=i].
fn borders(word: &[u8]) -> Vec<usize> {
    let mut border = vec![0; word.len()];
    let mut len = 0;
    for i in 1..word.len() {
        while len > 0 && word[i] != word[len] {
            len = border[len - 1];
        }
        if word[i] == word[len] {
            len += 1;
        }
        border[i] = len;
    }
    border
}

assert_eq!(borders(b"aabaaf"), [0, 1, 0, 1, 2, 0]);
assert_eq!(borders(b"ababab"), [0, 0, 1, 2, 3, 4]);
assert_eq!(borders(b"abc"), [0, 0, 0]);
```

## Pretraga

Ista petlja, samo se reč poredi sa tekstom umesto sa sobom. Sva pojavljivanja, uključujući i preklopljena:

```rust
# fn borders(word: &[u8]) -> Vec<usize> {
#     let mut border = vec![0; word.len()];
#     let mut len = 0;
#     for i in 1..word.len() {
#         while len > 0 && word[i] != word[len] { len = border[len - 1]; }
#         if word[i] == word[len] { len += 1; }
#         border[i] = len;
#     }
#     border
# }
fn find_all(text: &str, word: &str) -> Vec<usize> {
    let word = word.as_bytes();
    let border = borders(word);
    let mut found = Vec::new();
    let mut matched = 0;
    for (i, byte) in text.bytes().enumerate() {
        while matched > 0 && byte != word[matched] {
            matched = border[matched - 1];
        }
        if byte == word[matched] {
            matched += 1;
        }
        if matched == word.len() {
            found.push(i + 1 - matched);
            // Kraj pogotka može da bude početak sledećeg.
            matched = border[matched - 1];
        }
    }
    found
}

assert_eq!(find_all("aabaabaaf", "aabaaf"), [3]);
assert_eq!(find_all("aaaa", "aa"), [0, 1, 2]);
assert_eq!(find_all("abc", "x"), []);
```

## Poklapanje na samom kraju

Pretraga gleda kada `matched` dostigne dužinu reči. Nekad je korisnija njegova vrednost **posle poslednjeg slova**: to je najduži kraj teksta koji je početak reči. Tako se nalazi koliko se dva izvoda iz istog dnevnika preklapaju.

U zadatku [Shortest Palindrome](problem:0214#kmp) je tekst isti kao reč, samo obrnut. Poklapanje na kraju je tada najduži početak koji je palindrom. Tu je objašnjen i poznatiji zapis sa spojenim tekstom, i zašto mu je potreban razdvajač.

## Zašto je linearno

Petlja `while` može za jedno slovo da napravi više koraka. Ali svaki od njih **smanjuje** `matched`, a on poraste najviše za jedan po slovu teksta. Ne može se potrošiti više nego što je skupljeno, pa svih smanjenja zajedno ima najviše n.

Isti način računanja se koristi kod [kliznog prozora](pojam:klizni-prozor): ne gleda se koliko traje jedan krug, nego koliko svi zajedno.

## Period teksta

Ako tekst dužine n ima najdužu granicu dužine b, njegov najmanji period je n − b. Pomeren za toliko, poklapa se sam sa sobom:

```niz
ababab | a b [a] [b] [a] [b]
pomeren za 2 | _ _ [a] [b] [a] [b]
```

Ako period deli dužinu, tekst je sastavljen od ponovljenih jednakih delova: `ababab` ima n = 6 i b = 4, pa je period 2 i tekst je `ab` tri puta. Važi i obrnuto: kod ponovljenog teksta najmanji period uvek deli dužinu. Dokaz je uz zadatak [Repeated Substring Pattern](problem:0459#kmp), a tamo se vidi i kad je za isto pitanje brže nekoliko običnih poređenja.

## Veza sa automatom

Broj `matched` je stanje, a svako slovo teksta ga menja po unapred poznatom pravilu. To je [konačni automat](pojam:konacni-automat) u kom se prelazi ne upisuju svi, nego se računaju pomoću tabele granica.

## Kada ga ne koristiti

- **Za običnu pretragu** u programu služi [str::find](pojam:str-find). Takođe je linearan, ne traži tabelu i često preskače slova.
- **Na običnom tekstu** nema prednost nad jednostavnijim postupcima, jer se delimična poklapanja retko dešavaju. KMP uvek pročita svako slovo.

Prednost mu je kad tekst **stiže deo po deo**: nikad ne traži slovo koje je već prošlo.

## Na šta paziti

- **Ceo deo nije svoja granica.** Zato petlja za tabelu kreće od 1, a `border[0]` je 0.
- **Uslov `matched > 0` ide prvi**, jer bi inače `matched - 1` otišlo ispod nule.
- **Posle neuspeha se ostaje na istom slovu teksta.** Pomera se samo reč.

Korak po korak, sa pravljenjem tabele: [rešenje u zadatku 28](problem:0028#kmp).

Kad reč sadrži džokere, ovaj postupak ne važi. Tada pomaže [Shift-And](pojam:shift-and).
