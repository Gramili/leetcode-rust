//! Stari kursor sa brojevima umesto ishoda, prilagođen na `Iterator`.

/// Adaptee: red upiše u `out`, a ishod javi brojem.
/// 1 je „ima reda“, 0 je „kraj“, negativno je greška.
struct Cursor {
    script: Vec<Result<u32, i32>>,
    at: usize,
}

impl Cursor {
    fn next_row(&mut self, out: &mut u32) -> i32 {
        let step = self.script.get(self.at).copied();
        self.at += 1;
        match step {
            Some(Ok(amount)) => {
                *out = amount;
                1
            }
            // Posle greške kursor i dalje javlja istu grešku.
            Some(Err(code)) => {
                self.at -= 1;
                code
            }
            None => 0,
        }
    }
}

/// Adapter: drži kursor, a spolja je običan `Iterator`.
struct Rows {
    cursor: Cursor,
    done: bool,
}

impl Iterator for Rows {
    type Item = Result<u32, String>;

    fn next(&mut self) -> Option<Self::Item> {
        if self.done {
            return None;
        }
        let mut amount = 0;
        let code = self.cursor.next_row(&mut amount);
        // Sve osim „ima reda“ završava obilazak.
        self.done = code != 1;
        match code {
            1 => Some(Ok(amount)),
            0 => None,
            code => Some(Err(format!("baza javlja {code}"))),
        }
    }
}

fn open(script: &[Result<u32, i32>]) -> Rows {
    let cursor = Cursor {
        script: script.to_vec(),
        at: 0,
    };
    Rows {
        cursor,
        done: false,
    }
}

fn main() {
    // Sve metode iteratora rade nad starim kursorom.
    let good = open(&[Ok(120), Ok(80), Ok(40)]);
    let total: Result<u32, String> = good.sum();
    println!("zbir: {total:?}");

    // Veza pukne posle drugog reda.
    let broken = open(&[Ok(120), Ok(80), Err(-7)]);
    let total: Result<u32, String> = broken.sum();
    println!("zbir sa greškom: {total:?}");

    // Ko želi samo ispravne redove, mora to da kaže.
    let partial = open(&[Ok(120), Ok(80), Err(-7)]);
    let rows: Vec<u32> = partial.filter_map(Result::ok).collect();
    println!("ispravni: {rows:?}");
}
