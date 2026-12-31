use std::future::{Future, ready};
use std::pin::pin;
use std::task::{Context, Poll, Waker};

async fn dropped(n: u8) -> usize {
    let data = vec![n; usize::from(n)];
    let len = data.len();
    // Bajtovi na heap-u se oslobode ovde, pre čekanja.
    drop(data);
    ready(()).await; // mesto za data je i dalje tu
    len
}

async fn closed(n: u8) -> usize {
    let len = {
        let inner = vec![n; usize::from(n)];
        inner.len()
    };
    // Ovde je završen i ceo blok u kome je inner napravljen.
    ready(()).await;
    len
}

pub fn run(n: u8) -> String {
    let b = closed(n);
    let small = size_of_val(&b);
    let a = pin!(dropped(n));
    let big = size_of_val(&*a);
    let mut cx = Context::from_waker(Waker::noop());
    match a.poll(&mut cx) {
        Poll::Ready(len) => format!("{len}: {big} {small}"),
        Poll::Pending => String::from("još nije gotovo"),
    }
}
