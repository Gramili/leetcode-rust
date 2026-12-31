---
title: Trie
summary: Stablo u kom je svaki korak jedno slovo, pa reči sa istim početkom dele isti deo puta.
related: tekst, vec, hes-tabela, string, btreeset, direktno-adresiranje
---
## Šta je

Trie (čita se „traj“) je stablo za čuvanje reči. Zove se i **prefiksno stablo**. Koren predstavlja prazan početak, a svaki korak nadole dodaje jedno slovo. Put od korena do nekog čvora je početak jedne ili više reči.

```niz
sat | [koren] -> s -> a -> {t}
sam | [koren] -> s -> a -> {m}
so | [koren] -> s -> {o}
```

Ovde su tri reči, a početak `s` se čuva samo jednom. Na njemu se put grana na `a` i `o`, a posle `sa` na `t` i `m`. Umesto osam slova, stablo ima pet čvorova.

## Na koja pitanja odgovara

- Da li je reč u skupu?
- Da li **neka** reč počinje ovako, i koliko ih je?
- Koje sve reči počinju ovako? To je dopunjavanje pri kucanju.
- Dokle je početak svih reči isti?

[Heš tabela](pojam:hes-tabela) odgovara samo na prvo. Ona reč vidi kao celinu, pa ne zna ništa o njenom početku.

## Kako se čuva u Rustu

Najjednostavnije je da svi čvorovi budu u jednom [nizu](pojam:vec), a da veze budu indeksi u njemu. Tada nema ni pokazivača ni pitanja vlasništva:

```rust
#[derive(Default)]
struct Node {
    children: [usize; 26], // 0 znači da deteta nema
    is_word: bool,
}

struct Trie {
    nodes: Vec<Node>,
}

impl Trie {
    fn new() -> Self {
        Trie { nodes: vec![Node::default()] } // samo koren
    }

    fn insert(&mut self, word: &str) {
        let mut at = 0;
        for letter in word.bytes() {
            let slot = usize::from(letter - b'a');
            if self.nodes[at].children[slot] == 0 {
                let new = self.nodes.len();
                self.nodes.push(Node::default());
                self.nodes[at].children[slot] = new;
            }
            at = self.nodes[at].children[slot];
        }
        self.nodes[at].is_word = true;
    }

    /// Čvor do kog vodi ovaj početak, ako postoji.
    fn find(&self, start: &str) -> Option<&Node> {
        let mut at = 0;
        for letter in start.bytes() {
            at = self.nodes[at].children[usize::from(letter - b'a')];
            if at == 0 {
                return None;
            }
        }
        Some(&self.nodes[at])
    }
}

let mut trie = Trie::new();
for word in ["sat", "sam", "so"] {
    trie.insert(word);
}

assert_eq!(trie.nodes.len(), 6); // pet slova i koren
assert!(trie.find("sa").is_some()); // neka reč tako počinje
assert!(!trie.find("sa").unwrap().is_word); // ali "sa" nije ubačena
assert!(trie.find("sam").unwrap().is_word);
assert!(trie.find("sto").is_none());
```

