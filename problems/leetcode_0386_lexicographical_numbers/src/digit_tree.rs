//! Stablo cifara: broj, pa svi koji počinju njime, pa tek onda njegov sused.

/// Obilazak u dubinu; stablo se ne pravi, nego se deca računaju.
pub fn lexical_order(n: i32) -> Vec<i32> {
    /// Upiše braću od `first` do iste desetice sa devetkom, i sve ispod njih.
    fn visit(first: i32, n: i32, order: &mut Vec<i32>) {
        // na prvom nivou su to 1 do 9, a niže x0 do x9
        let last = (first / 10 * 10 + 9).min(n);
        for x in first..=last {
            order.push(x);
            // ako je prvo dete veće od n, opseg je prazan i poziv se vraća
            visit(x * 10, n, order);
        }
    }
    let mut order = Vec::with_capacity(n as usize);
    visit(1, n, &mut order);
    order
}
