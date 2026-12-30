//! Prvi komad je slovo ili ponavljanje; ponavljanja daje tabela prefiksa.
//! Vreme O(n³) samo kad je ponavljanja mnogo, memorija O(n²).

use std::ops::Range;

pub fn encode(s: String) -> String {
    /// Ponavljanje od nekog početka: kraj, dužina zapisa i jedinica.
    struct Repeat {
        end: usize,
        cost: u16,
        unit: usize,
    }
    type Best = [Vec<u16>];
    type All = [Vec<Repeat>];

    /// Ispiše najkraći zapis dela teksta, komad po komad.
    fn write(s: &str, part: Range<usize>, best: &Best, all: &All) -> String {
        let (mut at, to) = (part.start, part.end);
        let mut out = String::new();
        while at < to {
            // Komad je dobar ako sa ostatkom daje baš upisanu dužinu.
            let fits = |r: &&Repeat| r.cost + best[r.end][to] == best[at][to];
            let mut inside = all[at].iter().filter(|r| r.end <= to);
            if let Some(r) = inside.find(fits) {
                let inner = write(s, at..at + r.unit, best, all);
                out += &format!("{}[{inner}]", (r.end - at) / r.unit);
                at = r.end;
            } else {
                out.push_str(&s[at..at + 1]);
                at += 1;
            }
        }
        out
    }

    let n = s.len();
    // best[i][j]: dužina najkraćeg zapisa dela s[i..j], bez teksta.
    let mut best = vec![vec![0_u16; n + 1]; n + 1];
    let mut all = Vec::with_capacity(n);
    all.resize_with(n, Vec::new);
    for start in (0..n).rev() {
        let (upper, below) = best.split_at_mut(start + 1);
        let row = &mut upper[start];
        // Prvi komad je jedno slovo, a ostatak je već rešen.
        let rests = &below[0][start + 1..];
        for (cell, rest) in row[start + 1..].iter_mut().zip(rests) {
            *cell = 1 + rest;
        }
        // Tabela prefiksa za tekst od mesta start: border[len] je najduži
        // pravi početak prvih len slova koji je i njihov kraj.
        let text = &s.as_bytes()[start..];
        let mut border = vec![0; text.len() + 1];
        let mut same = 0;
        for len in 2..=text.len() {
            while same > 0 && text[same] != text[len - 1] {
                same = border[same];
            }
            same += usize::from(text[same] == text[len - 1]);
            border[len] = same;
            // Najmanji pomeraj za koji se prvih len slova poklapa sa sobom.
            let least = len - same;
            if least == len || !len.is_multiple_of(least) {
                continue;
            }
            // Jedinica je least ili neki njen umnožak koji deli len.
            let units = (least..=len / 2).step_by(least);
            let (cost, unit) = units
                .filter(|unit| len.is_multiple_of(*unit))
                .map(|unit| {
                    let digits = (len / unit).ilog10() as u16 + 1;
                    (digits + 2 + row[start + unit], unit)
                })
                .min()
                .unwrap();
            // Ponavljanje koje nije kraće od samih slova ne treba nikome.
            if usize::from(cost) >= len {
                continue;
            }
            let end = start + len;
            // Isti prvi komad se proba za sve krajeve od end nadalje.
            let rests = &below[len - 1][end..];
            for (cell, rest) in row[end..].iter_mut().zip(rests) {
                *cell = (*cell).min(cost + rest);
            }
            all[start].push(Repeat { end, cost, unit });
        }
    }
    write(&s, 0..n, &best, &all)
}
