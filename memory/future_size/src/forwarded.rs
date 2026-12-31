use std::future::{Future, ready};
use std::pin::{Pin, pin};
use std::task::{Context, Poll, Waker};

async fn send(msg: [u8; 4]) -> u8 {
    ready(()).await;
    msg[0] + msg[3]
}

async fn check(msg: [u8; 4]) -> u8 {
    send(msg).await
}

async fn handle(msg: [u8; 4]) -> u8 {
    check(msg).await
}

// Nije async: samo preda dalje vrednost koju je vratio send.
fn thin(msg: [u8; 4]) -> impl Future<Output = u8> {
    send(msg)
}

fn ask(fut: Pin<&mut impl Future<Output = u8>>) -> Poll<u8> {
    fut.poll(&mut Context::from_waker(Waker::noop()))
}

pub fn run(n: u8) -> String {
    let a = pin!(handle([n; 4]));
    let b = pin!(thin([n; 4]));
    let sizes = [size_of_val(&*a), size_of_val(&*b)];
    let x = ask(a);
    let y = ask(b);
    match (x, y) {
        (Poll::Ready(x), Poll::Ready(y)) => format!("{x} {y}: {sizes:?}"),
        _ => String::from("još nije gotovo"),
    }
}
