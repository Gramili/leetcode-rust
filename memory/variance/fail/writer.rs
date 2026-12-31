use std::marker::PhantomData;
use std::ptr::NonNull;

pub struct Slot<'a, T> {
    at: NonNull<T>,
    // Kroz Slot se upisuje, pa neka važi pravilo za &'a mut T.
    kind: PhantomData<&'a mut T>,
}

impl<'a, T> Slot<'a, T> {
    pub fn new(of: &'a mut T) -> Self {
        let at = NonNull::from(of);
        let kind = PhantomData;
        Slot { at, kind }
    }

    pub fn set(&mut self, value: T) {
        // SAFETY: at je iz &'a mut T, pa niko drugi ne gleda ovo mesto.
        unsafe { *self.at.as_ptr() = value };
    }
}

fn replace<'a>(mut kept: Slot<'_, &'a str>, word: &'a str) {
    kept.set(word);
}

pub fn run(text: &str) -> String {
    let mut label: &'static str = "nema";
    {
        let s = text.to_uppercase();
        replace(Slot::new(&mut label), &s);
    } // s nestaje ovde
    format!("{label}!")
}
