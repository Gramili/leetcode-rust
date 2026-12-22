use std::collections::HashMap;
use std::fmt;

/// Broj korisnika iz podrške. Polje nije `pub`.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub struct UserId(u64);

/// Broj narudžbine. Isti sadržaj kao gore, a drugi tip.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub struct OrderId(u64);

impl UserId {
    /// Jedini ulaz. Zove se tamo gde se zna šta broj znači.
    pub fn new(raw: u64) -> UserId {
        UserId(raw)
    }
}

impl OrderId {
    pub fn new(raw: u64) -> OrderId {
        OrderId(raw)
    }
}

// Ispis se ne nasleđuje od u64, pa se vraća ručno.
impl fmt::Display for UserId {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        self.0.fmt(f)
    }
}

impl fmt::Display for OrderId {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        self.0.fmt(f)
    }
}

pub struct Order {
    pub customer: String,
    pub cancelled_by: Option<UserId>,
}

/// I ključevi tabela imaju svoj tip, pa se ni tu ne mešaju.
#[derive(Default)]
pub struct Shop {
    pub users: HashMap<UserId, String>,
    pub orders: HashMap<OrderId, Order>,
}

impl Shop {
    /// Telo je isto kao sa golim brojevima, razlika je u potpisu.
    pub fn cancel(
        &mut self,
        user: UserId,   // prima samo korisnika
        order: OrderId, // prima samo narudžbinu
    ) -> Result<(), String> {
        if !self.users.contains_key(&user) {
            return Err(format!("nema korisnika {user}"));
        }
        let Some(found) = self.orders.get_mut(&order) else {
            return Err(format!("nema narudžbine {order}"));
        };
        found.cancelled_by = Some(user);
        Ok(())
    }
}

/// Zahtev sa ekrana. Obrnut poziv ovde je greška E0308.
pub fn handle(
    shop: &mut Shop,
    order: OrderId, // šta se otkazuje
    user: UserId,   // ko otkazuje
) -> Result<(), String> {
    shop.cancel(user, order)
}
