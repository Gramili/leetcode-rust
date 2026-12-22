---
title: Difference from minimum
serbian: Razlika od minimuma
summary: Umesto vrednosti se čuva njena razlika od tekućeg minimuma, a znak razlike nosi podatak koji bi inače trebalo pamtiti posebno.
related: stek, prefiksni-maksimumi, i64-from, push-i-pop
---
## Problem koji rešava

[Stek](pojam:stek) sa naredbom „najmanji na steku“ mora da pamti istoriju minimuma: kad `pop` skine baš najmanji element, odmah treba znati koji je bio najmanji pre njega. Najprostije je da svaki element nosi i najmanji od dna do sebe, kao [prefiksni minimum](pojam:prefiksni-maksimumi). To su dva broja po elementu.

Razlika od minimuma čuva jedan broj po elementu i jednu promenljivu `min`, a ipak ne gubi ništa.

## Kako radi

Za svaki element se čuva `d = vrednost − min`, gde je `min` najmanji **pre** tog elementa.

- Ako je `d ≥ 0`, element nije nov minimum. Njegova vrednost je `min + d`, a `min` se ne menja.
- Ako je `d < 0`, element je manji od svih pre njega i postaje nov `min`. Njegova vrednost je sada sam `min`, a stari minimum je `min − d`.

```niz
push 5, min = 5 | [0]:d
push 8, min = 5 | 0 [3]:d
push 2, min = 2 | 0 3 (-3):d
pop, min = 2 − (−3) = 5 | 0 {3}:vrh
```

Znak razlike tako kaže da li je element menjao minimum, a njena veličina koliko, pa se pri `pop` stari minimum vraća računom.

```rust
struct MinStack {
    diffs: Vec<i64>,
    min: i64,
}

impl MinStack {
    fn push(&mut self, val: i32) {
        let val = i64::from(val);
        if self.diffs.is_empty() {
            self.min = val;
            self.diffs.push(0);
            return;
        }
        self.diffs.push(val - self.min);
        self.min = self.min.min(val);
    }
    fn pop(&mut self) {
        let diff = self.diffs.pop().unwrap();
        if diff < 0 {
            self.min -= diff;
        }
    }
    fn top(&self) -> i64 {
        let diff = *self.diffs.last().unwrap();
        if diff < 0 { self.min } else { self.min + diff }
    }
}

let mut s = MinStack { diffs: Vec::new(), min: 0 };
for v in [5, 8, 2] {
    s.push(v);
}
assert_eq!((s.top(), s.min), (2, 2));
s.pop();
assert_eq!((s.top(), s.min), (8, 5));
s.pop();
assert_eq!((s.top(), s.min), (5, 5));
```

## Zašto je tačno

Pravilo koje važi posle svake naredbe: `min` je najmanji na steku, a svaki zapis je vrednost elementa minus najmanji ispod njega. `push` upisuje baš to. Pri `pop`, negativna razlika znači da je skinuti element bio `min`, pa je najmanji ispod njega `vrednost − d = min − d`. Nenegativna razlika znači da element nije menjao minimum. Zapisi ispod vrha se nikad ne menjaju, a ni stek ispod njih, pa ostaju tačni.

## Zamke

- **Prelivanje.** Razlika dva broja tipa `i32` ide od −(2³² − 1) do 2³² − 1 i ne staje u `i32`. Zato se zapisi čuvaju kao `i64` (vidi [i64::from](pojam:i64-from)). U debug prevodu bi Rust prekinuo program, a u release prevodu bi se tiho prelio.
- **Jednak minimumu nije nov minimum.** Kad je vrednost jednaka trenutnom `min`, razlika je 0. Pri `pop` se minimum ne menja, i to je tačno, jer je isti broj i ispod. Poređenje pri `push` mora da bude strogo.
- **Prvi element** nema „minimum pre sebe“; upisuje se 0, a `min` postaje sama vrednost.

## Kada ne pomaže

Ušteda memorije postoji samo kad razlika staje u isti tip kao vrednost. Za ceo opseg `i32` zapis mora da bude `i64`, pa je to 8 bajtova, isto koliko i par `(vrednost, minimum)` od dva `i32`. Tada ostaje samo pitanje brzine, a u [zadatku 155](problem:0155#razlika) su u konačnom merenju bili jednako brzi. Zato je tamo izabran par: kraći je i nema zamku sa prelivanjem.

Isti trik ne radi za upite koji nisu jedan broj: drugi najmanji, k-ti najmanji ili najveći i najmanji zajedno traže uređenu strukturu ili više polja.

## Gde se javlja još

Ideja „čuvaj razliku, a podatak sakrij u znak“ javlja se i drugde: u [oznaci u znaku broja](pojam:oznaka-u-znaku), gde se viđen element označava promenom znaka, i u kodiranju razlika susednih vrednosti (delta kodiranje) kod sažimanja vremenskih serija.
