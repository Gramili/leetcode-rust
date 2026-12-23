pub struct Marker;

pub fn run(n: usize) -> usize {
    let unit = ();
    let mark = Marker;
    let none = [n; 0];
    // Closure ne pamti ništa, pa ni on nema nijedan bajt.
    let next = |x: usize| x + 1;
    let all = (unit, mark, none, next, n);
    size_of_val(&all)
}
