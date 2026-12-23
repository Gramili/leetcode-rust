use std::marker::PhantomData;

pub struct User;
pub struct Order;

pub struct Id<T> {
    pub raw: usize,
    // Prevodiocu kaže da T nešto znači. Dok program radi, nema ga.
    pub kind: PhantomData<T>,
}

impl<T> Id<T> {
    pub fn new(raw: usize) -> Self {
        let kind = PhantomData;
        Id { raw, kind }
    }
}

pub fn run(n: usize) -> String {
    let user: Id<User> = Id::new(n);
    let order: Id<Order> = Id::new(n);
    let same = user.raw == order.raw;
    format!("{same} {}", size_of_val(&user) + size_of_val(&order))
}
