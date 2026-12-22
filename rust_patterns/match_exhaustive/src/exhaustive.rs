/// Sva stanja porudžbine. `Returned` je dodato naknadno.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum State {
    Placed,
    Paid,
    Shipped,
    Cancelled,
    Returned,
}

impl State {
    /// Granica sa spoljnim svetom: nepoznat tekst se ovde odbija.
    pub fn parse(text: &str) -> Option<State> {
        match text {
            "placed" => Some(State::Placed),
            "paid" => Some(State::Paid),
            "shipped" => Some(State::Shipped),
            "cancelled" => Some(State::Cancelled),
            "returned" => Some(State::Returned),
            _ => None,
        }
    }
}

/// Koliko novca se vraća kupcu. Svako stanje ima svoj odgovor.
pub fn refund(state: State, amount: u32) -> u32 {
    match state {
        // Novac je kod nas, a roba nije kod kupca.
        State::Paid | State::Returned => amount,
        // Nije plaćeno, još putuje, ili je novac već vraćen.
        State::Placed | State::Shipped | State::Cancelled => 0,
    }
}

/// Zbir za spisak, i odvojeno ono što nije moglo da se pročita.
pub fn total<'a>(orders: &[(&'a str, u32)]) -> (u32, Vec<&'a str>) {
    let (mut sum, mut rejected) = (0, Vec::new());
    for &(text, amount) in orders {
        if let Some(state) = State::parse(text) {
            sum += refund(state, amount);
        } else {
            rejected.push(text);
        }
    }
    (sum, rejected)
}
