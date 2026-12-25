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

/// Otvorena izmena. Traje dok ova vrednost postoji.
pub struct Tx<'a> {
    book: &'a Book,
    draft: Vec<i32>,
}

impl Book {
    pub fn total(&self) -> i32 {
        self.rows.borrow().iter().sum()
    }

    pub fn begin(&self) -> Result<Tx<'_>, Error> {
        if self.open.replace(true) {
            return Err(Error::Busy);
        }
        let draft = Vec::new();
        Ok(Tx { book: self, draft })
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

    pub fn commit(mut self) {
        self.book.rows.borrow_mut().append(&mut self.draft);
    }
}

impl Drop for Tx<'_> {
    fn drop(&mut self) {
        // Nepotvrđeni redovi nestaju zajedno sa čuvarom.
        self.book.open.set(false);
    }
}

pub fn record(book: &Book, amounts: &[i32]) -> Result<(), Error> {
    let mut tx = book.begin()?;
    for &amount in amounts {
        tx.add(amount)?;
    }
    // Ovaj red mora da napiše svako ko otvori izmenu.
    tx.commit();
    Ok(())
}
