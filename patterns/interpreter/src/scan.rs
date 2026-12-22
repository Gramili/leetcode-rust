/// Pravilo čita reč po reč, sleva nadesno, i usput drži rezultat.
/// `facts` su reči koje za ovog kupca važe.
pub fn matches(rule: &str, facts: &[&str]) -> Option<bool> {
    let mut value = false;
    let mut op = "ili";
    let mut negate = false;
    for word in rule.split_whitespace() {
        match word {
            "i" | "ili" => op = word,
            "ne" => negate = !negate,
            // Za zagradu bi trebalo ostaviti račun i početi nov.
            _ if word.contains(['(', ')']) => return None,
            _ => {
                let fact = facts.contains(&word) != negate;
                // Dosadašnji rezultat se odmah spaja sa novom rečju.
                value = match op {
                    "i" => value && fact,
                    _ => value || fact,
                };
                negate = false;
            }
        }
    }
    Some(value)
}
