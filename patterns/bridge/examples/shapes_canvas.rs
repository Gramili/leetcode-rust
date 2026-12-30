//! Oblici i platna: most je uzak, jedna jedina metoda.

/// Implementor: platno ume samo da povuče duž.
trait Canvas {
    fn line(&mut self, from: (usize, usize), to: (usize, usize));
}

/// Platno od znakova. Prima samo uspravne i vodoravne duži.
struct Grid {
    cells: Vec<Vec<char>>,
}

impl Canvas for Grid {
    fn line(&mut self, from: (usize, usize), to: (usize, usize)) {
        for y in from.1.min(to.1)..=from.1.max(to.1) {
            for x in from.0.min(to.0)..=from.0.max(to.0) {
                self.cells[y][x] = '#';
            }
        }
    }
}

/// Platno koje piše SVG putanju: isti pozivi, drugi zapis.
struct Svg {
    path: String,
}

impl Canvas for Svg {
    fn line(&mut self, from: (usize, usize), to: (usize, usize)) {
        self.path += &format!("M{},{}L{},{}", from.0, from.1, to.0, to.1);
    }
}

/// Abstraction: oblik se rastavi na duži.
trait Shape {
    fn draw(&self, canvas: &mut dyn Canvas);
}

/// RefinedAbstraction: pravougaonik od četiri duži.
struct Frame {
    w: usize,
    h: usize,
}

/// RefinedAbstraction: slovo T od dve duži.
struct LetterT {
    size: usize,
}

impl Shape for Frame {
    fn draw(&self, canvas: &mut dyn Canvas) {
        let (r, b) = (self.w - 1, self.h - 1);
        canvas.line((0, 0), (r, 0));
        canvas.line((r, 0), (r, b));
        canvas.line((r, b), (0, b));
        canvas.line((0, b), (0, 0));
    }
}

impl Shape for LetterT {
    fn draw(&self, canvas: &mut dyn Canvas) {
        let last = self.size - 1;
        canvas.line((0, 0), (last, 0)); // gornja crta
        canvas.line((last / 2, 0), (last / 2, last)); // stablo slova
    }
}

fn main() {
    let (frame, letter) = (Frame { w: 5, h: 3 }, LetterT { size: 3 });
    let shapes: [&dyn Shape; 2] = [&frame, &letter];
    for shape in shapes {
        let mut grid = Grid {
            cells: vec![vec!['.'; 5]; 3],
        };
        shape.draw(&mut grid);
        for row in &grid.cells {
            println!("{}", String::from_iter(row));
        }
    }
    let mut svg = Svg {
        path: String::new(),
    };
    letter.draw(&mut svg);
    println!("{}", svg.path);
}
