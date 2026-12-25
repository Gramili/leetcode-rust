//! Quorum reads and writes: ista cena na više servera, a jedan je propustio
//! upis. Jedna kopija, sve kopije, i većina sa verzijom.

pub mod all;
pub mod majority;
pub mod single;

#[cfg(test)]
mod tests {
    use super::{all, majority, single};
    use majority::{Entry, TooFew};

    const OLD: Entry = Entry {
        version: 1,
        price: 1000,
    };
    const NEW: Entry = Entry {
        version: 2,
        price: 900,
    };

    fn store(n: usize) -> majority::Store {
        majority::Store {
            copies: vec![OLD; n],
        }
    }

    /// Svi podskupovi kopija 0..n.
    fn groups(n: usize) -> Vec<Vec<usize>> {
        let pick = |bits: usize| (0..n).filter(|i| bits >> i & 1 == 1).collect();
        (0..1 << n).map(pick).collect()
    }

    /// Primer sa stranice: upis na 1 i 2, čitanje pita 3 pa 1.
    #[test]
    fn page_example() {
        let (up, ask) = ([0, 1], [2, 0]);
        let mut one = single::Store {
            copies: vec![1000; 3],
        };
        assert_eq!(one.write(&up, 900), Ok(()));
        assert_eq!(one.read(&ask), Ok(1000));

        let mut every = all::Store {
            copies: vec![1000; 3],
        };
        assert_eq!(every.write(&up, 900), Err(all::Down));
        assert_eq!(every.read(&ask), Ok(1000));

        let mut most = store(3);
        assert_eq!(most.write(&up, NEW), Ok(()));
        assert_eq!(most.read(&ask), Ok(NEW));
        // Čitanje je usput dopunilo i treću kopiju.
        assert_eq!(most.copies, [NEW; 3]);
    }

    /// Za svaku grupu upisa i svaku grupu čitanja: posle potvrđenog upisa
    /// nijedno uspelo čitanje ne vraća staro.
    #[test]
    fn confirmed_write_is_always_seen() {
        for n in 1..=6 {
            for up in groups(n) {
                for ask in groups(n) {
                    let mut most = store(n);
                    let written = most.write(&up, NEW);
                    assert_eq!(written.is_ok(), up.len() > n / 2);
                    let read = most.read(&ask);
                    assert_eq!(read.is_ok(), ask.len() > n / 2);
                    if written.is_ok() && read.is_ok() {
                        assert_eq!(read, Ok(NEW));
                    }
                }
            }
        }
    }

    /// Tabela iz „Poređenja“: za pet kopija, koliko od mogućih grupa za
    /// čitanje promaši upis. Nula je tačno kad je W + R > N.
    #[test]
    fn overlap_table() {
        let missed = |w: usize, r: usize| {
            let asks = groups(5).into_iter().filter(|g| g.len() == r);
            asks.filter(|g| g.iter().all(|&i| i >= w)).count()
        };
        let row = |w| (1..=5).map(|r| missed(w, r)).collect::<Vec<_>>();
        assert_eq!(row(1), [4, 6, 4, 1, 0]);
        assert_eq!(row(2), [3, 3, 1, 0, 0]);
        assert_eq!(row(3), [2, 1, 0, 0, 0]);
        assert_eq!(row(4), [1, 0, 0, 0, 0]);
        assert_eq!(row(5), [0; 5]);
    }

    /// Nepotvrđen upis nije poništen: ostao je na jednoj kopiji, i čitanje
    /// koje je pita vrati ga. Posle toga ga vide i svi ostali.
    #[test]
    fn unconfirmed_write_can_appear_later() {
        let mut most = store(3);
        assert_eq!(most.write(&[0], NEW), Err(TooFew { got: 1 }));
        assert_eq!(most.read(&[1, 2]), Ok(OLD));
        assert_eq!(most.read(&[0, 1]), Ok(NEW));
        // Bez dopune bi ovo čitanje vratilo staro, posle novog.
        assert_eq!(most.read(&[1, 2]), Ok(NEW));
    }

    /// Stara poruka koja zakasni, i ista poruka poslata dvaput.
    #[test]
    fn late_and_repeated_messages() {
        let mut most = store(3);
        assert_eq!(most.write(&[0, 1], NEW), Ok(()));
        assert_eq!(most.write(&[0, 1], NEW), Ok(()));
        assert_eq!(most.write(&[0, 1, 2], OLD), Err(TooFew { got: 1 }));
        assert_eq!(most.copies, [NEW, NEW, OLD]);
    }

    /// Figura u „Dublje“: dva upisa sa istom verzijom.
    #[test]
    fn two_writers_with_the_same_version() {
        let other = Entry {
            version: 2,
            price: 950,
        };
        let mut most = store(3);
        assert_eq!(most.write(&[0, 1], NEW), Ok(()));
        assert_eq!(most.write(&[1, 2], other), Err(TooFew { got: 1 }));
        assert_eq!(most.copies, [NEW, NEW, other]);
        // Ista verzija, dve cene: odlučuje ko se prvi javio.
        assert_eq!(most.read(&[1, 2]), Ok(NEW));
        most.copies = vec![NEW, NEW, other];
        assert_eq!(most.read(&[2, 1]), Ok(other));
    }

    #[test]
    fn nobody_answers() {
        let mut one = single::Store {
            copies: vec![1000; 3],
        };
        assert_eq!(one.write(&[], 900), Err(single::Down));
        assert_eq!(one.read(&[]), Err(single::Down));
        assert_eq!(store(3).read(&[1]), Err(TooFew { got: 1 }));
        assert_eq!(store(3).read(&[]), Err(TooFew { got: 0 }));
        let mut every = all::Store {
            copies: vec![1000; 3],
        };
        assert_eq!(every.write(&[0, 1, 2], 900), Ok(()));
        assert_eq!(every.read(&[2]), Ok(900));
        assert_eq!(every.read(&[]), Err(all::Down));
    }
}
