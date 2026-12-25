use std::cell::{Cell, RefCell};

#[derive(Debug, PartialEq)]
pub enum Error {
    Busy,
    Below,
}

/// Knjiga blagajne. Izmena ide u celini, i samo jedna u isto vreme.
#[derive(Default)]
pub struct Book {
    rows: RefCell<Vec<i32>>,
    open: Cell<bool>,
}

/// Otvorena izmena. Posao je dobija na pozajmicu.
pub struct Tx<'a> {
    book: &'a Book,
    draft: Vec<i32>,
}

impl Book {
    pub fn total(&self) -> i32 {
        self.rows.borrow().iter().sum()
    }

    /// Otvori, pusti posao, pa po ishodu upiši ili odbaci.
    pub fn transaction<R, E: From<Error>>(
        &self,
        work: impl FnOnce(&mut Tx) -> Result<R, E>,
    ) -> Result<R, E> {
        // Zatvara i kad posao izazove paniku.
        struct Close<'a>(&'a Cell<bool>);
        impl Drop for Close<'_> {
            fn drop(&mut self) {
                self.0.set(false);
            }
        }

        if self.open.replace(true) {
            return Err(Error::Busy.into());
        }
        let _close = Close(&self.open);
        let draft = Vec::new();
        let mut tx = Tx { book: self, draft };
        // Uz Err se odavde izlazi, a nacrt se odbacuje.
        let result = work(&mut tx)?;
        self.rows.borrow_mut().append(&mut tx.draft);
        Ok(result)
    }
}

impl Tx<'_> {
    /// Stanje u blagajni ne sme ispod nule.
    pub fn add(&mut self, amount: i32) -> Result<(), Error> {
        let before = self.book.total() + self.draft.iter().sum::<i32>();
        if before + amount < 0 {
            return Err(Error::Below);
        }
        self.draft.push(amount);
        Ok(())
    }
}

pub fn record(book: &Book, amounts: &[i32]) -> Result<(), Error> {
    book.transaction(|tx| {
        // Nema šta da se potvrdi: ishod je sama povratna vrednost.
        amounts.iter().try_for_each(|&amount| tx.add(amount))
    })
}
