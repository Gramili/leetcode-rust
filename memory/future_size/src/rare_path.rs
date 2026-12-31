use std::future::{Future, ready};
use std::pin::pin;
use std::task::{Context, Poll, Waker};

async fn repair(n: u8) -> u8 {
    let buf = [n; 64];
    ready(()).await;
    buf[0] + buf[63]
}

async fn plain(n: u8) -> u8 {
    if n > 4 { repair(n).await } else { n }
}

async fn boxed(n: u8) -> u8 {
    // Heap se traži samo kad se stvarno uđe u ovu granu.
    if n > 4 { Box::pin(repair(n)).await } else { n }
}

pub fn run(n: u8) -> String {
    let a = plain(n);
    let big = size_of_val(&a);
    let b = pin!(boxed(n));
    let small = size_of_val(&*b);
    let mut cx = Context::from_waker(Waker::noop());
    match b.poll(&mut cx) {
        Poll::Ready(out) => format!("{out}: {big} {small}"),
        Poll::Pending => String::from("još nije gotovo"),
    }
}
