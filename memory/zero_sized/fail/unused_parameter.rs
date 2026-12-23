pub struct User;

pub struct Id<T> {
    pub raw: usize,
}

pub fn run(n: usize) -> usize {
    let user = Id::<User> { raw: n };
    size_of_val(&user)
}
