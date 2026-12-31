use std::collections::BTreeMap;
use std::num::ParseIntError;

/// Šta magacin ume da odgovori kad ne da robu.
#[derive(Debug, PartialEq)]
pub enum StockError {
    Unknown,
    NotEnough { left: u32 },
}

/// Magacin: naziv, pa broj komada i cena jednog.
pub struct Stock {
    pub items: BTreeMap<String, (u32, u32)>,
}

impl Stock {
    pub fn price(&self, item: &str) -> Result<u32, StockError> {
        let (_, price) = self.items.get(item).ok_or(StockError::Unknown)?;
        Ok(*price)
    }

    pub fn take(&mut self, item: &str, n: u32) -> Result<(), StockError> {
        let entry = self.items.get_mut(item).ok_or(StockError::Unknown)?;
        let short = StockError::NotEnough { left: entry.0 };
        // Kad robe nema dovoljno, stanje ostaje kakvo je bilo.
        entry.0 = entry.0.checked_sub(n).ok_or(short)?;
        Ok(())
    }
}

#[derive(Debug, PartialEq)]
pub struct Receipt {
    pub total: u64,
    pub days: u32,
}

/// Za `ParseIntError` namerno nema `From`: broj se čita na dva mesta.
#[derive(Debug, PartialEq)]
pub enum OrderError {
    Quantity(ParseIntError),
    Days(ParseIntError),
    Stock(StockError),
}

/// Ko god ovde pita magacin, greška magacina znači isto.
impl From<StockError> for OrderError {
    fn from(error: StockError) -> Self {
        Self::Stock(error)
    }
}

/// Jedna porudžbina. Količina i rok su onako kako ih je kupac upisao.
pub fn accept(
    stock: &mut Stock,
    item: &str,
    quantity: &str,
    days: &str,
) -> Result<Receipt, OrderError> {
    // Isti tip, dva značenja: zna ih samo mesto poziva.
    let quantity: u32 = quantity.parse().map_err(OrderError::Quantity)?;
    let days: u32 = days.parse().map_err(OrderError::Days)?;
    // Isto značenje na oba mesta, pa je dovoljan upitnik.
    let price = stock.price(item)?;
    stock.take(item, quantity)?;
    Ok(Receipt {
        total: u64::from(price) * u64::from(quantity),
        days,
    })
}

/// Odgovor kupcu zavisi samo od varijante.
pub fn reply(result: &Result<Receipt, OrderError>) -> String {
    use OrderError::*;
    match result {
        Ok(r) => format!("{} din, rok {}", r.total, r.days),
        Err(Quantity(_)) => "ispravi količinu".to_string(),
        Err(Days(_)) => "ispravi rok".to_string(),
        Err(Stock(StockError::Unknown)) => "nema artikla".to_string(),
        Err(Stock(StockError::NotEnough { left })) => {
            format!("ima samo {left}")
        }
    }
}
