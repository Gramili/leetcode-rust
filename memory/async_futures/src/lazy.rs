use std::cell::Cell;
use std::future::Future;
use std::pin::pin;
use std::task::{Context, Poll, Waker};

async fn measure(text: &str, runs: &Cell<usize>) -> usize {
    // Ovaj red se izvrši tek kad neko pita za rezultat.
    runs.set(runs.get() + 1);
    text.len()
}

pub fn run(text: &str) -> String {
    let runs = Cell::new(0);
    // Poziv samo spakuje argumente u vrednost.
    let call = measure(text, &runs);
    let before = runs.get();
    // Vrednost dobija stalno mesto u ovom okviru.
    let fut = pin!(call);
    let mut cx = Context::from_waker(Waker::noop());
    match fut.poll(&mut cx) {
        Poll::Ready(n) => format!("{before} {} {n}", runs.get()),
        Poll::Pending => String::from("još nije gotovo"),
    }
}
