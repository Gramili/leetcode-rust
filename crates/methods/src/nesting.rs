//! Da li je sve otvoreno zatvoreno pravim redom, i gde je greška.

/// Jedan znak ili oznaka u tekstu koja nešto otvara ili zatvara.
pub enum Mark<T> {
    Open(T),
    Close(T),
}

/// Greška sa mestima (šta god pozivalac koristi: bajt, red i kolona...).
#[derive(Debug, PartialEq, Eq, Clone, Copy)]
pub enum Fault<P> {
    /// Zatvorena je, a ništa nije otvoreno.
    Unexpected { closed: P },
    /// Zatvorena je druga vrsta od one koja je poslednja otvorena.
    Mismatched { opened: P, closed: P },
    /// Nikad nije zatvorena. Ako ih je više, ovo je poslednja otvorena.
    Unclosed { opened: P },
}

/// Opšti oblik: oznake sa imenima (`div`, `if`) ili zagrade, redom kako
/// stoje u tekstu. O(n) vreme; na steku je onoliko koliko ih je otvoreno.
pub fn first_fault_in<T: PartialEq, P: Copy>(
    marks: impl IntoIterator<Item = (P, Mark<T>)>,
) -> Option<Fault<P>> {
    // Uz vrstu se pamti i mesto, da bi poruka o grešci bila korisna.
    let mut open: Vec<(T, P)> = Vec::new();
    for (at, mark) in marks {
        match mark {
            Mark::Open(kind) => open.push((kind, at)),
            Mark::Close(kind) => match open.pop() {
                Some((last, _)) if last == kind => {}
                Some((_, opened)) => return Some(Fault::Mismatched { opened, closed: at }),
                None => return Some(Fault::Unexpected { closed: at }),
            },
        }
    }
    open.pop().map(|(_, opened)| Fault::Unclosed { opened })
}

/// Zagrade `()`, `[]` i `{}`; mesto je u bajtovima. Ne zna za navodnike i
/// komentare, a oznaku kao `{if}` vidi samo kao par vitičastih zagrada.
pub fn first_fault(text: &str) -> Option<Fault<usize>> {
    // Zagrade su ASCII, pa bajtovi višebajtnih slova ne mogu da ih oponašaju.
    first_fault_in(text.bytes().enumerate().filter_map(|(at, c)| {
        let mark = match c {
            b'(' | b'[' | b'{' => Mark::Open(c),
            b')' => Mark::Close(b'('),
            b']' => Mark::Close(b'['),
            b'}' => Mark::Close(b'{'),
            _ => return None,
        };
        Some((at, mark))
    }))
}

/// Samo jedna vrsta: dovoljan je brojač, bez memorije.
pub fn one_kind_balanced(text: &str, open: u8, close: u8) -> bool {
    let mut depth = 0_usize;
    for c in text.bytes() {
        if c == open {
            depth += 1;
        } else if c == close {
            let Some(less) = depth.checked_sub(1) else {
                return false;
            };
            depth = less;
        }
    }
    depth == 0
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reports_the_place() {
        assert_eq!(first_fault("f(a[1], {š})"), None);
        assert_eq!(
            first_fault("(]"),
            Some(Fault::Mismatched {
                opened: 0,
                closed: 1
            })
        );
        assert_eq!(first_fault("a)"), Some(Fault::Unexpected { closed: 1 }));
        assert_eq!(first_fault("{ (a)"), Some(Fault::Unclosed { opened: 0 }));
        assert_eq!(first_fault("(("), Some(Fault::Unclosed { opened: 1 }));
        assert!(one_kind_balanced("(()())", b'(', b')'));
        assert!(!one_kind_balanced("())(", b'(', b')'));
    }

    #[test]
    fn named_marks() {
        use Mark::{Close, Open};
        let right = [
            (1, Open("if")),
            (2, Open("shake")),
            (3, Close("shake")),
            (4, Close("if")),
        ];
        assert_eq!(first_fault_in(right), None);
        let crossed = [(1, Open("if")), (2, Open("shake")), (3, Close("if"))];
        assert_eq!(
            first_fault_in(crossed),
            Some(Fault::Mismatched {
                opened: 2,
                closed: 3
            })
        );
    }
}
