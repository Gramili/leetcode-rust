use std::cell::RefCell;

#[derive(Debug, PartialEq)]
pub enum Error {
    Below,
}

/// Knjiga blagajne. Izmena ide u celini, i nikad nije otvorena.
#[derive(Default)]
pub struct Book {
    rows: RefCell<Vec<i32>>,
}

impl Book {
    pub fn total(&self) -> i32 {
        self.rows.borrow().iter().sum()
    }

    /// Prvo proveri ceo spisak, pa ga upiše odjednom.
    pub fn apply(&self, batch: &[i32]) -> Result<(), Error> {
        let mut total = self.total();
        for amount in batch {
            total += amount;
            // Do sada ništa nije upisano, pa nema šta ni da se poništi.
            if total < 0 {
                return Err(Error::Below);
            }
        }
        self.rows.borrow_mut().extend_from_slice(batch);
        Ok(())
    }
}

pub fn record(book: &Book, amounts: &[i32]) -> Result<(), Error> {
    // Spisak je običan podatak: knjiga za njega još ne zna.
    let batch = amounts.to_vec();
    book.apply(&batch)
}
