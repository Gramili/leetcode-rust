//! Rekurzija od kraja: poslednji znak je koren izraza, a ispred njega su
//! zapisani desni pa levi operand. Vreme O(n), memorija O(d), d je dubina.

pub fn eval_rpn(tokens: Vec<String>) -> i32 {
    // Izračuna izraz koji se završava na mestu end - 1, i pomeri end na
    // njegov početak. Tako sledeći poziv nastavlja tačno ispred njega.
    fn eval(tokens: &[String], end: &mut usize) -> i32 {
        *end -= 1;
        let token = tokens[*end].as_str();
        if !matches!(token, "+" | "-" | "*" | "/") {
            // Broj je ceo izraz za sebe, i tu se rekurzija zaustavlja.
            return token.parse().expect("ceo broj");
        }
        // Čitano odostraga, prvo dolazi desni operand, pa tek onda levi.
        let right = eval(tokens, end);
        let left = eval(tokens, end);
        match token {
            "+" => left + right,
            "-" => left - right,
            "*" => left * right,
            _ => left / right,
        }
    }

    let mut end = tokens.len();
    eval(&tokens, &mut end)
}