Nula može da znači „nema“ zato što je na mestu 0 koren, a on nije ničije dete. Isto ovo, korak po korak i sa brojevima ispod čvorova, prikazuje [stablo u jednom nizu](problem:0208#niz_cvorova).

## Zašto je potrebna oznaka kraja reči

Reč ne mora da se završi u listu. Ako su ubačene `so` i `sok`, kraj prve je usred puta druge. Bez oznake bi se videlo samo da neka reč tako počinje, ali ne i da je `so` sama u skupu. Zaboravljena oznaka je najčešća greška u ovoj strukturi. Početni primer zadatka [Implement Trie](problem:0208) pita za `app` i pre i posle ubacivanja te reči, baš zbog toga.

## Brojevi u čvorovima

U čvor može da se upiše i nešto drugo. Ako se broji koliko reči kroz njega prolazi, odmah se zna koliko ih ima taj početak. Na tome počiva [rešenje sa stablom](problem:0014#trie) u zadatku Longest Common Prefix: dok je broj jednak ukupnom broju reči, početak je zajednički.

## Stablo kao vodič za pretragu

Stablo ne mora da odgovara samo na gotova pitanja. Kad se tekst gradi slovo po slovo, pamti se čvor do kog se stiglo, i on odmah kaže koja slova smeju da slede. U zadatku [Word Search II](problem:0212#stablo) put po tabli i put kroz stablo idu zajedno, pa se tabla obiđe jednom za sve reči. Kad je reč nađena, njena grana može i da se [skine](problem:0212#skracivanje).

Isto slovo može da pripada dvema rečima odjednom, kao u ukrštenici. Tada se kroz stablo ide sa dva mesta istovremeno, i sme samo slovo koje imaju **oba** čvora. Tako radi [Word Squares](problem:0425#polje_po_polje).

## Slova mogu da budu bitovi

Broj je takođe reč, a njegova slova su bitovi, od najvišeg ka najnižem. Čvor tada ima najviše dvoje dece, a svi putevi su iste dužine, pa oznaka kraja nije potrebna. Vodeće nule se moraju upisati, da bi isti nivo za sve brojeve značio istu težinu.

U zadatku [Maximum XOR](problem:0421#stablo) se kroz takvo stablo za svaki broj silazi u granu **suprotnog** bita kad god ona postoji. Tamo je izmereno i isto pravilo bez ijednog čvora: u [uređenom nizu](problem:0421#uredjen_niz) je grana običan isečak, i to je na dugačkom nizu brže.

## Složenost

| Posao | Vreme |
|---|---|
| Upis reči od m slova | O(m) |
| Traženje reči ili početka od m slova | O(m) |
| Pravljenje za sve reči | O(ukupan broj slova) |

Vreme traženja ne zavisi od **broja reči**. Isto je za sto i za milion.

Cena je memorija. Čvor sa 26 mesta po 8 bajtova zauzima preko 200 bajtova, a čuva jedno slovo. Uz to su čvorovi razbacani, pa procesor često čeka na memoriju.

Dugačke reči tu cenu plaćaju uzalud: posle prvih nekoliko slova kroz svaki čvor prolazi samo jedna reč. Zato reč može da **sačeka u listu**. Čvorovi se prave samo dokle se reči poklapaju, a ostatak se čita iz same reči. Kad u list stigne druga reč, prva se spusti za jedan čvor. Tako radi [stablo obrnutih reči](problem:0336#stablo).

## Niz ili mapa za decu

Niz od 26 mesta je najbrži, jer je slovo odmah indeks ([direktno adresiranje](pojam:direktno-adresiranje)). Kad znakovi mogu da budu bilo koji, deca se čuvaju u mapi. Ona prima svaki znak, ali je sporija. Ne štedi ni memoriju: i najmanja `HashMap` zauzme mesto za nekoliko zapisa, a većina čvorova ima jedno dete. U [zadatku 208](problem:0208#mapa_dece) je takvo stablo bilo veće od onog sa 26 mesta.

```rust
use std::collections::HashMap;

#[derive(Default)]
struct Node {
    children: HashMap<char, Node>,
    is_word: bool,
}

let mut root = Node::default();
let mut at = &mut root;
for letter in "čaj".chars() {
    at = at.children.entry(letter).or_default();
}
at.is_word = true;

assert!(root.children.contains_key(&'č'));
```

## Kada ne pomaže

- **Jedno jedino pitanje.** Pravljenje stabla pročita sve reči i zauzme memoriju, a isto bi se saznalo jednim prolazom. Merenje u [zadatku 14](problem:0014#poredjenje) to jasno pokazuje.
- **Samo „da li postoji“.** Dovoljan je [HashSet](pojam:hashset).
- **Nepoznato slovo na početku.** Kad u upitu na nekom mestu sme da stoji bilo koje slovo, mora da se uđe u svu decu. Na kraju reči to malo košta, a na početku otvori ceo vrh stabla. Vidi [grananje na tački](problem:0211#grananje) i [skupove po mestu i slovu](problem:0211#skupovi), koji taj problem nemaju.
- **Reči se ne menjaju, a pita se za početak.** Sortiran niz i [binarna pretraga](pojam:binarna-pretraga) daju isti odgovor uz mnogo manje memorije. Kad se reči dodaju i usput, isto radi [uređen skup](problem:0208#uredjen_skup).

Kad se reči traže svuda u dugačkom tekstu, stablo dobije i veze za promašaj, pa se tekst čita samo jednom: [Aho-Corasick](celina:algorithms/aho_corasick).
