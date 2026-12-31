use std::future::{Future, ready};
use std::pin::{Pin, pin};
use std::task::{Context, Poll, Waker};

async fn step(n: u8) -> u8 {
    let buf = [n; 4];
    ready(()).await;
    // buf treba i posle čekanja, pa je deo vrednosti.
    buf[0] + buf[3]
}

async fn in_turn(n: u8) -> u8 {
    let first = step(n).await;
    // Prvi step je gotov, pa drugi sme na isto mesto.
    let second = step(n + 1).await;
    first + second
}

async fn up_front(n: u8) -> u8 {
    let one = step(n);
    let two = step(n + 1);
    // Oba su već napravljena, pa svaki mora da ima svoje mesto.
    let first = one.await;
    let second = two.await;
    first + second
}

fn ask(fut: Pin<&mut impl Future<Output = u8>>) -> Poll<u8> {
    fut.poll(&mut Context::from_waker(Waker::noop()))
}

pub fn run(n: u8) -> String {
    let a = pin!(in_turn(n));
    let b = pin!(up_front(n));
    let sizes = [size_of_val(&*a), size_of_val(&*b)];
    let x = ask(a);
    let y = ask(b);
    match (x, y) {
        (Poll::Ready(x), Poll::Ready(y)) => format!("{x} {y}: {sizes:?}"),
        _ => String::from("još nije gotovo"),
    }
}
