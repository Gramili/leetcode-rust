pub fn run(n: i32) -> i32 {
    let price = n;
    // Rezultat se vrati, ali ga ovde niko ne sačuva.
    discount(price);
    price
}

fn discount(mut price: i32) -> i32 {
    price -= 5;
    // Popust ne sme da spusti cenu ispod nule.
    price.max(0)
}
