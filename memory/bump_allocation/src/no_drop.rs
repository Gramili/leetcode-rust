use std::mem::MaybeUninit;

pub fn run(n: usize) -> String {
    let mut room = Box::new_uninit_slice(2);
    let mut bump = Bump { rest: &mut room };
    let a = bump.alloc("a".repeat(n)).expect("ima mesta");
    let b = bump.alloc("b".repeat(2)).expect("ima mesta");
    // Prostor se vraća, a za tekstove u njemu niko ne zove drop.
    format!("{a}{b}")
}

pub struct Bump<'a, T> {
    pub rest: &'a mut [MaybeUninit<T>],
}

impl<'a, T> Bump<'a, T> {
    pub fn alloc(&mut self, value: T) -> Option<&'a mut T> {
        let slot = self.rest.split_off_first_mut()?;
        Some(slot.write(value))
    }
}
