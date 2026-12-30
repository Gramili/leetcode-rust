//! Uz svaki broj piše da li je slobodan, a slobodan se traži redom od
//! nule. Izdavanje je O(n), provera i vraćanje su O(1).

pub struct PhoneDirectory {
    // free[i]: da li je broj i slobodan.
    free: Vec<bool>,
}

impl PhoneDirectory {
    pub fn new(max_numbers: i32) -> Self {
        Self {
            free: vec![true; max_numbers as usize],
        }
    }

    pub fn get(&mut self) -> i32 {
        // Kad su izdati brojevi sa početka, prolazi se preko svih njih.
        let Some(number) = self.free.iter().position(|&free| free) else {
            return -1;
        };
        self.free[number] = false;
        number as i32
    }

    pub fn check(&self, number: i32) -> bool {
        self.free[number as usize]
    }

    pub fn release(&mut self, number: i32) {
        // Drugo vraćanje istog broja upiše isto što već piše.
        self.free[number as usize] = true;
    }
}
