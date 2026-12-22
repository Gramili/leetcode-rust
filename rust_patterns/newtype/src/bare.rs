use std::collections::HashMap;

/// Narudžbina pamti kupca i, ako je otkazana, ko ju je otkazao.
pub struct Order {
    pub customer: String,
    pub cancelled_by: Option<u64>,
}

/// Dve tabele. I korisnik i narudžbina se nalaze po običnom broju.
#[derive(Default)]
pub struct Shop {
    pub users: HashMap<u64, String>,
    pub orders: HashMap<u64, Order>,
}

impl Shop {
    /// Prvo korisnik, pa narudžbina. To kažu samo imena parametara.
    pub fn cancel(&mut self, user: u64, order: u64) -> Result<(), String> {
        // Otkazivati sme samo neko iz podrške.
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

/// Zahtev sa ekrana: tamo je prvo narudžbina, pa ko je otkazuje.
pub fn handle(
    shop: &mut Shop,
    order: u64, // šta se otkazuje
    user: u64,  // ko otkazuje
) -> Result<(), String> {
    // Isti redosled kao na ekranu. Prevodi se, a pogrešno je.
    shop.cancel(order, user)
}
