//! Spisak slobodnih u samom nizu: slobodno mesto pamti koji je slobodan
//! posle njega, a zauzeto nosi oznaku. Sva tri poziva su O(1), uz jedan
//! broj po mestu i ništa preko toga.

// Kraj spiska. Isti broj zadatak traži kad slobodnih nema.
const END: i32 = -1;
// Oznaka izdatog broja: nije ničije sledeće mesto.
const TAKEN: i32 = -2;

pub struct PhoneDirectory {
    // Slobodan broj: sledeći slobodan ili END. Izdat broj: TAKEN.
    next: Vec<i32>,
    // Prvi slobodan broj, ili END kad ih nema.
    head: i32,
}

impl PhoneDirectory {
    pub fn new(max_numbers: i32) -> Self {
        // Na početku lanac ide redom: 0 -> 1 -> 2 -> ... -> kraj.
        let mut next: Vec<i32> = (1..=max_numbers).collect();
        if let Some(last) = next.last_mut() {
            *last = END;
        }
        Self { next, head: 0 }
    }

    pub fn get(&mut self) -> i32 {
        let number = self.head;
        if number != END {
            // Mesto kaže ko je sledeći, i odmah dobija oznaku izdatog.
            let slot = &mut self.next[number as usize];
            self.head = std::mem::replace(slot, TAKEN);
        }
        // Prazan spisak vraća END, a to je baš -1.
        number
    }

    pub fn check(&self, number: i32) -> bool {
        self.next[number as usize] != TAKEN
    }

    pub fn release(&mut self, number: i32) {
        let slot = &mut self.next[number as usize];
        // Slobodan broj je već u lancu; drugi upis bi napravio krug.
        if *slot == TAKEN {
            *slot = self.head;
            self.head = number;
        }
    }
}
