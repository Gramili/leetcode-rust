use std::sync::Mutex;

/// Sala: za svako mesto ime onoga ko ga je dobio.
pub struct Hall {
    seats: Mutex<Vec<Option<String>>>,
}

impl Hall {
    pub fn new(count: usize) -> Hall {
        Hall {
            seats: Mutex::new(vec![None; count]),
        }
    }

    pub fn is_free(&self, seat: usize) -> bool {
        // Brava se uzme i pusti u istom redu.
        self.seats.lock().unwrap()[seat - 1].is_none()
    }

    pub fn take(&self, seat: usize, name: &str) {
        let mut seats = self.seats.lock().unwrap();
        seats[seat - 1] = Some(name.to_string());
    }

    pub fn owner(&self, seat: usize) -> Option<String> {
        self.seats.lock().unwrap().get(seat - 1)?.clone()
    }
}

/// Šalter. Više njih radi istovremeno, svaki u svojoj niti.
pub fn reserve(hall: &Hall, seat: usize, name: &str) -> bool {
    if !hall.is_free(seat) {
        return false;
    }
    // Između dva reda brava nije ničija, i drugi šalter može da uđe.
    hall.take(seat, name);
    true
}
