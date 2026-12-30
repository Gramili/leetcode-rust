//! Slobodni brojevi čekaju u redu, a oznake kažu ko je slobodan. Sva tri
//! poziva su O(1), ali isti podatak stoji na dva mesta.

use std::collections::VecDeque;

pub struct PhoneDirectory {
    // Slobodni brojevi; izdaje se sa početka, a vraća na kraj.
    waiting: VecDeque<i32>,
    // Isti podatak po broju: za proveru i protiv dvostrukog vraćanja.
    free: Vec<bool>,
}

impl PhoneDirectory {
    pub fn new(max_numbers: i32) -> Self {
        Self {
            waiting: (0..max_numbers).collect(),
            free: vec![true; max_numbers as usize],
        }
    }

    pub fn get(&mut self) -> i32 {
        let Some(number) = self.waiting.pop_front() else {
            return -1;
        };
        self.free[number as usize] = false;
        number
    }

    pub fn check(&self, number: i32) -> bool {
        self.free[number as usize]
    }

    pub fn release(&mut self, number: i32) {
        let free = &mut self.free[number as usize];
        // Bez ove provere bi isti broj bio u redu dvaput.
        if !*free {
            *free = true;
            self.waiting.push_back(number);
        }
    }
}
