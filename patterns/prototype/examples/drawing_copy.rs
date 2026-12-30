//! Crtež: kopiranje izabranih oblika, a program ne zna koji su.

/// Prototype: oblik koji ume da napravi svoju kopiju.
trait Shape {
    fn move_by(&mut self, dx: i32);
    fn describe(&self) -> String;
    /// `Clone` vraća `Self`, čija veličina ovde nije poznata, pa ne
    /// može kroz `dyn`. Kutija ima poznatu veličinu.
    fn clone_box(&self) -> Box<dyn Shape>;
}

/// Od ovog mesta i ceo `Vec<Box<dyn Shape>>` ume `clone`.
impl Clone for Box<dyn Shape> {
    fn clone(&self) -> Self {
        // Dve zvezdice: kroz referencu i kroz kutiju, do oblika.
        (**self).clone_box()
    }
}

/// ConcretePrototype.
#[derive(Clone)]
struct Circle {
    x: i32,
    r: i32,
}

impl Shape for Circle {
    fn move_by(&mut self, dx: i32) {
        self.x += dx;
    }
    fn describe(&self) -> String {
        format!("krug x={} r={}", self.x, self.r)
    }
    fn clone_box(&self) -> Box<dyn Shape> {
        Box::new(self.clone())
    }
}

/// ConcretePrototype sa sopstvenim tekstom na heap-u.
#[derive(Clone)]
struct Label {
    x: i32,
    text: String,
}

impl Shape for Label {
    fn move_by(&mut self, dx: i32) {
        self.x += dx;
    }
    fn describe(&self) -> String {
        format!("natpis x={} {}", self.x, self.text)
    }
    fn clone_box(&self) -> Box<dyn Shape> {
        Box::new(self.clone())
    }
}

/// Klijent: kopija izabranog, pomerena da ne prekrije original.
fn duplicate(selected: &[Box<dyn Shape>]) -> Vec<Box<dyn Shape>> {
    let mut copy = selected.to_vec();
    for shape in &mut copy {
        shape.move_by(10);
    }
    copy
}

fn main() {
    let text = "ulaz".to_string();
    let selected: Vec<Box<dyn Shape>> = vec![
        Box::new(Circle { x: 5, r: 3 }),
        Box::new(Label { x: 7, text }),
    ];
    let copy = duplicate(&selected);
    for shape in selected.iter().chain(&copy) {
        println!("{}", shape.describe());
    }
}
