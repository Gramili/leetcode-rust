//! Stanje servisa merenje po merenje: adapter oko bilo kog iteratora spaja
//! uzastopna ista stanja u jedan red.
use std::iter::Peekable;

/// Iterator koji drži drugi iterator i od više elemenata pravi jedan.
struct Runs<I: Iterator> {
    inner: Peekable<I>,
}

impl<I: Iterator> Iterator for Runs<I>
where
    I::Item: PartialEq,
{
    type Item = (I::Item, usize);

    fn next(&mut self) -> Option<Self::Item> {
        let first = self.inner.next()?;
        let mut count = 1;
        // Uzima sledeći samo ako je isti; drugačiji ostaje za sledeći red.
        while self.inner.next_if(|x| *x == first).is_some() {
            count += 1;
        }
        Some((first, count))
    }
}

/// Zbog ovoga svaki iterator dobija metodu `runs`, kao `map` i `filter`.
trait RunsExt: Iterator + Sized {
    fn runs(self) -> Runs<Self> {
        Runs {
            inner: self.peekable(),
        }
    }
}

impl<I: Iterator> RunsExt for I {}

fn main() {
    let checks = ["radi", "radi", "pao", "pao", "pao", "radi"];
    for (state, count) in checks.iter().runs() {
        println!("{state} × {count}");
    }

    // Najduži prekid: naš adapter se nastavlja na gotove.
    let runs = checks.iter().runs();
    let worst = runs.filter(|(s, _)| **s == "pao").map(|(_, n)| n).max();
    println!("najduži prekid: {worst:?}");

    // Beskonačan izvor je u redu, jer se računa samo ono što se traži.
    let steps = (0u32..).map(|n| n / 4).runs().take(2);
    println!("{:?}", steps.collect::<Vec<_>>());
}
