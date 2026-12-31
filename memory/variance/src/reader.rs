use std::marker::PhantomData;
use std::ptr::NonNull;

// Samo čita, pa neka za prevodioca bude isto što i &'a T.
pub struct Look<'a, T> {
    at: NonNull<T>,
    kind: PhantomData<&'a T>,
}

impl<'a, T> Look<'a, T> {
    pub fn new(of: &'a T) -> Self {
        let at = NonNull::from(of);
        let kind = PhantomData;
        Look { at, kind }
    }

    pub fn get(&self) -> &'a T {
        // SAFETY: at je iz &'a T, a kind tu pozajmicu drži do kraja 'a.
        unsafe { self.at.as_ref() }
    }
}

fn longer<'a>(kept: Look<'_, &'a str>, word: &'a str) -> &'a str {
    let old: &'a str = kept.get();
    if word.len() > old.len() { word } else { old }
}

pub fn run(text: &str) -> String {
    let label: &'static str = "nema";
    let s = text.to_uppercase();
    let best = longer(Look::new(&label), &s);
    format!("{best}, {label}")
}
