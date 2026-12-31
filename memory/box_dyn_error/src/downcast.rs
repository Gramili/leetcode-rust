use std::error::Error;
use std::fmt;
use std::num::ParseIntError;

#[derive(Debug)]
pub struct TooLong {
    pub limit: usize,
    pub got: usize,
}

impl fmt::Display for TooLong {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "znakova {}, a sme {}", self.got, self.limit)
    }
}

impl Error for TooLong {}

pub fn run(text: &str) -> String {
    let got = text.len();
    let error: Box<dyn Error> = Box::new(TooLong { limit: 2, got });
    let Err(back) = error.downcast::<ParseIntError>() else {
        return String::from("nije broj");
    };
    let Ok(own) = back.downcast::<TooLong>() else {
        return String::from("nepoznata greška");
    };
    // Tip je opet poznat, pa vrednost može i da izađe.
    let whole = *own;
    format!("{} {}", whole.got, whole.limit)
}
